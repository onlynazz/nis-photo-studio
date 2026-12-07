# CHAPTER 1
# THE PROBLEM AND ITS SCOPE

## Introduction

In recent years, the rapid democratization of Artificial Intelligence—specifically within the domain of generative deep learning—has revolutionized digital content creation. The emergence of vision-language foundation models and diffusion-based architectures has transformed image synthesis from a specialized discipline into an accessible creative utility. State-of-the-art vision-language diffusion transformers can now alter complex visual scenes, composite new background lighting, and replace clothing styles based on natural language instructions. 

However, despite these computational breakthroughs, a substantial usability barrier persists between cutting-edge generative AI models and everyday consumers. Exploiting modern generative diffusion models effectively requires considerable domain expertise in **prompt engineering**—the practice of structuring precise textual keywords, modifier tags, negative prompts, classifier-free guidance (CFG) scales, and sampling parameters. Casual users, college students, job applicants, and non-technical professionals who merely require routine, standardized portrait modifications (such as generating formal corporate headshots or compliant 2x2 identification photographs) face steep learning curves, trial-and-error fatigue, and erratic, non-deterministic visual outputs.

Existing solutions in digital portrait editing present an acute trade-off between **control** and **accessibility**. On one extreme, advanced open-source platforms such as ComfyUI and Stable Diffusion WebUI provide deep parametric control and fine-tuned adaptation, yet they demand high technical literacy and dedicated desktop graphics processing units (GPUs) with substantial VRAM—hardware rarely accessible to students and general consumers. On the other extreme, accessible consumer mobile applications and automated background erasers rely on primitive 2D alpha cutouts or static overlay stickers. These cutout tools frequently produce unnatural neck seams, mismatched lighting, and awkward garment collar geometries that fail to meet professional or institutional standards. Furthermore, when general commercial generative tools are prompted with broad text instructions (e.g., *"put this person in a business suit"*), they frequently suffer from **Facial Identity Drift**, inadvertently altering facial bone structure, skin complexion, hair texture, eye shape, or perceived ethnicity.

To address these compounding challenges, this study designs, develops, and evaluates a **template-driven web architecture for prompt abstraction in generative AI image editing**, embodied in the system prototype **Naz Photo Studio**. By establishing an intermediate abstraction layer that encapsulates natural language prompt formulation and parameter-efficient fine-tuning (PEFT via LoRA) behind intuitive, single-click user interface presets, the system empowers non-technical users to transform casual portrait photographs into studio-grade formal headshots within seconds at zero marginal cost, while rigorously preserving biometric facial identity.

---

## Theoretical and Conceptual Framework

The development and empirical evaluation of the proposed system are anchored on four foundational theories and software engineering paradigms:

![Figure 1: Academic Alignment Matrix (Anchoring Specific Objectives to the Theoretical Framework)](theory_alignment_matrix.jpg)

*Figure 1. Academic Alignment Matrix illustrating the direct correspondence mapping theoretical computer science paradigms to the study's specific development objectives.*

![Figure 2: Conceptual Framework Design (Input-Process-Output Model)](framework_design.jpg)

*Figure 2. Conceptual Framework Design illustrating the Input-Process-Output (IPO) model for applied image-to-image portrait generation.*

### 1. Theory of Abstraction and Information Hiding (David Parnas, 1972; C.A.R. Hoare, 1969)
The software engineering **Principle of Abstraction** posits that the complexity, error rate, and cognitive overhead of a computational system decrease significantly when internal implementation mechanics are concealed behind well-defined, minimal interfaces. In this study, this theory directly grounds **Objective 1**. The complex text prompts, negative prompt matrices, denoising steps, guidance scales, and random seeds inherent to generative diffusion models are abstracted away from the user interface. The user interacts purely with high-level visual presets, eliminating prompt syntax errors and cognitive fatigue.

