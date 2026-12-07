# Project Catch-Up & Session Handoff — NIS Photo Studio

**Last Updated:** 2026-12-07  
**Project:** Design and Implementation of a Template-Driven Web Architecture for Prompt Abstraction in Generative AI Image Editing (**NIS Photo Studio**) — JRMSU Main Campus, BSCS Thesis (`Nazgar`, `Ian`, `Stefhanie`).

This file records everything completed so far, key design/audit findings across **Chapters 1–3**, and remaining action items so every groupmate (and their AI assistant) can catch up immediately after cloning from GitHub.

---

## 1. What the System Actually Does (Architecture at a Glance)

1. **Frontend (`ai-image-editor/frontend`, React 19 + Vite + Tailwind CSS):**
   * **Landing Page (`Hero`, `Guidelines`, `Showcase`, `Workflow`, `About`, `Footer`):** Introduces NIS Photo Studio, pre-flight portrait guidelines, interactive 3D template showcase, and team details.
   * **Express Studio (`Dashboard.jsx`):** 3-panel quick workspace calling `POST /api/generate` with zero text prompts (`Professional Suit`, `White Background`, `White T-Shirt`).
   * **Architecture Studio (`ArchitectureStudio.jsx`):** Multi-stage live pipeline workspace calling `POST /api/pipeline/stream` (SSE with `/api/pipeline/generate` fallback). Executes **4 stages** for Templates `1` & `3` (Matting -> Garment Diffusion -> 5600K Lighting Balancer -> Master QA Composite) and **3 stages** for Template `2` (`White Background`, skipping diffusion).
   * **Post-Composite Studio Retouch Lab (`StudioRetouchLab.jsx`):** Mounted inside Architecture Studio after completion with 4 deterministic post-processing tabs calling `/api/retouch/*` (`Backdrop`, `Skin & Pores`, `Grooming & Makeover`, `ID Sizing & Print` at 300 DPI + PRC/CSC Name Banner + 4R sheets).

2. **Backend (`ai-image-editor/backend`, Python + FastAPI):**
   * `main.py`: FastAPI REST/SSE API (`/api/model-status`, `/api/model-status/reset`, `/api/generate`, `/api/pipeline/generate`, `/api/pipeline/stream`, `/api/retouch/backdrop`, `/api/retouch/apply`, `/api/retouch/format`).
   * `image_service.py`: Connects to Hugging Face Space `prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast` via `gradio_client` (`api_name="/edit_image"`, `guidance_scale=1.0`, `steps=4`, `timeout=300.0`, `Studio-DeLight` LoRA) with a 1-hour (`3600s`) Quota-Guard circuit breaker on ZeroGPU limits.
   * `pipeline_service.py`: WithoutBG Cloud API matting with 3.5s fail-fast timeout -> local `rembg` (`bria-rmbg`) ONNX fallback; `gamma = 0.88` + `5600K` softbox lighting; SSIM & Laplacian sharpness QA; YCrCb + two-tier bilateral skin smoothing + 15% texture recovery; YCrCb lip shield + Black-Hat + `INPAINT_TELEA` clean-shaven grooming + 35% grain; unsharp-mask/HSV cosmetic polish; 300 DPI Pillow ID & 4R sheet formatting.

3. **Cloud Services:**
   * **Supabase:** User auth (JWT) + storage buckets (`images/uploads/`, `images/generated/`).
   * **WithoutBG Cloud API + Hugging Face ZeroGPU:** Remote matting and diffusion inference.

---

## 2. Work Completed in Recent Sessions

1. **Thesis Documentation & Academic Diagrams:**
   * Audited approved Chapters 1, 2, and 3 against the real codebase (`ai-image-editor/docs/audits/`).
   * Created pure-white academic Figures (`Figure_1`, `Figure_3`, `Figure_4`, `Figure_5`) and Pseudocode graphics (`Pseudocode_1..3`) stored in `ai-image-editor/docs/diagrams/finals/`, plus source scripts in `docs/diagrams/scripts/`.
   * Prepared a plain-language spoken **Defense Q&A Reviewer** (`ai-image-editor/docs/DEFENSE_QA.md`) covering 15 likely panelist questions plus the "hybrid orchestration" breakdown.

