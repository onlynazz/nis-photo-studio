# In-Depth Alignment Audit: Chapter 3 (Research Methodology) vs. Codebase & Approved Chapters 1–2

**System:** NIS Photo Studio (`NIS STUDIO.`)  
**Audit Scope:** Draft **Chapter 3** ([Chapter-3.docx](file:///C:/Users/User/.gemini/antigravity/brain/afc4c8e4-afea-45da-9119-ca98c8e2ea6d/.user_uploaded/media_1796003946167_812e8778.docx)) checked across three dimensions:
1. **Codebase Fidelity:** Actual implementation in [`ai-image-editor/backend`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend) and [`ai-image-editor/frontend`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend).
2. **Cross-Chapter Alignment:** Consistency with approved Chapters 1 & 2 ([audit report](file:///C:/Users/User/.gemini/antigravity/brain/afc4c8e4-afea-45da-9119-ca98c8e2ea6d/chapter_1_2_codebase_alignment_audit.md)).
3. **Internal Manuscript Consistency:** Table cross-references, figure labels, latency benchmarks, and algorithm parameters within Chapter 3 itself.

---

## Executive Verdict

Chapter 3 is **methodologically very strong (~80% aligned structurally)**—your DSR + Agile framing, purposive sampling plan, UNDQ/SUS/ISO 25010 instrumentation, ethical safeguards (RA 10173), and especially your new **Treatment of Retouching in Civil Service Submissions** section are panel-ready.

However, our line-by-line inspection found **three categories of issues** you should resolve **before locking your prototype for data gathering and submitting Chapter 3**:
1. **8 Concrete Code-vs-Chapter-3 Gaps** (security claims like FastAPI JWT validation and CORS whitelisting that are not actually coded yet, missing ArcFace script, missing component-level timers, overstated unit tests in `verify_pipeline.py`, OpenCV algorithm naming mismatches such as CLAHE/Navier-Stokes/4R combo counts, and missing CSC UI guidance text).
2. **An Unnoticed 6.4-Second Frontend Delay & Dual-Workspace Split** in [`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L334-L345) vs. [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L129-L166) that will directly skew your `T_total < 30s` measurements if not clarified or adjusted before testing.
3. **10+ Internal Table Cross-Reference & Manuscript Contradictions** (shifted Table numbers throughout the text, `<30s` vs. `<40s` contradiction, `CFG 7.0–7.5` vs. `1.0` contradiction, duplicate captions, and missing screenshot for Studio Retouch Lab).

---

## Part 1: Verified Alignments (What Matches 100%)

| Chapter 3 Claim | Verified Codebase Evidence | Status |
| :--- | :--- | :--- |
| **React 19, Vite, Tailwind CSS, `@supabase/supabase-js`, `lucide-react`** (Table 13) | Frontend runs React 19 SPA with Vite and Tailwind CSS; [`Navbar.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Navbar.jsx), [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx), [`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx) | Aligned |
| **Zero-Prompt 3 Presets (`Professional Suit`, `White Background`, `White T-Shirt`) + `Studio-DeLight` LoRA** (FR3, Cluster B) | [`templates.js`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/constants/templates.js#L1-L32) defines strictly those 3 templates with `lora_id: "Studio-DeLight"` and no text prompt box in UI | Aligned |
| **Qwen-Image-Edit-2511 + `httpx` 300s Timeout + `/edit_image` + 4 Steps + `guidance_scale = 1.0`** (FR6, Cluster B) | [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L23-L27), [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L125-L133) call `prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast` via `/edit_image`, `steps=4`, `guidance_scale=1.0`, `timeout=300.0` | Aligned (with Cluster B; conflicts with Fig 11 Step 2.1) |
| **Quota-Guard Circuit Breaker (`QUOTA_TTL = 3600.0`, HTTP 429 fast-fail, Template 2 bypass)** (Fig 9, Fault Tolerance, Cluster B) | [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L18-L44) sets `QUOTA_TTL = 3600.0`; [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L136-L143) skips lock for `template_id == 2` and raises HTTP `429` otherwise | Aligned |
| **WithoutBG 3.5s Fail-Fast Timer + BRIA RMBG ONNX Fallback onto `#FAFAFA`** (Cluster A, Coding) | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L332-L335) enforces `timeout_sec=3.5` and falls back to local `rembg.remove` ONNX session | Aligned |
| **Photometric Balancer (`gamma = 0.88`, 5600K softbox, `2.2:1`, Unsharp Mask) & Master QA (SSIM, Laplacian, sRGB D65)** (Cluster C) | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L489-L571) implements exact parameters (`gamma = 0.88`, `5600K`, `2.2 : 1`, SSIM, Laplacian sharpness, 32-bin histogram) | Aligned |
| **YCrCb Skin Segmentation (`Cr 133–173`, `Cb 77–127`), 2-Tier Bilateral + 15% Texture, Black-Hat + Telea Grooming + 35% Grain** (Coding / Pseudocode 2) | [`smooth_skin_texture`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L642-L717) and [`groom_facial_hair`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L719-L810) match `Coding` prose parameter-for-parameter (note minor `d=7/5` vs `d=9` in Fig 11 Step 3.2) | Mostly Aligned |
| **300 DPI ID Sizes (`600x600`, `413x531`, `300x300`, `1800x1200`), Corner Sampling, `chest` vs `biometric`, PRC/CSC Name Banner** (FR10, Pseudocode 3) | [`crop_biometric_id`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L994-L1080) and [`format_philippine_id`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1144-L1200) implement all four exact pixel dimensions, uppercase banner, and cut marks | Aligned |
| **CSC Unfiltered Rationale** (*Treatment of Retouching in Civil Service Submissions*) | Directly answers Chapter 2's open design question by establishing `White Background` (no retouch) as the intended CSC path and treating generative/retouching outputs as disclosed AI-edited images | Conceptually Aligned (UI disclaimer still needed) |

---

## Part 2: Critical Code-vs-Chapter-3 Implementation Gaps

### Gap 1 (High Risk): Backend Security Claims (`JWT`, `CORS Whitelisting`, `Server-Side Prompt Mapping`) Do Not Match Current Code
Chapter 3 repeatedly asserts three security controls as already designed/tested (including under **Table 15 Security Checks**):
1. **Middleware JWT Verification:**
   * *Ch 3 Middleware Tier & Phase 1 Step 1.2:* Claims the FastAPI Gateway Router *"verifies the JSON Web Token of the user"* and *"the bearer token is validated on every upload."*
   * *Actual Code:* Zero JWT or `Authorization: Bearer` validation exists in [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py). All endpoints (`/api/generate`, `/api/pipeline/generate`, `/api/pipeline/stream`, `/api/retouch/*`, `/api/model-status/reset`) accept unauthenticated HTTP POST calls directly if called outside the UI. (JWT is currently used only by the Supabase client in the browser.)
2. **CORS Origin Whitelisting:**
   * *Ch 3 Network Requirements & Table 15:* Explicitly claims *"CORS origin whitelisting"* and *"The middleware will accept requests only from the origin of the published client."*
   * *Actual Code:* [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L28-L34) sets **`allow_origins=["*"]`** (wildcard open CORS to any origin).
3. **Server-Side Prompt Mapping (NFR4 & Fig 10):**
   * *Ch 3 NFR4:* States *"prompt mappings are kept on the server"*.
   * *Actual Code:* [`templates.js`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/constants/templates.js#L1-L32) stores `hidden_prompt` and `lora_id` inside the React frontend bundle and sends them to FastAPI in the JSON payload ([`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L373-L378)). While hidden from the *UI* (zero-prompt experience), a user inspecting browser network traffic can view the prompt strings unless template resolution is moved server-side by `template_id`.

### Gap 2 (High Risk): ArcFace Verification Script Missing & Cluster C Diagram Discrepancy
* **Chapter 3 Claim (`Research Instruments`, `Data Gathering`, `Statistical Treatment`):** Requires running an **InsightFace + ArcFace** verification script on **90 image pairs** (`> 0.80` cosine similarity) plus **2,610 different-person control comparisons** (`90 x 29`).
* **Actual Codebase:** Grep across `backend/*.py` confirms zero references to `arcface`, `insightface`, or `cosine`.
* **Additional Cluster C Mismatch:** Chapter 3's **Cluster C** description (*Figure 12* prose) states: *"The Biometric and Quality QA Engine then checks the result using ArcFace cosine similarity (above 0.80 for identity retention), landmark SSIM of at least 98.5 percent, Laplacian variance above 150..."*. In actual code, [`process_stage_master_qa`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L539-L571) computes **SSIM and Laplacian sharpness only**—it does **not** run ArcFace inside the live web pipeline. (Running ArcFace as an offline evaluation script in Track A works cleanly, provided Cluster C prose/Figure 12 distinguishes live `SSIM + Laplacian` telemetry from post-hoc `ArcFace` verification!)

### Gap 3 (High Risk): Automated Component Latency Logging Missing + Hidden 6.4s UI Pacing Delay
* **Component Timer Gap:** Chapter 3 (*Automated Performance Log* & *Scoring Procedure*) specifies that the client records click and render timestamps and the middleware records **`T_upload`**, **`T_middleware`**, **`T_inference`**, **`T_storage`**, plus a **`cold-start` vs. `warm`** flag. In actual code, [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L323-L329) returns only `total_latency_ms` and per-stage `latency_ms`. No client-side click-to-render timer or cold-start flag exists yet.
* **Express Studio vs. Architecture Studio Split & 6.4-Second Artificial Delay:**
  * **Express Studio** ([`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L129-L166)) calls **`/api/generate`** (single-stage direct Qwen -> Supabase URL), completely **bypassing** WithoutBG matting, 5600K lighting balance, Master QA, and **does NOT mount `<StudioRetouchLab />`**! Furthermore, its button reads **`"Transform Portrait Now"`** ([`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L525)), NOT `"Transform Image Now"`.
  * **Architecture Studio** ([`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L265-L345)) calls `/api/pipeline/stream`, runs all 3 or 4 agents, mounts `<StudioRetouchLab />`, and uses **`"Execute 4-Agent Pipeline"`** (or 3-Agent for Template 2) ([`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L804)). **Critically:** lines `336–345` inject **`1600 + 1500 + 1300 + 1100 + 900 = 6,400 ms` (6.4 seconds)** of deliberate `setTimeout` animation pacing before setting `finalResultUrl`! Measuring client `T_total < 30s` in Architecture Studio includes 6.4s of purely cosmetic UI sleep unless documented or shortened for benchmark logging.

### Gap 4 (Medium-High Risk): `verify_pipeline.py` Coverage Overstated in Table 15
* **What Chapter 3 Claims (*Table 15 Functional Tests*):** Claims `verify_pipeline.py` runs *"unit-level checks... on the extraction of the alpha mask, the BRIA RMBG failover, the HTTP 429 rejection of the Quota-Guard, **the skin mask limits, the follicle thresholding, and the 300 DPI pixel sizes of the four output formats**."*
* **Actual Codebase:** Inspecting all **30 test methods** in [`verify_pipeline.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/verify_pipeline.py) confirms it tests Stages 1–4 matting, fallback, diffusion isolation, lighting, SSIM, sharpness, and Quota-Guard HTTP 429—**there are zero tests in `verify_pipeline.py` for `smooth_skin_texture`, `groom_facial_hair`, `apply_cosmetic_makeover`, or `format_philippine_id` (300 DPI pixel sizes / 4R sheets)**.
* **Minor Test Naming Bug:** [`verify_pipeline.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/verify_pipeline.py#L185-L207) still names its method `test_api_template_2_returns_exactly_4_stages` (legacy name) even though line 207 asserts `3` stages (`self.assertEqual(len(stages), 3)`).

### Gap 5 (Medium Risk): OpenCV / 4R / Storage Claims Diverge from `pipeline_service.py` & `main.py`
| Item Claimed in Chapter 3 | Actual Codebase Behavior | Location |
| :--- | :--- | :--- |
| **"CLAHE local contrast sharpens the pupils and iris"** (*Step 3.4*, *Coding*) | Uses Gaussian Unsharp Mask (`cv2.GaussianBlur` + `cv2.addWeighted`) + HSV catchlight/sclera masks. Zero `createCLAHE` calls exist in backend | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L909-L928) |
| **"HSV color-space thresholding... Navier-Stokes inpainting"** (*Table 13*, *Step 3.3*) | Coding prose & code actually use **YCrCb** lip shield + **Black-Hat (`MORPH_BLACKHAT`)** + **Telea (`INPAINT_TELEA`)** inpainting (no `INPAINT_NS`) | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L739-L783) |
| **"d = 9, sigmaColor = 75, sigmaSpace = 75"** (*Step 3.2*) | Two-tier bilateral filter uses `d = 7` then `d = 5`, with dynamic `sigma = 25 + int((intensity/100)*65)` (25 to 90; at default `intensity=50`, `sigma=57`) | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L687-L691) |
| **4R Combo Sheet = "four 2x2 inch and eight 1x1 inch photos"** (*Step 4.4*) | `"combo"` renders **two** 2x2", **four** Passport (`380x490`), and **four** 1x1" photos (`all_2x2` = 6, `all_passport` = 8, `all_1x1` = 15) | [`pipeline_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/pipeline_service.py#L1090-L1130) |
| **Phase 3 runs on "FastAPI ASGI server or the browser canvas"** (*Fig 11 Telemetry Deck*) | All `/api/retouch/*` operations execute strictly on FastAPI (`OpenCV`/`Pillow`) and return inline Base64 data URLs—NOT in the browser HTML5 canvas and NOT saved to `images/generated/` | [`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L661-L763) |
| **`FR2`: "JPEG or PNG format"** | Express & Architecture Studio dropzones accept **`PNG, JPG, or WEBP (up to 10MB)`**, whereas `Guidelines.jsx` still says `JPEG or PNG format up to 50MB` | [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L342), [`Guidelines.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Guidelines.jsx#L33) |

### Gap 6 (Medium Risk): Missing CSC UI Guidance Notice & Lingering `Philippine Passport | DFA / PhilSys` Label
* Under *Treatment of Retouching in Civil Service Submissions*, Chapter 3 promises: *"The user instructions of the system will state this guidance, and users will be advised to check the current requirements of the receiving office before submitting any edited photograph."*
* **Actual Codebase:** Neither [`StudioRetouchLab.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/StudioRetouchLab.jsx#L1034-L1038) nor [`Guidelines.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Guidelines.jsx) displays this CSC unfiltered guidance notice yet, and `StudioRetouchLab.jsx` line 94 still displays `"Philippine Passport | DFA / PhilSys"` (which contradicts Chapter 2).

---

## Part 3: Internal Chapter 3 Manuscript & Cross-Reference Errors

### 1. Broken Table Cross-References in Prose (Off-by-One Shifts)
Because `Table 1` is absent or numbering shifted between drafts (Word tables start at `Table 2` through `Table 16`), almost every in-text `Table X` citation in Chapter 3 currently points to the wrong table:

| Chapter 3 Location | What Your Text Currently Cites | Actual Table Title & Content in Chapter 3 | Fix To |
| :--- | :--- | :--- | :--- |
| *Method Used* (Table 2 row 2 / RQ2) | `"Requirements (Tables 10 and 11)"` | Table 10 is *Project Management Life Cycle*; Requirements are Tables 11 & 12 | **`Tables 11 and 12`** |
| *Research Respondents* (end of para 2) | `"Table 2 shows the distribution of the evaluators"` | Table 2 is *Alignment of Research Questions*; Respondents distribution is Table 3 | **`Table 3`** |
| *Interpretation of Results* | `"using Tables 5, 6, 7, and 8 as the basis"` | Table 5 is *SUS Questionnaire Items* (not an interpretation scale; scales/benchmarks are Tables 6, 7, 8, and 9!) | **`Tables 6, 7, 8, and 9`** |
| *Requirements Analysis* (intro) | `"Table 11 lists the functional... while Table 11 lists the non-functional"` | Typo cites `Table 11` twice! | **`Table 11` ... `Table 12`** |
| *Testing and Evaluation* (para 1) | `"follow the quality characteristics in Table 13"` | Table 13 is *Software Specifications*; ISO 25010 NFR characteristics are in Table 12 | **`Table 12`** |
| *Testing and Evaluation* (Table 15 row 1) | `"each requirement in Table 10"` / `"stated in Table 10"` | Table 10 is *Project Management Life Cycle*; Functional Requirements FR1–FR10 are Table 11 | **`Table 11`** |
| *Testing and Evaluation* (para 3) | `"thirty respondents described in Table 2"` | Respondents table is Table 3 | **`Table 3`** |
| *Calendar of Activities* (para 2 & 4) | `"project management life cycle in Table 9"` / `"described in Table 2"` | Life Cycle is Table 10 (`Table 9` is Benchmark Criteria); Respondents is Table 3 | **`Table 10`** / **`Table 3`** |

*(Also verify whether there is a `Table 1` in Chapter 1 or earlier in the document—Chapter 3 currently begins with `Table 2` right away without a `Table 1` inside Chapter 3.)*

### 2. Internal Chapter 3 Parameter & Benchmark Contradictions
* **Latency Benchmark (`< 30s` vs. `< 40s` vs. `< 15s`):**
  * Figure 5, Table 9, NFR1, Scoring Procedure, and Testing/Evaluation all specify **`T_total < 30 seconds`**.
  * Yet Figure 11 prose (*Phase 2 & Latency Telemetry Deck*) states `T_inference = 20.0 to 35.0 seconds` and *"the complete session is designed to finish in less than 40 seconds"* (`< 40s`), while live [`Hero.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Hero.jsx#L86) and [`Workflow.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Workflow.jsx#L27) display **`< 15s`**.
* **Guidance Scale (`7.0–7.5` vs. `1.0`):**
  * Figure 11 Step 2.1 states `"Classifier-free guidance is set between 7.0 and 7.5"`, directly contradicting Figure 12 Cluster B and [`image_service.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/image_service.py#L131) (`guidance_scale = 1.0`).
* **3 Stages vs. 4 Stages (Template 2):**
  * Figure 10 and Figure 14 prose describe a fixed 4-stage pipeline, whereas Template 2 (`White Background`) actually executes a streamlined **3-stage** pipeline ([`main.py`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/backend/main.py#L185-L232), [`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L443)). State this explicitly in Figure 10/14 descriptions.
* **UI Button Name Consistency (`FR4` & `Performance Log` vs. UI):**
  * FR4 and Automated Performance Log say `"Transform Image Now"`, whereas Figure 13 and [`Dashboard.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/Dashboard.jsx#L525) say **`"Transform Portrait Now"`**, and Architecture Studio uses **`"Execute 4-Agent Pipeline"`** ([`ArchitectureStudio.jsx`](file:///c:/Users/User/OneDrive/Desktop/tryThesis/ai-image-editor/frontend/src/components/ArchitectureStudio.jsx#L804)).

### 3. Formatting, Caption, & Diagram Polish Issues
* **Missing UI Screenshot (`Figure 15`):** Figures 13 & 14 show only idle Express Studio and idle Architecture Studio. Because Figures 11 & 12, Table 11 (FR9–FR10), Coding (Pseudocodes 2 & 3), and CSC rationale devote heavy space to the **Post-Composite Studio Retouch Lab and 300 DPI ID / PRC Name Tag / 4R Print Suite**, adding a screenshot of the Studio Retouch Lab in action will make Chapter 3 UI coverage complete.
* **Duplicated Figure Captions:** Lines for `Figure 10`, `Figure 11`, and `Figure 12` each have their caption string repeated twice back-to-back (`Figure 10: Detailed System Architectural DiagramFigure 10: Detailed System Architectural Diagram`).
* **Raw HTML Markup in Body Text:** `T<sub>total</sub>` appears as literal `<sub>` text under *Testing and Evaluation* (and inside Figure 7 graphic if generated from HTML/SVG). Format as genuine Word subscript ($T_{\text{total}}$).
* **Typos & Spacing:**
  * `"corrected before is used"` -> `"corrected before it is used"` (*Development and Validation of the Instruments*).
  * `"described under  Method Used"` (extra space, and missing italics for section heading *Method Used*) under *Ethical Implications of the System*.
  * Inconsistent capitalization: `"Studio-Delight"` in Step 2.3 vs. `"Studio-DeLight"` elsewhere.
  * **Table 14 Header:** Currently reads `Component | Specification | Remarks`, even though the `Remarks` column actually lists the **Recommended Specification** (while `Specification` lists Minimum). Renaming headers to `Component | Minimum Specification | Recommended Specification` is much clearer.

---

## Part 4: Recommended Action Plan (In Priority Order)

Before freezing the prototype and running your 30-evaluator / 90-run data gathering:

### Step 1: Must-Build Code Additions (To Honor Chapter 3 Testing & Instruments)
1. **Create an ArcFace Evaluation Script (`backend/verify_arcface.py`):** Uses `insightface` + `onnxruntime` (ArcFace 512-D embeddings) to run the two sanity checks (`self ≈ 1.0`, cross-person lower) + compute your **90 paired comparisons (`> 0.80`)** and **2,610 cross-person controls (`90 × 29`)**.
2. **Add Component Latency Logging & Cold-Start Marker:** Log `T_upload`, `T_middleware`, `T_inference`, `T_storage`, `T_total` (plus client click-to-render and `cold_start` flag) cleanly to JSON/CSV during benchmark runs, and decide how to handle Architecture Studio's 6.4s `cardAnimDuration` UI delay during latency measurement.
3. **Add Retouch & 300 DPI Unit Tests to `verify_pipeline.py`:** Add unit tests covering `smooth_skin_texture` skin masks, `groom_facial_hair` Black-Hat follicle masking, `apply_cosmetic_makeover`, and exact pixel sizes (`600x600`, `413x531`, `300x300`, `1800x1200`) of `format_philippine_id`—or adjust Table 15's wording if checked manually.
4. **Harden Security (`main.py` + `templates.js`):** Replace `allow_origins=["*"]` with configurable allowed origins (or document localhost dev setting vs deployed origin), optionally validate Supabase JWT Bearer tokens in FastAPI, and resolve preset prompts/LoRA config on the server from `template_id` so NFR4 holds strictly true.
5. **Add CSC Unfiltered Guidance Notice & Rename `Philippine Passport` UI Label:** Add the Chapter 3 promised notice in `StudioRetouchLab.jsx` / `Guidelines.jsx` and change `Philippine Passport | DFA / PhilSys` to `Passport-Size ID (35×45mm) | PRC / CSC / Visa` to eliminate the Chapter 2 contradiction.

### Step 2: Manuscript Cleanups in `Chapter-3.docx`
1. Fix all **8 shifted Table cross-references** (`Tables 2/3/5/9/10/11/12/13`).
2. Align **Figure 11 prose** with actual code (`guidance_scale = 1.0`, YCrCb + Black-Hat + Telea, Gaussian Unsharp + HSV eye/lip polish, 4R combo counts `2× 2x2 + 4× Passport + 4× 1x1`, `< 30s` benchmark vs UI `< 30s`, FastAPI OpenCV execution).
3. Fix `"Transform Image Now"` -> `"Transform Portrait Now"` / `"Execute 4-Agent Pipeline"`, fix `FR2` (`JPEG, PNG, or WEBP`), fix `Table 14` headers, remove duplicate Figure 10–12 captions and literal `<sub>` tags, and add a Figure 15 screenshot of the **Studio Retouch Lab**.
