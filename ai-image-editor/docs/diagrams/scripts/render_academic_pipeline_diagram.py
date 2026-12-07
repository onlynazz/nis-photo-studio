import os
import math
from PIL import Image, ImageDraw, ImageFont

def generate_academic_pipeline_diagram():
    # 3200 x 2400 High-Resolution Academic Publication Canvas (Pure White Standard)
    W, H = 3200, 2400
    img = Image.new("RGB", (W, H), (255, 255, 255)) # Pure white #FFFFFF
    draw = ImageDraw.Draw(img)

    # Formal Times New Roman Typography (Strictly matching DIAGRAM_STYLE_GUIDE.md)
    font_dir = r"C:\Windows\Fonts"
    f_title = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 44)
    f_subtitle = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 24)
    f_stage_hdr = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 24)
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
    f_chev = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 32)

    # 1. Main Academic Title
    draw.text((W // 2, 50), "FIGURE 3: END-TO-END IMAGE TRANSFORMATION PIPELINE (MODEL FRAMEWORK)", fill=(0, 0, 0), font=f_title, anchor="mm")
    draw.text((W // 2, 90), "Sequential Multi-Stage Pipeline: Ingestion -> Generative Diffusion -> Downstream Retouch -> 300 DPI Print Suite", fill=(50, 50, 50), font=f_subtitle, anchor="mm")
    draw.line([(80, 118), (W - 80, 118)], fill=(0, 0, 0), width=2)

    # Helper: draw academic module box
    def draw_module_box(box, title, subtitle, items, bg_color=(255, 255, 255), border_color=(0, 0, 0), border_width=2):
        x1, y1, x2, y2 = box
        draw.rectangle([x1, y1, x2, y2], fill=bg_color, outline=border_color, width=border_width)
        
        # Header
        draw.text(((x1 + x2) // 2, y1 + 18), title, fill=(0, 0, 0), font=f_box_hdr, anchor="mm")
        if subtitle:
            draw.text(((x1 + x2) // 2, y1 + 38), subtitle, fill=(60, 60, 60), font=f_box_sub, anchor="mm")
            div_y = y1 + 52
        else:
            div_y = y1 + 38
            
        draw.line([(x1 + 12, div_y), (x2 - 12, div_y)], fill=(180, 180, 180), width=1)
        
        curr_y = div_y + 10
        for item in items:
            prefix, text = item
            draw.text((x1 + 14, curr_y), prefix, fill=(0, 0, 0), font=f_body_bold)
            p_bbox = draw.textbbox((x1 + 14, curr_y), prefix, font=f_body_bold)
            draw.text((p_bbox[2] + 6, curr_y), text, fill=(30, 30, 30), font=f_body_text)
            curr_y += 24

    # 4 Main Columns Coordinates
    TOP_Y = 140
    BOT_Y = 1780
    COL_H = BOT_Y - TOP_Y

    C1_X1, C1_X2 = 80, 780      # Phase 1: Ingestion
    C2_X1, C2_X2 = 860, 1560    # Phase 2: Generative DiT
    C3_X1, C3_X2 = 1640, 2340   # Phase 3: Retouch Lab
    C4_X1, C4_X2 = 2420, 3120   # Phase 4: Biometric 300 DPI

    box_h = 360
    box_gap = 26

    # =========================================================================
    # COLUMN 1: PHASE 1 - INGESTION & DATA SERIALIZATION
    # =========================================================================
    draw.rectangle([C1_X1, TOP_Y, C1_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C1_X1 + 14, TOP_Y + 14, C1_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C1_X1 + C1_X2) // 2, TOP_Y + 37), "Phase 1: Ingestion & Data Serialization", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "1.1 Client Upload & Format Validation", "React 19 Single Page Application", [
        ("Input Format:", "Standard JPEG, PNG portrait files"),
        ("MIME Inspection:", "Validates binary signature & dimensions"),
        ("Face Composition:", "Ensures single-subject facial visibility"),
        ("Preview State:", "Renders immediate local Object URL (<10ms)"),
        ("Auth Context:", "Binds Supabase user session JWT token"),
        ("Payload Packaging:", "Prepares multipart form request array")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "1.2 Supabase BaaS Persistence", "Encrypted Cloud Object Storage", [
        ("Storage Target:", "images/uploads/{uuid}.jpg bucket"),
        ("Row-Level Security:", "Enforces strict single-user tenancy"),
        ("Stateless Auth:", "Validates bearer token on every upload"),
        ("Public URL:", "Generates high-speed edge CDN access link"),
        ("Data Contract:", "Provides persistent URL to middleware"),
        ("Audit Telemetry:", "Logs upload timestamp & payload size")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "1.3 In-Memory RAM Buffering", "FastAPI Asynchronous Gateway Engine", [
        ("Memory Buffer:", "Downloads image into io.BytesIO RAM"),
        ("Zero Disk Traces:", "No user binaries saved to local server disk"),
        ("Stateless Scaling:", "Prevents server storage exhaustion"),
        ("Header Resolution:", "Extracts image dimensions & color profile"),
        ("Auto Purging:", "Buffers flushed automatically post-stream"),
        ("Fault Trapping:", "Traps network drops gracefully (<5ms)")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "1.4 Base64 Data URI Packaging", "Protocol Adapter for Remote GPU Endpoint", [
        ("Encoding:", "base64.b64encode(image_bytes).decode()"),
        ("Format URI:", "data:image/jpeg;base64,{base64_string}"),
        ("Schema Contract:", "Encapsulates into Gradio JSON array"),
        ("Network Policy:", "Initializes HTTPX 300.0s async timeout"),
        ("Handshake:", "Opens WebSocket / SSE connection to ZeroGPU"),
        ("Turnaround:", "Total ingestion latency T_ingest < 1.8s")
    ])

    # Connecting Chevron 1 -> 2
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((820, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 2: PHASE 2 - GENERATIVE ATTIRE & LIGHTING DIFFUSION
    # =========================================================================
    draw.rectangle([C2_X1, TOP_Y, C2_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C2_X1 + 14, TOP_Y + 14, C2_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C2_X1 + C2_X2) // 2, TOP_Y + 37), "Phase 2: Generative Attire Inpainting", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "2.1 Prompt Abstraction Dispatch", "Parnas Information Hiding Pattern", [
        ("GUI Preset:", "User clicks 'Professional Suit' card"),
        ("Concealed Tokens:", "Dispatches positive & negative prompts"),
        ("Negative Matrix:", "Worst quality, blurry, deformed limbs locked"),
        ("CFG Guidance:", "Calibrated classifier-free guidance (7.0-7.5)"),
        ("Endpoint API:", "POST /edit_image over Gradio client"),
        ("User Cognitive Load:", "Zero prompt engineering required")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "2.2 Qwen DiT Latent Processing", "Vision-Language Patchified Diffusion Engine", [
        ("Model Backbone:", "Qwen-Image-Edit-2511 Transformer"),
        ("Latent Patchify:", "Flattens image into visual patch tokens"),
        ("Cross-Attention:", "Directs instruction tokens to clothing areas"),
        ("Spatial Lock:", "Leaves facial feature coordinates undisturbed"),
        ("Compute Cluster:", "Remote Hugging Face ZeroGPU instance"),
        ("Hardware Invariance:", "0 GB GPU required on client laptop/phone")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "2.3 Studio-DeLight LoRA Injection", "Parameter-Efficient Fine-Tuning (PEFT)", [
        ("Weight Injection:", "W = W0 + B*A with low rank r=16"),
        ("Subspace Locking:", "Confines weights strictly to formal attire"),
        ("Studio Key Light:", "Synthesizes balanced 5600K key lighting"),
        ("Manifold Freeze:", "Base model facial manifold remains frozen"),
        ("Biometric Match:", "Preserves original facial geometry & bone shape"),
        ("ArcFace Retain:", "Target cosine similarity score > 0.80")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "2.4 Flow-Matching Denoising & Master", "4-Step Fast Flow Trajectory & Storage", [
        ("Denoising Flow:", "4 Euler discrete flow-matching steps"),
        ("Seam Eradication:", "Blends neck seam into collar contours"),
        ("Master Reconstruct:", "VAE decodes latent patches into RGB image"),
        ("Cloud Persistence:", "Pushed to images/generated/{uuid}.jpg"),
        ("Master Blob:", "High-resolution formal headshot asset"),
        ("Inference Latency:", "T_inference = 20.0s to 35.0s on ZeroGPU")
    ])

    # Connecting Chevron 2 -> 3
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((1600, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 3: PHASE 3 - POST-COMPOSITE STUDIO RETOUCH LAB
    # =========================================================================
    draw.rectangle([C3_X1, TOP_Y, C3_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C3_X1 + 14, TOP_Y + 14, C3_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C3_X1 + C3_X2) // 2, TOP_Y + 37), "Phase 3: Studio Retouch Lab (OpenCV)", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "3.1 Alpha Matting & Backdrop Recolor", "WithoutBG Cloud API / BRIA RMBG ONNX", [
        ("Sub-Pixel Matting:", "Extracts fine hair strands & suit outlines"),
        ("Alpha Separation:", "Produces 8-bit transparent subject mask"),
        ("Instant Compositor:", "Fills White, Blue, Red, or Gradient"),
        ("Zero GPU Overhead:", "Instant client-side compositing (<50ms)"),
        ("Neural Fallback:", "Embedded BRIA RMBG ONNX offline failover"),
        ("Edge Fidelity:", "Eliminates halo artifacts and green fringes")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "3.2 Dermal Bilateral Smoothing", "Edge-Preserving Skin Micro-Texture Filter", [
        ("Filter Method:", "cv2.bilateralFilter(d=9, sColor=75, sSpace=75)"),
        ("Dermal Protection:", "Keeps natural skin pores & facial lines sharp"),
        ("Blemish Softening:", "Smooths uneven lighting & sensor noise"),
        ("Anti-Plastic:", "Eliminates aggressive AI over-smoothing"),
        ("Intensity Slider:", "User-controlled parametric intensity (0-100)"),
        ("Processing Time:", "T_bilateral < 35ms deterministic execution")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "3.3 Clean-Shaven Grooming & Inpaint", "Morphological Stubble Elimination Engine", [
        ("Follicle Detect:", "HSV color-space dark follicle thresholding"),
        ("Morph Closing:", "cv2.morphologyEx(MORPH_CLOSE, kernel=3x3)"),
        ("Dermal Inpaint:", "Navier-Stokes seamless color filling"),
        ("Chin Box Removal:", "Prevents blurry boundary boxes on the chin"),
        ("Uniformed Standard:", "Complies with Criminology grooming mandates"),
        ("Processing Time:", "T_grooming < 40ms deterministic execution")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "3.4 Cosmetic Clarity & Vibrancy Polish", "Selective Color Space & Contrast Tuning", [
        ("Eye Iris Sharpen:", "CLAHE local contrast enhancement on pupil/iris"),
        ("Catchlight Boost:", "Enhances specular gaze sharpness and focus"),
        ("Lip Saturation:", "Selective pink/red hue saturation boost"),
        ("Expression Lock:", "Mouth geometry, teeth & eyes fully locked"),
        ("Aesthetic Balance:", "Studio-grade post-production cosmetic finish"),
        ("Total Retouch Time:", "T_retouch < 50ms end-to-end execution")
    ])

    # Connecting Chevron 3 -> 4
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((2380, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 4: PHASE 4 - BIOMETRIC 300 DPI SIZING & PRINT SUITE
    # =========================================================================
    draw.rectangle([C4_X1, TOP_Y, C4_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C4_X1 + 14, TOP_Y + 14, C4_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C4_X1 + C4_X2) // 2, TOP_Y + 37), "Phase 4: Biometric 300 DPI Print Suite", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "4.1 Torso Framing & Smart Padding", "Aspect Ratio Expansion & Suit Visibility", [
        ("Chest Clearance:", "+25% vertical clearance above name banner"),
        ("Suit Prominence:", "Guarantees jacket lapels, tie & shoulders seen"),
        ("Corner Sampling:", "Median background sampling fills added canvas"),
        ("Framing Modes:", "'Chest Formal' (50% head) vs 'Biometric' (75%)"),
        ("Anti-Cutoff:", "Prevents tight collar cropping during export"),
        ("Compliance:", "Conforms to Philippine government photo framing")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "4.2 Continuous-Tone 300 DPI Sizing", "Physical Millimeter Regulatory Scaling", [
        ("2x2 Standard ID:", "600 x 600 px (50.8 x 50.8 mm) at 300 DPI"),
        ("Passport Standard:", "413 x 531 px (35.0 x 45.0 mm) DFA standard"),
        ("1x1 Photo Standard:", "300 x 300 px (25.4 x 25.4 mm) bio-data format"),
        ("Interpolation:", "Lanczos high-fidelity resampling filter"),
        ("Optical Scan Ready:", "Zero anti-aliasing blur during physical scan"),
        ("Print Density:", "Continuous 300 Dots Per Inch print fidelity")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "4.3 Official PRC/CSC Name Tag Banner", "Licensure Examination Identification Tag", [
        ("Banner Anatomy:", "Solid white rectangular banner on lower chest"),
        ("Typography Rule:", "Bold sans-serif uppercase SURNAME, FIRST M.I."),
        ("Anchor Position:", "Cleanly anchored below tie knot across chest"),
        ("Board Exam Ready:", "Complies with PRC & Civil Service mandates"),
        ("Automated Placement:", "1-Click generation replaces Photoshop layers"),
        ("Institutional Trust:", "100% accepted for Philippine licensure filings")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "4.4 4R Studio Print Sheet Tessellation", "Multi-Card Print Packaging with Cutlines", [
        ("4R Canvas:", "1800 x 1200 px (4.0 x 6.0 in) at 300 DPI"),
        ("Uniform Layout:", "6x identical 2x2 inch licensure cuts"),
        ("Combo Layout:", "4x 2x2 inch + 8x 1x1 inch multi-package"),
        ("Scissor Cutlines:", "Dashed grey guidelines for physical scissors"),
        ("Commercial Output:", "Matches commercial studio photo print sheets"),
        ("Total Session Latency:", "T_total < 40 seconds end-to-end turnaround")
    ])

    # =========================================================================
    # DATA TRANSFORMATION & LATENCY TELEMETRY DECK (TABLE AT BOTTOM)
    # =========================================================================
    T_TABLE_Y1 = 1810
    T_TABLE_Y2 = 2080
    draw.rectangle([80, T_TABLE_Y1, 3120, T_TABLE_Y2], fill=(252, 252, 252), outline=(0, 0, 0), width=2)
    draw.rectangle([94, T_TABLE_Y1 + 10, 3106, T_TABLE_Y1 + 48], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text((W // 2, T_TABLE_Y1 + 29), "Sequential Data Transformation & Latency Telemetry Deck across Pipeline Stages", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    t_col_w = (3120 - 80) // 4
    table_stages = [
        ("Phase 1: Ingestion Telemetry", [
            ("Input Data Format:", "Raw JPEG/PNG Binary File"),
            ("Output Data Format:", "Base64 Data URI JSON Array"),
            ("Execution Location:", "Client Browser + FastAPI RAM"),
            ("Turnaround Latency:", "T_ingest < 1.8 seconds")
        ]),
        ("Phase 2: Diffusion Telemetry", [
            ("Input Data Format:", "Serialized Base64 + LoRA Weights"),
            ("Output Data Format:", "Master Generated RGB Image Blob"),
            ("Execution Location:", "Hugging Face ZeroGPU (Qwen DiT)"),
            ("Turnaround Latency:", "T_inference = 20s to 35s")
        ]),
        ("Phase 3: Retouch Telemetry", [
            ("Input Data Format:", "Master RGB Portrait Binary"),
            ("Output Data Format:", "Alpha Matte + Retouched RGB"),
            ("Execution Location:", "FastAPI ASGI / Browser Canvas"),
            ("Turnaround Latency:", "T_retouch < 50 milliseconds")
        ]),
        ("Phase 4: Print Telemetry", [
            ("Input Data Format:", "Retouched RGB Portrait"),
            ("Output Data Format:", "Continuous 300 DPI ID / 4R Sheet"),
            ("Execution Location:", "Deterministic Python Canvas Engine"),
            ("Total Session Time:", "T_total < 40.0s (End-to-End)")
        ])
    ]

    for idx, (stitle, srows) in enumerate(table_stages):
        tx1 = 80 + idx * t_col_w
        tx2 = tx1 + t_col_w
        if idx > 0:
            draw.line([(tx1, T_TABLE_Y1 + 48), (tx1, T_TABLE_Y2)], fill=(200, 200, 200), width=1)
        
        draw.text(((tx1 + tx2) // 2, T_TABLE_Y1 + 72), stitle, fill=(0, 0, 0), font=f_box_hdr, anchor="mm")
        draw.line([(tx1 + 20, T_TABLE_Y1 + 92), (tx2 - 20, T_TABLE_Y1 + 92)], fill=(220, 220, 220), width=1)
        
        ry = T_TABLE_Y1 + 104
        for rprefix, rtext in srows:
            draw.text((tx1 + 24, ry), rprefix, fill=(0, 0, 0), font=f_body_bold)
            r_bb = draw.textbbox((tx1 + 24, ry), rprefix, font=f_body_bold)
            draw.text((r_bb[2] + 6, ry), rtext, fill=(30, 30, 30), font=f_body_text)
            ry += 32

    # =========================================================================
    # FOOTER: ACADEMIC CAPTION & COMPREHENSIVE LEGEND
    # =========================================================================
    draw.line([(80, 2110), (3120, 2110)], fill=(0, 0, 0), width=2)

    cap_line1 = "Figure 3. End-to-End Image Transformation Pipeline of Naz Photo Studio (4-Phase Sequential Model Framework)."
    cap_line2 = (
        "The model pipeline executes a 4-phase sequential workflow: Phase 1 ingests and serializes raw portraits into Base64 streams; "
        "Phase 2 deploys Qwen-Image-Edit-2511 with Studio-DeLight LoRA on Hugging Face ZeroGPU for localized attire inpainting;"
    )
    cap_line3 = (
        "Phase 3 executes deterministic OpenCV dermal smoothing, clean-shaven follicle inpainting, and instant backdrop compositing; "
        "and Phase 4 formats portraits into physical continuous-tone 300 DPI deliverables (2x2, Passport, 1x1, 4R Print Sheets) with official PRC/CSC name banners."
    )

    draw.text((W // 2, 2145), cap_line1, fill=(0, 0, 0), font=f_caption_bold, anchor="mm")
    draw.text((W // 2, 2182), cap_line2, fill=(30, 30, 30), font=f_caption_text, anchor="mm")
    draw.text((W // 2, 2218), cap_line3, fill=(60, 60, 60), font=f_caption_text, anchor="mm")

    # Legend Badges at bottom
    legend_y = 2275
    leg_items = [
        ("-> Pipeline Flow:", "Sequential Data & Stage Handoff", (0, 0, 0)),
        ("• Bold Prefixes:", "Architectural Parameters & Technical Standards", (0, 0, 0)),
        ("• Biometric Retention:", "ArcFace Cosine Similarity Threshold > 0.80", (0, 110, 0)),
        ("• Resolution Standard:", "Continuous-Tone 300 DPI Physical Print Fidelity", (0, 70, 160))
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
    out_png = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_3_Model_Pipeline_Academic.png"
    out_jpg = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_3_Model_Pipeline_Academic.jpg"
    img.save(out_png, "PNG")
    img.save(out_jpg, "JPEG", quality=98)
    
    # Also copy to artifact directory
    artifact_jpg = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d\Figure_3_Model_Pipeline_Academic.jpg"
    img.save(artifact_jpg, "JPEG", quality=98)
    print("SUCCESS: Rendered Figure 3 Academic Pipeline to:", out_jpg)

if __name__ == "__main__":
    generate_academic_pipeline_diagram()
