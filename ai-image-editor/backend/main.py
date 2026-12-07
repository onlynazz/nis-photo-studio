import os
import io
import uuid
import json
import base64
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from supabase import create_client, Client
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import time
import requests
from PIL import Image, ImageOps

# Allow large camera portrait photos up to 120 MP before downsampling
Image.MAX_IMAGE_PIXELS = 120_000_000

# Force reload of variables in case they were cached before importing anything
load_dotenv(override=True)

from image_service import image_service
from pipeline_service import pipeline_service

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

url: str = os.environ.get("SUPABASE_URL", "")
key: str = os.environ.get("SUPABASE_KEY", "")

# In real scenario, we don't proceed if empty. 
# But we'll initialize the client if URL and KEY are present.
if url and key:
    supabase: Client = create_client(url, key)
else:
    supabase = None

@app.get("/api/model-status")
def get_model_status():
    locked, msg = image_service.is_quota_locked()
    return {
        "status": "locked" if locked else "ready",
        "qwen_quota_locked": locked,
        "quota_message": msg,
        "quota_exceeded_time": image_service.quota_exceeded_time
    }

@app.post("/api/model-status/reset")
def reset_model_status():
    image_service.reset_quota()
    return {
        "status": "ready",
        "qwen_quota_locked": False,
        "message": "Qwen quota lock reset successfully."
    }

class GenerateRequest(BaseModel):
    image_url: str
    lora_id: str
    prompt: str

@app.post("/api/generate")
def generate_image(request: GenerateRequest):
    # Fast short-circuit if Qwen daily quota was already hit
    locked, lock_msg = image_service.is_quota_locked()
    if locked:
        raise HTTPException(
            status_code=429,
            detail=f"Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached. Generative attire synthesis is paused."
        )

    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not initialized. Check Env variables.")

    final_image_path = None
    try:
        # Generate image (Returns local path from Gradio cloud)
        final_image_path = image_service.generate(
            image_url=request.image_url,
            lora_id=request.lora_id,
            prompt=request.prompt
        )

        # Convert image to bytes natively in ram
        with open(final_image_path, "rb") as f:
            img_bytes = f.read()

        # Upload back to Supabase
        file_name = f"generated/{uuid.uuid4()}.jpg"
        
        # Assumption: Bucket name is "images"
        res = supabase.storage.from_('images').upload(
            file=img_bytes,
            path=file_name,
            file_options={"content-type": "image/jpeg"}
        )

        # Get public URL
        public_url = supabase.storage.from_("images").get_public_url(file_name)

        return {"status": "success", "url": public_url}

    except HTTPException:
        raise
    except Exception as e:
        err_msg = str(e)
        status_code = 429 if any(k in err_msg.lower() for k in ("429", "rate", "quota", "limit", "zerogpu")) else 500
        detail_msg = f"Cannot generate: Qwen model hit daily quota. {err_msg}" if status_code == 429 else err_msg
        raise HTTPException(status_code=status_code, detail=detail_msg)
    finally:
        if final_image_path and os.path.exists(final_image_path):
            try:
                os.remove(final_image_path)
            except Exception:
                pass

class PipelineRequest(BaseModel):
    image_url: str
    lora_id: str
    prompt: str
    template_id: int = 1