### 2. Decoupled Distributed Systems Architecture and Client-Server Microservice Theory
Distributed systems theory establishes that decomposing computational workloads across specialized, networked tiers ensures **hardware invariance**, **fault isolation**, and **horizontal scalability**. Grounding **Objective 2**, this study implements a three-tier decoupled architecture:
1. *Presentation Tier (Client):* A lightweight Single Page Application (SPA) built with React 19, Vite, and Tailwind CSS.
2. *Middleware Tier (Application Gateway):* An asynchronous Python FastAPI server managing request routing, temporary memory buffering, and Base64 streaming serialization.
3. *Data & Compute Tier (Cloud Services):* Supabase Cloud handling identity authentication and object storage, alongside remote Hugging Face ZeroGPU clusters executing deep learning inference.
This distributed design ensures that users operating low-specification laptops or mobile devices can execute multi-billion parameter diffusion pipelines without local hardware constraints.

### 3. Diffusion Transformer Theory and Parameter-Efficient Fine-Tuning (PEFT / LoRA)
Grounding **Objective 3**, diffusion transformers (Peebles & Xie, 2023) formulate image generation as an iterative reverse denoising process governed by flow matching and Euler discrete scheduling. Under traditional text-to-image synthesis, updating the entire foundation weight matrix W₀ disrupts facial identity manifolds. Under **Low-Rank Adaptation (LoRA)** theory (Hu et al., 2021), weight modifications are constrained to low-rank decomposition matrices (W = W₀ + B · A, where rank r ≪ d). In this study, specialized LoRA weights (`Studio-DeLight`) are dynamically injected into the `Qwen-Image-Edit-2511` model at runtime, restricting generative syntheses strictly to attire and backdrop subspaces while mathematically preserving facial identity.

### 4. Technology Acceptance Model (TAM) and Biometric Facial Verification Theory
Grounding **Objective 4**, the **Technology Acceptance Model (Davis, 1989)** establishes that user adoption of an emerging technology is primarily determined by its *Perceived Usefulness (PU)* and *Perceived Ease of Use (PEOU)*, operationalized in this research through the standardized **System Usability Scale (SUS)**. Concurrently, biometric verification theory (Deng et al., 2019 / ArcFace) validates facial identity retention through deep convolutional facial embeddings. Facial preservation is mathematically verified by calculating the **cosine similarity** between 512-dimensional feature vectors extracted from original and generated portrait images.

---

## Schema of the Study

This research adopts the **CIPP Evaluation Model (Context, Input, Process, Product)** developed by Daniel Stufflebeam as its overarching conceptual scheme. The CIPP model provides a comprehensive, decision-oriented evaluation structure that systematically aligns real-world user needs with architectural inputs, implementation processes, and measurable product outcomes.

![Figure 3: Scheme of the Study based on the CIPP Evaluation Model](cipp_scheme.jpg)

*Figure 3. Scheme of the Study illustrating the CIPP Evaluation Model (Context, Input, Process, Product) with the continuous empirical verification and feedback loop.*

### 1. Context Evaluation (What needs to be done?)
Context evaluation investigates the underlying problems, institutional needs, and technological deficiencies in the existing landscape. It identifies the economic inaccessibility of traditional photo studio sessions ($10–$50 per shoot with prolonged waiting periods), the steep prompt engineering barrier of current open-source diffusion interfaces, and the severe identity distortion produced by commercial avatar applications. It defines the core objective: providing non-technical individuals with immediate, accessible, and identity-preserving formal portrait transformations.

### 2. Input Evaluation (How should it be done?)
Input evaluation identifies the optimal technological stack, computational resources, and architectural designs required to resolve the identified problems. It selects React 19 and Tailwind CSS for a reactive, zero-prompt presentation tier; Python FastAPI for an asynchronous, high-throughput middleware gateway; Supabase Cloud for serverless authentication and media bucket storage; and Hugging Face ZeroGPU hosting `Qwen-Image-Edit-2511` paired with `Studio-DeLight` LoRA weights for localized diffusion editing.

