# Thesis Defense Q&A Reviewer (NIS Photo Studio)

> Spoken-word reviewer prepared from approved **Chapters 1–3** and the **NIS Photo Studio** implementation. Every spoken answer avoids raw filenames and code identifiers so any groupmate (`Nazgar`, `Ian`, `Stefhanie`) can deliver it naturally during defense.

---

## Deep Dive: What is "Hybrid Orchestration"? (Q1 Follow-Up)

* **Why "Hybrid" (Two Approaches Working Together):**
  * **Generative AI (Cloud Neural Models):** Used *only* where visual synthesis and semantic understanding are required—extracting fine hair contours and synthesizing formal attire (`Professional Suit` or `White T-Shirt`) with realistic studio lighting and shadows.
  * **Deterministic Computer Vision (Exact Math):** Used *downstream* where generative AI would hallucinate or alter the face—skin smoothing, clean-shaven grooming, subtle eye/lip polish, lighting calibration (`gamma = 0.88`, `5600K`), and exact millimeter/300 DPI cropping, 4R print sheets, and name tag banners.
* **Why "Orchestration" (Coordinating Sequence & Fail-Safes):**
  * The middleware routes presets down different paths (skipping garment generation when `White Background` is chosen), applies a 3.5-second fail-fast failover from the cloud background remover to a local fallback model, protects GPU requests with an HTTP 429 circuit breaker, and chains outputs through quality telemetry before optional retouching.

---

## 1. Core Thesis Contribution & Prompt Abstraction

### Q1. "Isn't this just an API wrapper around Hugging Face and WithoutBG? Where is the Computer Science contribution?"
* **Spoken Answer:** Our contribution is template-driven prompt abstraction and hybrid orchestration, not training a new AI model from scratch. Based on Parnas's principle of information hiding and decoupled microservice design, the system removes the trial-and-error prompt engineering barrier for non-technical users. On top of cloud generation, we engineered a fail-fast 3.5-second matting failover to a local fallback model, a circuit breaker that rejects requests immediately when GPU quota runs out and offers an alternative preset, studio lighting balancing, and deterministic computer-vision post-processing for Philippine 300 DPI ID sizing.

### Q2. "Why restrict users to only 3 fixed presets (`Professional Suit`, `White Background`, `White T-Shirt`) with zero text input?"
* **Spoken Answer:** Allowing free-form text prompts brings back prompt syntax difficulty, inconsistent outputs, and ethical risks such as unauthorized alterations or impersonation. Limiting users to three validated presets guarantees a true zero-prompt interface, makes our 90 benchmark runs repeatable, and allows anyone to get a formal portrait in one click.

### Q3. "Why `Qwen-Image-Edit-2511` with `Studio-DeLight` LoRA instead of DreamBooth, Textual Inversion, or InstantID?"
* **Spoken Answer:** As discussed in Chapter 2, DreamBooth and Textual Inversion require training on multiple photos per user, which is too slow and storage-heavy for an instant web application. By attaching a pre-trained low-rank `Studio-DeLight` adapter to an instruction-guided diffusion transformer, the system transforms attire and studio lighting from a single uploaded photo while leaving the face untouched—with zero per-user retraining.

---

## 2. AI Pipeline, Identity Preservation & Computer Vision

### Q4. "Where did the `> 0.80` ArcFace cosine similarity threshold come from, and why do you also use SSIM?"
* **Spoken Answer:** In face recognition, similarity thresholds depend on the model and dataset, so `> 0.80` is a benchmark defined specifically by our study. We test it using 512-dimensional ArcFace facial embeddings across 90 original-versus-generated image pairs, plus 2,610 cross-person control comparisons to confirm that same-person pairs clearly separate from different people. SSIM is only a secondary structural quality indicator displayed in the live pipeline telemetry, whereas ArcFace is our formal test for facial identity retention.
* *(Team action before data gathering: Build and run the offline ArcFace verification script for those 90 pairs and 2,610 controls.)*

### Q5. "In Chapter 2, you left the choice of face or landmark detector open for Chapter 3. Which detector did your prototype use?"
* **Spoken Answer:** In the live retouching and biometric cropping stages, our prototype uses normalized portrait proportions paired with skin-color segmentation, lip-contour detection, and morphological dark-follicle masking rather than running a separate heavy neural detector on every slider move. That approach works alongside our pre-flight guidelines requiring single, front-facing portraits, while InsightFace handles automated face detection and alignment during the ArcFace identity evaluation.

### Q6. "Why don't your retouching tools blur the eyes, teeth, and lips or make skin look plastic?"
* **Spoken Answer:** We never ask the generative AI model to retouch skin or remove facial hair because generative models tend to smooth out pores or distort facial features. Instead, our retouching tools use deterministic computer-vision routines. Skin smoothing isolates skin tones in the YCrCb color space, applies two-stage edge-preserving bilateral filtering, and restores 15 percent of natural fine skin texture. Clean-shaven grooming masks out the nose and lips, targets only dark hair follicles through Black-Hat morphological filtering and Telea inpainting, and preserves 35 percent of natural skin grain.

### Q7. [Trap Check] "Why do different parts of Chapter 3 mention slightly different technical details (`CFG 7.0–7.5` vs `1.0`, `CLAHE` vs sharpening, `Navier-Stokes` vs `Telea`, or 4R counts)?"
* **Spoken Answer:** Those discrepancies in the process flow text came from earlier drafting and must match our running implementation: the diffusion call uses guidance scale `1.0` with `4` steps, grooming uses YCrCb lip protection with Black-Hat masking and Telea inpainting, eye clarity uses unsharp masking and HSV catchlight/sclera enhancement, and the combo 4R sheet prints two `2x2` photos, four passport-size photos, and four `1x1` photos.
* *(Team action before defense: Update those exact sentences in `Chapter-3.docx` so nothing contradicts the live demo.)*

