# CHAPTER 2
# REVIEW OF RELATED LITERATURE

This chapter presents a critical review of relevant literature, seminal studies, and related systems that establish the academic and technological foundation of the present investigation. The literature is organized thematically across five core domains: (1) the evolution of generative vision diffusion models, (2) prompt engineering barriers and the theory of human-AI abstraction, (3) parameter-efficient fine-tuning (PEFT) and biometric facial identity preservation, (4) cloud-native microservices and distributed middleware pipelines, and (5) existing state-of-the-art portrait editing systems. The chapter concludes with a comprehensive synthesis that highlights existing technological gaps and delineates the unique contributions of the present study.

---

## Literatures

### 1. Evolution of Generative Vision Diffusion Models in Digital Image Editing

Over the past decade, deep generative modeling has transitioned through multiple algorithmic paradigms, fundamentally altering computer vision and image-to-image synthesis. Early generative techniques were dominated by **Generative Adversarial Networks (GANs)**, introduced by Goodfellow et al. (2014). While GAN architectures such as CycleGAN (Zhu et al., 2017) and StyleGAN (Karras et al., 2019) demonstrated remarkable capabilities in generating photorealistic human faces, they suffered from notorious training instabilities, mode collapse, and an inability to perform complex, instruction-guided compositional edits across disparate semantic domains.

To overcome these constraints, Sohl-Dickstein et al. (2015) and subsequently Ho, Jain, and Abbeel (2020) formulated **Denoising Diffusion Probabilistic Models (DDPMs)**. Diffusion models formulate image generation not as an adversarial game, but as a parameterized Markov chain that gradually destroys image data through a forward Gaussian noise process, subsequently learning a reverse denoising trajectory to synthesize coherent images from pure noise. Rombach et al. (2022) significantly advanced the operational efficiency of this approach by introducing **Latent Diffusion Models (LDMs)**, operationalized in the open-source **Stable Diffusion** architecture. By projecting high-dimensional pixel spaces into lower-dimensional latent spaces via pretrained Variational Autoencoders (VAEs), LDMs dramatically lowered the computational complexity of high-resolution image synthesis while enabling cross-attention conditioning mechanisms via text encoders such as CLIP (Radford et al., 2021).

Most recently, the field has converged toward **Diffusion Transformers (DiTs)**, pioneered by Peebles and Xie (2023). Replacing the traditional convolutional U-Net backbone with a Transformer architecture operating on flattened latent patches, DiTs exhibit superior scaling laws and cross-modal attention alignment. Foundation vision-language models such as `Qwen-Image-Edit-2511` (Alibaba Cloud, 2024) utilize this transformer-based diffusion formulation to perform instruction-guided image-to-image editing. Rather than treating editing as a global re-generation task, instruction-guided diffusion transformers parse conversational editing commands (e.g., *"change attire to formal suit"*), computing cross-attention maps that localize feature transformations while retaining non-targeted spatial contexts.

---

### 2. Prompt Engineering Barriers and the Principle of Abstraction in Human-AI Interaction

As vision-language foundation models proliferated, natural language became the primary interface for human-computer interaction (HCI). However, recent empirical literature in human-AI interaction identifies a severe limitation termed the **Prompt Engineering Barrier** (Liu et al., 2023; Zamfirescu-Pereira et al., 2023). 

Prompt engineering is defined as the empirical, trial-and-error process of crafting textual inputs, modifier tags, weighting brackets, and negative prompts to coax a generative model into producing an intended visual output. Studies by Oppenlaender (2022) and Zhou et al. (2023) demonstrated that casual and non-technical users exhibit high cognitive fatigue, frustration, and inconsistent success rates when attempting to control generative image models. Non-technical users typically communicate via everyday natural language (e.g., *"make me wear a formal suit"*), whereas diffusion models often require esoteric token formulas, quality-boosting modifiers (e.g., *"masterpiece, 8k, photorealistic, sharp focus, studio lighting"*), and explicit negative prompts (e.g., *"worst quality, deformed limbs, blurry, extra fingers"*) to avoid degenerative artifacts.