@app.post("/api/pipeline/generate")
def generate_pipeline(request: PipelineRequest):
    # Fast short-circuit: If template requires Qwen diffusion (Templates 1 & 3),
    # verify that daily quota hasn't already been exceeded before doing any work (e.g. withoutbg API).
    # Template 2 (White Background) does NOT require Qwen and can proceed unhindered.
    if request.template_id != 2:
        locked, lock_msg = image_service.is_quota_locked()
        if locked:
            print(f"[Pipeline Quota Short-Circuit]: Rejecting generation because Qwen daily limit was already hit.")
            raise HTTPException(
                status_code=429,
                detail="Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached. Generative attire synthesis is paused."
            )

    start_total_time = time.time()
    try:
        # 1. Fetch input image
        cleaned_url = request.image_url.strip().strip('"').strip("'") if isinstance(request.image_url, str) else request.image_url
        if isinstance(cleaned_url, str) and cleaned_url.startswith("data:image"):
            if "," in cleaned_url:
                header, encoded = cleaned_url.split(",", 1)
            else:
                encoded = cleaned_url
            img_data = base64.b64decode(encoded)
            original_pil = Image.open(io.BytesIO(img_data))
        elif isinstance(cleaned_url, str) and os.path.isfile(cleaned_url):
            with open(cleaned_url, "rb") as f:
                original_pil = Image.open(io.BytesIO(f.read()))
        elif isinstance(cleaned_url, str) and (cleaned_url.startswith("http://") or cleaned_url.startswith("https://")):
            resp = requests.get(cleaned_url, timeout=30)
            resp.raise_for_status()
            original_pil = Image.open(io.BytesIO(resp.content))
        else:
            raise ValueError(f"Unsupported image URL format or missing file: {str(cleaned_url)[:50]}")

        # Correct EXIF orientation
        original_pil = ImageOps.exif_transpose(original_pil)
        # Resize to standard studio processing dimension (max 1024)
        original_pil.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

        # STAGE 1: Boundary Matting Agent (WithoutBG Cloud API)
        stage1_img, stage1_telemetry = pipeline_service.process_stage_1_matting(original_pil)
        stage1_b64 = pipeline_service.image_to_base64_data_url(stage1_img)
        stage1_data = {
            "stage_id": 1,
            "title": "Stage 01: Boundary Matting",
            "agent_name": "Boundary Matting Agent",
            "description": "Extracts ultra-fine hair strands and boundary contours via WithoutBG Cloud API and composites onto studio white.",
            "image_url": stage1_b64,
            "telemetry": stage1_telemetry
        }

        sub_mask = getattr(stage1_img, "mask", pipeline_service._get_or_extract_mask(stage1_img))

        if request.template_id == 2:
            # Streamlined 3-Stage Pipeline for White Background ID standard
            # STAGE 2: Lighting & Shadow Balancer Agent
            stage2_img, stage2_telemetry = pipeline_service.process_stage_lighting_balancer(
                stage1_img, mask=sub_mask, stage_id=2
            )
            stage2_b64 = pipeline_service.image_to_base64_data_url(stage2_img)
            stage2_data = {
                "stage_id": 2,
                "title": "Stage 02: Lighting & Shadow Balancer",
                "agent_name": "Lighting & Shadow Balancer Agent",
                "description": "Applies gamma tone curves, shadow lifting, and 5600K daylight key softbox lighting isolated to portrait subject.",
                "image_url": stage2_b64,
                "telemetry": stage2_telemetry
            }

            # STAGE 3: Master QA & Composite Agent
            stage3_img, stage3_telemetry = pipeline_service.process_stage_master_qa(
                stage2_img, original_img=original_pil, mask=sub_mask, stage_id=3
            )
            stage3_b64 = pipeline_service.image_to_base64_data_url(stage3_img)
            stage3_data = {
                "stage_id": 3,
                "title": "Stage 03: Master QA & Composite",
                "agent_name": "Master QA Composite Agent",
                "description": "Sub-pixel anti-aliasing, SSIM face fidelity verification, and sRGB D65 color profile mastering.",
                "image_url": stage3_b64,
                "telemetry": stage3_telemetry
            }

            stages = [stage1_data, stage2_data, stage3_data]
            final_img = stage3_img
            final_b64 = stage3_b64
            summary = {
                "face_preservation": stage3_telemetry["ssim_face_fidelity"],
                "sharpness_index": stage3_telemetry["laplacian_sharpness_index"],
                "color_temperature": stage2_telemetry["color_temperature"],
                "stages_count": 3
            }

        else:
            # Restructured 4-Stage Pipeline for Professional Suit & White T-Shirt
            # STAGE 2: Garment Diffusion Agent (Authentic Qwen Generative Inpainting)
            gen_path = None
            try:
                gen_path = image_service.generate(
                    image_url=stage1_img,
                    lora_id=request.lora_id,
                    prompt=request.prompt
                )
            except Exception as e:
                err_msg = str(e)
                status_code = 429 if any(k in err_msg.lower() for k in ("429", "rate", "quota", "limit", "zerogpu")) else 503
                print(f"[Pipeline Quota Transparency]: Remote GPU unavailable ({err_msg}). Raising HTTP {status_code}.")
                raise HTTPException(
                    status_code=status_code,
                    detail=f"Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached. Generative attire synthesis cannot proceed without active GPU compute."
                )

            try:
                stage2_img, stage2_telemetry = pipeline_service.process_stage_3_diffusion(
                    stage2_img=stage1_img,
                    template_id=request.template_id,
                    generated_remote_path=gen_path,
                    stage_id=2
                )
                sub_mask = pipeline_service._get_or_extract_mask(stage2_img)
            finally:
                if gen_path and os.path.exists(gen_path):
                    try:
                        os.remove(gen_path)
                    except Exception:
                        pass

            stage2_b64 = pipeline_service.image_to_base64_data_url(stage2_img)
            stage2_data = {
                "stage_id": 2,
                "title": "Stage 02: Garment Diffusion",
                "agent_name": "Garment Diffusion Agent",
                "description": "Synthesizes authentic studio attire using Qwen-Image-Edit-2511 with Studio-DeLight LoRA.",
                "image_url": stage2_b64,
                "telemetry": stage2_telemetry
            }

            # STAGE 3: Lighting & Shadow Balancer Agent
            stage3_img, stage3_telemetry = pipeline_service.process_stage_lighting_balancer(
                stage2_img, mask=sub_mask, stage_id=3
            )
            stage3_b64 = pipeline_service.image_to_base64_data_url(stage3_img)
            stage3_data = {
                "stage_id": 3,
                "title": "Stage 03: Lighting & Shadow Balancer",
                "agent_name": "Lighting & Shadow Balancer Agent",
                "description": "Applies gamma tone curves, shadow lifting, and 5600K daylight key softbox lighting isolated to portrait subject.",
                "image_url": stage3_b64,
                "telemetry": stage3_telemetry
            }

            # STAGE 4: Master QA & Composite Agent
            stage4_img, stage4_telemetry = pipeline_service.process_stage_master_qa(
                stage3_img, original_img=original_pil, mask=sub_mask, stage_id=4
            )
            stage4_b64 = pipeline_service.image_to_base64_data_url(stage4_img)
            stage4_data = {
                "stage_id": 4,
                "title": "Stage 04: Master QA & Composite",
                "agent_name": "Master QA Composite Agent",
                "description": "Sub-pixel anti-aliasing, SSIM face fidelity verification, and color profile mastering.",
                "image_url": stage4_b64,
                "telemetry": stage4_telemetry
            }

            stages = [stage1_data, stage2_data, stage3_data, stage4_data]
            final_img = stage4_img
            final_b64 = stage4_b64
            summary = {
                "face_preservation": stage4_telemetry["ssim_face_fidelity"],
                "sharpness_index": stage4_telemetry["laplacian_sharpness_index"],
                "color_temperature": stage3_telemetry["color_temperature"],
                "stages_count": 4
            }

        # Optional: Upload final master render to Supabase if client is ready
        final_public_url = final_b64
        if supabase:
            try:
                buf = io.BytesIO()
                final_img.save(buf, format="JPEG", quality=95)
                file_name = f"generated/pipeline_{uuid.uuid4()}.jpg"
                supabase.storage.from_('images').upload(
                    file=buf.getvalue(),
                    path=file_name,
                    file_options={"content-type": "image/jpeg"}
                )
                final_public_url = supabase.storage.from_("images").get_public_url(file_name)
            except Exception as se:
                print(f"[Supabase Upload Warning]: {str(se)}")

        total_elapsed_ms = int((time.time() - start_total_time) * 1000)

        return {
            "status": "success",
            "stages": stages,
            "final_url": final_public_url,
            "total_latency_ms": total_elapsed_ms,
            "summary": summary
        }
    except HTTPException:
        raise
    except Exception as e:
        err_msg = str(e)
        status_code = 429 if any(k in err_msg.lower() for k in ("429", "rate", "quota", "limit", "zerogpu")) else 500
        print(f"[Pipeline Error]: {err_msg}")
        detail_msg = f"Cannot generate: Qwen model hit daily quota. {err_msg}" if status_code == 429 else err_msg
        raise HTTPException(status_code=status_code, detail=detail_msg)

