# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are non-technical college students and Philippine licensure or civil service examinees—specifically Criminology, Education, and Business Administration students at Jose Rizal Memorial State University (JRMSU)—who need affordable, standardized formal portraits and compliant identification photos (such as clean-shaven Criminology portraits, 2x2 PRC board exam prints with name banners, and multi-copy 4R sheets) without commercial studio costs or desktop Photoshop expertise.

Secondary audiences are job applicants, university administrative personnel standardizing enrollment directories, and local micro, small, and medium enterprises (MSMEs) producing corporate profile portraits.

## Product Purpose

NIS Studio (Naz Photo Studio) transforms casual, everyday single-subject portraits into studio-lit formal headshots and continuous-tone 300 DPI Philippine regulatory identification deliverables in under 40 seconds at zero marginal client cost, while strictly preserving biometric facial identity. Success means a non-technical user can upload a phone selfie, select a single-click formal preset, fine-tune grooming and framing, and download a compliant print-ready photo without writing a prompt or leaving their browser.

## Positioning

A two-stage hybrid architecture that combines LoRA-constrained vision-language diffusion (`Qwen-Image-Edit-2511` + `Studio-DeLight` LoRA) for realistic formal attire and lighting synthesis with a deterministic OpenCV Post-Composite Studio Retouch Lab and 300 DPI Philippine ID photofinishing engine—eliminating the prompt engineering barrier of open-source AI tools, the identity drift of consumer AI headshot apps, and the fake seams of 2D sticker cutout editors.

## Operating Context

Users access the platform through desktop or mobile web browsers over an active broadband connection during graduation pictorial preparations, board examination filing (PRC, CSC), passport applications (DFA, PhilSys), and job hunting. Authentication and asset storage run through Supabase Cloud (`images/uploads/`, `images/generated/`), heavy diffusion inference executes remotely on Hugging Face ZeroGPU, and local/middleware OpenCV processing handles sub-50ms backdrop switching, bilateral dermal smoothing, clean-shaven follicle inpainting, and 4R print sheet tessellation.

## Capabilities and Constraints

- **Zero-Prompt Interaction:** Free-form text prompt inputs, negative keyword boxes, and raw guidance sliders are intentionally excluded from the UI; all generative editing is mediated strictly through single-click visual presets (*Professional Suit*, *White Background*, *White T-Shirt*).
- **Single-Subject Portraits Only:** Strictly delimited to single-person frontal/near-frontal portraits in JPEG or PNG format; group photos and commercial non-portrait scenes are out of scope.
- **Deterministic Post-Composite Retouch Lab:** Four-tab workflow covering Studio Backdrop switching (WithoutBG / BRIA RMBG ONNX fallback), YCrCb bilateral skin smoothing with pore preservation, anatomical clean-shaven beard/mustache grooming, cosmetic eye clarity and lip vibrancy, and Philippine 300 DPI ID sizing (`2x2`, `35x45mm` Passport, `1x1`, and `4R` multi-copy sheets with dashed scissor cut marks and uppercase `SURNAME, FIRST NAME M.I.` PRC/CSC banners).
- **Torso-Preserving Chest Framing:** Default `chest` framing expands horizontal padding and +25% vertical chest clearance so suit lapels, collars, and tie knots remain prominent above PRC/CSC name banners.
- **Hardware Invariance & Connectivity:** Requires `0 GB` client VRAM; depends on broadband connectivity and shared Hugging Face ZeroGPU capacity (protected by a 300.0s timeout tolerance window and a 1-hour Quota-Guard Circuit Breaker with automatic Template 2 White Background failover).
- **Biometric Fidelity Target:** Evaluates identity preservation via SSIM facial landmark checks (>= 98.5%) and ArcFace 512-D cosine similarity (> 0.80).

## Brand Commitments

- **UI Wordmark:** `NIS STUDIO.` (`NIS Photo Studio` in document titles and exported print footers; `Naz Photo Studio` as the full thesis system name).
- **Creators & Attribution:** NIS Research & Development Team — Nazgar Kareem Abas (Backend Architecture), Stefhanie Ann Batucan (Frontend & UI/UX), and Jor Ian Fajardo (QA & Validation), developed for the JRMSU thesis study.
- **Institutional Standards:** Copy and deliverables must respect official PRC, CSC, DFA, and ICAO Doc 9303 / ISO/IEC 19794-5 photofinishing terminology.

## Evidence on Hand

- Runnable Vite/React 19 frontend (`ai-image-editor/frontend/`) and FastAPI/OpenCV backend (`ai-image-editor/backend/`).
- Team portrait assets (`ai-image-editor/frontend/public/creator-nazgar.png`, `creator-stefhanie.png`, `creator-ian.png`) and showcase/guideline UI components (`Hero.jsx`, `Guidelines.jsx`, `Showcase.jsx`, `Workflow.jsx`, `About.jsx`, `Dashboard.jsx`, `StudioRetouchLab.jsx`).
- Thesis Chapters 1–3 (`ai-image-editor/chapter_1_the_problem_and_its_scope.md`, `chapter_2_review_of_related_literature.md`, `chapter_3_coding_implementation_testing_deployment.md`), automated pipeline verification suite (`ai-image-editor/backend/verify_pipeline.py`), and publication diagrams.
- **Absences not to fabricate:** Live production user analytics, public pricing plans, and post-deployment System Usability Scale (SUS) survey scores are not yet finalized and must never be invented in UI copy.

## Product Principles

1. **Zero-Prompt Accessibility First:** Never expose prompt engineering complexity, technical diffusion parameters, or Photoshop-style manual masking to the user.
2. **Biometric Identity Is Non-Negotiable:** Generative AI handles garment and lighting synthesis; deterministic computer vision handles facial grooming, skin smoothing, and millimeter ID geometry so the subject's identity is never altered.
3. **Print-Ready Institutional Precision:** Every exported ID asset and 4R sheet must reflect accurate 300 DPI dimensions, clear suit framing, and compliant PRC/CSC typography.
4. **Resilient Grace Under Quota Limits:** Cloud GPU quota limits or latency spikes must fail transparently and offer one-click deterministic White Background completion rather than dead-end errors.

## Accessibility & Inclusion

Target WCAG 2.1 AA color contrast and readable status indicators across dark surfaces, maintain clear mobile-friendly touch targets for students uploading directly from smartphones, and provide non-technical plain-language labels across all Retouch Lab controls and error dialogs.