This friction illustrates the classical software engineering challenge articulated by David Parnas (1972) in the **Theory of Information Hiding and Abstraction**. Parnas established that robust software systems must conceal internal implementation complexities behind clean, modular interfaces. In the context of generative AI, researchers have recently argued for **Prompt Abstraction** (Brade et al., 2023; Masson et al., 2024)—the design paradigm wherein the underlying text prompt generation, hyperparameter tuning, and negative constraints are encapsulated within the application logic. Under a prompt-abstracted architecture, users express intent through deterministic visual controls (such as buttons and preset categories), which the system silently translates into optimized semantic embeddings. This minimizes human error, standardizes output quality, and eliminates the digital divide that prevents non-computing populations from leveraging modern generative tools.

---

### 3. Parameter-Efficient Fine-Tuning (PEFT) and Facial Identity Preservation in Generative Inpainting

In professional portraiture and identification photography, the paramount technical requirement is **Identity Preservation**—the visual and biometric retention of the subject's distinct facial geometry, eye shape, bone structure, skin complexion, and facial hair across edits.

When applied to portrait editing, standard text-to-image and inpainting models frequently suffer from **Facial Identity Drift** (Gal et al., 2022). Because generative diffusion operates probabilistically across the entire latent manifold, instructing a base model to add a formal suit or alter a background frequently alters the subject's facial appearance, perceived age, or ethnicity. Early personalization approaches, such as **DreamBooth** (Ruiz et al., 2023) and **Textual Inversion** (Gal et al., 2022), attempted to solve this by fine-tuning model weights per subject. However, DreamBooth requires multiple high-resolution reference images, takes several minutes of intensive GPU retraining per individual, and alters the global model weights, rendering it computationally unviable for instant, on-demand multi-user web applications.

To achieve localized deterministic modifications without global weight corruption, modern research leverages **Parameter-Efficient Fine-Tuning (PEFT)**, specifically **Low-Rank Adaptation (LoRA)**, formulated by Hu et al. (2021). LoRA hypothesizes that the weight updates during task-specific adaptation have a low "intrinsic dimension." Instead of fine-tuning the full weight matrix W₀ (dimension d × k), LoRA decomposes the update into two low-rank trainable matrices:

ΔW = B · A

Where:
• ΔW represents the targeted weight update.
• B and A are two low-rank trainable matrices with dimensions (d × r) and (r × k).
• r is the rank dimension, configured to be significantly smaller than the base model dimensions (r ≪ min(d, k)).

In image editing, specialized LoRA adapters (such as `Studio-DeLight`) are trained on curated pairs of formal attire and studio backdrops. When injected into the cross-attention projection layers of a foundation diffusion transformer (`Qwen-Image-Edit-2511`), the LoRA weights selectively constrain generative synthesis to the clothing and background latent subspaces while leaving facial identity manifolds undisturbed. 

To quantitatively evaluate identity preservation in academic literature, researchers rely on deep metric learning frameworks such as **ArcFace** (Deng et al., 2019) and **InsightFace**. These models project facial features into a 512-dimensional normalized hypersphere, allowing identity retention to be mathematically verified using **cosine similarity**:

Cosine Similarity (F_orig, F_gen) = (F_orig · F_gen) / (||F_orig|| × ||F_gen||)

Where:
• F_orig is the 512-dimensional facial feature vector of the original photo.
• F_gen is the 512-dimensional facial feature vector of the generated photo.
• The dot product (·) divided by the vector magnitudes (||F||) yields a normalized similarity score ranging from 0.0 to 1.0.

A cosine similarity score exceeding 0.80 is universally accepted in biometric literature as proof of identity verification between an original and edited portrait.

---

### 4. Cloud-Native Microservices and Distributed Middleware for Heavy AI Workloads

Deploying multi-billion parameter diffusion transformers within consumer-facing web applications introduces severe architectural bottlenecks. Modern foundation diffusion models require dedicated high-performance GPUs (e.g., NVIDIA A100, H100, or RTX 4090 with 16GB+ VRAM) running specialized deep learning runtimes (PyTorch, CUDA, Hugging Face Diffusers). Conversely, casual end-users predominantly access services via resource-constrained client hardware, such as budget laptops, Chromebooks, and mobile browsers.