### 3. Process Evaluation (Is it being done properly?)
Process evaluation monitors the implementation and operational execution of the system using an Agile Design Science Research (DSR) methodology. It assesses data transformation pipelines: downloading source photos into temporary RAM buffers, serializing image data into Base64 JSON arrays, dispatching predictions to the remote `/edit_image` Gradio endpoint, enforcing a 300-second HTTP timeout threshold, and automatically purging temporary buffer files to prevent memory leakage.

### 4. Product Evaluation (Did the system succeed?)
Product evaluation measures the outcomes and operational effectiveness of the final web application prototype against established empirical benchmarks:
1. *Functional Deliverable:* A fully operational web platform capable of processing routine portraits in under 30 seconds.
2. *Identity Preservation:* Evaluating facial consistency through ArcFace deep cosine similarity vectors, targeting a similarity threshold exceeding 0.80.
3. *System Usability:* Evaluating user satisfaction, ease of use, and cognitive load through the standard 10-item System Usability Scale (SUS) administered to non-technical test subjects, targeting a composite score exceeding 70 (categorized as "Good" to "Acceptable").

---

## Statement of the Problem

The primary objective of this study is to design, develop, and evaluate a **template-driven web architecture for prompt abstraction in generative AI image editing** to enable accessible, localized, and identity-preserving portrait modifications and standard-compliant ID photofinishing for non-technical users.

Specifically, this study seeks to answer the following research questions:

1. **Architecture & User Interface:** What software components, interaction designs, and state management structures are required to develop a zero-prompt web user interface that successfully abstracts complex natural language prompts into deterministic visual presets, seamlessly unified with a downstream post-composite studio retouch and ID formatting laboratory?
2. **Middleware & Data Streaming Pipeline:** How can a stateless Python FastAPI middleware tier be engineered to effectively bridge web-standard cloud storage objects with the serialized Base64 data URI formats demanded by remote diffusion transformer endpoints while maintaining fault tolerance and timeout resilience?
3. **Identity Preservation & Generative Integration:** How effective is the integration of instruction-guided diffusion transformers (`Qwen-Image-Edit-2511`) and Low-Rank Adaptation weights (`Studio-DeLight`) in executing localized formal attire and backdrop transformations without inducing facial identity drift?
4. **System Usability & Empirical Performance:** What is the performance level of the developed system prototype when evaluated in terms of:
   * **a.** End-to-end processing turnaround latency (T_total)?
   * **b.** Biometric facial identity preservation based on deep feature cosine similarity scores?
   * **c.** User satisfaction and perceived ease of use based on the System Usability Scale (SUS) administered to non-technical evaluators?
   * **d.** Compliance and precision in generating Philippine regulatory ID card sizes (300 DPI 2x2 Inch, Passport 35x45mm, 1x1 Inch, and 4R multi-copy printable studio sheets with official PRC/CSC name banners)?

---

## Significance of the Study

The findings and practical output of this research will provide substantial value to the following beneficiaries:

* **Non-Technical Students and Job Seekers:** College students—particularly those from non-computing disciplines such as Criminology, Education, and Business Administration—frequently require standardized, formal headshots for graduation pictorials, 2x2 identification badges, curriculum vitae, and licensure examination applications. This system eliminates the prohibitive monetary costs and travel times associated with commercial photo studios by providing on-demand attire generation alongside institutional compliance features: clean-shaven grooming enforcement (critical for Criminology and uniformed service standards), official PRC/CSC Name Tag banners, and pre-formatted 4R printable multi-copy packages.
* **Local Micro, Small, and Medium Enterprises (MSMEs) and Freelance Entrepreneurs:** Local business owners often operate under constrained marketing budgets and lack in-house graphic design or photography staff. The prompt-abstraction architecture developed in this study provides a cost-free digital alternative for professional corporate profiles, team directories, and commercial branding, establishing an architectural foundation for future expansions into automated product staging and promotional flyer generation.
* **Academic Institutions and Administrative Organizations:** Universities, including Jose Rizal Memorial State University (JRMSU), frequently face operational bottlenecks when standardizing student identification photos during annual enrollment. The proposed system provides an automated, scalable pipeline that administrative personnel can leverage to convert disparate student selfie submissions into uniform, 300 DPI white-backdrop directory photographs formatted to precise physical millimeter standards.
* **Computer Science and AI Researchers:** This study contributes an open, documented reference implementation demonstrating how to deploy massive vision-language diffusion models within resource-constrained, real-world web environments. It provides empirical data validating the Principle of Abstraction in generative AI, serving as a baseline for future studies investigating parameter-efficient fine-tuning and asynchronous microservice integration.
* **Future Researchers:** This research provides an empirical baseline and modular architectural blueprint for succeeding developers to expand beyond single-subject portraits into multimodal domains—including automated commercial product photography, social media campaign banners, infographics, and multi-LoRA compositional generation.