def _pack_sse(event_name: str, payload: dict) -> str:
    return f"event: {event_name}\ndata: {json.dumps(payload)}\n\n"

@app.post("/api/pipeline/stream")
def stream_pipeline(request: PipelineRequest):
    # Fast short-circuit if Qwen daily quota hit for templates 1 & 3
    if request.template_id != 2:
        locked, lock_msg = image_service.is_quota_locked()
        if locked:
            raise HTTPException(
                status_code=429,
                detail="Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached. Generative attire synthesis is paused."
            )

    def event_stream():
        start_total_time = time.time()
        try:
            # 1. Fetch & decode input image
            cleaned_url = request.image_url.strip().strip('"').strip("'") if isinstance(request.image_url, str) else request.image_url
            if isinstance(cleaned_url, str) and cleaned_url.startswith("data:image"):
                if "," in cleaned_url:
                    header, encoded = cleaned_url.split(",", 1)
                else:
                    encoded = cleaned_url
                img_data = base64.b64decode(encoded)
                original_pil = Image.open(io.BytesIO(img_data))
            elif isinstance(cleaned_url, str) and os.path.isfile(cleaned_url):
                with open(cleaned_url, "rb") as f:
                    original_pil = Image.open(io.BytesIO(f.read()))
            elif isinstance(cleaned_url, str) and (cleaned_url.startswith("http://") or cleaned_url.startswith("https://")):
                resp = requests.get(cleaned_url, timeout=30)
                resp.raise_for_status()
                original_pil = Image.open(io.BytesIO(resp.content))
            else:
                raise ValueError(f"Unsupported image URL format or missing file: {str(cleaned_url)[:50]}")

            original_pil = ImageOps.exif_transpose(original_pil)
            original_pil.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

            total_stages = 3 if request.template_id == 2 else 4
            yield _pack_sse("pipeline_init", {
                "total_stages": total_stages,
                "template_id": request.template_id
            })

            # STAGE 1: Boundary Matting
            yield _pack_sse("stage_start", {
                "stage_id": 1,
                "stage_index": 0,
                "title": "Stage 01: Boundary Matting",
                "agent_name": "Boundary Matting Agent"
            })
            stage1_img, stage1_telemetry = pipeline_service.process_stage_1_matting(original_pil)
            stage1_b64 = pipeline_service.image_to_base64_data_url(stage1_img)
            stage1_data = {
                "stage_id": 1,
                "title": "Stage 01: Boundary Matting",
                "agent_name": "Boundary Matting Agent",
                "description": "Extracts ultra-fine hair strands and boundary contours via WithoutBG Cloud API and composites onto studio white.",
                "image_url": stage1_b64,
                "telemetry": stage1_telemetry
            }
            yield _pack_sse("stage_complete", {
                "stage_id": 1,
                "stage_index": 0,
                "stage_data": stage1_data
            })

            # Brief inter-stage pacing beat for clean sequential observation
            time.sleep(0.3)

            sub_mask = getattr(stage1_img, "mask", pipeline_service._get_or_extract_mask(stage1_img))

            if request.template_id == 2:
                # STAGE 2: Lighting & Shadow Balancer
                yield _pack_sse("stage_start", {
                    "stage_id": 2,
                    "stage_index": 1,
                    "title": "Stage 02: Lighting & Shadow Balancer",
                    "agent_name": "Lighting & Shadow Balancer Agent"
                })
                stage2_img, stage2_telemetry = pipeline_service.process_stage_lighting_balancer(
                    stage1_img, mask=sub_mask, stage_id=2
                )
                stage2_b64 = pipeline_service.image_to_base64_data_url(stage2_img)
                stage2_data = {
                    "stage_id": 2,
                    "title": "Stage 02: Lighting & Shadow Balancer",
                    "agent_name": "Lighting & Shadow Balancer Agent",
                    "description": "Applies gamma tone curves, shadow lifting, and 5600K daylight key softbox lighting isolated to portrait subject.",
                    "image_url": stage2_b64,
                    "telemetry": stage2_telemetry
                }
                yield _pack_sse("stage_complete", {
                    "stage_id": 2,
                    "stage_index": 1,
                    "stage_data": stage2_data
                })

                time.sleep(0.3)

                # STAGE 3: Master QA & Composite
                yield _pack_sse("stage_start", {
                    "stage_id": 3,
                    "stage_index": 2,
                    "title": "Stage 03: Master QA & Composite",
                    "agent_name": "Master QA Composite Agent"
                })
                stage3_img, stage3_telemetry = pipeline_service.process_stage_master_qa(
                    stage2_img, original_img=original_pil, mask=sub_mask, stage_id=3
                )
                stage3_b64 = pipeline_service.image_to_base64_data_url(stage3_img)
                stage3_data = {
                    "stage_id": 3,
                    "title": "Stage 03: Master QA & Composite",
                    "agent_name": "Master QA Composite Agent",
                    "description": "Sub-pixel anti-aliasing, SSIM face fidelity verification, and sRGB D65 color profile mastering.",
                    "image_url": stage3_b64,
                    "telemetry": stage3_telemetry
                }
                yield _pack_sse("stage_complete", {
                    "stage_id": 3,
                    "stage_index": 2,
                    "stage_data": stage3_data
                })

                stages = [stage1_data, stage2_data, stage3_data]
                final_img = stage3_img
                final_b64 = stage3_b64
                summary = {
                    "face_preservation": stage3_telemetry["ssim_face_fidelity"],
                    "sharpness_index": stage3_telemetry["laplacian_sharpness_index"],
                    "color_temperature": stage2_telemetry["color_temperature"],
                    "stages_count": 3
                }
            else:
                # STAGE 2: Garment Diffusion
                yield _pack_sse("stage_start", {
                    "stage_id": 2,
                    "stage_index": 1,
                    "title": "Stage 02: Garment Diffusion",
                    "agent_name": "Garment Diffusion Agent"
                })
                gen_path = None
                try:
                    gen_path = image_service.generate(
                        image_url=stage1_img,
                        lora_id=request.lora_id,
                        prompt=request.prompt
                    )
                except Exception as e:
                    err_msg = str(e)
                    status_code = 429 if any(k in err_msg.lower() for k in ("429", "rate", "quota", "limit", "zerogpu")) else 503
                    yield _pack_sse("pipeline_error", {
                        "error": err_msg,
                        "status_code": status_code,
                        "detail": f"Cannot generate: Qwen model hit daily quota. {err_msg}"
                    })
                    return

                try:
                    stage2_img, stage2_telemetry = pipeline_service.process_stage_3_diffusion(
                        stage2_img=stage1_img,
                        template_id=request.template_id,
                        generated_remote_path=gen_path,
                        stage_id=2
                    )
                    sub_mask = pipeline_service._get_or_extract_mask(stage2_img)
                finally:
                    if gen_path and os.path.exists(gen_path):
                        try:
                            os.remove(gen_path)
                        except Exception:
                            pass

                stage2_b64 = pipeline_service.image_to_base64_data_url(stage2_img)
                stage2_data = {
                    "stage_id": 2,
                    "title": "Stage 02: Garment Diffusion",
                    "agent_name": "Garment Diffusion Agent",
                    "description": "Synthesizes authentic studio attire using Qwen-Image-Edit-2511 with Studio-DeLight LoRA.",
                    "image_url": stage2_b64,
                    "telemetry": stage2_telemetry
                }
                yield _pack_sse("stage_complete", {
                    "stage_id": 2,
                    "stage_index": 1,
                    "stage_data": stage2_data
                })

                time.sleep(0.3)

                # STAGE 3: Lighting & Shadow Balancer
                yield _pack_sse("stage_start", {
                    "stage_id": 3,
                    "stage_index": 2,
                    "title": "Stage 03: Lighting & Shadow Balancer",
                    "agent_name": "Lighting & Shadow Balancer Agent"
                })
                stage3_img, stage3_telemetry = pipeline_service.process_stage_lighting_balancer(
                    stage2_img, mask=sub_mask, stage_id=3
                )
                stage3_b64 = pipeline_service.image_to_base64_data_url(stage3_img)
                stage3_data = {
                    "stage_id": 3,
                    "title": "Stage 03: Lighting & Shadow Balancer",
                    "agent_name": "Lighting & Shadow Balancer Agent",
                    "description": "Applies gamma tone curves, shadow lifting, and 5600K daylight key softbox lighting isolated to portrait subject.",
                    "image_url": stage3_b64,
                    "telemetry": stage3_telemetry
                }
                yield _pack_sse("stage_complete", {
                    "stage_id": 3,
                    "stage_index": 2,
                    "stage_data": stage3_data
                })

                time.sleep(0.3)

                # STAGE 4: Master QA & Composite
                yield _pack_sse("stage_start", {
                    "stage_id": 4,
                    "stage_index": 3,
                    "title": "Stage 04: Master QA & Composite",
                    "agent_name": "Master QA Composite Agent"
                })
                stage4_img, stage4_telemetry = pipeline_service.process_stage_master_qa(
                    stage3_img, original_img=original_pil, mask=sub_mask, stage_id=4
                )
                stage4_b64 = pipeline_service.image_to_base64_data_url(stage4_img)
                stage4_data = {
                    "stage_id": 4,
                    "title": "Stage 04: Master QA & Composite",
                    "agent_name": "Master QA Composite Agent",
                    "description": "Sub-pixel anti-aliasing, SSIM face fidelity verification, and color profile mastering.",
                    "image_url": stage4_b64,
                    "telemetry": stage4_telemetry
                }
                yield _pack_sse("stage_complete", {
                    "stage_id": 4,
                    "stage_index": 3,
                    "stage_data": stage4_data
                })

                stages = [stage1_data, stage2_data, stage3_data, stage4_data]
                final_img = stage4_img
                final_b64 = stage4_b64
                summary = {
                    "face_preservation": stage4_telemetry["ssim_face_fidelity"],
                    "sharpness_index": stage4_telemetry["laplacian_sharpness_index"],
                    "color_temperature": stage3_telemetry["color_temperature"],
                    "stages_count": 4
                }

            # Supabase upload
            final_public_url = final_b64
            if supabase:
                try:
                    buf = io.BytesIO()
                    final_img.save(buf, format="JPEG", quality=95)
                    file_name = f"generated/pipeline_{uuid.uuid4()}.jpg"
                    supabase.storage.from_('images').upload(
                        file=buf.getvalue(),
                        path=file_name,
                        file_options={"content-type": "image/jpeg"}
                    )
                    final_public_url = supabase.storage.from_("images").get_public_url(file_name)
                except Exception as se:
                    print(f"[Supabase Upload Warning]: {str(se)}")

            total_elapsed_ms = int((time.time() - start_total_time) * 1000)
            yield _pack_sse("pipeline_complete", {
                "status": "success",
                "stages": stages,
                "final_url": final_public_url,
                "total_latency_ms": total_elapsed_ms,
                "summary": summary
            })

        except Exception as e:
            err_msg = str(e)
            status_code = 429 if any(k in err_msg.lower() for k in ("429", "rate", "quota", "limit", "zerogpu")) else 500
            print(f"[Pipeline Stream Error]: {err_msg}")
            detail_msg = f"Cannot generate: Qwen model hit daily quota. {err_msg}" if status_code == 429 else err_msg
            yield _pack_sse("pipeline_error", {
                "error": err_msg,
                "status_code": status_code,
                "detail": detail_msg
            })

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