To resolve this hardware disparity, modern systems engineering adheres to the **Decoupled Distributed Client-Server Paradigm** (Fielding, 2000; Newman, 2021). Rather than executing inference client-side, the presentation layer offloads computational tasks over secure networks to remote GPU clusters.

However, as highlighted by recent microservice research (Zhang et al., 2023; Kumar et al., 2024), standard web microservices communicate through RESTful JSON payloads and multipart file uploads, whereas remote AI inference nodes (such as Hugging Face ZeroGPU spaces running Gradio engines) often expect specialized **Base64-encoded Data URI streams** encapsulated inside JSON arrays. Furthermore, generative diffusion introduces **latency asymmetry**: while typical web APIs return responses in milliseconds, cloud diffusion sampling requires 15 to 40 seconds per inference cycle. 

Consequently, researchers emphasize the necessity of an intermediate **Application Middleware Tier** (FastAPI / ASGI). An asynchronous middleware gateway performs four critical functions:
1. *Data Format Bridging:* Ingesting standard cloud storage URLs and serializing image binaries into Base64 JSON structures (`data:image/jpeg;base64,...`).
2. *Asynchronous Connection Management:* Enforcing non-blocking HTTP client timeouts (e.g., 300.0 seconds) to tolerate GPU queue scheduling without terminating client connections.
3. *Stateless Memory Buffering:* Processing image conversions strictly within temporary RAM buffers (`tempfile`) and purging disk traces post-inference to prevent memory leakage.
4. *Security Encapsulation:* Keeping model endpoint credentials and proprietary prompt mappings secure on the server, preventing client-side inspection.

---

### 5. Biometric Standardization, Regulatory ID Specifications, and Digital Photofinishing

Beyond generative synthesis, the practical deployment of digital portraiture for institutional and governmental utility requires strict adherence to international and national photofinishing standards. The International Civil Aviation Organization (**ICAO Doc 9303**) and the International Organization for Standardization (**ISO/IEC 19794-5**) govern biometric facial representations for travel and identification documents. These standards dictate strict mathematical constraints:
* **Resolution and Spatial Fidelity:** A minimum continuous-tone print resolution of **300 Dots Per Inch (DPI)** is mandated to preserve fine biometric dermal features and prevent anti-aliasing interpolation artifacts during physical optical scans.
* **Framing and Head Height Ratios:** Biometric verification systems require the facial triangle (from hair crown to chin bottom) to occupy between $70\%$ and $80\%$ of total frame height for automated border e-gates. However, in Philippine regulatory agencies—including the **Professional Regulation Commission (PRC)**, the **Civil Service Commission (CSC)**, and the **National Bureau of Investigation (NBI)**—photofinishing standards prioritize formal attire visibility ($50\%\text{--}55\%$ head height), requiring the full shirt collar, tie knot, and suit jacket shoulders to be clearly identifiable.
* **Official Name Tag Banner Specifications:** Under Philippine PRC and CSC examination guidelines, licensure applicants must incorporate a physical or digital solid white name banner across the lower chest of the portrait, bearing the full name formatted as `SURNAME, FIRST NAME M.I.` in bold uppercase sans-serif typography. Existing commercial generative engines (such as Midjourney, DALL-E, or Canva) completely lack native compliance mechanisms for these local regulatory standards, requiring tedious manual editing in third-party desktop publishing software.
* **Multi-Copy 4R Photofinishing Layouts:** In consumer photo printing, standard photo paper is dimensioned to **4R** ($4.0 \times 6.0\text{ inches}$ / $101.6 \times 152.4\text{ mm}$), corresponding to $1800 \times 1200\text{ pixels}$ at 300 DPI. Photofinishing workflows require automated tessellation of single-cut prints (2x2 inch, 35x45mm passport, and 1x1 inch) onto 4R canvases with subtle dashed guidelines for physical scissors trimming.

---

### 6. Comparative Review of Existing State-of-the-Art Portrait Editing Systems

To contextualize the contributions of the present study, existing commercial and open-source portrait editing tools were analyzed across six core criteria: (1) user accessibility, (2) prompt requirement, (3) facial identity retention, (4) hardware independence, (5) regulatory ID sizing compliance (300 DPI), and (6) institutional name banner support.