---

## Scope and Delimitation of the Study

### Scope of the Study
The primary scope of this study encompasses the design, software development, cloud deployment, and empirical evaluation of **Naz Photo Studio**, an end-to-end template-driven web application for prompt-abstracted portrait photo generation and regulatory ID photofinishing. 
* *Frontend System:* Developed using React 19, Vite, and Tailwind CSS, providing a responsive client interface featuring user authentication, drag-and-drop file upload, real-time animated generation feedback, and the integrated **Post-Composite Studio Retouch Lab** enabling backdrop color switching, edge-preserving skin smoothing, clean-shaven grooming, cosmetic enhancement, and Philippine standard ID sizing.
* *Middleware Tier:* Built using Python 3.11 and FastAPI, responsible for request validation, Base64 data URI packaging, asynchronous HTTPX client management with a 300-second timeout tolerance, temporary memory buffering, and deterministic mathematical image operations (bilateral filtering, morphological inpainting, and biometric aspect ratio formatting at 300 DPI).
* *Cloud & Model Services:* Integrates Supabase for user authentication (JWT) and image storage (`images/uploads/` and `images/generated/`), WithoutBG Cloud API / BRIA RMBG for sub-pixel boundary alpha matting, and the remote Hugging Face ZeroGPU inference space hosting `Qwen-Image-Edit-2511` paired with `Studio-DeLight` LoRA weights.
* *Biometric Sizing & Regulatory Print Suite:* Produces standardized high-resolution (300 DPI) photofinishing deliverables conforming to Philippine government agency guidelines: 2x2 Inch ($600 \times 600\text{ px}$), Philippine Passport 35x45mm ($413 \times 531\text{ px}$), 1x1 Inch ($300 \times 300\text{ px}$), and 4R Printable Studio Sheets ($1800 \times 1200\text{ px}$) across uniform and combo layouts with dashed scissor cutting guidelines and optional PRC/CSC Name Tag banners.
* *Evaluation Group:* Usability testing will be conducted with non-technical evaluators, specifically including college students from non-computing departments (such as Criminology) and local small business owners, to evaluate the system's ease of use using the standardized 10-item System Usability Scale (SUS).

