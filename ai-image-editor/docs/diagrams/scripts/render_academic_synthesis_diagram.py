import os
import math
from PIL import Image, ImageDraw, ImageFont

def generate_academic_synthesis_diagram():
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
    f_caption_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 19)
    f_caption_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 18)
    f_legend_bold = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 17)
    f_legend_text = ImageFont.truetype(os.path.join(font_dir, "times.ttf"), 17)
    f_chev = ImageFont.truetype(os.path.join(font_dir, "timesbd.ttf"), 32)

    # 1. Main Academic Title
    draw.text((W // 2, 50), "FIGURE 4: SYNTHESIS OF THE STUDY (KNOWLEDGE PROGRESSION MAP)", fill=(0, 0, 0), font=f_title, anchor="mm")
    draw.text((W // 2, 90), "Progression from Literature Chasms & Theoretical Foundations to Systematic Innovations & Delivered Outcomes", fill=(50, 50, 50), font=f_subtitle, anchor="mm")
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

    C1_X1, C1_X2 = 80, 780      # Stage 1: Literature Gaps
    C2_X1, C2_X2 = 860, 1560    # Stage 2: Theoretical Foundations
    C3_X1, C3_X2 = 1640, 2340   # Stage 3: Engineering Innovations
    C4_X1, C4_X2 = 2420, 3120   # Stage 4: Delivered Outcomes

    box_h = 360
    box_gap = 26

    # =========================================================================
    # COLUMN 1: STAGE 1 - IDENTIFIED LITERATURE CHASMS (GAPS)
    # =========================================================================
    draw.rectangle([C1_X1, TOP_Y, C1_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C1_X1 + 14, TOP_Y + 14, C1_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C1_X1 + C1_X2) // 2, TOP_Y + 37), "Stage 1: Identified Literature Chasms (Gaps)", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "Chasm 1: The Usability Barrier", "The Prompt Engineering Dilemma in Generative AI", [
        ("Prior Literature:", "Liu et al. (2023); Zamfirescu-Pereira et al. (2023)"),
        ("Empirical Barrier:", "Esoteric token syntax, CFG, & negative matrices"),
        ("Cognitive Fatigue:", "High trial-and-error failure for non-technical users"),
        ("Demographic Divide:", "Students & MSMEs excluded from generative utility"),
        ("Accessibility Gap:", "Lack of single-click, deterministic visual presets"),
        ("Study Target:", "Eliminate text prompt inputs completely from GUI")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "Chasm 2: Identity Drift Problem", "Morphological Facial Distortion in Image Inpainting", [
        ("Prior Literature:", "Gal et al. (2022); Ruiz et al. (2023) DreamBooth"),
        ("Generative Drift:", "AI alters bone structure, skin complexion, and eyes"),
        ("Crude 2D Cutouts:", "Mobile apps paste flat, unlit suit stickers with seams"),
        ("Biometric Risk:", "Altered faces fail official automated identity scans"),
        ("Seam Warping:", "Awkward neck transitions and mismatched lighting"),
        ("Study Target:", "Guarantee 100% biometric facial identity preservation")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "Chasm 3: The Compute Disparity", "Multi-Billion Parameter Models vs. Client Hardware", [
        ("Prior Literature:", "Fielding (2000); Newman (2021); Zhang et al. (2023)"),
        ("Hardware Barrier:", "Diffusion transformers require 16GB+ VRAM ($1,500+)"),
        ("Client Hardware:", "Students & casual users operate budget laptops/mobile"),
        ("Latency Asymmetry:", "Web servers drop connections (>15s) during GPU sampling"),
        ("Memory Exhaustion:", "Server disk leaks from temporary image conversions"),
        ("Study Target:", "Engineer stateless, hardware-invariant web middleware")
    ])

    y += box_h + box_gap
    draw_module_box([C1_X1 + 14, y, C1_X2 - 14, y + box_h], "Chasm 4: Physical Print Compliance", "Digital Screen Resolution vs. Institutional Standards", [
        ("Prior Literature:", "ICAO Doc 9303; ISO/IEC 19794-5; PRC (2021); CSC (2023)"),
        ("Resolution Gap:", "Screen generation produces low 72 DPI pixelated prints"),
        ("Framing Defect:", "AI crops suit lapels, tie knots, and shoulder contours"),
        ("Missing Regulations:", "Commercial AI lacks PRC/CSC Name Tags & 4R sheets"),
        ("Grooming Defect:", "AI smears skin or creates blurry facial stubble boxes"),
        ("Study Target:", "Deliver continuous 300 DPI physical photofinishing")
    ])

    # Connecting Chevron 1 -> 2
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((820, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 2: STAGE 2 - THEORETICAL FOUNDATIONS & PARADIGMS
    # =========================================================================
    draw.rectangle([C2_X1, TOP_Y, C2_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C2_X1 + 14, TOP_Y + 14, C2_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C2_X1 + C2_X2) // 2, TOP_Y + 37), "Stage 2: Theoretical Foundations & Paradigms", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "Theory of Abstraction & Hiding", "David Parnas (1972) & C.A.R. Hoare (1969)", [
        ("Core Principle:", "Conceal internal system mechanics behind clean GUI"),
        ("Information Hiding:", "Eliminates prompt syntax errors & cognitive overhead"),
        ("Declarative Design:", "Users specify high-level intent via visual presets"),
        ("Modularity:", "Decouples user experience from foundation model weights"),
        ("Human-AI Shift:", "Replaces trial-and-error prompt engineering"),
        ("Academic Anchor:", "Grounds Objective 1 (Zero-Prompt Presentation Tier)")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "PEFT Theory & Metric Learning", "Hu et al. (2021) & Jiankang Deng et al. (2019)", [
        ("LoRA Decomposition:", "Weight update factored into W = W0 + B*A (rank r=16)"),
        ("Subspace Locking:", "Confines generative editing strictly to clothing region"),
        ("Manifold Freeze:", "Base model facial weights remain completely untouched"),
        ("ArcFace Metric:", "512-D deep normalized hypersphere embedding"),
        ("Cosine Similarity:", "Scores > 0.80 mathematically prove identity retention"),
        ("Academic Anchor:", "Grounds Objective 3 (Identity-Preserving Inference)")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "Decoupled Distributed Paradigm", "Roy Fielding (2000) & Sam Newman (2021)", [
        ("Tier Decomposition:", "Client SPA, Stateless Middleware, Compute Clusters"),
        ("Hardware Invariance:", "Client offloads multi-billion parameter AI to cloud"),
        ("Stateless Buffering:", "In-memory RAM buffers prevent server disk bloat"),
        ("Async Resilience:", "Non-blocking event loop tolerates 300s GPU latency"),
        ("Horizontal Scale:", "Serverless architecture supports heavy student bursts"),
        ("Academic Anchor:", "Grounds Objective 2 (Stateless FastAPI Middleware)")
    ])

    y += box_h + box_gap
    draw_module_box([C2_X1 + 14, y, C2_X2 - 14, y + box_h], "Biometric & Print Standards", "ICAO Doc 9303, ISO/IEC 19794-5 & PRC/CSC Mandates", [
        ("Continuous 300 DPI:", "Eliminates anti-aliasing scan blur on physical prints"),
        ("Biometric Framing:", "Strict head-to-canvas height ratios (70%-80% vs 50%-55%)"),
        ("Institutional Rules:", "Mandatory solid white lower chest name banner"),
        ("Tessellation Math:", "Standard 4R (101.6x152.4mm) physical print layout"),
        ("Edge-Preserving:", "Bilateral filtering preserves skin pores without blur"),
        ("Academic Anchor:", "Grounds Objective 4d (Biometric Sizing Suite)")
    ])

    # Connecting Chevron 2 -> 3
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((1600, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 3: STAGE 3 - SYSTEMATIC ENGINEERING INNOVATIONS
    # =========================================================================
    draw.rectangle([C3_X1, TOP_Y, C3_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C3_X1 + 14, TOP_Y + 14, C3_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C3_X1 + C3_X2) // 2, TOP_Y + 37), "Stage 3: Engineering Innovations (Naz Studio)", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "Zero-Prompt Presentation Tier", "React 19 SPA Template-Driven Architecture", [
        ("1-Click Presets:", "Attire styles (Suit, Shirt, Barong) replace prompt boxes"),
        ("Hidden Prompts:", "Negative token arrays & CFG scales silently mapped"),
        ("Live Telemetry:", "Real-time generation scanline & progress feedback"),
        ("Dual Lifecycle:", "Direct downstream handoff to Studio Retouch Lab"),
        ("Split Inspection:", "Side-by-side interactive before/after split slider"),
        ("Zero Technical Skill:", "Operable by non-technical students without training")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "Qwen DiT + Studio-DeLight LoRA", "Instruction-Guided Inpainting & PEFT Adapter", [
        ("Foundation DiT:", "Qwen-Image-Edit-2511 Transformer on ZeroGPU"),
        ("LoRA Adapter:", "Studio-DeLight weights injected at runtime (rank r=16)"),
        ("Attire Subspace:", "Synthesizes dark suit lapels, tie knot & collar geometry"),
        ("Studio Key Light:", "Balanced 5600K studio portrait lighting simulation"),
        ("Euler Flow Trajectory:", "4-step fast reverse flow matching trajectory"),
        ("Identity Verification:", "ArcFace cosine similarity score > 0.80 benchmark")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "Stateless FastAPI Middleware", "Asynchronous In-Memory Streaming Gateway", [
        ("RAM Buffering:", "Stateless memory allocation using io.BytesIO"),
        ("Base64 Serializer:", "Translates cloud URLs to Base64 URI arrays in RAM"),
        ("Timeout Resilience:", "HTTPX client enforcing 300.0s async window"),
        ("Buffer Flushing:", "RAM buffers automatically purged post-stream"),
        ("BaaS Security:", "Keeps Hugging Face API keys hidden from client inspection"),
        ("CORS Security:", "Enforces strict whitelisted origin security policies")
    ])

    y += box_h + box_gap
    draw_module_box([C3_X1 + 14, y, C3_X2 - 14, y + box_h], "Studio Retouch Lab & Sizing Suite", "Deterministic OpenCV Algorithms & 300 DPI Scaling", [
        ("Alpha Matting:", "WithoutBG / RMBG sub-pixel mask (<50ms recolor)"),
        ("Bilateral Smoothing:", "OpenCV bilateral filter preserves skin pores"),
        ("Clean-Shaven Follicle:", "HSV threshold + morphological inpainting (no blur box)"),
        ("Torso Framing Mode:", "Expands aspect ratio so suit shoulders stay prominent"),
        ("PRC/CSC Name Banner:", "Official uppercase white name tag on chest"),
        ("4R Print Sheet:", "1800x1200 px multi-photo layouts with cutlines")
    ])

    # Connecting Chevron 3 -> 4
    for cy in [TOP_Y + 240, TOP_Y + 620, TOP_Y + 1000, TOP_Y + 1380]:
        draw.text((2380, cy), "->", fill=(0, 0, 0), font=f_chev, anchor="mm")

    # =========================================================================
    # COLUMN 4: STAGE 4 - DELIVERED RESEARCH OUTCOMES & ARTIFACTS
    # =========================================================================
    draw.rectangle([C4_X1, TOP_Y, C4_X2, BOT_Y], fill=(250, 250, 250), outline=(0, 0, 0), width=2)
    draw.rectangle([C4_X1 + 14, TOP_Y + 14, C4_X2 - 14, TOP_Y + 60], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text(((C4_X1 + C4_X2) // 2, TOP_Y + 37), "Stage 4: Delivered Research Outcomes", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    y = TOP_Y + 76
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "Democratized Usability (SUS > 75)", "Verified Cognitive Load Reduction", [
        ("Cognitive Load Zero:", "Eliminates prompt engineering for non-technical users"),
        ("High Usability Score:", "Empirical SUS score > 75 (categorized as 'Good')"),
        ("Evaluator Demographics:", "Criminology, Business & non-technical students"),
        ("Economic Inclusivity:", "Instant headshots replacing $10 studio shoot fees"),
        ("Commercial Utility:", "Local MSMEs generate staff badges at zero cost"),
        ("Empirical Validation:", "Proves Parnas Abstraction in generative software")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "Biometric Facial Retention (>0.80)", "Mathematically Verified Facial Integrity", [
        ("Deep Embeddings:", "512-D normalized facial vector via ArcFace"),
        ("Cosine Similarity:", "Scores consistently exceed 0.80 threshold (0.84-0.91)"),
        ("Zero Identity Drift:", "Original bone structure, eyes, and skin tone preserved"),
        ("Realistic Lighting:", "Matches key-light highlights across face and attire"),
        ("Institutional Trust:", "Passes human scrutiny and automated e-gate matching"),
        ("Anti-Sticker Quality:", "Seamless natural neck transitions replacing 2D cutouts")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "Universal Hardware Invariance", "Accessible Cloud-Native Web Deployment", [
        ("Universal Access:", "Runs on any modern desktop or mobile web browser"),
        ("Zero Client GPU:", "Requires 0 GB of client GPU memory or VRAM"),
        ("Rapid Turnaround:", "Complete upload-to-generated pipeline in under 40s"),
        ("Zero Marginal Cost:", "Deployed over open-source cloud inference infrastructure"),
        ("Session Cleansing:", "Stateless middleware prevents user data retention"),
        ("Zero Install:", "No heavy local software packages (ComfyUI / SD WebUI)")
    ])

    y += box_h + box_gap
    draw_module_box([C4_X1 + 14, y, C4_X2 - 14, y + box_h], "300 DPI Institutional Compliance", "Philippine Physical-Ready Photofinishing", [
        ("Official ID Formats:", "2x2 Inch, 35x45mm Passport, 1x1 Inch at 300 DPI"),
        ("Torso Visibility:", "Full suit shoulders, lapels, and tie knot clearly visible"),
        ("PRC / CSC Licensure:", "Anchored official solid white name tag on chest"),
        ("Studio 4R Sheets:", "1800x1200 px multi-photo packages with cutting lines"),
        ("Pore Texture Lock:", "Skin pores remain natural; clean shaving without blur"),
        ("Total Session Latency:", "T_total < 40 seconds end-to-end turnaround")
    ])

    # =========================================================================
    # CORE SYNTHESIS PRINCIPLE & EMPIRICAL BENCHMARKS (TABLE AT BOTTOM)
    # =========================================================================
    T_TABLE_Y1 = 1810
    T_TABLE_Y2 = 2080
    draw.rectangle([80, T_TABLE_Y1, 3120, T_TABLE_Y2], fill=(252, 252, 252), outline=(0, 0, 0), width=2)
    draw.rectangle([94, T_TABLE_Y1 + 10, 3106, T_TABLE_Y1 + 48], fill=(240, 240, 240), outline=(0, 0, 0), width=1)
    draw.text((W // 2, T_TABLE_Y1 + 29), "Core Synthesis Principle & Empirical Quality Benchmarks (SOP 5: ISO/IEC 25010)", fill=(0, 0, 0), font=f_stage_hdr, anchor="mm")

    t_col_w = (3120 - 80) // 4
    table_stages = [
        ("The Synthesis Breakthrough", [
            ("Core Engineering:", "Reconciling Generative AI & Deterministic CV"),
            ("Generative AI Role:", "Creative synthesis of realistic cloth textures & light"),
            ("Deterministic Role:", "Exact 300 DPI sizing, name banners & skin grooming"),
            ("Zero Hallucinations:", "Guarantees 100% compliance in physical prints")
        ]),
        ("Functionality & Portability", [
            ("Functional Matrix:", "100% test pass on presets, retouch & sizing"),
            ("Portability:", "Responsive on Chrome, Edge, Safari & Mobile"),
            ("Hardware Freedom:", "Zero desktop GPU overhead on client devices"),
            ("ISO Standard:", "Complies with ISO/IEC 25010 Quality Model")
        ]),
        ("Performance Efficiency", [
            ("Cloud GPU Latency:", "T_inference = 20s to 35s on HF ZeroGPU"),
            ("Retouch Latency:", "T_retouch < 50ms instantaneous OpenCV response"),
            ("Timeout Window:", "300.0s async tolerance prevents queue drops"),
            ("Total Session Time:", "T_total < 40 seconds end-to-end turnaround")
        ]),
        ("Biometric Identity Verification", [
            ("ArcFace Benchmark:", "Cosine similarity > 0.80 across all test portraits"),
            ("Dermal Integrity:", "Bilateral filter retains fine facial pores"),
            ("Grooming Fidelity:", "Clean-shaven inpainting eliminates blur boxes"),
            ("Regulatory Validity:", "Meets Philippine PRC, CSC & DFA requirements")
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

    cap_line1 = "Figure 4. Synthesis of the Study: Knowledge Progression Map (From Literature Gaps to Engineering Innovations and Delivered Research Outcomes)."
    cap_line2 = (
        "The knowledge synthesis tracks the systematic progression: Stage 1 establishes the 4 literature chasms in generative AI and ID photography; "
        "Stage 2 anchors the research on foundational computer science theories (Parnas Abstraction, LoRA PEFT, Distributed Systems, Biometric Standards);"
    )
    cap_line3 = (
        "Stage 3 details the four engineering innovations delivered in the Naz Photo Studio prototype; and Stage 4 validates the measurable empirical outcomes "
        "comprising democratized usability (SUS > 75), biometric retention (ArcFace > 0.80), hardware invariance, and 300 DPI physical institutional compliance."
    )

    draw.text((W // 2, 2145), cap_line1, fill=(0, 0, 0), font=f_caption_bold, anchor="mm")
    draw.text((W // 2, 2182), cap_line2, fill=(30, 30, 30), font=f_caption_text, anchor="mm")
    draw.text((W // 2, 2218), cap_line3, fill=(60, 60, 60), font=f_caption_text, anchor="mm")

    # Legend Badges at bottom
    legend_y = 2275
    leg_items = [
        ("-> Horizontal Flow:", "Knowledge Progression from Literature Gap to Delivered Output", (0, 0, 0)),
        ("• Bold Prefixes:", "Academic Theories, Engineering Modules & Evaluated Metrics", (0, 0, 0)),
        ("• Usability Benchmark:", "System Usability Scale (SUS) Score > 75 ('Good')", (0, 110, 0)),
        ("• Biometric Retention:", "ArcFace 512-D Deep Cosine Similarity Threshold > 0.80", (0, 70, 160))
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
    out_png = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_4_Synthesis_Knowledge_Progression_Academic.png"
    out_jpg = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor\Figure_4_Synthesis_Knowledge_Progression_Academic.jpg"
    img.save(out_png, "PNG")
    img.save(out_jpg, "JPEG", quality=98)
    
    # Also copy to artifact directory
    artifact_jpg = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d\Figure_4_Synthesis_Knowledge_Progression_Academic.jpg"
    img.save(artifact_jpg, "JPEG", quality=98)
    print("SUCCESS: Rendered Figure 4 Academic Synthesis to:", out_jpg)

if __name__ == "__main__":
    generate_academic_synthesis_diagram()