#### A. Adobe Photoshop Generative Fill (Adobe Firefly)
Adobe Photoshop integrates generative AI via the Adobe Firefly engine, allowing users to lasso an area of clothing and type text commands (e.g., *"blue business suit"*). While Firefly delivers high-resolution generative quality, it requires users to manually brush masks around collars and shoulders. Improper masking results in awkward seam lines or warped neck geometry. Furthermore, Photoshop operates under an expensive commercial subscription model ($20–$50/month), lacks automated Philippine ID preset templates, and requires text prompt inputs, making it inaccessible to underfunded students and casual non-technical users.

#### B. Canva Magic Studio & PhotoRoom (Mobile Cutout Apps)
Consumer mobile tools such as Canva Magic Studio and PhotoRoom offer accessible background removal and template overlays. However, their underlying technology relies primarily on 2D segmentation cutouts (alpha matting). When changing attire, these tools paste static 2D suit clip-art onto the user's photo. They lack generative semantic awareness, failing to adapt lighting, shadow contours, or neck posture, producing synthetic, obviously edited portraits that fail formal institutional standards.

#### C. Remini & Commercial AI Headshot Generators
Mobile applications such as Remini offer automated "AI Professional Headshot" features. However, these tools operate as black-box generative pipelines that heavily regenerate the entire face, resulting in severe **Identity Drift**. The resulting portraits often look excessively airbrushed, younger, or altered in bone structure, making them unusable for official identification (e.g., 2x2 passport photos or professional licensure exams) where biometric facial accuracy is legally required. Additionally, they lock generation behind aggressive paywalls.

#### D. Stable Diffusion WebUI (Automatic1111) & ComfyUI
In the open-source domain, Automatic1111 and ComfyUI represent the gold standard for generative control. They support custom checkpoint loading, ControlNet spatial conditioning, and dynamic LoRA injection. However, their user interfaces are extraordinarily complex, featuring hundreds of sliders, node connections, and syntax requirements. Moreover, running these pipelines locally requires an expensive desktop workstation with a dedicated high-end GPU ($1,000+), entirely excluding casual students and mobile users.

---

### Comparative Evaluation Matrix

The following matrix synthesizes the comparative analysis of existing benchmark systems against the proposed **Naz Photo Studio** architecture:

| Feature / Metric | Adobe Photoshop (Generative Fill) | Canva / PhotoRoom | Remini AI Headshots | ComfyUI / SD WebUI | **Naz Photo Studio (Proposed)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User Interaction** | Manual masking + Text prompts | Drag-and-drop 2D cutouts | Preset upload (Black box) | Node wiring + Text prompt matrices | **Zero-Prompt (1-Click UI Presets)** |
| **Hardware Requirement** | Mid-to-high PC | Low (Web/Mobile) | Low (Mobile) | High ($1,000+ Dedicated GPU) | **Low (Runs on any browser)** |
| **Financial Cost** | Expensive Monthly Subscription | Freemium / Paywalled | Expensive Paywall per pack | Free (High hardware entry cost) | **Zero Marginal Cost (Open Cloud)** |
| **Attire Adaptation** | Generative Inpainting | Static 2D Sticker Paste | Full Generative Re-synthesis | Generative LoRA Inpainting | **LoRA-Constrained Diffusion** |
| **Identity Retention** | Variable (Prone to seam errors) | High (Real face, fake body) | **Poor (Severe Identity Drift)** | Moderate to High (Config dependent) | **High (Biometrically Preserved)** |
| **Philippine ID Sizing (300 DPI)** | Manual Canvas Sizing Required | Manual / Variable DPI | No (Web/App resolution only) | Manual Crop Script Required | **Native (2x2, Passport, 1x1, 4R Sheet)** |
| **PRC / CSC Name Tag Banner** | Manual Layer Creation | Manual Text Box Placement | Unsupported | Unsupported | **Native 1-Click Formal Banner** |
| **Non-Destructive Retouch** | Complex Manual Brushes | Basic Global Sliders | Aggressive AI Over-Smoothing | Node-based Inpainting | **Deterministic Bilateral & Grooming** |
| **Target User Group** | Creative Professionals | Casual Content Creators | Social Media Users | AI Researchers / Enthusiasts | **Non-Technical Students & MSMEs** |

