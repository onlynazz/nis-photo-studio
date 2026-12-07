# In-Depth Alignment Audit: Approved Chapters 1 & 2 vs. Codebase

**System:** NIS Photo Studio (Naz Photo Studio)  
**Audit Scope:** Approved Chapter 1 & Chapter 2 manuscript text + embedded Figures 1–4 compared against actual source code in [`ai-image-editor/frontend`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend) and [`ai-image-editor/backend`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend).

---

## Executive Verdict

Your approved **Chapter 1 and Chapter 2 are strongly aligned (~85%)** with your system's real architecture, tech stack, Zero-Prompt philosophy, and Philippine photofinishing features. Almost every major component described in your manuscript genuinely exists and operates in your codebase.

However, our line-by-line codebase check uncovered **6 concrete alignment gaps**—including **two P0 critical gaps** (a missing **ArcFace 512-D cosine similarity** evaluator promised for your 90-run benchmark, and a direct contradiction between **Chapter 2** saying *Philippine passport is not a use case* vs. **Chapter 1 & UI** advertising *Philippine Passport / DFA E-Passport*), plus **two open Chapter 3 design promises**, **UI copy contradictions**, and **visible text errors inside your pasted Figure 2 image**.

---

## Part 1: Verified Alignments (What Matches 100%)

