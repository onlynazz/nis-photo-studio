import os
import math
from PIL import Image, ImageDraw, ImageFont

def generate_academic_architecture_diagram():
    # 3200 x 2400 High-Resolution Academic Publication Canvas (Pure White Standard)
    W, H = 3200, 2400
    img = Image.new("RGB", (W, H), (255, 255, 255)) # Pure white #FFFFFF
    draw = ImageDraw.Draw(img)

    # Formal Times New Roman Typography (Strictly matching DIAGRAM_STYLE_GUIDE.md)
    font_dir = r"C:\Windows\Fonts"
    f_title = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 44)
    f_subtitle = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 24)
    f_tier_hdr = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 26)
    f_tier_sub = ImageFont.truetype(os.path.join(font_dir, "timesi.ttf"), 18)
    f_box_hdr = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 21)
    f_box_sub = ImageFont.truetype(os.path.join(font_dir, "timesi.ttf"), 15)
    f_body_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 17)
    f_body_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 17)
    f_arrow_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 15)
    f_arrow_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 14)
    f_caption_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 19)
    f_caption_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 18)
    f_legend_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 17)
    f_legend_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 17)

    # 1. Main Academic Title
    draw.text((W // 2, 50), "FIGURE 1: ARCHITECTURAL SYSTEM DESIGN (3-TIER DECOUPLED HYBRID ARCHITECTURE)", fill=(0, 0, 0), font=f_title, anchor="mm")
    draw.text((W // 2, 90), "Naz Photo Studio: Template-Driven Prompt Abstraction, Cloud AI Inference & Deterministic Photofinishing", fill=(50, 50, 50), font=f_subtitle, anchor="mm")
    draw.line([(80, 118), (W - 80, 118)], fill=(0, 0, 0), width=2)

    # Helper: draw academic module box
    def draw_module_box(box, title, subtitle, items, bg_color=(255, 255, 255), border_color=(0, 0, 0), border_width=2):
        x1, y1, x2, y2 = box
        draw.rectangle([x1, y1, x2, y2], fill=bg_color, outline=border_color, width=border_width)
        
        # Header
        draw.text(((x1 + x2) // 2, y1 + 20), title, fill=(0, 0, 0), font=f_box_hdr, anchor="mm")
        if subtitle:
            draw.text(((x1 + x2) // 2, y1 + 42), subtitle, fill=(60, 60, 60), font=f_box_sub, anchor="mm")
            div_y = y1 + 56
        else:
            div_y = y1 + 42
            
        draw.line([(x1 + 14, div_y), (x2 - 14, div_y)], fill=(180, 180, 180), width=1)
        
        curr_y = div_y + 12
        for item in items:
            prefix, text = item
            draw.text((x1 + 16, curr_y), prefix, fill=(0, 0, 0), font=f_body_bold)
            p_bbox = draw.textbbox((x1 + 16, curr_y), prefix, font=f_body_bold)
            draw.text((p_bbox[2] + 6, curr_y), text, fill=(30, 30, 30), font=f_body_text)
            curr_y += 25

    # Helper: draw arrow with badge label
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

        # Solid arrowhead
        p_last = points[-1]
        p_prev = points[-2]
        angle = math.atan2(p_last[1] - p_prev[1], p_last[0] - p_prev[0])
        arrow_len = 14
        arrow_ang = math.pi / 6
        p_a = (p_last[0] - arrow_len * math.cos(angle - arrow_ang), p_last[1] - arrow_len * math.sin(angle - arrow_ang))
        p_b = (p_last[0] - arrow_len * math.cos(angle + arrow_ang), p_last[1] - arrow_len * math.sin(angle + arrow_ang))
        draw.polygon([p_last, p_a, p_b], fill=color)

        # Label Badge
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
    # TIER 1: PRESENTATION TIER (CLIENT SPA)
    # =========================================================================
    T1_Y1, T1_Y2 = 140, 560
    draw.rectangle([80, T1_Y1, 3120, T1_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((110, T1_Y1 + 22), "Tier 1: Presentation Tier (Client SPA — React 19 / Vite — Localhost:5173)", fill=(0, 0, 0), font=f_tier_hdr)

    # 1.0 Client User (110 to 450)
    box_1_0 = [110, 200, 470, 530]
    draw_module_box(box_1_0, "1.0 End User Client", "Desktop & Mobile Browser", [
        ("Raw Input:", "Casual selfie photo (.jpg / .png)"),
        ("Presets:", "Single-click attire & style selection"),
        ("Retouch Deck:", "4-Tab Studio Retouch Lab sliders"),
        ("Sizing Trigger:", "2x2, Passport, 1x1, 4R package selection"),
        ("Local Preview:", "Real-time canvas render & download")
    ])

    # 1.1 Zero-Prompt Preset Engine (520 to 1340)
    box_1_1 = [520, 200, 1340, 530]
    draw_module_box(box_1_1, "1.1 Zero-Prompt Preset Engine", "Parnas Abstraction & Information Hiding", [
        ("Design Principle:", "Parnas Modular Encapsulation (1972)"),
        ("Attire Preset 1:", "Professional Suit (Formal business attire)"),
        ("Attire Preset 2:", "Casual Formal (Clean white crewneck t-shirt)"),
        ("Attire Preset 3:", "Traditional Formal (Formal Barong Tagalog)"),
        ("Hidden Prompts:", "Conceals syntax, negative tokens, CFG scales"),
        ("State Machine:", "React 19 lifecycle management & scanline UI")
    ])

    # 1.2 Post-Composite Retouch Lab UI (1390 to 2260)
    box_1_2 = [1390, 200, 2260, 530]
    draw_module_box(box_1_2, "1.2 Post-Composite Studio Retouch Lab", "4-Tab Deterministic Fine Retouching Suite", [
        ("Tab 1 Backdrop:", "Instant color picker (White, Blue, Red, Gradient)"),
        ("Tab 2 Dermal:", "Skin smoothing slider (0-100) & pore retention"),
        ("Tab 3 Grooming:", "Clean-shaven beard removal & cosmetic polish"),
        ("Tab 4 ID Sizing:", "2x2 Inch, 35x45mm Passport, 1x1, 4R print sheets"),
        ("Torso Framing:", "Dynamic chest clearance preserving suit & tie"),
        ("Licensure Banner:", "PRC/CSC official uppercase white name tag")
    ])

    # 1.3 State Manager & Lossless Exporter (2310 to 3090)
    box_1_3 = [2310, 200, 3090, 530]
    draw_module_box(box_1_3, "1.3 State Management & Export Deck", "Authentication, Telemetry & Asset Packaging", [
        ("Auth Client:", "Supabase JS SDK v2 managing JWT sessions"),
        ("Split Slider:", "Interactive before/after comparative inspection"),
        ("Canvas Render:", "HTML5 Canvas continuous 300 DPI rendering"),
        ("Lossless Export:", "PNG / JPG direct print-ready download"),
        ("Circuit Intercept:", "QuotaExceededModal graceful failover (<5ms)")
    ])

    # Intra-tier arrows Tier 1
    draw_arrow([(470, 365), (520, 365)], label="User Action", sublabel="Selfie Upload", label_style="text_only", label_pos=(495, 335))
    draw_arrow([(1340, 365), (1390, 365)], label="Downstream", sublabel="Master Handoff", label_style="text_only", label_pos=(1365, 335))
    draw_arrow([(2260, 365), (2310, 365)], label="Export Ready", sublabel="Print Assets", label_style="text_only", label_pos=(2285, 335))

    # =========================================================================
    # TIER 2: APPLICATION MIDDLEWARE TIER (FASTAPI & OPENCV)
    # =========================================================================
    T2_Y1, T2_Y2 = 740, 1300
    draw.rectangle([80, T2_Y1, 3120, T2_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((110, T2_Y1 + 22), "Tier 2: Application Middleware Tier (FastAPI Gateway & OpenCV Engine — Localhost:8000)", fill=(0, 0, 0), font=f_tier_hdr)

    # 2.1 FastAPI Gateway & Security (110 to 760)
    box_2_1 = [110, 800, 780, 1260]
    draw_module_box(box_2_1, "2.1 FastAPI Gateway & Security", "Asynchronous Python ASGI Routing Hub", [
        ("Server Framework:", "FastAPI + Uvicorn Async Event Loop"),
        ("Endpoint 1:", "POST /api/pipeline/generate (Diffusion Pipeline)"),
        ("Endpoint 2:", "POST /api/pipeline/retouch (OpenCV Filters)"),
        ("Endpoint 3:", "POST /api/pipeline/id-size (300 DPI Sizing)"),
        ("CORS Middleware:", "Whitelisted origins with strict security policy"),
        ("Pydantic Validation:", "Schema contracts (GenerateRequest)"),
        ("Timeout Resilience:", "HTTPX client enforcing 300.0s async window")
    ])

    # 2.2 RAM Buffer & Base64 Streamer (830 to 1480)
    box_2_2 = [830, 800, 1500, 1260]
    draw_module_box(box_2_2, "2.2 RAM Buffer & Base64 Streamer", "Stateless In-Memory Serialization Bridge", [
        ("Architecture:", "Stateless memory allocation (io.BytesIO)"),
        ("Format Bridge:", "Translates cloud URLs to Base64 data URIs"),
        ("Zero Disk Traces:", "No user image binaries saved to local server disk"),
        ("MIME Resolution:", "Dynamic JPEG/PNG header resolution"),
        ("Memory Purge:", "Automated RAM buffer garbage collection"),
        ("Unpacker Service:", "Decodes GPU response stream into master binary")
    ])

    # 2.3 OpenCV Dermal & Grooming Engine (1550 to 2280)
    box_2_3 = [1550, 800, 2300, 1260]
    draw_module_box(box_2_3, "2.3 OpenCV Retouching Micro-Engine", "Deterministic Computer Vision Algorithms", [
        ("Bilateral Smoothing:", "cv2.bilateralFilter(d=9, sColor=75, sSpace=75)"),
        ("Dermal Protection:", "Preserves natural skin pores without plastic blur"),
        ("Beard Grooming:", "HSV color mask + morphological inpainting"),
        ("Feature Lock:", "Eliminates blurry chin boxes and boundary smears"),
        ("Eye Clarity Boost:", "CLAHE local contrast enhancement on iris/pupil"),
        ("Lip Vibrancy:", "Selective saturation boost in pink/red hue band")
    ])

    # 2.4 Biometric 300 DPI Sizing & Print Suite (2350 to 3090)
    box_2_4 = [2350, 800, 3090, 1260]
    draw_module_box(box_2_4, "2.4 Biometric Sizing & Print Engine", "Continuous 300 DPI Regulatory Photofinishing", [
        ("Physical 300 DPI:", "600x600 2x2, 413x531 Passport, 300x300 1x1"),
        ("Torso Framing:", "Dynamic aspect expansion preserving suit lapels"),
        ("Corner Padding:", "Median background sampling fills canvas margins"),
        ("PRC/CSC Name Banner:", "Official uppercase white name tag on chest"),
        ("4R Sheet Packages:", "1800x1200 px multi-photo layouts (Uniform/Combo)"),
        ("Cutting Guides:", "Dashed scissor lines for physical trimming")
    ])

    # Intra-tier arrows Tier 2
    draw_arrow([(780, 1030), (830, 1030)], label="RAM Buffer", sublabel="io.BytesIO", label_style="text_only", label_pos=(805, 1000))
    draw_arrow([(1500, 1030), (1550, 1030)], label="Master Image", sublabel="Post-Inference", label_style="text_only", label_pos=(1525, 1000))
    draw_arrow([(2300, 1030), (2350, 1030)], label="Retouched", sublabel="Print Scaling", label_style="text_only", label_pos=(2325, 1000))

    # =========================================================================
    # TIER 3: DATA & DECOUPLED CLOUD AI COMPUTE CLUSTERS
    # =========================================================================
    T3_Y1, T3_Y2 = 1480, 2020
    draw.rectangle([80, T3_Y1, 3120, T3_Y2], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.text((110, T3_Y1 + 22), "Tier 3: Data & Decoupled Cloud AI Compute Tier (Remote Services & Inference Clusters)", fill=(0, 0, 0), font=f_tier_hdr)

    # 3.1 Supabase Cloud Services (110 to 1020)
    box_3_1 = [110, 1540, 1020, 1980]
    draw_module_box(box_3_1, "3.1 Supabase Cloud BaaS Cluster", "Identity, Security & Persistent Media Storage", [
        ("Authentication:", "Supabase Auth with stateless JWT token validation"),
        ("Row-Level Security:", "Strict user tenancy guaranteeing data privacy"),
        ("Uploads Bucket:", "images/uploads/{uuid}.jpg for raw input selfies"),
        ("Generated Bucket:", "images/generated/{uuid}.jpg for master outputs"),
        ("Public Edge CDN:", "High-bandwidth CDN delivering sub-second URLs"),
        ("Relational DB:", "PostgREST PostgreSQL managing user audit sessions")
    ])

    # 3.2 Hugging Face ZeroGPU AI Cluster (1080 to 2120)
    box_3_2 = [1080, 1540, 2120, 1980]
    draw_module_box(box_3_2, "3.2 Hugging Face ZeroGPU AI Cluster", "Remote Generative Diffusion Transformer & PEFT LoRA", [
        ("Foundation Model:", "Qwen-Image-Edit-2511 Diffusion Transformer (DiT)"),
        ("Instruction-Guided:", "Translates visual presets into localized attire edits"),
        ("PEFT Adaptation:", "Studio-DeLight LoRA adapter weights (W = W0 + B*A)"),
        ("Manifold Protection:", "Base model weights frozen; facial geometry locked"),
        ("Denoising Trajectory:", "Euler flow matching in 4 high-speed steps"),
        ("Identity Verification:", "ArcFace 512-D cosine similarity > 0.80 benchmark")
    ])

    # 3.3 WithoutBG & BRIA RMBG Matting (2180 to 3090)
    box_3_3 = [2180, 1540, 3090, 1980]
    draw_module_box(box_3_3, "3.3 Sub-Pixel Alpha Matting Cluster", "Cloud API & Neural Fallback Boundary Isolation", [
        ("Primary Cloud API:", "WithoutBG Cloud REST API (sub-pixel hair matting)"),
        ("Alpha Extraction:", "Ultra-fine 8-bit alpha mask around hair and shoulders"),
        ("Instant Recolor:", "Transparent cutout enables real-time backdrop fill"),
        ("Neural Fallback:", "Embedded BRIA RMBG ONNX engine for zero-network resilience"),
        ("Client Efficiency:", "Eliminates local desktop GPU requirements entirely"),
        ("SLA Reliability:", "Guarantees 100% photofinishing pipeline availability")
    ])

    # =========================================================================
    # INTER-TIER CONNECTING ARROWS (Point-to-Point Precision with Badges)
    # =========================================================================
    
    # Channel 1: Tier 1 to Tier 2 (Y = 560 to 740)
    # 1. POST /api/pipeline/generate (Downward Dispatch)
    draw_arrow([(930, 530), (930, 650), (450, 650), (450, 800)],
               label="POST /api/pipeline/generate", 
               sublabel="Multipart Image Binary + Encapsulated Preset Directives",
               label_style="badge", label_pos=(690, 650))

    # 2. 200 OK Multi-Stage Telemetry Dispatch (Green Success Path)
    draw_arrow([(1920, 800), (1920, 650), (2700, 650), (2700, 530)],
               label="200 OK Master Portrait & Telemetry Return", 
               sublabel="Master Image Blob, Processing Latency, and Verification Scores",
               color=(0, 110, 0), width=3,
               label_style="badge", label_pos=(2310, 650))

    # Channel 2: Tier 2 to Tier 3 (Y = 1300 to 1480)
    # 3. Supabase Auth & S3 Persistence
    draw_arrow([(450, 1260), (450, 1540)],
               label="Supabase Storage & Auth SDK",
               sublabel="JWT Verification & Asset Storage in 'images' Bucket",
               label_style="badge", label_pos=(450, 1400))

    # 4. Generative Attire Inpainting Dispatch
    draw_arrow([(1170, 1260), (1170, 1370), (1600, 1370), (1600, 1540)],
               label="Gradio WebSocket: /edit_image Stream",
               sublabel="Base64 Image Array -> Qwen DiT + Studio-DeLight LoRA",
               label_style="badge", label_pos=(1385, 1370))

    # 5. Sub-Pixel Hair Matting Request
    draw_arrow([(1920, 1260), (1920, 1430), (2630, 1430), (2630, 1540)],
               label="WithoutBG REST API / BRIA RMBG Fallback",
               sublabel="POST https://api.withoutbg.com (Sub-Pixel Hair Alpha Cutout)",
               label_style="badge", label_pos=(2275, 1430))

    # =========================================================================
    # FOOTER: ACADEMIC CAPTION & COMPREHENSIVE LEGEND
    # =========================================================================
    draw.line([(80, 2090), (3120, 2090)], fill=(0, 0, 0), width=2)

    cap_line1 = "Figure 1. Detailed System Architecture and Interconnect Dataflow of Naz Photo Studio (Decoupled 3-Tier Hybrid Architecture)."
    cap_line2 = (
        "The architecture establishes a decoupled 3-tier distributed model comprising the Presentation Tier (React 19 Client SPA with the Post-Composite "
        "Studio Retouch Lab), the Application Middleware Tier (FastAPI Gateway with OpenCV Retouching & Biometric Sizing), and the Cloud AI Compute Tier."
    )
    cap_line3 = (
        "Solid black and green lines denote deterministic synchronous REST dispatches and deliverable asset streams. "
        "Dashed lines denote asynchronous WebSocket inference streams, sub-pixel matting requests, and edge neural failover paths."
    )

    draw.text((W // 2, 2130), cap_line1, fill=(0, 0, 0), font=f_caption_bold, anchor="mm")
    draw.text((W // 2, 2168), cap_line2, fill=(30, 30, 30), font=f_caption_text, anchor="mm")
    draw.text((W // 2, 2204), cap_line3, fill=(60, 60, 60), font=f_caption_text, anchor="mm")

    # Legend Badges at bottom
    legend_y = 2270
    leg_items = [
        ("— Solid Black:", "Synchronous REST / Pipeline Handoff", (0, 0, 0)),
        ("— Solid Green:", "200 OK Master Asset & Telemetry Delivery", (0, 110, 0)),
        ("- - Dashed Red:", "Circuit Breaker Quota Short-Circuit (<5ms)", (190, 0, 0)),
        ("- - Dashed Blue:", "Offline BRIA RMBG ONNX Fallback Route", (0, 70, 160))
    ]
    total_leg_w = 2800
    leg_x_step = total_leg_w // len(leg_items)
    start_leg_x = (W - total_leg_w) // 2
    for idx, (ltitle, ldesc, lcolor) in enumerate(leg_items):
        lx = start_leg_x + idx * leg_x_step + 40
        draw.text((lx, legend_y), ltitle, fill=lcolor, font=f_legend_bold)
        t_bb = draw.textbbox((lx, legend_y), ltitle, font=f_legend_bold)
        draw.text((t_bb[2] + 8, legend_y), ldesc, fill=(40, 40, 40), font=f_legend_text)

    # Save outputs
    out_png = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_1_System_Architecture_Academic.png"
    out_jpg = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_1_System_Architecture_Academic.jpg"
    img.save(out_png, "PNG")
    img.save(out_jpg, "JPEG", quality=98)
    
    # Also copy to artifact directory
    artifact_jpg = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d\Figure_1_System_Architecture_Academic.jpg"
    img.save(artifact_jpg, "JPEG", quality=98)
    print("SUCCESS: Rendered Figure 1 Academic Architecture to:", out_jpg)

if __name__ == "__main__":
    generate_academic_architecture_diagram()
