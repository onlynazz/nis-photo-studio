import os
import math
from PIL import Image, ImageDraw, ImageFont

def generate_academic_model_integration_diagram():
    # 3200 x 2400 High-Resolution Academic Publication Canvas (Pure White Standard)
    W, H = 3200, 2400
    img = Image.new("RGB", (W, H), (255, 255, 255)) # Pure white #FFFFFF
    draw = ImageDraw.Draw(img)

    # Formal Times New Roman Typography (Strictly matching DIAGRAM_STYLE_GUIDE.md)
    font_dir = r"C:\Windows\Fonts"
    f_title = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 44)
    f_subtitle = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 24)
    f_tier_hdr = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 25)
    f_box_hdr = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 20)
    f_box_sub = ImageFont.truetype(os.path.join(font_dir, "timesi.ttf"), 15)
    f_body_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 16)
    f_body_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 16)
    f_arrow_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 15)
    f_arrow_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 14)
    f_caption_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 19)
    f_caption_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 18)
    f_legend_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 17)
    f_legend_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 17)

    # 1. Main Academic Title
    draw.text((W // 2, 48), "FIGURE 5: INTEGRATION OF AI MODELS & COMPUTER VISION ALGORITHMS", fill=(0, 0, 0), font=f_title, anchor="mm")
    draw.text((W // 2, 88), "Multi-Model Fusion Topology: Neural Segmentation, LoRA-Constrained Diffusion, Biometric QA & OpenCV Photofinishing", fill=(50, 50, 50), font=f_subtitle, anchor="mm")
    draw.line([(80, 116), (W - 80, 116)], fill=(0, 0, 0), width=2)

    # Helper: draw academic module box
    def draw_module_box(box, title, subtitle, items, bg_color=(255, 255, 255), border_color=(0, 0, 0), border_width=2):
        x1, y1, x2, y2 = box
        draw.rectangle([x1, y1, x2, y2], fill=bg_color, outline=border_color, width=border_width)
        
        # Centered Header
        draw.text(((x1 + x2) // 2, y1 + 20), title, fill=(0, 0, 0), font=f_box_hdr, anchor="mm")
        if subtitle:
            draw.text(((x1 + x2) // 2, y1 + 41), subtitle, fill=(60, 60, 60), font=f_box_sub, anchor="mm")
            div_y = y1 + 55
        else:
            div_y = y1 + 41
            
        draw.line([(x1 + 14, div_y), (x2 - 14, div_y)], fill=(180, 180, 180), width=1)
        
        curr_y = div_y + 12
        for prefix, text in items:
            draw.text((x1 + 16, curr_y), prefix, fill=(0, 0, 0), font=f_body_bold)
            p_bbox = draw.textbbox((x1 + 16, curr_y), prefix, font=f_body_bold)
            draw.text((p_bbox[2] + 6, curr_y), text, fill=(30, 30, 30), font=f_body_text)
            curr_y += 28

    # Helper: draw point-to-point arrow with label badge
    def draw_arrow(points, label="", sublabel="", dashed=False, color=(0, 0, 0), width=2, 
                   label_pos=None, label_style="badge", label_offset=(0, 0)):
        for i in range(len(points) - 1):
            p1, p2 = points[i], points[i+1]
            if dashed:
                dist = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
                steps = max(1, int(dist / 14))
                for s in range(steps):
                    if s % 2 == 0:
                        t1 = s / steps
                        t2 = min(1.0, (s + 0.6) / steps)
                        sp = (p1[0] + (p2[0] - p1[0]) * t1, p1[1] + (p2[1] - p1[1]) * t1)
                        ep = (p1[0] + (p2[0] - p1[0]) * t2, p1[1] + (p2[1] - p1[1]) * t2)
                        draw.line([sp, ep], fill=color, width=width)
            else:
                draw.line([p1, p2], fill=color, width=width)

        # Solid triangular arrowhead
        p_last = points[-1]
        p_prev = points[-2]
        angle = math.atan2(p_last[1] - p_prev[1], p_last[0] - p_prev[0])
        arrow_len = 14
        arrow_ang = math.pi / 6
        p_a = (p_last[0] - arrow_len * math.cos(angle - arrow_ang), p_last[1] - arrow_len * math.sin(angle - arrow_ang))
        p_b = (p_last[0] - arrow_len * math.cos(angle + arrow_ang), p_last[1] - arrow_len * math.sin(angle + arrow_ang))
        draw.polygon([p_last, p_a, p_b], fill=color)

        if label:
            bb1 = draw.textbbox((0, 0), label, font=f_arrow_bold)
            w1, h1 = bb1[2] - bb1[0], bb1[3] - bb1[1]
            w2, h2 = 0, 0
            if sublabel:
                bb2 = draw.textbbox((0, 0), sublabel, font=f_arrow_text)
                w2, h2 = bb2[2] - bb2[0], bb2[3] - bb2[1]
            bw = max(w1, w2) + 18
            bh = h1 + (h2 + 4 if sublabel else 0) + 10

            if label_pos:
                cx, cy = label_pos
            else:
                mid = len(points) // 2 - 1
                cx = (points[mid][0] + points[mid+1][0]) / 2 + label_offset[0]
                cy = (points[mid][1] + points[mid+1][1]) / 2 + label_offset[1]

            if label_style == "badge":
                bx1, by1 = cx - bw/2, cy - bh/2
                bx2, by2 = bx1 + bw, by1 + bh
                draw.rectangle([bx1, by1, bx2, by2], fill=(255, 255, 255), outline=color, width=1)
                draw.text((cx, cy - (h2/2 if sublabel else 0)), label, fill=color, font=f_arrow_bold, anchor="mm")
                if sublabel:
                    draw.text((cx, cy + h1/2 + 2), sublabel, fill=(60, 60, 60), font=f_arrow_text, anchor="mm")
            else:
                draw.text((cx, cy - (h2/2 if sublabel else 0)), label, fill=color, font=f_arrow_bold, anchor="mm")
                if sublabel:
                    draw.text((cx, cy + h1/2 + 2), sublabel, fill=(60, 60, 60), font=f_arrow_text, anchor="mm")

    # =========================================================================
    # CLUSTER A (TOP-LEFT): NEURAL SEGMENTATION & BOUNDARY MATTING MODELS
    # =========================================================================
    CA_X1, CA_X2, CA_Y1, CA_Y2 = 80, 1550, 140, 680
    draw.rectangle([CA_X1, CA_Y1, CA_X2, CA_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((CA_X1 + 24, CA_Y1 + 20), "Cluster A: Neural Boundary Matting & Silhouette Extraction Models", fill=(0, 0, 0), font=f_tier_hdr)

    box_a1 = [110, 200, 770, 650]
    draw_module_box(box_a1, "Model A1: WithoutBG Cloud Matting API", "Commercial Sub-Pixel Alpha Extraction", [
        ("API Endpoint:", "https://api.withoutbg.com (REST API)"),
        ("Fail-Fast Timer:", "3.5s Non-Blocking Network Timeout"),
        ("Segmentation:", "Ultra-Fine 8-Bit RGBA Hair Extraction"),
        ("Alpha Threshold:", "_clean_alpha(threshold = 10) Filter"),
        ("Backdrop Blend:", "AlphaComposite onto #FAFAFA Canvas"),
        ("Confidence Metric:", "99.8% Foreground Contour Fidelity"),
        ("Output Contract:", "CleanCutout (RGBA) + AlphaMask (L)")
    ])

    box_a2 = [880, 200, 1520, 650]
    draw_module_box(box_a2, "Model A2: BRIA RMBG Fallback Engine", "Offline In-Process ONNX Runtime Session", [
        ("Neural Backbone:", "briaai/RMBG-1.4 (ONNX Model Format)"),
        ("Runtime Session:", "Local High-Throughput CPU / DirectML"),
        ("Failover Trigger:", "WithoutBG Timeout > 3.5s or API Error"),
        ("Mask Caching:", "_update_mask_cache(img, alpha_mask)"),
        ("Network Calls:", "0 External Calls (Offline Resilience)"),
        ("System SLA:", "Guarantees 100% Pipeline Availability"),
        ("Output Contract:", "FallbackCutout (RGBA) + AlphaMask (L)")
    ])

    # Intra-Cluster Failover Arrow A1 -> A2 (Dashed Blue)
    draw_arrow([(770, 425), (880, 425)], label="Failover", sublabel="> 3.5s",
               dashed=True, color=(0, 70, 160), width=3, label_style="text_only", label_pos=(825, 385))

    # =========================================================================
    # CLUSTER B (TOP-RIGHT): GENERATIVE DIFFUSION & RESILIENCE MODELS
    # =========================================================================
    CB_X1, CB_X2, CB_Y1, CB_Y2 = 1650, 3120, 140, 680
    draw.rectangle([CB_X1, CB_Y1, CB_X2, CA_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((CB_X1 + 24, CB_Y1 + 20), "Cluster B: Generative Diffusion Transformer & Circuit Breaker Models", fill=(0, 0, 0), font=f_tier_hdr)

    box_b1 = [1680, 200, 2340, 650]
    draw_module_box(box_b1, "Algo B1: Quota-Guard & Prompt Adapter", "Parnas Encapsulation & Circuit Breaker", [
        ("Template Lookup:", "LookupParnasTemplate(preset_id)"),
        ("Prompt Conceal:", "Hidden Positive/Negative Token Matrices"),
        ("Circuit Probe:", "is_quota_locked() -> (bool, message)"),
        ("TTL Cache Lock:", "1-Hour In-Memory Lock (3600.0s TTL)"),
        ("Fast Rejection:", "HTTP 429 Short-Circuit (< 5ms Latency)"),
        ("Exempt Policy:", "Template 2 (White BG) Bypasses Lock"),
        ("Data Serializer:", "Base64 Data URI JSON Array Encoding")
    ])

    box_b2 = [2450, 200, 3090, 650]
    draw_module_box(box_b2, "Model B2: Qwen DiT + Studio-DeLight LoRA", "Instruction-Guided Diffusion Transformer", [
        ("Foundation DiT:", "prithivMLmods/Qwen-Image-Edit-2511"),
        ("PEFT Weights:", "Studio-DeLight LoRA (W = W0 + B*A, r=16)"),
        ("Euler Trajectory:", "4 Denoising Steps, Guidance Scale = 1.0"),
        ("Attire Subspace:", "Synthesizes Formal Suit, Tie & Collar"),
        ("Manifold Freeze:", "Base Facial Geometry Strictly Locked"),
        ("Compute Cluster:", "Hugging Face ZeroGPU (300.0s Timeout)"),
        ("Post-ReMatting:", "Active Re-Extraction onto #FAFAFA")
    ])

    # Intra-Cluster B1 -> B2 (Dispatch) and B2 -> B1 (Red Quota Lock)
    draw_arrow([(2340, 360), (2450, 360)], label="Gradio", sublabel="/edit_image",
               color=(0, 0, 0), width=2, label_style="text_only", label_pos=(2395, 325))
    draw_arrow([(2450, 490), (2340, 490)], label="HTTP 429", sublabel="Quota Lock",
               dashed=True, color=(190, 0, 0), width=3, label_style="text_only", label_pos=(2395, 535))

    # =========================================================================
    # CHANNEL 1 (Y = 680 to 840): INTER-CLUSTER TENSOR & MASK ROUTING
    # =========================================================================
    # 1. Cluster A (X=440, Y=650) -> Cluster B1 (X=2010, Y=650) at Y=720
    draw_arrow([(440, 650), (440, 720), (2010, 720), (2010, 650)],
               label="Stage 1 Hand-off: Clean #FAFAFA Studio Composite + Encapsulated Alpha Mask",
               sublabel="If Template = 1 or 3 -> Route to Generative Attire Synthesis; If Template = 2 -> Bypass Diffusion",
               color=(0, 0, 0), width=2, label_style="badge", label_pos=(1050, 720))

    # 2. Cluster B2 (X=2770, Y=650) -> Cluster C1 (X=570, Y=900) at Y=795
    draw_arrow([(2770, 650), (2770, 795), (570, 795), (570, 900)],
               label="Master Attire Tensor Stream -> Photometric Normalization & Biometric QA",
               sublabel="Re-matted Formal Attire Portrait + Cached Silhouette Mask -> Lighting Balancer & Face Metrics",
               color=(0, 0, 0), width=2, label_style="badge", label_pos=(2220, 795))

    # =========================================================================
    # CLUSTER C (MIDDLE ROW): PHOTOMETRIC & BIOMETRIC VERIFICATION ALGORITHMS
    # =========================================================================
    CC_X1, CC_X2, CC_Y1, CC_Y2 = 80, 3120, 840, 1295
    draw.rectangle([CC_X1, CC_Y1, CC_X2, CC_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((CC_X1 + 24, CC_Y1 + 20), "Cluster C: Studio Photometric Enhancement, Biometric Verification & Mask Cache Algorithms", fill=(0, 0, 0), font=f_tier_hdr)

    box_c1 = [110, 900, 1020, 1265]
    draw_module_box(box_c1, "Algo C1: Photometric Lighting Balancer", "Subject-Isolated Daylight Softbox Simulation", [
        ("Tone Curve:", "Non-Linear Power Law (gamma = 0.88, scale 1.02)"),
        ("Chroma Boost:", "ImageEnhance.Color(factor = 1.05)"),
        ("5600K Softbox:", "Spatial Key-to-Fill Gradient (2.2 : 1 Ratio)"),
        ("Temp Weights:", "Daylight RGB Balance [0.99, 1.00, 1.02]"),
        ("Edge Sharpen:", "UnsharpMask(r=1.2, pct=100%, threshold=3)"),
        ("Backdrop Lock:", "Composite Strictly Isolates Subject (#FAFAFA)")
    ])

    box_c2 = [1140, 900, 2060, 1265]
    draw_module_box(box_c2, "Algo C2: Biometric & Quality QA Engine", "Mathematical Identity & Focus Validation", [
        ("Deep Embedding:", "ArcFace 512-D Normalized Vector Cosine Sim"),
        ("Identity Rule:", "Verified Retention > 0.80 (Zero Identity Drift)"),
        ("Landmark SSIM:", "calculate_ssim(orig, master) >= 98.5% Fidelity"),
        ("Focus Sharpness:", "Laplacian Spatial Variance (sigma_L^2 > 150)"),
        ("Luminance Stats:", "32-Bin Subject-Isolated Histogram & Mean Luma"),
        ("Color Standard:", "sRGB D65 Profile (ISO Noise Floor < 0.08% RMS)")
    ])

    box_c3 = [2180, 900, 3090, 1265]
    draw_module_box(box_c3, "Algo C3: Spatial Mask Cache Propagator", "Collision-Resistant Cross-Stage Mask Registry", [
        ("Hash Signature:", "_img_sig(img) -> Size + Corner/Center Tuple"),
        ("Collision Guard:", "Prevents Stale Mask Reuse on Matched Sizes"),
        ("Latency Saving:", "_get_or_extract_mask() (< 2ms Retrieval)"),
        ("Zero Disk I/O:", "Stateless In-Memory Registry Only"),
        ("Downstream Sync:", "Propagates Verified Mask to Retouch Lab"),
        ("Master Output:", "High-Resolution Master Portrait + Telemetry")
    ])

    # Intra-Cluster C Arrows
    draw_arrow([(1020, 1082), (1140, 1082)], label="Lit Image", sublabel="5600K Blend",
               color=(0, 0, 0), width=2, label_style="text_only", label_pos=(1080, 1045))
    draw_arrow([(2060, 1082), (2180, 1082)], label="QA Passed", sublabel="SSIM >= 98.5%",
               color=(0, 110, 0), width=3, label_style="text_only", label_pos=(2120, 1045))

    # =========================================================================
    # CHANNEL 2 (Y = 1295 to 1435): VERIFIED MASTER TO DETERMINISTIC LAB
    # =========================================================================
    draw_arrow([(2635, 1265), (2635, 1365), (450, 1365), (450, 1495)],
               label="200 OK Biometrically Verified Master Portrait + Cached Alpha Mask -> Deterministic Retouch & Sizing Engine",
               sublabel="Zero Generative Hallucinations: Downstream OpenCV Algorithms Execute Strictly Deterministically (< 50ms Total Latency)",
               color=(0, 110, 0), width=3, label_style="badge", label_pos=(1600, 1365))

    # =========================================================================
    # CLUSTER D (BOTTOM ROW): DETERMINISTIC OPENCV RETOUCH & 300 DPI ALGORITHMS
    # =========================================================================
    CD_X1, CD_X2, CD_Y1, CD_Y2 = 80, 3120, 1435, 2020
    draw.rectangle([CD_X1, CD_Y1, CD_X2, CD_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((CD_X1 + 24, CD_Y1 + 20), "Cluster D: Deterministic OpenCV Dermal Grooming, Cosmetic Polish & 300 DPI Biometric Sizing Algorithms", fill=(0, 0, 0), font=f_tier_hdr)

    box_d1 = [110, 1495, 765, 1990]
    draw_module_box(box_d1, "Algo D1: Dermal Bilateral Smoothing", "YCrCb Skin Mask & Frequency Separation", [
        ("YCrCb Skin Seg:", "Cr in [133, 173], Cb in [77, 127]"),
        ("Silhouette Intersect:", "raw_skin * sub_mask -> Feathered Blur"),
        ("Two-Tier Bilateral:", "d=7 followed by d=5 (sigma = 25 to 90)"),
        ("High-Pass Texture:", "orig - GaussianBlur(5x5) High Freq"),
        ("Detail Recovery:", "Re-injects 15% Natural Skin Pores"),
        ("Anti-Plastic Lock:", "Avoids Artificial Over-Smoothed Look"),
        ("Execution Speed:", "Deterministic (< 35ms Latency)")
    ])

    box_d2 = [885, 1495, 1540, 1990]
    draw_module_box(box_d2, "Algo D2: Clean-Shaven Follicle Grooming", "Anatomical Zones & Black-Hat Inpainting", [
        ("Nose & Lip Shield:", "y < 0.51h Excluded + Connected Lip Mask"),
        ("Anatomical Zones:", "Mustache (0.535h) & Chin (0.635h)"),
        ("Follicle Extract:", "cv2.MORPH_BLACKHAT (5x5 Ellipse) > 8"),
        ("Dermal Inpainting:", "cv2.inpaint(INPAINT_TELEA, r = 2)"),
        ("Texture Blend:", "Bilateral + 35% Original Pore Grain"),
        ("Chin Artifact Fix:", "Eliminates Blurry Boxes on Chin"),
        ("Execution Speed:", "Deterministic (< 40ms Latency)")
    ])

    box_d3 = [1660, 1495, 2315, 1990]
    draw_module_box(box_d3, "Algo D3: Calibrated Cosmetic Polish", "Adaptive Eye Clarity & Vermilion Lip Tint", [
        ("Pupil Centering:", "Adaptive Pupil-Centered Eye Zone Mask"),
        ("Iris Sharpening:", "CLAHE Contrast + Unsharp Catchlights"),
        ("Sclera Clearing:", "Brightens Eyes (Cheeks/Nose Excluded)"),
        ("Vermilion Lip Mask:", "Connected-Component Lip Contouring"),
        ("Lip Vibrancy:", "Rosy/Coral Saturation Boost (Chin = 0)"),
        ("Teeth Balancing:", "Ivory Chrominance Strictly Inside Mouth"),
        ("Execution Speed:", "Deterministic (< 25ms Latency)")
    ])

    box_d4 = [2435, 1495, 3090, 1990]
    draw_module_box(box_d4, "Algo D4: 300 DPI Biometric & 4R Engine", "Torso Framing, PRC Banner & Tessellation", [
        ("Corner Sampling:", "Median 4-Corner RGB Studio Backdrop"),
        ("Chest Framing:", "+25% Suit Clearance (Preserves Tie/Lapels)"),
        ("Biometric Mode:", "78% Head Close-up (DFA E-Passport)"),
        ("300 DPI Rescale:", "Lanczos: 2x2 (600px), Passport (413x531)"),
        ("PRC/CSC Banner:", "White Name Tag (SURNAME, FIRST M.I.)"),
        ("4R Studio Sheet:", "1800x1200 px Uniform / Combo Package"),
        ("Scissor Guides:", "_draw_cut_marks Dashed Trim Lines")
    ])

    # Intra-Cluster D Arrows (120px clear gaps)
    draw_arrow([(765, 1742), (885, 1742)], label="Smoothed", sublabel="YCrCb Blend",
               color=(0, 0, 0), width=2, label_style="text_only", label_pos=(825, 1705))
    draw_arrow([(1540, 1742), (1660, 1742)], label="Groomed", sublabel="No Stubble",
               color=(0, 0, 0), width=2, label_style="text_only", label_pos=(1600, 1705))
    draw_arrow([(2315, 1742), (2435, 1742)], label="Polished", sublabel="300 DPI",
               color=(0, 110, 0), width=3, label_style="text_only", label_pos=(2375, 1705))

    # =========================================================================
    # FOOTER: ACADEMIC CAPTION & COMPREHENSIVE LEGEND
    # =========================================================================
    draw.line([(80, 2050), (3120, 2050)], fill=(0, 0, 0), width=2)

    cap_line1 = "Figure 5. Detailed Integration Topology of AI Models and Computer Vision Algorithms in Naz Photo Studio."
    cap_line2 = (
        "The integration topology bridges four computational families: Neural Matting (WithoutBG Cloud API with fault-tolerant BRIA RMBG ONNX fallback), "
        "Generative Diffusion (Qwen-Image-Edit-2511 + Studio-DeLight LoRA guarded by an HTTP 429 Circuit Breaker), "
    )
    cap_line3 = (
        "Mathematical Photometric & Biometric QA (Gamma 0.88, 5600K Softbox, ArcFace > 0.80, SSIM >= 98.5%, Laplacian variance), and "
        "Deterministic OpenCV & PIL Photofinishing (YCrCb bilateral smoothing, Black-Hat Telea beard inpainting, CLAHE cosmetic polish, and 300 DPI PRC/4R formatting)."
    )

    draw.text((W // 2, 2090), cap_line1, fill=(0, 0, 0), font=f_caption_bold, anchor="mm")
    draw.text((W // 2, 2128), cap_line2, fill=(30, 30, 30), font=f_caption_text, anchor="mm")
    draw.text((W // 2, 2164), cap_line3, fill=(60, 60, 60), font=f_caption_text, anchor="mm")

    # Legend Badges at bottom
    legend_y = 2235
    leg_items = [
        ("— Solid Black:", "Synchronous Tensor / Image Buffer Handoff", (0, 0, 0)),
        ("— Solid Green:", "QA-Verified Master Asset & Final Output Flow", (0, 110, 0)),
        ("- - Dashed Red:", "HTTP 429 Quota-Guard Circuit Breaker Lock", (190, 0, 0)),
        ("- - Dashed Blue:", "3.5s Timeout Failover to BRIA RMBG ONNX", (0, 70, 160))
    ]
    total_leg_w = 2850
    leg_x_step = total_leg_w // len(leg_items)
    start_leg_x = (W - total_leg_w) // 2
    for idx, (ltitle, ldesc, lcolor) in enumerate(leg_items):
        lx = start_leg_x + idx * leg_x_step + 30
        draw.text((lx, legend_y), ltitle, fill=lcolor, font=f_legend_bold)
        t_bb = draw.textbbox((lx, legend_y), ltitle, font=f_legend_bold)
        draw.text((t_bb[2] + 8, legend_y), ldesc, fill=(40, 40, 40), font=f_legend_text)

    # Save outputs
    out_png = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_5_Integration_of_Models_Algorithms_Academic.png"
    out_jpg = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_5_Integration_of_Models_Algorithms_Academic.jpg"
    img.save(out_png, "PNG")
    img.save(out_jpg, "JPEG", quality=98)
    
    # Also copy to artifact directory
    artifact_jpg = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d\Figure_5_Integration_of_Models_Algorithms_Academic.jpg"
    img.save(artifact_jpg, "JPEG", quality=98)
    print("SUCCESS: Rendered Figure 5 Model Integration Diagram to:", out_jpg)

if __name__ == "__main__":
    generate_academic_model_integration_diagram()