### Delimitations of the Study
To maintain scientific rigor and project feasibility, the following boundaries and delimitations are formally established:
1. **Single-Subject Portraits Exclusively:** The system is strictly delimited to processing individual single-person portrait photographs. Group photos, multi-person compositions, and images where human faces are heavily occluded, cropped, or turned beyond a 45-degree angle are out of scope.
2. **Zero-Prompt Interaction Constraint:** The user interface deliberately excludes any free-form text input fields, natural language text boxes, or prompt modifier sliders. Users cannot supply custom textual instructions; all model interactions are strictly mediated through predefined template buttons.
3. **Preset Catalog Boundary:** The evaluation of the generative diffusion prototype is delimited to three baseline formal presets: *Professional Suit* (attire transformation), *White Background* (backdrop isolation), and *White T-Shirt* (casual formal transformation). Secondary categories (e.g., e-commerce products, social media posters, infographics) are identified as future enhancements.
4. **Deterministic Post-Processing Boundary:** The fine retouching modules (skin smoothing, beard grooming, backdrop compositing, and ID sizing) are strictly non-generative, deterministic algorithms executed locally or via stateless middleware to guarantee 100% facial identity preservation without hallucinations.
5. **Input Format and Connectivity:** Input images are delimited to standard digital photo formats (JPEG and PNG). The system strictly requires an active broadband internet connection to communicate with cloud-hosted BaaS and remote GPU inference clusters; offline or purely local desktop execution is not supported.
6. **Infrastructure Latency Dependency:** Because the study utilizes shared cloud GPU compute instances (Hugging Face ZeroGPU), model inference latency is subject to remote server queue loads and cold-start scheduling, which are external to the local codebase.

---

## Operational Definition of Terms

To ensure clarity and uniform interpretation throughout this manuscript, the following terms are operationally defined based on their specific usage in this study:

* **Prompt Abstraction:** The software engineering methodology of completely concealing natural language prompt formulation, negative keyword injection, and guidance parameter configuration behind single-click graphical user interface (GUI) presets.
* **Template-Driven Architecture:** The decoupled software framework wherein predefined JSON template objects map client-side UI button events directly to corresponding server-side Low-Rank Adaptation (LoRA) identifiers and hidden instruction directives.
* **Facial Identity Retention:** The degree of mathematical and visual consistency between an original portrait face and the AI-generated output face, measured operationally through cosine similarity scores (0.0 to 1.0) calculated from 512-dimensional deep facial feature embeddings via the ArcFace model.
* **Diffusion Transformer (DiT):** The underlying foundation deep learning model (`Qwen-Image-Edit-2511`) that synthesizes and modifies digital images by iteratively reversing a Gaussian noise diffusion process guided by vision-language attention tokens.
* **Low-Rank Adaptation (LoRA):** A parameter-efficient fine-tuning (PEFT) technique that injects low-rank trainable weight matrices into specific layers of the diffusion transformer, operationally utilized in this study (`Studio-DeLight`) to synthesize formal attire and clean studio backgrounds without altering base model facial weights.
* **Stateless Middleware:** The Python FastAPI application server that processes incoming HTTP client requests, downloads images into temporary RAM buffers, formats Base64 streaming arrays, and dispatches API calls to the remote GPU without retaining persistent user session data on local disk.
* **Post-Composite Studio Retouch Lab:** The non-destructive downstream image processing engine within the application that applies edge-preserving bilateral skin smoothing, morphological follicle inpainting for clean-shaven grooming, aesthetic color enhancements, and studio backdrop compositing without modifying facial geometry.
* **Biometric ID Sizing & Photofinishing:** The automated mathematical cropping, aspect ratio expansion, and scaling of portraits to exact institutional millimeter specifications rendered at 300 DPI, conforming to ICAO Doc 9303 and Philippine regulatory agency requirements (PRC, CSC, DFA).
* **PRC / CSC Name Tag Banner:** An official rectangular white identification banner anchored across the lower chest of the portrait displaying the subject's full name (`SURNAME, FIRST NAME M.I.`) in bold uppercase sans-serif typography, mandatory for Philippine Professional Regulation Commission and Civil Service Commission licensure examinations.
* **System Usability Scale (SUS):** A standardized, 10-item Likert-scale psychometric survey instrument ranging from 1 ("Strongly Disagree") to 5 ("Strongly Agree"), used in this study to compute a composite usability score (0 to 100) reflecting the perceived ease of use and satisfaction among non-technical evaluators.
* **End-to-End Latency (T_total):** The total elapsed wall-clock time in seconds measured from the instant a user clicks the "Transform Image Now" button to the moment the public URL of the generated image is rendered on the client dashboard (T_total = T_upload + T_middleware + T_inference + T_storage).
