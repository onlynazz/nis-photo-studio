import os
from PIL import Image, ImageDraw, ImageFont

def render_pseudocode_block(lines, guide_columns, out_proj_path, out_art_path):
    """
    Renders a clean monospace pseudocode graphic matching the exact
    pure-white, dotted-indentation-guide style of the thesis template.
    """
    font_path = r"C:\Windows\Fonts\cour.ttf"
    font_size = 24
    font = ImageFont.truetype(font_path, font_size)

    # Measure character width & line height
    dummy = Image.new("RGB", (100, 100), (255, 255, 255))
    d_draw = ImageDraw.Draw(dummy)
    bbox = d_draw.textbbox((0, 0), "M", font=font)
    char_w = bbox[2] - bbox[0]
    line_h = 34

    max_len = max(len(line) for line in lines) if lines else 40
    pad_x = 40
    pad_y = 28
    W = int(pad_x * 2 + max_len * char_w + 40)
    H = int(pad_y * 2 + len(lines) * line_h)

    img = Image.new("RGB", (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(img)

    # Draw subtle vertical dotted guide lines cleanly aligned under scope headers (no character overlap)
    for col_idx, start_row, end_row in guide_columns:
        gx = int(pad_x + col_idx * char_w)
        gy1 = int(pad_y + start_row * line_h + 6)
        gy2 = int(pad_y + end_row * line_h - 4)
        for dy in range(gy1, gy2, 6):
            draw.line([(gx, dy), (gx, min(dy + 2, gy2))], fill=(185, 185, 185), width=1)

    # Render each line of pseudocode
    for idx, line in enumerate(lines):
        ly = pad_y + idx * line_h
        draw.text((pad_x, ly), line, fill=(0, 0, 0), font=font)

    img.save(out_proj_path, "PNG")
    img.save(out_art_path, "PNG")
    print("Saved pseudocode graphic:", out_proj_path)

def main():
    proj_dir = r"c:\Users\User\OneDrive\Desktop\tryThesis\ai-image-editor"
    art_dir = r"C:\Users\User\.gemini\antigravity\brain\afc4c8e4-afea-45da-9119-ca98c8e2ea6d"

    # 1. ProcessAttireDiffusion
    p1_lines = [
        "FUNCTION ProcessAttireDiffusion(image, preset_id)",
        "",
        "    Step 1: Extract the subject silhouette using sub-pixel",
        "            alpha matting and composite onto infinity white.",
        "            cutout \u2190 RemoveBackground(image, timeout=3.5)",
        "            IF cutout IS NULL THEN",
        "                cutout \u2190 LocalONNXFallback(image, \"bria-rmbg\")",
        "            END IF",
        "            white_canvas \u2190 AlphaComposite(cutout, \"#FAFAFA\")",
        "",
        "    Step 2: Look up the encapsulated prompt directive for",
        "            preset_id and verify Quota-Guard availability.",
        "            template \u2190 LookupParnasTemplate(preset_id)",
        "            IF IsQuotaLocked() IS TRUE THEN",
        "                RETURN Error(429, \"Reroute to White BG Preset\")",
        "            END IF",
        "",
        "    Step 3: Serialize the white-backdrop portrait to Base64",
        "            and dispatch to remote ZeroGPU diffusion engine.",
        "            data_uri \u2190 EncodeBase64Stream(white_canvas)",
        "            attire_img \u2190 QwenDiffusionEdit(data_uri, template,",
        "                                           lora=\"Studio-DeLight\", steps=4)",
        "",
        "    Step 4: Re-enforce backdrop purity, balance studio light,",
        "            and compute biometric facial fidelity metrics.",
        "            master \u2190 ReEnforceBackdrop(attire_img, \"#FAFAFA\")",
        "            ssim_score \u2190 VerifyFacialFidelity(white_canvas, master)",
        "",
        "    Step 5: Return the identity-preserved master portrait.",
        "            RETURN master, ssim_score",
        "",
        "END FUNCTION"
    ]
    p1_guides = [
        (0.25, 1, 31),   # Outer FUNCTION ... END FUNCTION
        (4.25, 3, 29),   # Step 1 .. Step 5 column (left of Step text)
        (11.3, 6, 7),    # IF ... END IF Step 1
        (11.3, 14, 15),  # IF ... END IF Step 2
    ]
    render_pseudocode_block(
        p1_lines, p1_guides,
        os.path.join(proj_dir, "Pseudocode_1_ProcessAttireDiffusion.png"),
        os.path.join(art_dir, "Pseudocode_1_ProcessAttireDiffusion.png")
    )

    # 2. ApplyStudioRetouch
    p2_lines = [
        "FUNCTION ApplyStudioRetouch(image, skin_int, beard_int, lip_int, eye_int)",
        "",
        "    Step 1: Segment facial skin tones in YCrCb color space and",
        "            apply two-tier bilateral smoothing with texture recovery.",
        "            IF skin_int > 0 THEN",
        "                skin_mask \u2190 DetectYCrCbSkin(image, Cr=[133,173], Cb=[77,127])",
        "                smooth_base \u2190 TwoTierBilateralFilter(image, sigma=skin_int)",
        "                skin_img \u2190 FrequencyRecoveryBlend(image, smooth_base, skin_mask)",
        "            END IF",
        "",
        "    Step 2: Isolate discrete mustache and chin zones while shielding",
        "            vermilion lips and nose, then inpaint dark hair follicles.",
        "            IF beard_int > 0 THEN",
        "                lip_shield \u2190 SegmentVermilionLips(skin_img)",
        "                groom_zone \u2190 AnatomicalZones(mustache, chin) - lip_shield",
        "                follicles \u2190 MorphologicalBlackHat(skin_img, groom_zone)",
        "                inpainted \u2190 TeleaDermalInpaint(skin_img, follicles, r=2)",
        "                groomed_img \u2190 FrequencyTextureBlend(skin_img, inpainted)",
        "            END IF",
        "",
        "    Step 3: Apply localized CLAHE pupil contrast sharpening and",
        "            selective pink/red lip saturation enhancement.",
        "            final_retouch \u2190 ApplyCosmeticPolish(groomed_img, lip_int, eye_int)",
        "",
        "    Step 4: Return the non-destructively retouched portrait.",
        "            RETURN final_retouch",
        "",
        "END FUNCTION"
    ]
    p2_guides = [
        (0.25, 1, 27),
        (4.25, 3, 25),
        (11.3, 5, 8),
        (11.3, 13, 18),
    ]
    render_pseudocode_block(
        p2_lines, p2_guides,
        os.path.join(proj_dir, "Pseudocode_2_ApplyStudioRetouch.png"),
        os.path.join(art_dir, "Pseudocode_2_ApplyStudioRetouch.png")
    )

    # 3. FormatPhilippineID
    p3_lines = [
        "FUNCTION FormatPhilippineID(image, format_id, layout, name_tag, framing)",
        "",
        "    Step 1: Resolve physical target pixel dimensions at 300 DPI and",
        "            sample the median studio background color from corners.",
        "            target_w, target_h \u2190 ResolvePhilippineSpec(format_id, dpi=300)",
        "            bg_color \u2190 SampleCornerBackgroundColor(image)",
        "",
        "    Step 2: Apply framing geometry to preserve formal suit lapels",
        "            or enforce tight biometric facial close-up ratios.",
        "            IF framing == \"chest\" THEN",
        "                padded_img \u2190 ExpandHorizontalCanvas(image, bg_color)",
        "                scaled_id \u2190 LanczosResize(padded_img, target_w, target_h)",
        "            ELSE",
        "                face_crop \u2190 CropBiometricHeadRatio(image, ratio=0.78)",
        "                scaled_id \u2190 LanczosResize(face_crop, target_w, target_h)",
        "            END IF",
        "",
        "    Step 3: Render the official solid white PRC/CSC name banner",
        "            across the lower chest when a name string is provided.",
        "            IF name_tag IS NOT EMPTY THEN",
        "                scaled_id \u2190 DrawNameTagBanner(scaled_id, Uppercase(name_tag))",
        "            END IF",
        "",
        "    Step 4: Tessellate ID cuts onto a 4R (1800x1200 px) print sheet",
        "            with dashed scissor guidelines if 4R format is chosen.",
        "            IF format_id == \"4r_sheet\" THEN",
        "                sheet \u2190 Build4RTessellation(image, layout, name_tag, framing)",
        "                RETURN DrawDashedCutMarks(sheet)",
        "            END IF",
        "",
        "    Step 5: Return the 300 DPI regulatory photofinishing deliverable.",
        "            RETURN scaled_id",
        "",
        "END FUNCTION"
    ]
    p3_guides = [
        (0.25, 1, 33),
        (4.25, 3, 31),
        (11.3, 10, 15),
        (11.3, 20, 21),
        (11.3, 26, 28),
    ]
    render_pseudocode_block(
        p3_lines, p3_guides,
        os.path.join(proj_dir, "Pseudocode_3_FormatPhilippineID.png"),
        os.path.join(art_dir, "Pseudocode_3_FormatPhilippineID.png")
    )

if __name__ == "__main__":
    main()
