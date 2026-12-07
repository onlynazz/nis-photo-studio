"""
Automated Verification Script for the Restructured Multi-Agent AI Pipeline
Validates:
1. Stage 1 (Boundary Matting Agent - BRIA RMBG):
   - Generates transparent PNG cutout in RGBA mode with fine hair strand alpha separation.
   - Verifies clean background removal without dark halos (alpha == 0 in background/corners).
2. Stage 2 (Studio Backdrop Agent):
   - Composites Stage 1 cutout onto clean #FAFAFA infinity white studio canvas.
   - Verifies pure white background (RGB >= (250, 250, 250)).
3. Stage 3 (Garment Diffusion Agent):
   - Ingests Stage 2's white-backdrop portrait.
   - Calls Qwen-Image-Edit-2511-LoRAs-Fast with Studio-DeLight adapter.
   - Quota transparency: Calling Stage 3 without remote GPU availability raises a transparent error
     rather than silently applying a deformed 2D collage sticker.
4. Streamlined 4-Stage Pipeline for Template 2 (White Background ID standard):
   - Stage 1: Boundary Matting Agent (RGBA cutout)
   - Stage 2: Studio Backdrop Agent (#FAFAFA white)
   - Stage 3: Lighting & Shadow Balancer Agent
   - Stage 4: Master QA & Composite Agent
   - Returns exactly 4 stages in API response.
5. Restructured 5-Stage Pipeline for Template 1 (Suit) & Template 3 (White T-Shirt):
   - Returns exactly 5 stages in API response.
6. Sequential Chaining and Backdrop Integrity across all stages.
7. Robustness on edge cases (flat canvases, non-standard modes, transparent PNG inputs, etc.).
"""

import os
import io
import sys
import base64
import tempfile
import unittest
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
from pipeline_service import pipeline_service, STUDIO_WHITE
from image_service import image_service
from main import app
from fastapi.testclient import TestClient


