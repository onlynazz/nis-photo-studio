# SYSTEM REQUIREMENTS SPECIFICATION (CHAPTER 3)

**Project Title:** Design and Implementation of a Template-Driven Web Architecture for Prompt Abstraction in Generative AI Image Editing  
**System Prototype:** Naz Photo Studio  
**Classification:** Academic Thesis Specification (BSCS / BSIT Chapter 3: Methodology)

---

## 1. Architectural Overview and Hardware Invariance Principle

The system architecture of **Naz Photo Studio** is engineered around the **Decoupled 3-Tier Client-Server Paradigm** and the **Hardware Invariance Principle**. In traditional open-source generative AI environments (such as ComfyUI and Automatic1111 Stable Diffusion WebUI), executing multi-billion parameter diffusion models requires heavy local workstation hardware equipped with high-end dedicated graphics processing units (GPUs) with at least 12GB to 24GB of VRAM—hardware that is economically inaccessible to typical college students, job applicants, and local micro-enterprises.

By completely offloading heavy deep learning vision-language transformations to remote cloud GPU clusters (Hugging Face ZeroGPU) and bridging operations via a lightweight, stateless Python FastAPI middleware gateway, **Naz Photo Studio achieves client-side hardware invariance**. The end-user client interface operates seamlessly on standard consumer laptops, desktop computers, Chromebooks, and mobile smartphones through any modern standards-compliant web browser without requiring local GPU compute, desktop software installations, or excessive battery drain.

---

## 2. Hardware Requirements

The hardware specifications are formally partitioned across the three decoupled architectural tiers: (1) Client Tier, (2) Application Middleware Tier, and (3) Cloud AI Compute Infrastructure.

### 2.1. Client Tier (End-User Devices)
The client application is a responsive Single Page Application (SPA). Because image synthesis and deterministic processing occur on server and cloud tiers, client hardware requirements are minimal.

| Component | Minimum Specification | Recommended Specification |
| :--- | :--- | :--- |
| **Processor (CPU)** | Dual-Core 1.8 GHz x86/ARM (Intel Core i3 6th Gen / AMD Ryzen 3 / Apple A12 Bionic / Snapdragon 680) | Quad-Core 2.4 GHz or higher (Intel Core i5 8th Gen+ / AMD Ryzen 5 / Apple Silicon M1+ / Snapdragon 8 Gen 1) |
| **System Memory (RAM)** | 4 GB DDR3 / LPDDR4 | 8 GB DDR4 / LPDDR5 or higher |
| **Graphics Processing (GPU)** | Integrated Graphics (Intel HD 520 / AMD Radeon Vega / Mali-G52) with WebGL 2.0 support | Integrated or Discrete GPU with hardware-accelerated 2D canvas rendering |
| **Dedicated Video RAM (VRAM)** | **0 GB (No dedicated GPU required)** | **0 GB (Hardware-independent)** |
| **Storage Capacity** | 500 MB free local disk space (for browser caching and downloaded 300 DPI image assets) | 2 GB free SSD storage |
| **Display Resolution** | 1280 x 720 (HD) responsive viewport | 1920 x 1080 (Full HD) or higher with 24-bit TrueColor sRGB display profile |
| **Input Devices** | Standard Mouse, Trackpad, or Capacitive Touchscreen | Standard Precision Optical Mouse or Multi-Touch Trackpad |

---

### 2.2. Application Middleware Tier (FastAPI Gateway Host Machine)
The middleware server manages request routing, temporary in-memory RAM buffering (`io.BytesIO`), Base64 stream serialization, and deterministic OpenCV mathematical filtering (bilateral smoothing, morphological inpainting, and 300 DPI canvas scaling).

| Component | Minimum Specification (Development / Local Server) | Recommended Specification (Production Cloud VPS) |
| :--- | :--- | :--- |
| **Host Architecture** | x86-64 or ARM64 (64-bit architecture) | 64-bit Cloud Virtual Machine (Ubuntu 22.04 LTS / Debian 12 / AWS EC2 / DigitalOcean Droplet) |
| **Processor (CPU)** | Quad-Core 2.5 GHz (Intel Core i5 / AMD Ryzen 5) | 4 vCPUs to 8 vCPUs Dedicated Compute (Intel Xeon / AMD EPYC @ 3.0 GHz+) |
| **System Memory (RAM)** | 8 GB DDR4 (allocates up to 2 GB for simultaneous RAM image buffers) | 16 GB DDR4/DDR5 ECC RAM (enables high concurrent student request buffering) |
| **Storage (Disk)** | 20 GB free disk space (Solid State Drive - SSD) | 50 GB NVMe SSD (fast execution of Python binaries and temporary cache directories) |
| **Network Interface** | 100 Mbps Ethernet / 802.11ac Wi-Fi | 1 Gbps Dedicated Low-Latency Uplink |

---

