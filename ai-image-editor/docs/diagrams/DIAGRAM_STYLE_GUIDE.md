# Diagram & Architectural Graphic Style Guide (Academic Publication Standard)

This specification defines the mandatory visual design tokens and rendering standards for all architectural, pipeline, dataflow, and sequence diagrams in **Naz Photo Studio** (Thesis: *"Design and Implementation of a Template-Driven Web Architecture for Prompt Abstraction in Generative AI Image Editing"*).

---

## 1. Core Visual Principles
* **Background:** Pure white (`#FFFFFF`, RGB `(255, 255, 255)`). No cybernetic gradients, dark themes, or neon drop-shadows.
* **Line Art & Borders:** High-contrast crisp black outline borders (`#000000`, 2px solid strokes).
* **Typography:** Formal Serif — **Times New Roman** (`timesbd.ttf`, `times.ttf`, `timesi.ttf`).
  * Main Title: 46pt Bold (`timesbd.ttf`), centered.
  * Subtitle: 26pt Regular (`times.ttf`), centered, dark grey (`#323232`).
  * Tier / Major Section Headers: 28pt Bold (`timesbd.ttf`).
  * Box Headers: 22pt Bold (`timesbd.ttf`), centered.
  * Box Subtitles: 16pt Italic (`timesi.ttf`), centered, medium grey (`#3C3C3C`).
  * Key-Value Prefixes: 18pt Bold (`timesbd.ttf`).
  * Key-Value Descriptions: 18pt Regular (`times.ttf`), dark charcoal (`#1E1E1E`).
  * Arrow Labels: 16pt Bold (`timesbd.ttf`) with 15pt Regular sublabels.
  * Captions: 19pt Bold with 18pt Regular body text.

---

## 2. Module Box Anatomy
Each module block must follow this exact anatomy matching the manuscript layout:
1. **Header:** Centered at top in bold serif (`timesbd.ttf`).
2. **Sub-header (optional):** Centered directly below header in italic serif (`timesi.ttf`).
3. **Separator Line:** 1px horizontal dividing rule (`#B4B4B4`) inset 14–16px from box edges.
4. **Content List:** Left-aligned key-value rows formatted as:
   `[Bold Prefix:] [Regular Description]`
   (e.g., `Engine: WithoutBG Cloud API`, `Process: Sub-Pixel Hair Strand Extraction & Alpha Clean`, `Output: Clean Cutout & Solid #FAFAFA Canvas`).

---

## 3. Connector Lines & Routing Rules
1. **Point-to-Point Precision:** Arrows must explicitly originate from a specific module border and terminate on a target module border.
2. **Arrowheads:** Solid triangular black arrowheads (angle: $\pi/6$, length: 14px).
3. **Labels & Clearance:**
   * **Horizontal Intra-Tier Arrows:** Text placed cleanly *above* or *below* the arrow line with zero border clipping (minimum 15px clearance on both sides).
   * **Vertical Inter-Tier Arrows:** Enclosed in clean white rectangular badges with a 1px border matching the line color. Badges must be vertically and horizontally separated with at least 50px of breathing room.
4. **Color Coding & Semantics:**
   * **Solid Black (`#000000`, 2px):** Standard synchronous REST payloads, pipeline handoffs, and linear dataflow.
   * **Solid Green (`#006E00`, 3px):** Successful `200 OK` return dispatches, telemetry streams, and deliverable asset delivery.
   * **Dashed Red (`#BE0000`, 3px, dash length 12px):** `HTTP 429` Quota-Guard Circuit Breaker short-circuits and quota lock feedback loops.
   * **Dashed Blue (`#0046A0`, 3px, dash length 12px):** Fault-tolerant failover paths to in-process offline neural engines (`bria-rmbg` ONNX).

---

## 4. Academic Footers & Legends
* **Dividing Rule:** 2px solid black line across the entire diagram width.
* **Figure Caption:** Centered `Figure X. Detailed Title...` followed by concise structural description.
* **Legend Badges:** Centered horizontal legend at the bottom demonstrating every line type and color used.

---

## 5. Artifact & Canvas Resolution
* **Publication Quality:** Minimum $3200 \times 2400$ resolution (or $3200 \times 2000+$ for wide aspect ratios) at 98%+ JPEG / lossless PNG quality.
* **Reproducibility:** Every diagram must have a companion Python PIL script in `ai-image-editor/` (e.g. `render_academic_architecture_diagram.py`).
* **Canva Syncing:** Uploaded directly to Canva media library via Canva MCP `create-upload-url` for instant drag-and-drop availability into thesis whiteboards and presentation slides.