2. **WithoutBG API Key Rotation & Security Fix:**
   * Replaced the expired `WITHOUTBG_API_KEY` in local `backend/.env` and verified live with `pipeline_service._safe_remove_background` (`WithoutBG Cloud API` returned `RGBA (361, 512)`).
   * Removed the old hardcoded fallback key from `pipeline_service.py`; it now calls `load_dotenv()` and reads `WITHOUTBG_API_KEY` cleanly from `.env` (falling back to local BRIA RMBG if unset).

3. **UI & Workspace Cleanup:**
   * Organized all thesis markdowns, approved `.docx` files, audits, Defense Q&A, diagram scripts, and figures cleanly into `ai-image-editor/docs/`.
   * Removed ~40 obsolete backend/root scratch test images, probe scripts, logs, cloned Space repo reference, unused `RealtimeStageAnimator.jsx`, default Vite assets (`App.css`, `src/assets/`, `icons.svg`), and finished `.agents/teamwork` logs.
   * Added `backend/requirements.txt`, root `.gitignore` (protecting `.env`, `venv/`, `node_modules/`, `dist/`), and `.env.example` templates.
   * Removed `Zap`/`Cpu` icons from the Express/Architecture studio switcher, removed decorative & pulsating green dots across the UI (replacing active Retouch Lab tab dots with `Active` badges), and removed decorative `Sparkles` badges (`LoRA #2511`, preset category pill, Retouch Lab header, Express header/button). Verified clean frontend production build via `npm run build`.

---

## 3. Critical Open Gaps Before Frozen Evaluation & Final Defense

Groupmates should inspect `ai-image-editor/docs/audits/chapter_1_2_codebase_alignment_audit.md` and `chapter_3_codebase_alignment_audit.md` for full details. Top priorities remaining:

1. **Build `verify_arcface.py`:** Needed for Track A's 90 same-person pairs (`> 0.80` cosine similarity) + 2,610 cross-person control comparisons (currently only SSIM exists in `pipeline_service.py`).
2. **Backend Security Hardening (`main.py` & `templates.js`):** Chapter 3 claims JWT validation in FastAPI, CORS origin whitelisting, and server-side prompt mappings (`NFR4`, `Table 15`). Right now `main.py` still uses `allow_origins=["*"]` without FastAPI JWT verification, and `templates.js` sends `hidden_prompt` from the client.
3. **Component Latency Logging (`T_upload`, `T_middleware`, `T_inference`, `T_storage`, `cold_start`):** Not yet logged as separate fields (and note `ArchitectureStudio.jsx` has `6.4s` of visual card animation sleeps + `Hero.jsx`/`Workflow.jsx` still display `<15s` vs Ch 1/3 `<30s`).
4. **UI Compliance Updates (`StudioRetouchLab.jsx` / `Guidelines.jsx`):** Rename `"Philippine Passport | DFA / PhilSys"` to match Chapter 2 (`Passport-Size ID (35x45mm) | PRC / CSC / Foreign Visa`), and display the CSC unfiltered photo user advisory promised in Chapter 3.
5. **Manuscript Text Fixes in `Chapter-3.docx`:** Fix the 8 shifted Table cross-references and align Process Flow prose (`guidance_scale = 1.0`, YCrCb + Black-Hat + `INPAINT_TELEA`, Gaussian Unsharp + HSV polish, exact 4R combo counts, and `< 30s` benchmark vs Fig 11 `< 40s`), plus update `verify_pipeline.py` tests for 3-stage Template 2, Stage 1 RGB output, and Retouch/300 DPI unit checks.