---

## Synthesis

The reviewed literature establishes that while generative diffusion models have attained unprecedented capabilities in visual synthesis, their real-world utility remains constrained by four fundamental chasms:

1. **The Usability Chasm (The Prompt Dilemma):** Deep learning research focuses almost exclusively on text-to-image conditioning. However, empirical studies in human-AI interaction prove that textual prompt engineering is a major barrier for non-technical populations, generating trial-and-error fatigue and erratic outputs.
2. **The Biometric Integrity Chasm (The Identity Drift Problem):** Existing generative inpainting either distorts facial morphology when modifying attire (as observed in Remini and general diffusion models) or relies on primitive, non-generative 2D sticker overlays (as observed in mobile cutout apps).
3. **The Architectural Chasm (The Compute Incompatibility):** High-parameter diffusion transformers require massive GPU hardware, while end-users operate low-specification laptops and mobile browsers. Existing literature lacks documented, reproducible reference architectures that bridge serverless web storage (Supabase) with remote GPU inference (Hugging Face) via Base64 serialization while maintaining asynchronous timeout resilience.
4. **The Institutional Compliance Chasm (The Physical Print Dilemma):** While generative models output screen-resolution digital images, institutional document submissions (PRC board exams, civil service, DFA passport, and school credentials) legally require standardized physical millimeter dimensions, 300 DPI continuous-tone fidelity, specific torso-to-head framing, and official name tag banners.

### Synthesis of the Present Study

The present study, **"Design and Implementation of a Template-Driven Web Architecture for Prompt Abstraction in Generative AI Image Editing" (Naz Photo Studio)**, directly synthesizes and reconciles these disparate paradigms into a unified, four-stage distributed framework:

![Figure 4: Synthesis of the Study Architecture](synthesis_diagram.jpg)

*Figure 4. Synthesis of the Study illustrating the direct progression from the four identified research gaps (Prompt Barrier, Identity Drift, Hardware Gate, Print Compliance) to the systematic engineering resolutions and the delivered research product.*

1. **Resolving the Usability Chasm:** Grounded in David Parnas's Theory of Abstraction, the system completely encapsulates prompt formulation, negative tokens, guidance scales, and diffusion steps within pre-engineered template objects. Non-technical users—such as Criminology students, college seniors, and local business owners—interact purely through single-click visual presets, achieving consistent studio transformations without touching a prompt box.
2. **Resolving the Identity Integrity Chasm:** Grounded in PEFT and LoRA decomposition theory, the system dynamically injects `Studio-DeLight` adapter weights into the `Qwen-Image-Edit-2511` diffusion transformer at runtime. This restricts generative editing strictly to the attire and backdrop regions while mathematically preserving the subject's 512-dimensional facial feature vector, quantitatively verified via ArcFace cosine similarity (exceeding 0.80).
3. **Resolving the Architectural Chasm:** Grounded in decoupled distributed systems theory, the study engineers a stateless Python FastAPI middleware gateway. This middleware seamlessly serializes standard web image assets into Base64 JSON arrays, bridges client requests with remote Hugging Face ZeroGPU inference clusters, tolerates 300-second network latency windows, and returns persistent CDN URLs to the React 19 client.
4. **Resolving the Institutional Compliance Chasm:** Grounded in photofinishing and biometric standards (ICAO Doc 9303, ISO/IEC 19794-5), the system implements a deterministic **Post-Composite Studio Retouch Lab & Sizing Suite**. This engine provides edge-preserving bilateral skin smoothing, morphological clean-shaven beard grooming, and automated 300 DPI formatting across official Philippine formats (2x2 inch, 35x45mm passport, 1x1 inch, and 4R multi-copy sheets with dashed scissor lines) and official PRC/CSC name banners with torso-preserving suit visibility.

In conclusion, this research does not merely build an isolated web application; it provides an empirical, open-source reference architecture that demonstrates how complex generative vision-language models can be abstracted, constrained, and delivered to non-technical demographics as physical-ready institutional deliverables at zero marginal cost.
