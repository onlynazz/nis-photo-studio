import os
import math
from PIL import Image, ImageDraw, ImageFont

def create_revised_framework_ipo():
    # 2560 x 1440 Ultra-HD Canvas
    W, H = 2560, 1440
    img = Image.new("RGBA", (W, H), (10, 16, 26, 255)) # Deep tech slate background #0a101a
    draw = ImageDraw.Draw(img)

    # Windows Segoe UI Fonts
    font_dir = r"C:\Windows\Fonts"
    try:
        f_main_title = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 38)
        f_subtitle = ImageFont.truetype(os.path.join(font_dir, "segoeui.ttf"), 20)
        f_col_hdr = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 28)
        f_stage_hdr = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 20)
        f_card_title = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 18)
        f_card_sub = ImageFont.truetype(os.path.join(font_dir, "segoeui.ttf"), 14)
        f_bullet_bold = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 14)
        f_bullet_txt = ImageFont.truetype(os.path.join(font_dir, "segoeui.ttf"), 14)
        f_caption_bold = ImageFont.truetype(os.path.join(font_dir, "segoeuib.ttf"), 22)
        f_caption_txt = ImageFont.truetype(os.path.join(font_dir, "segoeui.ttf"), 20)
        f_tag = ImageFont.truetype(os.path.join(font_dir, "consola.ttf"), 13)
    except Exception as e:
        print("Font fallback error:", e)
        f_main_title = ImageFont.load_default()
        f_subtitle = ImageFont.load_default()
        f_col_hdr = ImageFont.load_default()
        f_stage_hdr = ImageFont.load_default()
        f_card_title = ImageFont.load_default()
        f_card_sub = ImageFont.load_default()
        f_bullet_bold = ImageFont.load_default()
        f_bullet_txt = ImageFont.load_default()
        f_caption_bold = ImageFont.load_default()
        f_caption_txt = ImageFont.load_default()
        f_tag = ImageFont.load_default()

    # 1. Subtle Cybernetic Background Grid
    grid_col = (20, 32, 52, 90)
    for x in range(0, W, 60):
        draw.line([(x, 0), (x, H)], fill=grid_col, width=1)
    for y in range(0, H, 60):
        draw.line([(0, y), (W, y)], fill=grid_col, width=1)

    # 2. Main Title Banner at Top
    title_text = "FRAMEWORK DESIGN: IPO MODEL FOR APPLIED IMAGE-TO-IMAGE GENERATION THESIS"
    subtitle_text = "Two-Stage Hybrid Architecture: Generative Vision Transformer & Deterministic Biometric ID Photofinishing"
    
    # Outer title glow bar
    draw.rounded_rectangle([200, 24, W - 200, 104], radius=16, fill=(16, 26, 42, 220), outline=(56, 189, 248, 120), width=2)
    draw.text((W // 2, 48), title_text, fill=(240, 249, 255), font=f_main_title, anchor="mm")
    draw.text((W // 2, 84), subtitle_text, fill=(56, 189, 248), font=f_subtitle, anchor="mm")

    # Helper: draw rounded card with border & background
    def draw_card(box, title, subtitle, bullets, bg_col, border_col, title_col=(240, 249, 255), badge_text=None, badge_col=None):
        x1, y1, x2, y2 = box
        draw.rounded_rectangle([x1, y1, x2, y2], radius=12, fill=bg_col, outline=border_col, width=2)
        
        # Header title
        curr_y = y1 + 14
        draw.text((x1 + 16, curr_y), title, fill=title_col, font=f_card_title)
        
        # Badge on right
        if badge_text and badge_col:
            bbox = draw.textbbox((0, 0), badge_text, font=f_tag)
            bw, bh = bbox[2] - bbox[0] + 12, bbox[3] - bbox[1] + 6
            bx2 = x2 - 14
            bx1 = bx2 - bw
            draw.rounded_rectangle([bx1, curr_y - 2, bx2, curr_y + bh], radius=4, fill=badge_col[0], outline=badge_col[1], width=1)
            draw.text((bx1 + 6, curr_y), badge_text, fill=badge_col[2], font=f_tag)

        curr_y += 24
        if subtitle:
            draw.text((x1 + 16, curr_y), subtitle, fill=(148, 163, 184), font=f_card_sub)
            curr_y += 22

        # Subtle divider line
        draw.line([(x1 + 14, curr_y), (x2 - 14, curr_y)], fill=(border_col[0], border_col[1], border_col[2], 70), width=1)
        curr_y += 10

        # Bullets
        for b_bold, b_txt in bullets:
            draw.text((x1 + 18, curr_y), "•", fill=title_col, font=f_bullet_bold)
            draw.text((x1 + 32, curr_y), b_bold, fill=(226, 232, 240), font=f_bullet_bold)
            b_bbox = draw.textbbox((x1 + 32, curr_y), b_bold, font=f_bullet_bold)
            draw.text((b_bbox[2] + 4, curr_y), b_txt, fill=(148, 163, 184), font=f_bullet_txt)
            curr_y += 20

    # Layout Coordinates
    TOP_Y = 124
    BOT_Y = 1110
    EVAL_TOP_Y = 1130
    EVAL_BOT_Y = 1350

    # Three Columns:
    # Col 1: INPUT [60, 680] (Width 620)
    # Col 2: PROCESS [720, 1840] (Width 1120)
    # Col 3: OUTPUT [1880, 2500] (Width 620)
    
    C1_X1, C1_X2 = 60, 680
    C2_X1, C2_X2 = 720, 1840
    C3_X1, C3_X2 = 1880, 2500

    # =========================================================================
    # COLUMN 1: INPUT (Cyan Theme #0284c7 / #38bdf8)
    # =========================================================================
    draw.rounded_rectangle([C1_X1, TOP_Y, C1_X2, BOT_Y], radius=20, fill=(12, 28, 46, 210), outline=(56, 189, 248, 220), width=2)
    # Column Header Badge
    draw.rounded_rectangle([C1_X1 + 20, TOP_Y + 16, C1_X2 - 20, TOP_Y + 66], radius=10, fill=(14, 116, 144, 140), outline=(56, 189, 248, 180), width=2)
    draw.text(((C1_X1 + C1_X2) // 2, TOP_Y + 41), "INPUT (Phase 1)", fill=(56, 189, 248), font=f_col_hdr, anchor="mm")

    in_y = TOP_Y + 82
    in_card_h = 210
    in_gap = 18

    # Input Card 1: User Raw Photo
    draw_card(
        [C1_X1 + 20, in_y, C1_X2 - 20, in_y + in_card_h],
        "User Raw Portrait Photo",
        "Source unconstrained digital photo capture",
        [
            ("Format:", "JPG, PNG standard digital portrait images"),
            ("Composition:", "Single-subject headshot or upper torso"),
            ("Resolution:", "Camera resolution from mobile or desktop"),
            ("Validation:", "MIME type, aspect ratio & buffer bounds")
        ],
        bg_col=(15, 23, 42, 220), border_col=(56, 189, 248, 140), title_col=(56, 189, 248),
        badge_text="INPUT DATA", badge_col=((14, 116, 144, 160), (56, 189, 248, 180), (224, 242, 254))
    )

    in_y += in_card_h + in_gap
    # Input Card 2: Zero-Prompt Template Selection
    draw_card(
        [C1_X1 + 20, in_y, C1_X2 - 20, in_y + in_card_h],
        "Template Presets (Zero-Prompt)",
        "Deterministic visual controls concealing prompt tokens",
        [
            ("Attire Styles:", "Professional Suit, White T-Shirt, Barong"),
            ("Backdrop Modes:", "Studio White, Formal Gradient, Executive"),
            ("Parnas Abstraction:", "Conceals syntax, steps, CFG & weights"),
            ("Interaction:", "Single-click preset card trigger (Zero-Prompt)")
        ],
        bg_col=(15, 23, 42, 220), border_col=(56, 189, 248, 140), title_col=(56, 189, 248),
        badge_text="GUI PRESET", badge_col=((14, 116, 144, 160), (56, 189, 248, 180), (224, 242, 254))
    )

    in_y += in_card_h + in_gap
    # Input Card 3: Downstream Retouch & ID Sizing Specs
    draw_card(
        [C1_X1 + 20, in_y, C1_X2 - 20, in_y + in_card_h],
        "Retouch & ID Sizing Parameters",
        "Photofinishing, grooming, and regulatory standards",
        [
            ("Dermal Retouch:", "Skin smooth slider (0-100), eye clarity"),
            ("Grooming:", "Clean-shaven beard/mustache removal toggle"),
            ("ID Card Standard:", "2x2 Inch, 35x45mm Passport, 1x1, 4R Sheet"),
            ("Licensure Name:", "PRC/CSC full string ('SURNAME, FIRST M.I.')")
        ],
        bg_col=(15, 23, 42, 220), border_col=(56, 189, 248, 140), title_col=(56, 189, 248),
        badge_text="STUDIO SPECS", badge_col=((14, 116, 144, 160), (56, 189, 248, 180), (224, 242, 254))
    )

    in_y += in_card_h + in_gap
    # Input Card 4: Hidden Prompts & Auth Directives
    draw_card(
        [C1_X1 + 20, in_y, C1_X2 - 20, in_y + in_card_h],
        "System Directives & Authentication",
        "Stateless security and pre-engineered prompt matrices",
        [
            ("Hidden Prompts:", "Negative token arrays & quality modifiers"),
            ("PEFT Identifier:", "Studio-DeLight LoRA adapter identifier"),
            ("Auth Session:", "Supabase JWT session token & API secrets"),
            ("Timeout Policy:", "300.0s async network tolerance ceiling")
        ],
        bg_col=(15, 23, 42, 220), border_col=(56, 189, 248, 140), title_col=(56, 189, 248),
        badge_text="SYSTEM CONF", badge_col=((14, 116, 144, 160), (56, 189, 248, 180), (224, 242, 254))
    )

    # Chevrons between Col 1 and Col 2
    for cy in [TOP_Y + 180, TOP_Y + 410, TOP_Y + 640, TOP_Y + 870]:
        draw.text((698, cy), ">>", fill=(56, 189, 248, 200), font=f_col_hdr, anchor="mm")

    # =========================================================================
    # COLUMN 2: PROCESS (Purple Theme #9333ea / #c084fc - Two-Stage Architecture)
    # =========================================================================
    draw.rounded_rectangle([C2_X1, TOP_Y, C2_X2, BOT_Y], radius=20, fill=(24, 16, 42, 210), outline=(192, 132, 252, 220), width=2)
    # Column Header Badge
    draw.rounded_rectangle([C2_X1 + 20, TOP_Y + 16, C2_X2 - 20, TOP_Y + 66], radius=10, fill=(107, 33, 168, 140), outline=(192, 132, 252, 180), width=2)
    draw.text(((C2_X1 + C2_X2) // 2, TOP_Y + 41), "PROCESS (Phase 2: Two-Stage Hybrid Architecture)", fill=(192, 132, 252), font=f_col_hdr, anchor="mm")

    # --- STAGE 1: Generative Attire & Lighting Pipeline ---
    s1_y = TOP_Y + 80
    draw.rounded_rectangle([C2_X1 + 20, s1_y, C2_X2 - 20, s1_y + 420], radius=14, fill=(17, 24, 39, 230), outline=(168, 85, 247, 160), width=2)
    # Stage 1 Sub-Header
    draw.text((C2_X1 + 36, s1_y + 24), "STAGE 1: GENERATIVE ATTIRE & LIGHTING PIPELINE (CLOUD AI)", fill=(216, 180, 254), font=f_stage_hdr)
    draw.line([(C2_X1 + 34, s1_y + 44), (C2_X2 - 34, s1_y + 44)], fill=(168, 85, 247, 90), width=1)

    # 4 Inner Cards in Stage 1 (2x2 Grid)
    s1_w = (C2_X2 - C2_X1 - 60) // 2
    s1_c1_x1 = C2_X1 + 30
    s1_c1_x2 = s1_c1_x1 + s1_w
    s1_c2_x1 = s1_c1_x2 + 16
    s1_c2_x2 = C2_X2 - 30

    card_s1_h = 160
    # S1 Card 1: Client State Binding
    draw_card(
        [s1_c1_x1, s1_y + 54, s1_c1_x2, s1_y + 54 + card_s1_h],
        "Client State Binding", "React 19 SPA lifecycle management",
        [
            ("Reactive State:", "Tracks upload binary & preset choices"),
            ("Scanline UI:", "Real-time generation telemetry deck"),
            ("Payload Packaging:", "Constructs multipart API request")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S1 Card 2: FastAPI Middleware Gateway
    draw_card(
        [s1_c2_x1, s1_y + 54, s1_c2_x2, s1_y + 54 + card_s1_h],
        "FastAPI Stateless Middleware", "Data bridging & memory buffer gateway",
        [
            ("Base64 Serializer:", "Converts cloud assets to data URIs"),
            ("RAM Buffering:", "Stateless memory allocation & auto-purge"),
            ("Fault Tolerance:", "300.0s async timeout client resilience")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S1 Card 3: Qwen-Image-Edit Diffusion Engine
    draw_card(
        [s1_c1_x1, s1_y + 226, s1_c1_x2, s1_y + 226 + card_s1_h],
        "Qwen-Image-Edit Diffusion Transformer", "ZeroGPU instruction-guided generative model",
        [
            ("Architecture:", "Patch-based Diffusion Transformer (DiT)"),
            ("Euler Flow:", "Instruction-guided semantic inpainting"),
            ("Spatial Attention:", "Preserves original unmasked facial tokens")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S1 Card 4: LoRA Adapter & Cloud Persistence
    draw_card(
        [s1_c2_x1, s1_y + 226, s1_c2_x2, s1_y + 226 + card_s1_h],
        "LoRA Adapter & Cloud Persistence", "PEFT injection & Supabase S3 bucket CDN",
        [
            ("Studio-DeLight:", "Low-rank attire & lighting adaptation"),
            ("Zero Drift:", "Confines weights strictly to clothing subspace"),
            ("Supabase CDN:", "Persistent storage in images/generated/")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # Stage Transfer Arrow
    draw.text(((C2_X1 + C2_X2) // 2, s1_y + 434), "VV  DOWNSTREAM HANDOFF TO DETERMINISTIC LAB  VV", fill=(216, 180, 254, 220), font=f_stage_hdr, anchor="mm")

    # --- STAGE 2: Post-Composite Retouch Lab & Biometric Sizing Suite ---
    s2_y = TOP_Y + 524
    draw.rounded_rectangle([C2_X1 + 20, s2_y, C2_X2 - 20, s2_y + 446], radius=14, fill=(17, 24, 39, 230), outline=(192, 132, 252, 160), width=2)
    # Stage 2 Sub-Header
    draw.text((C2_X1 + 36, s2_y + 24), "STAGE 2: POST-COMPOSITE RETOUCH LAB & BIOMETRIC SIZING SUITE (DETERMINISTIC)", fill=(216, 180, 254), font=f_stage_hdr)
    draw.line([(C2_X1 + 34, s2_y + 44), (C2_X2 - 34, s2_y + 44)], fill=(168, 85, 247, 90), width=1)

    # 4 Inner Cards in Stage 2 (2x2 Grid)
    card_s2_h = 172
    # S2 Card 1: Alpha Matting & Backdrop Compositing
    draw_card(
        [s1_c1_x1, s2_y + 54, s1_c1_x2, s2_y + 54 + card_s2_h],
        "Sub-Engine A: Alpha Matting & Compositor", "WithoutBG / RMBG sub-pixel boundary isolation",
        [
            ("Matting Pipeline:", "Alpha mask segmentation around hair & collar"),
            ("Color Compositor:", "Instant fill for White, Blue, Red, Gradient"),
            ("Zero GPU Call:", "Instant client-side compositing (< 50ms)"),
            ("Edge Fidelity:", "Preserves fine hair strands without green halos")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S2 Card 2: Dermal & Grooming Retouching Engine
    draw_card(
        [s1_c2_x1, s2_y + 54, s1_c2_x2, s2_y + 54 + card_s2_h],
        "Sub-Engine B: Dermal & Grooming Engine", "Deterministic OpenCV bilateral filtering & inpainting",
        [
            ("Bilateral Smoothing:", "Edge-preserving filter keeps pores natural"),
            ("Clean-Shaven Grooming:", "Color threshold + morphological inpainting"),
            ("Facial Feature Lock:", "Eliminates blurry chin boxes and artifacts"),
            ("Cosmetic Accents:", "Selective eye clarity & lip hue vibrancy boost")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S2 Card 3: Biometric Sizing & Torso Framing Suite
    draw_card(
        [s1_c1_x1, s2_y + 242, s1_c1_x2, s2_y + 242 + card_s2_h],
        "Sub-Engine C: Biometric Sizing & Framing", "Continuous-tone 300 DPI compliance engine",
        [
            ("Philippine Standards:", "2x2 Inch, 35x45mm Passport, 1x1 Inch"),
            ("Torso Framing Mode:", "Expands aspect ratio so suit shoulders stay visible"),
            ("ICAO Doc 9303:", "Enforces 70%-80% biometric facial ratios"),
            ("Smart Padding:", "Samples corner background to prevent suit cut-off")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # S2 Card 4: PRC/CSC Name Tag & 4R Print Tessellation
    draw_card(
        [s1_c2_x1, s2_y + 242, s1_c2_x2, s2_y + 242 + card_s2_h],
        "Sub-Engine D: PRC/CSC Banner & 4R Tessellation", "Official institutional print-ready packaging",
        [
            ("PRC/CSC Name Banner:", "Official white banner on lower chest area"),
            ("Typography:", "Bold uppercase sans-serif ('SURNAME, FIRST M.I.')"),
            ("4R Multi-Print Sheet:", "1800x1200 px studio sheet (uniform & combo)"),
            ("Cutting Guides:", "Dashed scissor lines for physical trimming")
        ],
        bg_col=(15, 23, 42, 200), border_col=(192, 132, 252, 110), title_col=(216, 180, 254)
    )

    # Chevrons between Col 2 and Col 3
    for cy in [TOP_Y + 180, TOP_Y + 410, TOP_Y + 640, TOP_Y + 870]:
        draw.text((1860, cy), ">>", fill=(52, 211, 153, 200), font=f_col_hdr, anchor="mm")

    # =========================================================================
    # COLUMN 3: OUTPUT (Green Theme #059669 / #34d399)
    # =========================================================================
    draw.rounded_rectangle([C3_X1, TOP_Y, C3_X2, BOT_Y], radius=20, fill=(12, 36, 28, 210), outline=(52, 211, 153, 220), width=2)
    # Column Header Badge
    draw.rounded_rectangle([C3_X1 + 20, TOP_Y + 16, C3_X2 - 20, TOP_Y + 66], radius=10, fill=(4, 120, 87, 140), outline=(52, 211, 153, 180), width=2)
    draw.text(((C3_X1 + C3_X2) // 2, TOP_Y + 41), "OUTPUT (Phase 3)", fill=(52, 211, 153), font=f_col_hdr, anchor="mm")

    out_y = TOP_Y + 82
    out_card_h = 210
    out_gap = 18

    # Output Card 1: 300 DPI Philippine ID Deliverables
    draw_card(
        [C3_X1 + 20, out_y, C3_X2 - 20, out_y + out_card_h],
        "Philippine Regulatory ID Deliverables",
        "Continuous-tone 300 DPI physical-print ready files",
        [
            ("2x2 Inch Standard ID:", "600 x 600 px (50.8 x 50.8 mm) 300 DPI"),
            ("Philippine Passport:", "413 x 531 px (35.0 x 45.0 mm) DFA standard"),
            ("1x1 Inch Standard Photo:", "300 x 300 px (25.4 x 25.4 mm) bio-data"),
            ("4R Studio Print Sheet:", "1800 x 1200 px (4x6 in) multi-copy package")
        ],
        bg_col=(15, 23, 42, 220), border_col=(52, 211, 153, 140), title_col=(52, 211, 153),
        badge_text="300 DPI PRINT", badge_col=((4, 120, 87, 160), (52, 211, 153, 180), (209, 250, 229))
    )

    out_y += out_card_h + out_gap
    # Output Card 2: Official PRC / CSC Licensure Package
    draw_card(
        [C3_X1 + 20, out_y, C3_X2 - 20, out_y + out_card_h],
        "Official PRC / CSC Licensure Headshot",
        "Institutional compliance for board exam applications",
        [
            ("Suit Prominence:", "Full collar, tie knot, & shoulders clearly visible"),
            ("Name Tag Banner:", "Solid white banner anchored at chest level"),
            ("Typography Compliance:", "Bold sans-serif SURNAME, FIRST M.I. text"),
            ("Zero Manual Editing:", "1-click generation replaces Photoshop steps")
        ],
        bg_col=(15, 23, 42, 220), border_col=(52, 211, 153, 140), title_col=(52, 211, 153),
        badge_text="PRC/CSC READY", badge_col=((4, 120, 87, 160), (52, 211, 153, 180), (209, 250, 229))
    )

    out_y += out_card_h + out_gap
    # Output Card 3: Studio-Retouched Master Portrait
    draw_card(
        [C3_X1 + 20, out_y, C3_X2 - 20, out_y + out_card_h],
        "Studio-Retouched Master Portrait",
        "Deterministic blemish-free studio aesthetic",
        [
            ("Clean-Shaven Grooming:", "Stubble removed without smearing facial skin"),
            ("Dermal Texture:", "Pores & skin contours natural (no plastic look)"),
            ("Custom Backdrops:", "Studio White, Off-White, Blue, Red, Gradient"),
            ("Facial Expressiveness:", "Original eye clarity, teeth & expression intact")
        ],
        bg_col=(15, 23, 42, 220), border_col=(52, 211, 153, 140), title_col=(52, 211, 153),
        badge_text="RETOUCHED", badge_col=((4, 120, 87, 160), (52, 211, 153, 180), (209, 250, 229))
    )

    out_y += out_card_h + out_gap
    # Output Card 4: Biometric Facial Identity Retention
    draw_card(
        [C3_X1 + 20, out_y, C3_X2 - 20, out_y + out_card_h],
        "Biometric Facial Identity Retention",
        "Mathematically verified zero facial distortion",
        [
            ("Deep Embeddings:", "512-D hypersphere vector via ArcFace"),
            ("Cosine Similarity:", "Scores consistently exceed 0.80 benchmark"),
            ("Facial Landmark Lock:", "Zero drift in bone structure or eye shape"),
            ("Downloadable Asset:", "Single-click download (PNG / JPG / Print-Ready)")
        ],
        bg_col=(15, 23, 42, 220), border_col=(52, 211, 153, 140), title_col=(52, 211, 153),
        badge_text="ARCFACE > 0.80", badge_col=((4, 120, 87, 160), (52, 211, 153, 180), (209, 250, 229))
    )

    # =========================================================================
    # BOTTOM SPANNING BAR: FEEDBACK & EVALUATION (Amber/Gold Theme #d97706 / #fbbf24)
    # Aligned with SOP 5 (ISO/IEC 25010) and Biometric Verification
    # =========================================================================
    draw.rounded_rectangle([C1_X1, EVAL_TOP_Y, C3_X2, EVAL_BOT_Y], radius=20, fill=(28, 24, 16, 230), outline=(251, 191, 36, 200), width=2)
    # Header badge
    draw.rounded_rectangle([C1_X1 + 24, EVAL_TOP_Y + 14, C1_X1 + 420, EVAL_TOP_Y + 54], radius=8, fill=(180, 83, 9, 140), outline=(251, 191, 36, 180), width=1)
    draw.text((C1_X1 + 222, EVAL_TOP_Y + 34), "FEEDBACK, EVALUATION & BENCHMARKS (SOP 5)", fill=(254, 240, 138), font=f_card_title, anchor="mm")

    # 4 Structured Evaluation Cards across the bottom
    eval_w = (C3_X2 - C1_X1 - 80) // 4
    eval_h = 136
    eval_card_y = EVAL_TOP_Y + 66

    eval_data = [
        (
            "Functionality & Portability",
            "ISO/IEC 25010 Quality Model",
            [
                ("Test Matrix:", "100% Pass across Presets & Retouching"),
                ("Portability:", "Responsive across Mobile & Desktop browsers"),
                ("Zero Install:", "Runs entirely client-side via Web Standards")
            ],
            (254, 240, 138)
        ),
        (
            "Efficiency & Latency (T_total)",
            "System Performance Benchmarks",
            [
                ("Inference Speed:", "20s to 35s on Hugging Face ZeroGPU"),
                ("Retouch Speed:", "< 50ms deterministic local execution"),
                ("End-to-End Latency:", "Sub-40s complete session turnaround")
            ],
            (254, 240, 138)
        ),
        (
            "Usability & Cognitive Load",
            "Standardized Survey Instrument",
            [
                ("System Usability Scale:", "10-item Likert survey for non-tech users"),
                ("Target Score:", "SUS composite score exceeding 75 ('Good')"),
                ("User Demographics:", "Criminology, Business & MSME evaluators")
            ],
            (254, 240, 138)
        ),
        (
            "Biometric Verification",
            "Deep Metric Facial Identity Matching",
            [
                ("ArcFace Similarity:", "Cosine similarity threshold exceeding 0.80"),
                ("Identity Integrity:", "Mathematically proves face is identical"),
                ("Institutional Check:", "Passes regulatory photo scan requirements")
            ],
            (254, 240, 138)
        )
    ]

    for idx, (etitle, esub, ebullets, ecol) in enumerate(eval_data):
        ex1 = C1_X1 + 20 + idx * (eval_w + 14)
        ex2 = ex1 + eval_w
        draw_card(
            [ex1, eval_card_y, ex2, eval_card_y + eval_h],
            etitle, esub, ebullets,
            bg_col=(15, 23, 42, 210), border_col=(251, 191, 36, 120), title_col=ecol
        )

    # Glowing Feedback Loops: Connecting lines back from Output to Feedback Bar and Input
    fb_col = (251, 191, 36, 160)
    # Output to Feedback link
    draw.line([(C3_X1 + 310, BOT_Y), (C3_X1 + 310, EVAL_TOP_Y)], fill=fb_col, width=3)
    draw.polygon([(C3_X1 + 304, EVAL_TOP_Y - 2), (C3_X1 + 316, EVAL_TOP_Y - 2), (C3_X1 + 310, EVAL_TOP_Y + 8)], fill=fb_col)

    # Feedback loop return to Process & Input
    draw.line([(C1_X1 + 10, EVAL_TOP_Y + 70), (C1_X1 - 25, EVAL_TOP_Y + 70), (C1_X1 - 25, TOP_Y + 300), (C1_X1, TOP_Y + 300)], fill=fb_col, width=2)
    draw.polygon([(C1_X1 - 2, TOP_Y + 294), (C1_X1 - 2, TOP_Y + 306), (C1_X1 + 8, TOP_Y + 300)], fill=fb_col)

    # 3. Figure Caption at Bottom (Academic Style)
    cap_y = H - 42
    draw.text((W // 2, cap_y), "Figure 2. Conceptual Framework of the Study (Input-Process-Output Model with Two-Stage Hybrid Architecture)", fill=(226, 232, 240), font=f_caption_bold, anchor="mm")

    # Save outputs
    # 1. Project Directory
    proj_path = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\framework_design_revised.jpg"
    img_rgb = img.convert("RGB")
    img_rgb.save(proj_path, "JPEG", quality=96)
    print("Saved revised framework diagram to:", proj_path)

    # Also overwrite the primary framework_design.jpg so Chapter 1 Markdown renders it automatically!
    orig_path = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\framework_design.jpg"
    img_rgb.save(orig_path, "JPEG", quality=96)
    print("Updated original framework_design.jpg in thesis folder.")

    # 2. Artifact Directory
    artifact_path = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d\framework_design_revised.jpg"
    img_rgb.save(artifact_path, "JPEG", quality=96)
    print("Saved copy to artifact directory:", artifact_path)

if __name__ == "__main__":
    create_revised_framework_ipo()