### 2.3. Cloud AI Inference & Compute Infrastructure Tier
The heavy generative vision-language diffusion calculations and cloud persistence run over managed cloud infrastructure.

| Infrastructure Node | Provider & Node Specifications | Operational Role |
| :--- | :--- | :--- |
| **Generative Vision GPU Node** | **Hugging Face ZeroGPU Cluster**<br>• GPU: NVIDIA A100-SXM4-80GB / NVIDIA H100 / RTX 4090<br>• Dedicated VRAM: 16 GB to 24 GB+ allocated per inference burst<br>• Compute Framework: CUDA 12.x, PyTorch 2.x, FlashAttention-2 | Executes `Qwen-Image-Edit-2511` Diffusion Transformer paired with `Studio-DeLight` LoRA weights for instruction-guided formal attire inpainting. |
| **Cloud BaaS Cluster** | **Supabase Cloud Infrastructure**<br>• Managed PostgreSQL 15+ relational instance<br>• S3-Compatible Object Storage Buckets (`images/uploads/`, `images/generated/`)<br>• Global Anycast Edge Content Delivery Network (CDN) | Handles stateless JWT authentication, tenant row-level security, raw selfie storage, and global image CDN distribution. |
| **Sub-Pixel Matting Cluster** | **WithoutBG Cloud API / Embedded BRIA RMBG**<br>• Cloud REST endpoint with sub-pixel edge extraction<br>• Fallback: Local ONNX Runtime engine (BRIA RMBG 1.4) | Computes high-precision 8-bit alpha mattes separating foreground human silhouettes from backdrops. |

---

## 3. Software Requirements

The software environment comprises programming runtimes, frontend and backend development frameworks, computer vision packages, and web standards.

### 3.1. Client-Side Software Requirements

| Category | Component Specification | Version / Standard |
| :--- | :--- | :--- |
| **Operating System** | • Microsoft Windows 10 / 11 (64-bit)<br>• Apple macOS 11 (Big Sur) or higher<br>• Linux (Ubuntu, Debian, Fedora, Arch)<br>• Google ChromeOS 100+<br>• Android 10+ (Chrome / Samsung Internet)<br>• Apple iOS 15+ (Safari / Chrome) | Universal OS Compatibility (Web Standards) |
| **Web Browser** | • Google Chrome (Recommended)<br>• Mozilla Firefox<br>• Microsoft Edge<br>• Apple Safari | Chrome v110+ / Firefox v115+ / Edge v110+ / Safari v16+ with ECMAScript 2022 and WebGL support |
| **Display Technologies** | HTML5 Canvas 2D Context, CSS3 Flexbox/Grid, SVG Rendering Engine | W3C Standard Compliance |
| **Client Scripting** | JavaScript enabled (V8 / SpiderMonkey / JavaScriptCore engine) | Mandatory |

---

### 3.2. Middleware Server-Side Software Requirements

| Category | Package / Tool Name | Version | Functional Role in Architecture |
| :--- | :--- | :--- | :--- |
| **Operating System** | Windows 10/11 64-bit OR Linux (Ubuntu 22.04 LTS / Debian 12) | 64-bit OS | Host OS for running ASGI middleware server. |
| **Language Runtime** | Python | 3.11.x (64-bit) | Core execution environment for the middleware backend. |
| **Web Framework** | FastAPI | 0.110.0 or higher | Asynchronous, high-throughput RESTful routing and API orchestration. |
| **ASGI Server** | Uvicorn (`uvicorn[standard]`) | 0.28.0 or higher | Asynchronous Server Gateway Interface managing HTTP worker event loops. |
| **Computer Vision Engine** | OpenCV (`opencv-python`) | 4.9.0+ | Executes deterministic edge-preserving bilateral filtering, HSV follicle thresholding, and inpainting. |
| **Numerical Processing** | NumPy | 1.26.0+ | Fast n-dimensional array operations, histogram equalization, and channel matrix slicing. |
| **Digital Imaging** | Pillow (PIL Fork) | 10.2.0+ | Continuous-tone 300 DPI canvas transformation, Lanczos resampling, aspect padding, and 4R sheet drawing. |
| **Async HTTP Client** | HTTPX (`httpx[asyncio]`) | 0.27.0+ | Manages non-blocking outbound requests to remote GPU nodes with a **300.0s connection timeout**. |
| **Data Validation** | Pydantic v2 | 2.6.0+ | Strict request payload data modeling, type casting, and schema validation. |
| **Security & Secrets** | `python-dotenv` | 1.0.0+ | Secure environment variable encapsulation (`.env`), keeping API keys out of source code. |

---

### 3.3. Frontend Development Toolchain