| Manuscript Claim (Approved Ch 1 & 2) | Actual Codebase Evidence | Status |
| :--- | :--- | :--- |
| **System Name (`NIS Photo Studio`)** | [`index.html`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/index.html#L7) (`NIS Photo Studio`), [`Navbar.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Navbar.jsx#L52) (`NIS STUDIO.`), [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1137) (`NIS PHOTO STUDIO`) | Aligned |
| **Frontend Stack (React 19, Vite, Tailwind CSS)** | [`package.json`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/package.json#L12-L31) (`react ^19.2.4`, `vite ^5.4.11`, `tailwindcss ^3.4.15`) | Aligned |
| **Zero-Prompt UI & 3 Formal Presets** (`Professional Suit`, `White Background`, `White T-Shirt`) | [`templates.js`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/constants/templates.js#L1-L32) defines strictly those 3 presets with hidden prompts & `Studio-DeLight` LoRA; no free-form prompt text box exists in UI | Aligned |
| **FastAPI Middleware, 300s HTTPX Timeout & Base64 Streaming** | [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L23-L27) connects to `prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast` via `api_name="/edit_image"`, `httpx_kwargs={"timeout": 300.0}`, `guidance_scale=1.0`, `steps=4`, `Studio-DeLight` LoRA | Aligned |
| **Supabase Auth (JWT) & Storage (`uploads/` & `generated/`)** | [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L117-L127) uploads to `uploads/...`; [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L97-L108) & [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L313-L320) upload to `generated/...` | Aligned |
| **WithoutBG Cloud API + Local BRIA RMBG Fallback** | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L332-L335) calls `_safe_remove_background(..., timeout_sec=3.5)` and falls back to `rembg.remove(..., session=self.bg_session)` | Aligned |
| **OpenCV Dermal Bilateral Smoothing & Morphological Inpainting** | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L642-L810) implements YCrCb segmentation, two-tier `cv2.bilateralFilter`, frequency recovery, and `MORPH_BLACKHAT` + `INPAINT_TELEA` clean-shaven grooming | Aligned |
| **300 DPI ID Sizing, Torso Framing, PRC Banner & 4R Print Sheets** | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L994-L1200) & [`StudioRetouchLab.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/StudioRetouchLab.jsx#L81-L157) implement `600x600`, `413x531`, `300x300`, `1800x1200` 4R sheets, `chest` vs `biometric` framing, and `SURNAME, FIRST NAME M.I.` banner | Aligned |

---

## Part 2: Critical Gaps & Discrepancies Found

### P0-1: ArcFace 512-D Cosine Similarity (`> 0.80`) Is Promised, Not Implemented
* **What Approved Chapters 1 & 2 Promise:**
  * Ch 1 Theoretical Framework & Product Evaluation: *"computing the cosine similarity between 512-dimensional ArcFace feature vectors taken from the original and the generated portraits... targeting a similarity above 0.80"* across **30 portrait photos × 3 presets = 90 benchmark runs**.
  * Ch 1 Operational Definition: *"measured here through cosine similarity scores (0.0 to 1.0) calculated from 512-dimensional deep facial feature embeddings produced by the ArcFace model (Deng et al., 2019)."*
* **What the Codebase Actually Has:**
  * Searching all backend Python files (`backend/*.py`) for `arcface`, `insightface`, or `cosine` returned **0 matches**.
  * [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L146-L200) & [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L556) currently calculate **SSIM (`calculate_ssim`)**, which is pixel/structural similarity—**not** ArcFace deep facial embedding cosine similarity!
* **Defense Risk:** **High.** If a panelist asks to see the code or results for your 512-D ArcFace cosine similarity (`> 0.80`) across your 90 runs, SSIM alone does not fulfill the ArcFace promise.

### P0-2: Direct Contradiction on "Philippine Passport / DFA E-Passport" Use Case
* **What Approved Chapter 2 Explicitly States:**
  * Under *Philippine Photograph Requirements*: *"the Department of Foreign Affairs states that applicants at its consular offices do not need to bring a passport-size photograph, because the office captures the photograph and biometrics digitally (Department of Foreign Affairs [DFA], n.d.). **The Philippine passport is therefore not a use case for a user-prepared photograph within the country, and this study does not rely on it as one.**"*
* **What Approved Chapter 1 & Your Live Code Still Say:**
  * Approved Chapter 1 Scope still mentions *"the Philippine passport size of 35 × 45 mm (413 × 531 px)"*.
  * [`StudioRetouchLab.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/StudioRetouchLab.jsx#L93-L100) and [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1180-L1190) still label this format **`Philippine Passport`** with badge **`DFA / PhilSys`** and description **`DFA E-Passport, PhilSys National ID, Schengen & International Visa`** and export filename `NIS_Philippine_Passport_35x45mm...jpg`.
* **Why This Happens & Defense Risk:** **High.** Chapter 2 correctly observed that DFA/PhilSys capture photos in person (while PRC & CSC require *4.5 × 3.5 cm* passport-size photos and foreign visas/embassies accept 35×45mm uploads). Leaving the UI button named `Philippine Passport | DFA / PhilSys` directly contradicts Chapter 2!

### P1-1: Open Chapter 3 Design Commitment — CSC "Unfiltered Digital Picture" Rule
* **What Approved Chapter 2 Explicitly Promises:**
  * *"The Civil Service Commission (CSC, 2026)... instructs applicants to attach a passport-sized ID or **unfiltered digital picture** measuring 4.5 cm by 3.5 cm... Retouching functions such as skin smoothing therefore have to be handled with care for civil service submissions, and **whether the prototype should limit, label, or switch them off for such submissions is a design question for Chapter 3.**"*
* **What the Codebase Actually Has:**
  * [`StudioRetouchLab.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/StudioRetouchLab.jsx#L1028-L1289) currently places no restriction, compliance notice, or one-click "CSC Unfiltered Mode" toggle when formatting `2x2` or `35x45mm` (`Passport-Size` / `CSC`) photos with skin smoothing or cosmetic makeover active.

### P1-2: Open Chapter 3 Design Commitment — Face / Landmark Detector Choice
* **What Approved Chapter 2 Explicitly Promises:**
  * Discusses `Zhang et al. (2016)` (MTCNN) and `Zhao et al. (2021)` (YOLO / landmark alignment) and states: *"Which detector the prototype uses is a matter for Chapter 3."*
* **What the Codebase Actually Uses:**
  * [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L758-L767) and [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1006-L1042) currently rely on **deterministic proportional canvas coordinates** (`0.535h` mustache ellipse, `0.635h` chin ellipse, `0.42h` face center, `0.04h` headroom) paired with YCrCb chrominance & Black-Hat morphological thresholding—not a neural face/landmark detector.
* **Defense Clarification Needed:** Either document in Chapter 3 that the prototype uses normalized portrait proportions + YCrCb/Black-Hat landmark heuristics (and enforce centered selfies in Guidelines), or integrate a lightweight landmark detector (`mediapipe` / OpenCV DNN / InsightFace 5-point landmarks—which pairs cleanly with ArcFace!).

### P1-3: Contradictory Latency Targets & Input File Constraints Across Code vs. Thesis
* **Latency Mismatch:**
  * Approved Ch 1 Product Evaluation: **"under 30 seconds"**.
  * Live UI in [`Hero.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Hero.jsx#L86-L87) & [`Workflow.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Workflow.jsx#L27): advertises **`<15s Cloud Generation`** / **`under 15 seconds`**. (In practice, Hugging Face ZeroGPU cold-starts + 4 diffusion steps + WithoutBG matting regularly exceed 15s, fitting `<30s` or `<40s` much more realistically).
* **Input Format & Size Mismatch:**
  * Approved Ch 1 Delimitation: **"JPEG and PNG"**.
  * [`Guidelines.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Guidelines.jsx#L33): **"JPEG or PNG format up to 50MB"**.
  * [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L342) & [`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L669): **"PNG, JPG, or WEBP (up to 10MB)"**.

### P2-1: Visual & Text Defects Inside Submitted Figure 2 Graphic (`Conceptual Framework`)
Inspecting the actual Figure 2 image you pasted in Chapter 1 reveals several copy-paste errors inside the diagram boxes that should be corrected before final hardbound/PDF printing:
* **Wrong Titles in Output Column (Red Box):** Cards 2, 3, and 4 on the right-hand **OUTPUT (Phase 3)** column carry the **INPUT** titles instead of Output titles:
  * Shows *"Template Presets (Zero-Prompt)"* instead of *"Official PRC / CSC Licensure Package"*
  * Shows *"Retouch & ID Sizing Parameters"* instead of *"Studio-Retouched Master Portrait"*
  * Shows *"System Directives & Authentication"* instead of *"Biometric Facial Identity Retention"*
* **Spelling Typos Inside Figure 2 Image:** `Searealizer` (Serializer), `Persitence` (Persistence), `boudnary` (boundary), `Idetity` (Identity), `Maling` (Matching), `Arefaee` (ArcFace), `Comminous-tone` (Continuous-tone), plus the figure caption appearing twice (`Figure 2. Conceptual Framework...Figure 2. Conceptual Framework...`).

### P2-2: Minor Terminology & Architecture Notes
* **Temporary Disk File vs. Pure RAM Buffering (`image_service.py` vs. `main.py`):**
  * Approved Ch 1 & 2 emphasize stateless RAM buffers and purging temp files. [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L148-L163) decodes into `io.BytesIO` cleanly, while [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L70-L76) writes a temporary file cleaned up in `finally: os.remove(...)` inside `main.py`. Behavior matches "temporary buffer files are purged automatically", though unifying `download_image` to pure `io.BytesIO` makes it strictly zero-disk as well.
* **"3-Stage / 4-Stage Pipeline" vs. "Two-Stage Hybrid Architecture":**
  * Code labels Template 2 as `3-Stage Pipeline` and Templates 1/3 as `4-Stage Pipeline` (referring to individual backend agents), while Chapters 1 & 2 describe a `Two-Stage Hybrid Architecture` (Generative Cloud Stage + Deterministic Retouch/Sizing Stage) alongside Figure 4's `4-stage distributed framework`. Defining the distinction clearly in Chapter 3 prevents panel confusion.

---

## Part 3: Prioritized Action Roadmap (To Make Code, Figures, & Chapter 3 100% Aligned)

Because Chapters 1 & 2 are **already approved**, the smartest strategy is to **align the codebase, UI labels, Figure 2 graphic, and upcoming Chapter 3 to honor every promise made in Chapters 1 & 2**:

1. **Priority 1 (Must-Build Before Testing / Chapter 4):**
   * **Implement ArcFace 512-D Cosine Similarity Script & Endpoint:** Add an evaluation utility (using `insightface` / `onnxruntime` Buffalo/ArcFace model) in `backend/` to compute true 512-D cosine similarity (`> 0.80` benchmark) alongside SSIM, ready for your 30-portrait × 3-preset = **90 benchmark runs**.
2. **Priority 2 (Honor Chapter 2 Commitments in Code & UI):**
   * **Rename `Philippine Passport` Format in UI & Backend:** Change [`StudioRetouchLab.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/StudioRetouchLab.jsx#L94-L99) and [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1180) from `"Philippine Passport | DFA / PhilSys"` to **`"Passport-Size ID (35x45mm)"`** (`CSC Form 212 / PRC / Foreign Visa`) so it no longer contradicts Chapter 2's statement that DFA passport is not a use case.
   * **Add CSC Unfiltered Compliance Toggle / Warning in Tab 4:** Address Chapter 2's explicit Chapter 3 design question by adding a `"CSC Unfiltered Mode"` notice or 1-click toggle when `2x2` or `35x45mm` is selected while skin smoothing/makeover sliders are `> 0`.
3. **Priority 3 (Quick UI Consistency & Graphic Cleanup):**
   * **Align Hero/Workflow Latency & Upload Copy:** Update `<15s` in [`Hero.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Hero.jsx#L86) and [`Workflow.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Workflow.jsx#L27) to **`<30s`** (matching Chapter 1's `under 30 seconds` Product Evaluation target), and align upload text across `Guidelines.jsx`, `Dashboard.jsx`, and `ArchitectureStudio.jsx` (`JPEG / PNG up to 10MB`).
   * **Replace Figure 2 Graphic:** Swap out the pasted Figure 2 image that has `Searealizer` / Output-column title errors with a clean **Pure White Academic Figure 2** matching your Chapter 1/2/3 publication style guide.
4. **Priority 4 (Document Explicitly in Chapter 3):**
   * Document the exact face/region measurement approach (normalized portrait ratios + YCrCb & Black-Hat heuristics, or landmark detector if upgraded alongside ArcFace) so Chapter 2's deferred design questions (*face detector choice*, *CSC unfiltered handling*, and *name tag typography*) are explicitly answered in Chapter 3.