---

## 3. Architecture, Security & Performance

### Q8. "How can you meet a `< 30 seconds` latency target when relying on shared cloud GPUs that have cold starts and queues?"
* **Spoken Answer:** Cold-start delays and remote queue loads are outside our local system's control, which we explicitly note in our Delimitations and Statistical Treatment. During testing, we record cold-start and warm runs separately, keep all slow outliers in the dataset rather than deleting them, and report both the mean and median end-to-end latency broken down across upload, middleware, inference, and storage.
* *(Team action before data gathering: Add component timers + cold-start tracking, align UI `<15s` / Fig 11 `<40s` text to `<30s`, and account for the 6.4s visual pacing delay in Architecture Studio.)*

### Q9. [Trap Check] "Chapter 3 says the backend middleware verifies user JWT tokens, restricts CORS origins, and hides prompt mappings on the server. How does that work?"
* **Spoken Answer:** Authentication uses Supabase JSON Web Tokens, credentials and external API keys stay in server-side environment variables, and the user interface holds no free-text prompt boxes so prompts stay hidden from users.
* *(Team action before IT evaluation: Tighten backend CORS origin whitelisting, validate JWT bearer tokens on backend routes, and move preset prompt mapping lookup strictly onto the server by `template_id`.)*

### Q10. "Why does your app have both an Express Studio and an Architecture Studio, and which one will evaluators test?"
* **Spoken Answer:** Express Studio gives regular users a streamlined three-panel workflow to upload, pick a preset, and transform, while Architecture Studio exposes the multi-agent stages, telemetry cards, luminance histograms, and the Studio Retouch Lab for technical inspection.
* *(Team action before evaluation: Currently Express Studio calls `/api/generate` without Retouch Lab; clarify which mode evaluators use or unify Express Studio to also offer the full pipeline & Retouch Lab.)*

---

## 4. Philippine Regulatory Compliance & Ethics

### Q11. [Trap Check] "Chapter 2 says the Philippine passport is NOT a use case (`DFA captures photos digitally`), yet Chapter 1, Chapter 3, and your app still say `Philippine Passport`. Why?"
* **Spoken Answer:** Since DFA and PhilSys capture biometric photos on site, the actual `35 x 45 mm` use case in the Philippines is for Civil Service, PRC board applications, and foreign embassy visas that still ask for passport-sized ID uploads.
* *(Team action before defense: Rename the `Philippine Passport | DFA / PhilSys` label in the Retouch Lab UI and backend telemetry to `Passport-Size ID (35x45mm)` for PRC, CSC, and Foreign Visas.)*

### Q12. "The Civil Service Commission requires an 'unfiltered digital picture.' Isn't using AI editing or skin smoothing against CSC rules?"
* **Spoken Answer:** We treat that as a design and user-guidance responsibility. The `White Background` preset with zero optional retouching changes only the backdrop and is the designated path for civil service submissions, while attire replacement, skin smoothing, grooming, and cosmetic polish are never turned on by default and are meant for CVs, school IDs, and directories. Every output remains subject to the receiving office's policy, and users are advised to disclose AI editing whenever required.
* *(Team action before evaluation: Display this written CSC guidance notice inside the Retouch Lab / Pre-Flight Guidelines UI as promised in Chapter 3.)*

### Q13. "Under the Data Privacy Act of 2012 (RA 10173), how do you protect volunteers' faces when sending images to third-party cloud servers?"
* **Spoken Answer:** Following the principles of transparency, legitimate purpose, and proportionality, participants sign informed consent that explicitly tells them their photos are sent to Supabase and Hugging Face for processing. Questionnaires and image records use anonymous respondent codes with no names or contact details. The middleware processes images in temporary memory buffers without saving user files on disk, and all uploaded photos, generated portraits, facial embeddings, and completed forms are permanently deleted once analysis is finished.

---

## 5. Research Methodology, Sampling & Statistics

### Q14. "Why select only 30 evaluators, why include Criminology students specifically, and why not run a t-test or ANOVA between groups?"
* **Spoken Answer:** Using purposive sampling, 30 evaluators exceed the 12-to-14 participant threshold where System Usability Scale scores stabilize, while allowing us to supervise every hands-on session. IT professionals evaluate technical quality under ISO/IEC 25010, computing students act as a technical reference group, and non-IT staff plus Criminology students represent non-technical end users who frequently need clean-shaven, formal 2x2 IDs and uniform portraits. We do not run an ANOVA or t-test because this is a descriptive developmental study judged against fixed benchmarks (`latency < 30s`, `similarity > 0.80`, `SUS > 70`), not a group-comparison experiment. Group averages are shown descriptively only.

### Q15. "Why put Facial Identity Preservation under Functional Suitability (`Functional Correctness`) instead of Reliability?"
* **Spoken Answer:** In ISO/IEC 25010, reliability measures whether a system keeps running without crashing under stated conditions, whereas functional correctness measures whether the system produces the right result with the needed precision. Because the main purpose of our system is changing attire or background while keeping the person recognizable, an output that alters someone's face is functionally incorrect—and since ISO/IEC 25010 has no dedicated biometric identity category, we measure identity preservation directly using our ArcFace cosine similarity benchmark.