class BackdropChangeRequest(BaseModel):
    image_url: str
    color_hex: str = "#0055A5"

class RetouchApplyRequest(BaseModel):
    image_url: str
    color_hex: str = "#FAFAFA"
    skin_smooth_intensity: int = 0
    groom_beard_intensity: int = 0
    lip_tint_intensity: int = 0
    eye_brighten_intensity: int = 0
    teeth_whiten_intensity: int = 0

class IDFormatRequest(BaseModel):
    image_url: str
    format_id: str = "master"  # 'master' | '2x2' | 'passport' | '1x1' | '4r_sheet'
    sheet_layout: str = "combo"  # 'combo' | 'all_2x2' | 'all_passport' | 'all_1x1'
    name_tag_text: Optional[str] = None
    framing_mode: str = "chest"  # 'chest' | 'biometric'

@app.post("/api/retouch/backdrop")
async def change_backdrop_color(request: BackdropChangeRequest):
    try:
        pil_img = pipeline_service.load_image_from_source(request.image_url)
        composited_img, telemetry = pipeline_service.change_background_color(pil_img, request.color_hex)
        data_url = pipeline_service.image_to_base64_data_url(composited_img)

        return {
            "status": "success",
            "image_url": data_url,
            "color_hex": telemetry["color_hex"],
            "rgb": telemetry["rgb"],
            "latency_ms": telemetry["latency_ms"]
        }
    except Exception as e:
        print(f"[Retouch Backdrop Error]: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/retouch/apply")