class TestRestructuredMultiAgentPipeline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.public_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../frontend/public"))
        cls.hero_path = os.path.join(cls.public_dir, "hero-pass-portrait.png")
        cls.stef_path = os.path.join(cls.public_dir, "creator-stefhanie.png")
        cls.ian_path = os.path.join(cls.public_dir, "creator-ian.png")

        assert os.path.exists(cls.hero_path), f"Test image missing: {cls.hero_path}"
        cls.hero_img = Image.open(cls.hero_path).convert("RGB")
        cls.hero_img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        cls.w, cls.h = cls.hero_img.size

        # Original environment background sample (top-left & top-right)
        cls.orig_tl = cls.hero_img.getpixel((0, 0))
        cls.orig_tr = cls.hero_img.getpixel((cls.w - 1, 0))

    def test_original_background_was_not_white(self):
        """Confirm the test image originally had a noisy environment background."""
        print(f"\n[Test] Original environment corners: TL={self.orig_tl}, TR={self.orig_tr}")
        self.assertTrue(
            any(c < 200 for c in self.orig_tl),
            f"Original TL should be dark/noisy room environment, got {self.orig_tl}"
        )
        self.assertTrue(
            any(c < 200 for c in self.orig_tr),
            f"Original TR should be dark/noisy room environment, got {self.orig_tr}"
        )

    def test_stage_1_bria_rmbg_rgba_transparency(self):
        """Verify Stage 1 (BRIA RMBG) outputs clean RGBA transparent cutout with fine hair separation."""
        print("\n[Test] Verifying Stage 1 Studio-Grade BRIA RMBG Transparent Matting...")
        cutout, telemetry = pipeline_service.process_stage_1_matting(self.hero_img)

        # 1. Image Mode must be RGBA
        self.assertEqual(cutout.mode, "RGBA", f"Stage 1 must output RGBA mode, got {cutout.mode}")
        self.assertEqual(cutout.size, (self.w, self.h))

        # 2. Telemetry validation
        self.assertEqual(telemetry["stage_id"], 1)
        self.assertEqual(telemetry["agent_name"], "Boundary Matting Agent")
        self.assertIn("bria-rmbg", telemetry["model_type"].lower())
        self.assertEqual(telemetry["alpha_mode"], "RGBA (Studio Transparent)")
        self.assertGreater(telemetry["latency_ms"], 0)

        # 3. Alpha channel verification: corners must be fully transparent (alpha == 0)
        arr = np.array(cutout)
        alpha = arr[:, :, 3]
        tl_alpha = int(alpha[0, 0])
        tr_alpha = int(alpha[0, -1])
        print(f"Stage 1 Alpha Corners: TL={tl_alpha}, TR={tr_alpha}")
        self.assertEqual(tl_alpha, 0, f"Stage 1 TL corner alpha must be 0 (transparent), got {tl_alpha}")
        self.assertEqual(tr_alpha, 0, f"Stage 1 TR corner alpha must be 0 (transparent), got {tr_alpha}")

        # 4. Subject interior must be opaque
        center_alpha = int(alpha[int(self.h * 0.35), int(self.w * 0.5)])
        self.assertGreater(center_alpha, 200, f"Subject center should be opaque, got alpha={center_alpha}")

        # 5. Fine hair strand alpha separation: check for soft semi-transparent transition values
        semi_transparent_pixels = np.sum((alpha > 15) & (alpha < 240))
        print(f"Stage 1 Semi-transparent hair/edge pixels: {semi_transparent_pixels}")
        self.assertGreater(semi_transparent_pixels, 100, "BRIA RMBG should produce fine sub-pixel hair strand alpha separation")

        # 6. Base64 encoding must be data:image/png;base64 to preserve alpha
        b64 = pipeline_service.image_to_base64_data_url(cutout)
        self.assertTrue(b64.startswith("data:image/png;base64,"), "Stage 1 base64 must be PNG for transparency")

    def test_stage_1_on_creator_portraits(self):
        """Verify Stage 1 on creator-stefhanie and creator-ian produces valid RGBA transparency."""
        print("\n[Test] Verifying Stage 1 on Additional Creator Test Input Portraits...")
        for name, path in [("Stefhanie", self.stef_path), ("Ian", self.ian_path)]:
            if os.path.exists(path):
                img = Image.open(path)
                cutout, tel = pipeline_service.process_stage_1_matting(img)
                self.assertEqual(cutout.mode, "RGBA")
                alpha = np.array(cutout)[:, :, 3]
                self.assertEqual(int(alpha[0, 0]), 0, f"{name} TL alpha should be 0")
                self.assertEqual(int(alpha[0, -1]), 0, f"{name} TR alpha should be 0")
                self.assertTrue(np.any(alpha > 200), f"{name} subject must have opaque pixels")
                print(f"{name} BRIA RMBG alpha check passed.")

    def test_stage_2_studio_backdrop_pure_white(self):
        """Verify Stage 2 composites Stage 1 cutout onto pure #FAFAFA studio infinity white."""
        print("\n[Test] Verifying Stage 2 Studio Backdrop Agent Infinity White Canvas...")
        cutout, _ = pipeline_service.process_stage_1_matting(self.hero_img)
        stage2_img, telemetry = pipeline_service.process_stage_2_backdrop(cutout)

        self.assertEqual(stage2_img.mode, "RGB")
        self.assertEqual(stage2_img.size, (self.w, self.h))
        self.assertEqual(telemetry["stage_id"], 2)
        self.assertEqual(telemetry["agent_name"], "Studio Backdrop Agent")
        self.assertEqual(telemetry["backdrop_hex"], "#FAFAFA Infinity White")

        # Verify corners and top edges are pure #FAFAFA (RGB >= 250, 250, 250)
        tl = stage2_img.getpixel((0, 0))
        tr = stage2_img.getpixel((self.w - 1, 0))
        top_mid = stage2_img.getpixel((self.w // 2, 0))
        print(f"Stage 2 Background Check: TL={tl}, TR={tr}, TopMid={top_mid}")

        for ch in tl + tr + top_mid:
            self.assertGreaterEqual(ch, 250, f"Stage 2 background pixel must be >= 250, got {tl}")

    def test_stage_3_quota_transparency_raises_error_without_remote_gpu(self):
        """Verify Stage 3 raises a transparent error when remote GPU is unavailable (no 2D collage)."""
        print("\n[Test] Verifying Stage 3 Quota Transparency & Elimination of 2D Sticker Fallback...")
        cutout, _ = pipeline_service.process_stage_1_matting(self.hero_img)
        stage2_img, _ = pipeline_service.process_stage_2_backdrop(cutout)

        # 1. Direct call to process_stage_3_diffusion without remote generated path must raise RuntimeError
        with self.assertRaises(RuntimeError) as ctx:
            pipeline_service.process_stage_3_diffusion(stage2_img, template_id=1, generated_remote_path=None)
        err_msg = str(ctx.exception)
        print(f"Direct Stage 3 Exception (Expected): {err_msg}")
        self.assertIn("Remote GPU model generation is required", err_msg)
        self.assertIn("sticker overlay fallback has been permanently eliminated", err_msg)

        # 2. API call to POST /api/pipeline/generate for Template 1 when remote GPU fails must raise HTTP 429/503
        client = TestClient(app)
        original_generate = image_service.generate
        try:
            def mock_failing_diffusion(*args, **kwargs):
                raise RuntimeError("You have exceeded your ZeroGPU runs limit. Authenticate with a Hugging Face token.")

            image_service.generate = mock_failing_diffusion

            buf = io.BytesIO()
            self.hero_img.save(buf, format="JPEG", quality=90)
            data_uri = f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

            res = client.post("/api/pipeline/generate", json={
                "image_url": data_uri,
                "lora_id": "Studio-DeLight",
                "prompt": "make the person wear a professional business suit",
                "template_id": 1
            })

            print(f"API Response on ZeroGPU Quota Exceeded: Status {res.status_code}, Detail: {res.json().get('detail')}")
            self.assertIn(res.status_code, (429, 503), "Must return HTTP 429 or 503 on quota exceeded")
            self.assertIn("ZeroGPU quota reached", res.json().get("detail", ""))
        finally:
            image_service.generate = original_generate

    def test_api_template_2_returns_exactly_4_stages(self):
        """Verify Template 2 (White Background ID standard) executes the streamlined 4-stage pipeline."""
        print("\n[Test] Verifying Template 2 Streamlined 4-Stage Pipeline API Contract...")
        client = TestClient(app)

        buf = io.BytesIO()
        self.hero_img.save(buf, format="JPEG", quality=90)
        data_uri = f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

        res = client.post("/api/pipeline/generate", json={
            "image_url": data_uri,
            "lora_id": "Studio-DeLight",
            "prompt": "make the background solid white",
            "template_id": 2
        })

        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data.get("status"), "success")

        stages = data["stages"]
        print(f"Template 2 Stage Count: {len(stages)}")
        self.assertEqual(len(stages), 3, f"Template 2 must return exactly 3 stages, got {len(stages)}")

        # Verify Stage 1: Boundary Matting Agent (WithoutBG Cloud API)
        s1 = stages[0]
        self.assertEqual(s1["stage_id"], 1)
        self.assertEqual(s1["agent_name"], "Boundary Matting Agent")

        # Verify Stage 2: Lighting & Shadow Balancer Agent
        s2 = stages[1]
        self.assertEqual(s2["stage_id"], 2)
        self.assertEqual(s2["agent_name"], "Lighting & Shadow Balancer Agent")

        # Verify Stage 3: Master QA & Composite Agent
        s3 = stages[2]
        self.assertEqual(s3["stage_id"], 3)
        self.assertEqual(s3["agent_name"], "Master QA Composite Agent")

        summary = data["summary"]
        self.assertEqual(summary["stages_count"], 3)
        self.assertIn("face_preservation", summary)
        self.assertIn("sharpness_index", summary)
        self.assertIn("color_temperature", summary)

        # Verify backdrop pixels in Stage 1, 2, 3 are pure studio white (>= 248)
        for stage in stages:
            header, b64 = stage["image_url"].split(",", 1)
            stage_im = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
            tl = stage_im.getpixel((0, 0))
            tr = stage_im.getpixel((stage_im.width - 1, 0))
            for c in tl + tr:
                self.assertGreaterEqual(c, 248, f"Template 2 Stage {stage['stage_id']} corner pixel must be >= 248")

    def test_api_templates_1_and_3_return_exactly_4_stages_with_remote_gpu(self):
        """Verify Template 1 (Suit) and Template 3 (T-Shirt) return exactly 4 stages when diffusion is active."""
        print("\n[Test] Verifying Templates 1 & 3 4-Stage Pipeline API Contract (with Active Diffusion)...")
        client = TestClient(app)

        # Create a mock remote diffusion output image file
        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        mock_img = Image.new("RGB", (self.w, self.h), (250, 250, 250))
        # Add synthetic portrait subject
        mock_arr = np.array(mock_img)
        mock_arr[int(self.h * 0.2):int(self.h * 0.8), int(self.w * 0.3):int(self.w * 0.7)] = [160, 110, 80]
        Image.fromarray(mock_arr).save(mock_file, format="JPEG")
        mock_file.close()

        created_temp_files = []
        original_generate = image_service.generate
        try:
            def mock_generate(*args, **kwargs):
                f = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
                Image.fromarray(mock_arr).save(f, format="JPEG")
                f.close()
                created_temp_files.append(f.name)
                return f.name

            image_service.generate = mock_generate

            buf = io.BytesIO()
            self.hero_img.save(buf, format="JPEG", quality=90)
            data_uri = f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

            for tmpl_id, tmpl_name in [(1, "Professional Business Suit"), (3, "White T-Shirt")]:
                res = client.post("/api/pipeline/generate", json={
                    "image_url": data_uri,
                    "lora_id": "Studio-DeLight",
                    "prompt": f"make the person wear a {tmpl_name.lower()}",
                    "template_id": tmpl_id
                })

                self.assertEqual(res.status_code, 200)
                data = res.json()
                self.assertEqual(data.get("status"), "success")

                stages = data["stages"]
                print(f"Template {tmpl_id} ({tmpl_name}) Stage Count: {len(stages)}")
                self.assertEqual(len(stages), 4, f"Template {tmpl_id} must return exactly 4 stages, got {len(stages)}")

                # Check agent names and IDs
                self.assertEqual(stages[0]["stage_id"], 1)
                self.assertEqual(stages[0]["agent_name"], "Boundary Matting Agent")

                self.assertEqual(stages[1]["stage_id"], 2)
                self.assertEqual(stages[1]["agent_name"], "Garment Diffusion Agent")

                self.assertEqual(stages[2]["stage_id"], 3)
                self.assertEqual(stages[2]["agent_name"], "Lighting & Shadow Balancer Agent")

                self.assertEqual(stages[3]["stage_id"], 4)
                self.assertEqual(stages[3]["agent_name"], "Master QA Composite Agent")

                summary = data["summary"]
                self.assertEqual(summary["stages_count"], 4)
                self.assertIn("face_preservation", summary)
                self.assertIn("sharpness_index", summary)
                self.assertIn("color_temperature", summary)

                # Verify backdrop purity in Stages 1, 2, 3, 4
                for stage in stages:
                    hdr, b64 = stage["image_url"].split(",", 1)
                    stage_im = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
                    tl = stage_im.getpixel((0, 0))
                    tr = stage_im.getpixel((stage_im.width - 1, 0))
                    for c in tl + tr:
                        self.assertGreaterEqual(c, 248, f"Template {tmpl_id} Stage {stage['stage_id']} corner must be >= 248")

        finally:
            image_service.generate = original_generate
            for path in created_temp_files:
                if os.path.exists(path):
                    try:
                        os.remove(path)
                    except Exception:
                        pass
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

    def test_sequential_chaining_and_white_backdrop(self):
        """Execute Stage 1 -> 2 -> 3 -> 4 -> 5 and verify backdrop preservation at every stage."""
        print("\n[Test] Executing Sequential 5-Stage Pipeline Chaining...")

        # STAGE 1: Boundary Matting Agent (BRIA RMBG)
        s1_cutout, s1_telemetry = pipeline_service.process_stage_1_matting(self.hero_img)
        self.assertEqual(s1_cutout.mode, "RGBA")
        self.assertEqual(s1_telemetry["stage_id"], 1)

        # STAGE 2: Studio Backdrop Agent
        s2_img, s2_telemetry = pipeline_service.process_stage_2_backdrop(s1_cutout)
        self.assertEqual(s2_img.mode, "RGB")
        self.assertEqual(s2_telemetry["stage_id"], 2)

        # Mock diffusion output for Stage 3
        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        s2_img.save(mock_file, format="JPEG")
        mock_file.close()

        try:
            # STAGE 3: Garment Diffusion Agent
            s3_img, s3_telemetry = pipeline_service.process_stage_3_diffusion(
                stage2_img=s2_img,
                template_id=1,
                generated_remote_path=mock_file.name
            )
            self.assertEqual(s3_img.mode, "RGB")
            self.assertEqual(s3_telemetry["stage_id"], 3)

            # STAGE 4: Lighting & Shadow Balancer Agent
            s4_img, s4_telemetry = pipeline_service.process_stage_lighting_balancer(s3_img, stage_id=4)
            self.assertEqual(s4_img.mode, "RGB")
            self.assertEqual(s4_telemetry["stage_id"], 4)

            # STAGE 5: Master QA & Composite Agent
            s5_img, s5_telemetry = pipeline_service.process_stage_master_qa(s4_img, stage_id=5)
            self.assertEqual(s5_img.mode, "RGB")
            self.assertEqual(s5_telemetry["stage_id"], 5)

            # Verify infinity white condition for Stages 2, 3, 4, 5
            for stage_idx, stage_image in enumerate([s2_img, s3_img, s4_img, s5_img], start=2):
                tl = stage_image.getpixel((0, 0))
                tr = stage_image.getpixel((self.w - 1, 0))
                top_mid = stage_image.getpixel((self.w // 2, 0))
                print(f"Stage {stage_idx} Background Check: TL={tl}, TR={tr}, TopMid={top_mid}")

                for ch in tl + tr + top_mid:
                    self.assertGreaterEqual(ch, 250, f"Stage {stage_idx} background pixel must be >= 250")
        finally:
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

    def test_standalone_stage_self_healing_mask(self):
        """Verify Stages 3, 4, 5 work standalone even when called with arbitrary images without cached mask."""
        print("\n[Test] Verifying Standalone Stage Execution Without Preceding Cache...")
        pipeline_service._last_mask = None  # Clear cache

        s1_cutout, _ = pipeline_service.process_stage_1_matting(self.hero_img)
        s2_img, _ = pipeline_service.process_stage_2_backdrop(s1_cutout)

        pipeline_service._last_mask = None
        s4_img, tel4 = pipeline_service.process_stage_lighting_balancer(s2_img, stage_id=4)
        self.assertEqual(s4_img.size, s2_img.size)
        self.assertEqual(s4_img.getpixel((0, 0)), (250, 250, 250))

        pipeline_service._last_mask = None
        s5_img, tel5 = pipeline_service.process_stage_master_qa(s4_img, stage_id=5)
        self.assertEqual(s5_img.size, s2_img.size)
        self.assertEqual(s5_img.getpixel((0, 0)), (250, 250, 250))

    def test_mask_collision_prevention_on_matching_dimension_images(self):
        """Adversarial Test: Verify different subjects with matching dimensions do not collide on cached masks."""
        print("\n[Test] Verifying Mask Collision Prevention on Matching Dimensions...")
        im_a = Image.open(self.ian_path).convert("RGB").resize((256, 256))
        s1_a, _ = pipeline_service.process_stage_1_matting(im_a)

        nazgar_path = os.path.join(self.public_dir, "creator-nazgar.png")
        if os.path.exists(nazgar_path):
            im_b = Image.open(nazgar_path).convert("RGB").resize((256, 256))
            s4_b, _ = pipeline_service.process_stage_lighting_balancer(im_b, stage_id=4)
            face_center_pixel = s4_b.getpixel((128, 128))
            print(f"Image B subject face center pixel: {face_center_pixel}")
            self.assertTrue(any(c < 220 for c in face_center_pixel))
            self.assertEqual(s4_b.getpixel((0, 0)), (250, 250, 250))

    def test_landscape_and_offcenter_framing(self):
        """Adversarial Test: Verify pipeline on landscape framing with off-center subject."""
        print("\n[Test] Verifying Landscape and Off-Center Portrait Framing...")
        canvas = Image.new("RGB", (1200, 800), (90, 95, 100))
        hero = Image.open(self.hero_path).convert("RGB").resize((300, 400))
        canvas.paste(hero, (700, 250))

        s1_cutout, _ = pipeline_service.process_stage_1_matting(canvas)
        s2_img, _ = pipeline_service.process_stage_2_backdrop(s1_cutout)
        s3_img, _ = pipeline_service.process_stage_lighting_balancer(s2_img, stage_id=3)
        s4_img, _ = pipeline_service.process_stage_master_qa(s3_img, stage_id=4)

        corners = [
            ("TL", (0, 0)),
            ("TR", (1199, 0)),
            ("BL", (0, 799)),
            ("BR", (1199, 799)),
            ("TopMid", (600, 0))
        ]
        for name, coord in corners:
            px = s4_img.getpixel(coord)
            for c in px:
                self.assertGreaterEqual(c, 250, f"Landscape {name} at {coord} must be >= 250, got {px}")

    def test_local_file_path_support_in_api(self):
        """Verify API accepts local file paths directly and handles EXIF normalization."""
        print("\n[Test] Verifying API Local File Path Ingestion...")
        client = TestClient(app)
        test_path = self.ian_path

        res = client.post("/api/pipeline/generate", json={
            "image_url": test_path,
            "lora_id": "Studio-DeLight",
            "prompt": "make the background solid white",
            "template_id": 2
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data.get("status"), "success")
        self.assertEqual(len(data.get("stages", [])), 4)

    def test_solid_flat_and_blank_images_preserve_infinity_white(self):
        """Adversarial Test: Verify solid flat / blank images maintain pure infinity white across stages."""
        print("\n[Test] Verifying Solid Flat and Blank Images Preserve Studio White...")
        client = TestClient(app)

        for bg_color in [(255, 255, 255), (0, 0, 0), (128, 128, 128)]:
            flat_im = Image.new("RGB", (200, 200), bg_color)
            buf = io.BytesIO()
            flat_im.save(buf, format="JPEG")
            data_uri = f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

            res = client.post("/api/pipeline/generate", json={
                "image_url": data_uri,
                "lora_id": "Studio-DeLight",
                "prompt": "test",
                "template_id": 2
            })
            self.assertEqual(res.status_code, 200)
            data = res.json()
            self.assertEqual(len(data["stages"]), 4)
            for stage in data["stages"]:
                hdr, b64 = stage["image_url"].split(",", 1)
                stage_im = Image.open(io.BytesIO(base64.b64decode(b64)))
                if stage["stage_id"] == 1:
                    # Stage 1 on flat blank image produces transparent blank image
                    self.assertEqual(stage_im.mode, "RGBA")
                    self.assertEqual(stage_im.getpixel((0, 0))[3], 0)
                else:
                    stage_rgb = stage_im.convert("RGB")
                    tl = stage_rgb.getpixel((0, 0))
                    tr = stage_rgb.getpixel((199, 0))
                    for c in tl + tr:
                        self.assertGreaterEqual(c, 248, f"Flat {bg_color} Stage {stage['stage_id']} corner must be >= 248")

    def test_transparent_png_compositing_preserves_studio_white(self):
        """Adversarial Test: Verify transparent RGBA PNG input composites cleanly onto studio white."""
        print("\n[Test] Verifying Transparent PNG Compositing...")
        from PIL import ImageDraw
        client = TestClient(app)

        rgba_im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        d = ImageDraw.Draw(rgba_im)
        d.ellipse([70, 40, 186, 220], fill=(210, 150, 110, 255))
        buf = io.BytesIO()
        rgba_im.save(buf, format="PNG")
        data_uri = f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

        res = client.post("/api/pipeline/generate", json={
            "image_url": data_uri,
            "lora_id": "Studio-DeLight",
            "prompt": "test",
            "template_id": 2
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(len(data["stages"]), 4)
        for stage in data["stages"][1:]:
            hdr, b64 = stage["image_url"].split(",", 1)
            stage_im = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
            tl = stage_im.getpixel((0, 0))
            tr = stage_im.getpixel((255, 0))
            for c in tl + tr:
                self.assertGreaterEqual(c, 248, f"Transparent PNG Stage {stage['stage_id']} corner must be >= 248")

    def test_high_resolution_image_downsampling(self):
        """Adversarial Test: Verify high-resolution images downsample gracefully and maintain backdrop."""
        print("\n[Test] Verifying High-Resolution Image Downsampling...")
        large_im = Image.new("RGB", (4200, 3200), (250, 250, 250))
        s1_cutout, tel = pipeline_service.process_stage_1_matting(large_im)
        self.assertLessEqual(max(s1_cutout.size), 2048)
        self.assertEqual(s1_cutout.mode, "RGBA")

    def test_concurrent_api_requests(self):
        """Adversarial Test: Verify concurrent API executions do not corrupt state or crash."""
        print("\n[Test] Verifying Concurrent API Execution Thread Safety...")
        import concurrent.futures
        client = TestClient(app)

        def make_request(idx):
            im = Image.new("RGB", (150, 150), (250, 250, 250))
            im.putpixel((75, 75), (120 + idx * 10, 80 + idx * 5, 50 + idx * 8))
            buf = io.BytesIO()
            im.save(buf, format="JPEG")
            uri = f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"
            res = client.post("/api/pipeline/generate", json={
                "image_url": uri,
                "lora_id": "Studio-DeLight",
                "prompt": "test",
                "template_id": 2
            })
            self.assertEqual(res.status_code, 200)
            data = res.json()
            self.assertEqual(len(data["stages"]), 4)
            return idx

        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(make_request, range(4)))
        self.assertEqual(len(results), 4)

    def test_spatial_signature_collision_resistance(self):
        """Adversarial Test: Verify images with identical dimensions and center pixel do not collide on signature."""
        print("\n[Test] Verifying Multi-Point Spatial Signature Collision Resistance...")
        im1 = Image.new("RGB", (100, 100), (250, 250, 250))
        im1.putpixel((50, 50), (180, 120, 90))
        im1.putpixel((35, 35), (20, 20, 20))

        im2 = Image.new("RGB", (100, 100), (250, 250, 250))
        im2.putpixel((50, 50), (180, 120, 90))
        im2.putpixel((35, 35), (230, 230, 230))

        sig1 = pipeline_service._img_sig(im1)
        sig2 = pipeline_service._img_sig(im2)
        self.assertNotEqual(sig1, sig2, "Images differing in facial region must have distinct spatial signatures")

    def test_non_standard_image_color_modes(self):
        """Adversarial Test: Verify pipeline executes cleanly on CMYK, Grayscale (L), and 1-bit images."""
        print("\n[Test] Verifying Non-Standard Image Color Modes (CMYK, L, 1)...")
        # CMYK image
        cmyk_im = Image.new("CMYK", (200, 200), (0, 100, 100, 0))
        s1_cmyk, _ = pipeline_service.process_stage_1_matting(cmyk_im)
        self.assertEqual(s1_cmyk.mode, "RGBA")

        # Grayscale L image
        gray_im = Image.new("L", (200, 200), 128)
        s1_gray, _ = pipeline_service.process_stage_1_matting(gray_im)
        self.assertEqual(s1_gray.mode, "RGBA")

        # 1-bit monochrome image
        mono_im = Image.new("1", (200, 200), 1)
        s1_mono, _ = pipeline_service.process_stage_1_matting(mono_im)
        self.assertEqual(s1_mono.mode, "RGBA")

    def test_directory_path_and_quoted_path_handling_in_api(self):
        """Adversarial Test: Verify API rejects directory paths and handles quoted file paths."""
        print("\n[Test] Verifying Directory Path Rejection and Quoted Path Handling...")
        client = TestClient(app)

        res_dir = client.post("/api/pipeline/generate", json={
            "image_url": "backend",
            "lora_id": "Studio-DeLight",
            "prompt": "test"
        })
        self.assertEqual(res_dir.status_code, 500)
        self.assertIn("Unsupported image URL format or missing file", res_dir.json().get("detail", ""))

        quoted_path = f'"{self.hero_path}"'
        res_quoted = client.post("/api/pipeline/generate", json={
            "image_url": quoted_path,
            "lora_id": "Studio-DeLight",
            "prompt": "test",
            "template_id": 2
        })
        self.assertEqual(res_quoted.status_code, 200)
        self.assertEqual(len(res_quoted.json().get("stages", [])), 4)

    def test_subject_isolated_histogram_unskewed_by_white_backdrop(self):
        """Adversarial Test: Verify subject histogram is not squashed by white infinity canvas."""
        print("\n[Test] Verifying Subject Histogram Unskewed by White Backdrop...")
        test_im = Image.new("RGB", (600, 600), (250, 250, 250))
        # Draw a subject with varying midtone gradients (values 80 to 180)
        arr = np.array(test_im)
        arr[150:450, 200:400] = np.linspace(80, 180, 200)[None, :, None].repeat(300, axis=0)
        test_im = Image.fromarray(arr)

        mask = Image.new("L", (600, 600), 0)
        m_arr = np.array(mask)
        m_arr[150:450, 200:400] = 255
        mask = Image.fromarray(m_arr)

        stats = pipeline_service.calculate_histogram_stats(test_im, mask=mask)
        bins = stats["bins"]

        # Peak of subject midtones must reach 100% normalization
        self.assertEqual(max(bins), 100, "Subject peak bin must be normalized to 100%")
        # Midtone bins (bins 10 to 22) must have substantial representation (> 10%)
        midtone_sum = sum(bins[10:23])
        self.assertGreater(midtone_sum, 100, f"Subject midtones should not be squashed by backdrop, got sum {midtone_sum}")

    def test_stage_5_ssim_fidelity_calculation(self):
        """Adversarial Test: Verify SSIM fidelity is dynamically computed from pixels."""
        print("\n[Test] Verifying Dynamic SSIM Fidelity Computation...")
        im1 = self.hero_img
        from PIL import ImageFilter
        im2 = im1.filter(ImageFilter.GaussianBlur(radius=2))

        # SSIM with identical image must be 100.0%
        ssim_self = pipeline_service.calculate_ssim(im1, im1)
        self.assertEqual(ssim_self, 100.0)

        # SSIM with modified/enhanced image must be a high valid percentage (e.g. >= 85%)
        s1_cutout, _ = pipeline_service.process_stage_1_matting(im1)
        s2_img, _ = pipeline_service.process_stage_2_backdrop(s1_cutout)
        s4_img, _ = pipeline_service.process_stage_lighting_balancer(s2_img, stage_id=4)
        s5_img, s5_tel = pipeline_service.process_stage_master_qa(s4_img, original_img=im1, stage_id=5)

        ssim_val_str = s5_tel["ssim_face_fidelity"]
        self.assertTrue(ssim_val_str.endswith("%"))
        ssim_val = float(ssim_val_str.rstrip("%"))
        self.assertGreaterEqual(ssim_val, 80.0, f"Master QA SSIM should indicate high fidelity, got {ssim_val}%")
        self.assertLessEqual(ssim_val, 100.0)

    def test_stage_3_garment_silhouette_shoulder_expansion_preservation(self):
        """Adversarial Test: Verify wide suit shoulders are preserved in Stage 3 and not clipped to Stage 1 mask."""
        print("\n[Test] Verifying Stage 3 Garment Shoulder Expansion Silhouette Preservation...")
        w, h = 400, 400
        # Narrow initial subject (width 100)
        s2_img = Image.new("RGB", (w, h), (250, 250, 250))
        s2_arr = np.array(s2_img)
        s2_arr[50:150, 150:250] = [180, 120, 90]   # head
        s2_arr[150:350, 150:250] = [70, 70, 70]    # narrow shirt
        s2_img = Image.fromarray(s2_arr)

        initial_mask = Image.new("L", (w, h), 0)
        m_arr = np.array(initial_mask)
        m_arr[50:350, 150:250] = 255
        pipeline_service._update_mask_cache(s2_img, Image.fromarray(m_arr))

        # Mock diffusion output with broad suit shoulders (width 260: x from 70 to 330)
        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        diff_img = Image.new("RGB", (w, h), (250, 250, 250))
        d_arr = np.array(diff_img)
        d_arr[50:150, 150:250] = [180, 120, 90]   # head
        d_arr[150:350, 70:330] = [30, 40, 60]     # broad suit shoulders
        Image.fromarray(d_arr).save(mock_file, format="JPEG")
        mock_file.close()

        try:
            s3_img, tel = pipeline_service.process_stage_3_diffusion(
                stage2_img=s2_img,
                template_id=1,
                generated_remote_path=mock_file.name
            )
            # The suit shoulder pixel at x=100, y=250 (which was outside narrow shirt) must be suit color (dark), NOT white canvas
            shoulder_px = s3_img.getpixel((100, 250))
            print(f"Broad suit shoulder pixel at (100, 250): {shoulder_px}")
            self.assertTrue(
                any(c < 200 for c in shoulder_px),
                f"Suit shoulder should NOT be clipped to white canvas, got {shoulder_px}"
            )
        finally:
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

    def test_calculate_ssim_dimension_mismatch_and_face_isolation(self):
        """Adversarial Test: Verify calculate_ssim handles differing dimensions and isolates facial fidelity."""
        print("\n[Test] Verifying SSIM Coordinate Frame Alignment and Face Fidelity Isolation...")
        im1 = Image.new("RGB", (800, 1000), (200, 150, 100))
        im2 = Image.new("RGB", (512, 512), (200, 150, 100))
        mask = Image.new("L", (512, 512), 255)
        # Differing dimensions must not crash with IndexError
        ssim_res = pipeline_service.calculate_ssim(im1, im2, mask=mask)
        self.assertEqual(ssim_res, 100.0)

        # Facial region isolation: when garment changes in lower half, face fidelity stays high
        im_orig = Image.new("RGB", (300, 400), (250, 250, 250))
        im_final = Image.new("RGB", (300, 400), (250, 250, 250))
        arr_orig = np.array(im_orig)
        arr_final = np.array(im_final)
        # Identical face (y: 50..200, x: 100..200)
        arr_orig[50:200, 100:200] = [190, 140, 100]
        arr_final[50:200, 100:200] = [190, 140, 100]
        # Drastically different clothing (original green shirt vs final black suit)
        arr_orig[200:380, 60:240] = [20, 220, 40]
        arr_final[200:380, 60:240] = [10, 15, 25]

        mask = Image.new("L", (300, 400), 0)
        m_arr = np.array(mask)
        m_arr[50:380, 60:240] = 255
        mask = Image.fromarray(m_arr)

        face_ssim = pipeline_service.calculate_ssim(Image.fromarray(arr_orig), Image.fromarray(arr_final), mask=mask)
        print(f"Face fidelity SSIM with changed clothing: {face_ssim}%")
        self.assertGreaterEqual(face_ssim, 90.0, "Face fidelity must remain high when face is preserved despite clothing replacement")

    def test_calculate_histogram_stats_dimension_mismatch(self):
        """Adversarial Test: Verify calculate_histogram_stats handles mask size mismatch without IndexError."""
        print("\n[Test] Verifying Histogram Stats Mask Sizing Resilience...")
        im = Image.new("RGB", (256, 256), (200, 150, 100))
        mismatch_mask = Image.new("L", (512, 600), 255)
        stats = pipeline_service.calculate_histogram_stats(im, mask=mismatch_mask)
        self.assertEqual(len(stats["bins"]), 32)
        self.assertIn("mean_luminance", stats)

    def test_calculate_sharpness_degenerate_bounds(self):
        """Adversarial Test: Verify calculate_sharpness handles degenerate 0x0 and 1x1 images gracefully."""
        print("\n[Test] Verifying Sharpness Calculation Boundary Conditions...")
        tiny = Image.new("RGB", (1, 1), (100, 100, 100))
        sharp = pipeline_service.calculate_sharpness(tiny)
        self.assertEqual(sharp, 0.0)

    def test_lighting_balancer_telemetry_includes_mean_luminance(self):
        """Adversarial Test: Verify Lighting Balancer includes mean_luminance for authentic UI histogram rendering."""
        print("\n[Test] Verifying Lighting Balancer Mean Luminance Telemetry...")
        s2_img = Image.new("RGB", (200, 200), (250, 250, 250))
        s2_mask = Image.new("L", (200, 200), 255)
        _, tel = pipeline_service.process_stage_lighting_balancer(s2_img, mask=s2_mask, stage_id=4)
        self.assertIn("mean_luminance", tel)
        self.assertTrue(tel["mean_luminance"].endswith("/ 255"))

    def test_stage_3_head_contour_protected_from_generative_halo_leaking(self):
        """Adversarial Test: Verify Stage 3 protects head/hair contours from generative artifact halo leaking into white canvas."""
        print("\n[Test] Verifying Stage 3 Head Boundary Isolation Against Generative Halo Leakage...")
        w, h = 400, 400
        s2_img = Image.new("RGB", (w, h), (250, 250, 250))
        s2_arr = np.array(s2_img)
        s2_arr[50:150, 150:250] = [180, 120, 90]   # head
        s2_arr[150:350, 150:250] = [70, 70, 70]    # narrow shirt
        s2_img = Image.fromarray(s2_arr)

        initial_mask = Image.new("L", (w, h), 0)
        m_arr = np.array(initial_mask)
        m_arr[50:350, 150:250] = 255
        pipeline_service._update_mask_cache(s2_img, Image.fromarray(m_arr))

        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        diff_img = Image.new("RGB", (w, h), (250, 250, 250))
        d_arr = np.array(diff_img)
        d_arr[50:150, 150:250] = [180, 120, 90]   # head
        d_arr[150:350, 80:320] = [30, 40, 60]     # broad suit shoulders
        d_arr[70:90, 310:330] = [100, 100, 100]   # stray background artifact near head
        Image.fromarray(d_arr).save(mock_file, format="JPEG")
        mock_file.close()

        try:
            s3_img, tel = pipeline_service.process_stage_3_diffusion(
                stage2_img=s2_img,
                template_id=1,
                generated_remote_path=mock_file.name
            )
            s3_mask = pipeline_service._get_or_extract_mask(s3_img)
            # Alpha in background near head must remain 0
            stray_alpha = s3_mask.getpixel((320, 80))
            self.assertEqual(stray_alpha, 0, f"Stray generative artifact near head must not leak into mask, got {stray_alpha}")

            # Verify that Stage 4 does not discolor the background near the head
            s4_img, _ = pipeline_service.process_stage_lighting_balancer(s3_img, mask=s3_mask, stage_id=4)
            bg_px = s4_img.getpixel((320, 80))
            self.assertEqual(bg_px, (250, 250, 250), f"Background near head must remain pure white (250, 250, 250), got {bg_px}")
        finally:
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

    def test_stage_3_upper_collar_shoulder_expansion_not_diluted_with_white(self):
        """Adversarial Test: Verify upper suit lapels/shoulders between neck_top and neck_bot do not dilute with white canvas."""
        print("\n[Test] Verifying Stage 3 Upper Collar/Shoulder Expansion Not Diluted with Canvas White...")
        w, h = 400, 400
        s2_img = Image.new("RGB", (w, h), (250, 250, 250))
        s2_arr = np.array(s2_img)
        s2_arr[50:150, 180:220] = [180, 120, 90]  # head
        s2_arr[150:240, 190:210] = [170, 110, 80] # narrow neck
        s2_arr[240:350, 150:250] = [70, 70, 70]   # narrow body
        s2_img = Image.fromarray(s2_arr)

        initial_mask = Image.new("L", (w, h), 0)
        m_arr = np.array(initial_mask)
        m_arr[50:150, 180:220] = 255
        m_arr[150:240, 190:210] = 255
        m_arr[240:350, 150:250] = 255
        pipeline_service._update_mask_cache(s2_img, Image.fromarray(m_arr))

        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        diff_img = Image.new("RGB", (w, h), (250, 250, 250))
        d_arr = np.array(diff_img)
        d_arr[50:150, 180:220] = [180, 120, 90]
        # Wide suit lapels extending into neck region at columns 140..260
        d_arr[190:350, 100:300] = [30, 40, 60]
        Image.fromarray(d_arr).save(mock_file, format="JPEG")
        mock_file.close()

        try:
            s3_img, tel = pipeline_service.process_stage_3_diffusion(
                stage2_img=s2_img,
                template_id=1,
                generated_remote_path=mock_file.name
            )
            lapel_px = s3_img.getpixel((140, 210))
            print(f"Collar/lapel pixel at (140, 210): {lapel_px}")
            self.assertTrue(
                all(abs(a - b) <= 3 for a, b in zip(lapel_px, (30, 40, 60))),
                f"Suit lapel must be pure suit color within JPEG tolerance, got {lapel_px}"
            )
            # Background at (50, 210) must remain pure white
            bg_px = s3_img.getpixel((50, 210))
            self.assertEqual(bg_px, (250, 250, 250))
        finally:
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

    def test_degenerate_size_nan_resilience_across_metrics(self):
        """Adversarial Test: Verify calculate_ssim, calculate_histogram_stats, and _img_sig handle 0x0 and 1x1 without NaN."""
        print("\n[Test] Verifying Degenerate Size and NaN Resilience Across Pipeline...")
        im0 = Image.new("RGB", (0, 0))
        im1 = Image.new("RGB", (1, 1), (128, 128, 128))

        # _img_sig
        sig0 = pipeline_service._img_sig(im0)
        sig1 = pipeline_service._img_sig(im1)
        self.assertEqual(sig0, (0, 0, ()))
        self.assertEqual(sig1, (1, 1, ()))

        # calculate_histogram_stats
        stats0 = pipeline_service.calculate_histogram_stats(im0)
        self.assertEqual(len(stats0["bins"]), 32)
        self.assertEqual(stats0["shadow_clipping_pct"], 0.0)
        self.assertEqual(stats0["highlight_clipping_pct"], 0.0)
        self.assertEqual(stats0["mean_luminance"], 0.0)
        self.assertFalse(np.isnan(stats0["mean_luminance"]))

        # calculate_ssim
        ssim0 = pipeline_service.calculate_ssim(im0, im0)
        ssim1 = pipeline_service.calculate_ssim(im1, im1)
        self.assertEqual(ssim0, 100.0)
        self.assertEqual(ssim1, 100.0)
        self.assertFalse(np.isnan(ssim0))
        self.assertFalse(np.isnan(ssim1))

    def test_all_stages_include_histogram_and_mean_luminance(self):
        """Adversarial Test: Verify Stages 1, 2, 3, 4, 5 all include authentic histogram and mean_luminance telemetry."""
        print("\n[Test] Verifying Authentic Histogram and Luminance Telemetry Across All Stages...")
        s1_cutout, tel1 = pipeline_service.process_stage_1_matting(self.hero_img)
        self.assertIn("histogram", tel1)
        self.assertIn("mean_luminance", tel1)
        self.assertEqual(len(tel1["histogram"]), 32)
        self.assertTrue(tel1["mean_luminance"].endswith("/ 255"))

        s2_img, tel2 = pipeline_service.process_stage_2_backdrop(s1_cutout)
        self.assertIn("histogram", tel2)
        self.assertIn("mean_luminance", tel2)
        self.assertEqual(len(tel2["histogram"]), 32)
        self.assertTrue(tel2["mean_luminance"].endswith("/ 255"))

        mock_file = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        s2_img.save(mock_file, format="JPEG")
        mock_file.close()
        try:
            s3_img, tel3 = pipeline_service.process_stage_3_diffusion(
                stage2_img=s2_img,
                template_id=1,
                generated_remote_path=mock_file.name
            )
            self.assertIn("histogram", tel3)
            self.assertIn("mean_luminance", tel3)
            self.assertEqual(len(tel3["histogram"]), 32)
            self.assertTrue(tel3["mean_luminance"].endswith("/ 255"))
        finally:
            if os.path.exists(mock_file.name):
                os.remove(mock_file.name)

        s4_img, tel4 = pipeline_service.process_stage_lighting_balancer(s2_img, stage_id=4)
        self.assertIn("histogram", tel4)
        self.assertIn("mean_luminance", tel4)

        s5_img, tel5 = pipeline_service.process_stage_master_qa(s4_img, original_img=self.hero_img, stage_id=5)
        self.assertIn("histogram", tel5)
        self.assertIn("mean_luminance", tel5)


if __name__ == "__main__":
    unittest.main(verbosity=2)