| Tool / Library | Version | Functional Role |
| :--- | :--- | :--- |
| **Node.js Runtime** | v18.x or v20.x LTS | Server-side JavaScript runtime powering build scripts and package management. |
| **Package Manager** | npm (Node Package Manager) v9.x or v10.x | Manages frontend dependencies and dependency resolution. |
| **Presentation Framework** | React 19 (`react`, `react-dom`) | Component-based UI library providing reactive state binding and scanline feedback. |
| **Build & Bundling Engine** | Vite 5.x / 6.x | High-speed frontend build tool providing Hot Module Replacement (HMR) and optimized minified asset bundling. |
| **Styling Framework** | Tailwind CSS 3.4.x | Utility-first responsive CSS framework providing dark glassmorphism and layout styling. |
| **Cloud Client SDK** | `@supabase/supabase-js` v2.x | Manages client-side authentication listeners, JWT token persistence, and direct bucket uploads. |
| **Iconography** | `lucide-react` | Lightweight SVG icons representing UI presets, photofinishing tools, and telemetry decks. |

---

### 3.4. Cloud AI Model & Third-Party APIs

| Service / Model | Host / Endpoint | Technical Specifications & Capabilities |
| :--- | :--- | :--- |
| **Foundation Vision DiT** | `prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast` (Hugging Face) | Instruction-guided diffusion transformer executing semantic attire transformations via Gradio WebSocket `/edit_image`. |
| **Fine-Tuned Adapter** | `Studio-DeLight` LoRA Weights | Low-Rank Adaptation weights ($W = W_0 + B \cdot A$, rank $r=16$) specializing in dark formal suits and 5600K studio portrait lighting. |
| **Sub-Pixel Matting API** | WithoutBG Cloud API (`https://api.withoutbg.com`) | Ultra-fine sub-pixel boundary alpha matting for instant backdrop recoloring. |
| **Cloud Database & Storage** | Supabase Cloud Platform (`https://supabase.com`) | PostgreSQL 15 database instance and S3 storage bucket (`images/`) with public Edge CDN URLs. |

---

## 4. Network and Communication Requirements

Because **Naz Photo Studio** operates as a distributed web platform connecting the client browser, local/cloud middleware, and remote GPU inference clusters, the following network conditions are required:

* **Internet Connectivity:** Active broadband internet connection (Wi-Fi, 4G/5G LTE, or Fiber Optic).
* **Bandwidth:**
  * Minimum Downlink / Uplink: **5 Mbps / 2 Mbps** (adequate for standard JPEG uploads and downloads).
  * Recommended Downlink / Uplink: **25 Mbps / 10 Mbps or higher** (ensures sub-2 second image uploads and smooth high-resolution 300 DPI downloads).
* **Network Protocols:**
  * **HTTPS (TLS 1.3):** Encrypted transport layer for all REST payloads, authentication tokens, and image asset transfers.
  * **WebSocket (WSS) / Server-Sent Events (SSE):** Streaming protocol enabling asynchronous communication with the remote Hugging Face Gradio inference node.
  * **Cross-Origin Resource Sharing (CORS):** Explicitly whitelisted origin policies allowing the frontend (`http://localhost:5173`) to communicate securely with the middleware (`http://localhost:8000`).
* **Connection Timeout Configuration:** The middleware HTTP client enforces a mandatory **300.0-second timeout ceiling** to withstand potential cold starts and queue wait times on remote shared GPU clusters without terminating user sessions prematurely.

---

## 5. System Requirements Summary Matrix

This matrix provides a consolidated summary for presentation during the oral defense and integration into Chapter 3 of the thesis manuscript:

| Specification Domain | Minimum Requirement | Recommended Specification |
| :--- | :--- | :--- |
| **Client Device** | Any PC, laptop, or smartphone with 4 GB RAM | PC or Mac with 8 GB RAM and Full HD display |
| **Client VRAM (GPU)** | **0 GB (Hardware Invariant)** | **0 GB (No dedicated GPU needed)** |
| **Client Web Browser** | Chrome v110+, Edge v110+, Safari v16+, Firefox v115+ | Latest Google Chrome or Microsoft Edge |
| **Middleware Server Host** | Dual-Core CPU, 8 GB RAM, Python 3.11 (Local PC) | Quad-Core CPU, 16 GB RAM, Ubuntu 22.04 LTS VPS |
| **Remote AI Inference** | Hugging Face ZeroGPU (Dynamic NVIDIA A100/H100) | Dedicated NVIDIA RTX 4090 / A100 (16GB+ VRAM) |
| **Database & Media Storage** | Supabase Cloud Free Tier (PostgreSQL + S3 Storage) | Supabase Cloud Pro Tier with Global CDN |
| **Internet Bandwidth** | 5 Mbps Downlink / 2 Mbps Uplink | 25 Mbps+ Downlink / 10 Mbps+ Uplink |
| **Network Timeout Tolerance**| 300.0 Seconds Async Timeout Ceiling | 300.0 Seconds Async Timeout Ceiling |
| **Output Deliverable Resolution**| Continuous 300 DPI (600x600 2x2, 413x531 Passport) | 300 DPI Single Cuts + 1800x1200 4R Print Sheets |