async def apply_studio_retouch(request: RetouchApplyRequest):
    try:
        t0 = time.time()
        pil_img = pipeline_service.load_image_from_source(request.image_url)
        grooming_telemetry = None
        makeover_telemetry = None
        skin_telemetry = None
        backdrop_telemetry = None

        # 1. Apply clean-shaven beard & mustache grooming if requested
        if request.groom_beard_intensity > 0:
            pil_img, grooming_telemetry = pipeline_service.groom_facial_hair(
                pil_img,
                intensity=request.groom_beard_intensity
            )

        # 2. Apply cosmetic makeover (lip vibrancy, eye catchlight, teeth whitening) if requested
        if request.lip_tint_intensity > 0 or request.eye_brighten_intensity > 0 or request.teeth_whiten_intensity > 0:
            pil_img, makeover_telemetry = pipeline_service.apply_cosmetic_makeover(
                pil_img,
                lip_tint=request.lip_tint_intensity,
                eye_brighten=request.eye_brighten_intensity,
                teeth_whiten=request.teeth_whiten_intensity
            )

        # 3. Apply skin texture & pore smoothing if requested
        if request.skin_smooth_intensity > 0:
            pil_img, skin_telemetry = pipeline_service.smooth_skin_texture(
                pil_img, 
                intensity=request.skin_smooth_intensity
            )

        # 4. Apply background color composite if requested (or not default white)
        target_hex = request.color_hex.strip().upper()
        if target_hex != "#FAFAFA" and target_hex != "FAFAFA":
            pil_img, backdrop_telemetry = pipeline_service.change_background_color(
                pil_img, 
                color_hex=target_hex
            )

        data_url = pipeline_service.image_to_base64_data_url(pil_img)
        total_latency = int((time.time() - t0) * 1000)

        return {
            "status": "success",
            "image_url": data_url,
            "color_hex": target_hex,
            "skin_smooth_intensity": request.skin_smooth_intensity,
            "groom_beard_intensity": request.groom_beard_intensity,
            "lip_tint_intensity": request.lip_tint_intensity,
            "eye_brighten_intensity": request.eye_brighten_intensity,
            "teeth_whiten_intensity": request.teeth_whiten_intensity,
            "latency_ms": max(2, total_latency),
            "grooming_telemetry": grooming_telemetry,
            "makeover_telemetry": makeover_telemetry,
            "skin_telemetry": skin_telemetry,
            "backdrop_telemetry": backdrop_telemetry
        }
    except Exception as e:
        print(f"[Retouch Apply Error]: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/retouch/format")
async def format_philippine_id_card(request: IDFormatRequest):
    try:
        t0 = time.time()
        pil_img = pipeline_service.load_image_from_source(request.image_url)
        formatted_img, telemetry = pipeline_service.format_philippine_id(
            img=pil_img,
            format_id=request.format_id,
            layout=request.sheet_layout,
            name_tag=request.name_tag_text,
            framing_mode=request.framing_mode
        )
        data_url = pipeline_service.image_to_base64_data_url(formatted_img)
        return {
            "status": "success",
            "image_url": data_url,
            "telemetry": telemetry
        }
    except Exception as e:
        print(f"[Retouch Format Error]: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
