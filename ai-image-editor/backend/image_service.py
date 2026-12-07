import os
import io
import time
import base64
import json
import requests
import tempfile
from typing import Union
from PIL import Image
from gradio_client import Client

class ImageGenerationService:
    def __init__(self):
        self.client = None
        self.quota_exceeded = False
        self.quota_exceeded_time = 0.0
        self.quota_message = ""
        self.QUOTA_TTL = 3600.0  # 1 hour lock cache before re-testing

        try:
            print("Connecting to remote HuggingFace Space (prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast)...")
            hf_token = os.environ.get("HF_TOKEN")
            self.client = Client(
                "prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast",
                token=hf_token,
                httpx_kwargs={"timeout": 300.0}
            )
        except Exception as e:
            print(f"[ImageGenerationService] Remote Space connection deferred: {e}")

    def is_quota_locked(self) -> tuple[bool, str]:
        """Returns (is_locked, message). Auto-resets if QUOTA_TTL has expired."""
        if self.quota_exceeded:
            elapsed = time.time() - self.quota_exceeded_time
            if elapsed < self.QUOTA_TTL:
                remaining_min = int((self.QUOTA_TTL - elapsed) / 60)
                msg = (
                    f"Qwen model hit daily quota: Hugging Face ZeroGPU limit reached. "
                    f"Generative attire synthesis is paused (resets in ~{remaining_min}m)."
                )
                return True, msg
            else:
                self.reset_quota()
        return False, ""

    def mark_quota_exceeded(self, err_msg: str):
        """Locks the model in quota-exceeded state to prevent wasteful network requests."""
        self.quota_exceeded = True
        self.quota_exceeded_time = time.time()
        self.quota_message = err_msg
        print(f"[ImageGenerationService] Qwen daily quota lock engaged at {self.quota_exceeded_time}")

    def reset_quota(self):
        """Clears the quota lock state."""
        self.quota_exceeded = False
        self.quota_exceeded_time = 0.0
        self.quota_message = ""
        print("[ImageGenerationService] Qwen quota lock cleared.")

    def _get_client(self):
        if self.client is None:
            hf_token = os.environ.get("HF_TOKEN")
            self.client = Client(
                "prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast",
                token=hf_token,
                httpx_kwargs={"timeout": 300.0}
            )
        return self.client

    def download_image(self, url: str) -> str:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        temp_file.write(response.content)
        temp_file.close()
        return temp_file.name

    def generate(self, image_url: Union[str, Image.Image] = None, lora_id: str = "Studio-DeLight", prompt: str = "", image_input: Union[str, Image.Image] = None) -> str:
        # 1. Fast short-circuit if Qwen daily quota was already hit
        locked, lock_msg = self.is_quota_locked()
        if locked:
            print(f"[ImageGenerationService] Short-circuiting generation request: {lock_msg}")
            raise RuntimeError(f"Cannot generate: Qwen model hit daily quota. {lock_msg}")

        target_input = image_input if image_input is not None else image_url
        if target_input is None:
            raise ValueError("No image input provided to generate")

        local_temp_file = None
        try:
            if isinstance(target_input, Image.Image):
                buf = io.BytesIO()
                target_input.save(buf, format="JPEG", quality=95)
                b64_str = base64.b64encode(buf.getvalue()).decode("utf-8")
                b64_uri = f"data:image/jpeg;base64,{b64_str}"
            elif isinstance(target_input, str) and target_input.startswith("data:image"):
                b64_uri = target_input
            elif isinstance(target_input, str) and (target_input.startswith("http://") or target_input.startswith("https://")):
                print("Downloading source image locally...")
                local_temp_file = self.download_image(target_input)
                with open(local_temp_file, "rb") as f:
                    b64_str = base64.b64encode(f.read()).decode("utf-8")
                ext = os.path.splitext(local_temp_file)[1].lower()
                mime = "image/png" if ext == ".png" else "image/jpeg"
                b64_uri = f"data:{mime};base64,{b64_str}"
            elif isinstance(target_input, str) and os.path.exists(target_input):
                with open(target_input, "rb") as f:
                    b64_str = base64.b64encode(f.read()).decode("utf-8")
                ext = os.path.splitext(target_input)[1].lower()
                mime = "image/png" if ext == ".png" else "image/jpeg"
                b64_uri = f"data:{mime};base64,{b64_str}"
            else:
                raise ValueError(f"Unsupported image input type: {type(target_input)}")

            images_b64_json = json.dumps([b64_uri])
        except Exception as e:
            print(f"Error encoding image to base64: {str(e)}")
            if local_temp_file and os.path.exists(local_temp_file):
                os.remove(local_temp_file)
            raise e

        try:
            print(f"Processing cloud API generation using command: '{prompt}' and LoRA: {lora_id}")
            client = self._get_client()
            result = client.predict(
                images_b64_json,                           # images_b64_json (Textbox)
                prompt,                                    # prompt (Textbox)
                lora_id,                                   # lora_adapter (Dropdown)
                0,                                         # seed (Slider)
                True,                                      # randomize_seed (Checkbox)
                1.0,                                       # guidance_scale (Slider)
                4,                                         # steps (Slider)
                api_name="/edit_image"
            )
            print("Received response from remote Gradio Space.")
            img_val = None
            if isinstance(result, dict):
                img_val = result.get("image") or result.get("output_image") or result.get("url") or result.get("path") or result.get("value")
            elif isinstance(result, (list, tuple)) and len(result) > 0:
                item = result[0]
                if isinstance(item, dict):
                    img_val = item.get("image") or item.get("output_image") or item.get("url") or item.get("path") or item.get("value")
                else:
                    img_val = item
            elif isinstance(result, str):
                img_val = result

            if isinstance(img_val, dict):
                img_val = img_val.get("path") or img_val.get("url") or img_val.get("image") or img_val.get("value")

            if not img_val:
                raise Exception(f"Unable to extract image from response: {result}")

            if isinstance(img_val, str) and img_val.startswith("data:image"):
                _, b64_str = img_val.split(",", 1)
                img_bytes = base64.b64decode(b64_str)
                out_temp = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
                out_temp.write(img_bytes)
                out_temp.close()
                return out_temp.name
            elif isinstance(img_val, str) and (img_val.startswith("http://") or img_val.startswith("https://")):
                return self.download_image(img_val)
            elif isinstance(img_val, str) and os.path.exists(img_val):
                return img_val
            else:
                raise Exception(f"Unexpected image format in result: {type(img_val)}")
        except Exception as e:
            err_str = str(e)
            if any(k in err_str.lower() for k in ("zerogpu", "runs limit", "exceeded your zerogpu", "quota", "rate limit", "gpu limit", "429")):
                self.mark_quota_exceeded(err_str)
                print(f"[ImageGenerationService] Quota limit detected. Lock active: {err_str}")
                raise RuntimeError(f"Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached.")
            print(f"Cloud generation error: {err_str}")
            raise e
        finally:
            if local_temp_file and os.path.exists(local_temp_file):
                os.remove(local_temp_file)

image_service = ImageGenerationService()

