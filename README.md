# NIS Photo Studio

**Design and Implementation of a Template-Driven Web Architecture for Prompt Abstraction in Generative AI Image Editing**  
*Jose Rizal Memorial State University (JRMSU) — Main Campus, Dapitan City | BSCS Thesis (Nazgar, Ian, Stefhanie)*

---

## Quick Catch-Up for Groupmates
* **Full Session Catch-Up & Pending Tasks:** Read [`HANDOFF.md`](./HANDOFF.md)
* **Defense Q&A Reviewer (Plain Spoken Answers):** Read [`ai-image-editor/docs/DEFENSE_QA.md`](./ai-image-editor/docs/DEFENSE_QA.md)
* **AI Assistant Auto-Context:** [`AGENTS.md`](./AGENTS.md) enables Antigravity / AI coding assistants to catch up automatically when you open this repository and ask *"what have we done so far?"*

---

## Repository Structure

```text
tryThesis/
├── AGENTS.md                         # AI assistant catch-up instructions
├── HANDOFF.md                        # Current project state, fixes done, and open thesis tasks
├── PRODUCT.md                        # Product & design specification
├── .gitignore                        # Ignores .env, venv/, node_modules/, dist/
└── ai-image-editor/
    ├── backend/                      # FastAPI middleware + OpenCV/PIL + Qwen/WithoutBG integration
    │   ├── main.py
    │   ├── image_service.py
    │   ├── pipeline_service.py
    │   ├── verify_pipeline.py
    │   ├── requirements.txt
    │   └── .env.example              # Copy to .env and fill in private API keys
    ├── frontend/                     # React 19 + Vite + Tailwind CSS client
    │   ├── src/
    │   ├── public/
    │   ├── package.json
    │   └── .env.example              # Copy to .env and fill in Supabase client keys
    └── docs/
        ├── DEFENSE_QA.md             # 15 panelist questions & answers
        ├── audits/                   # Chapter 1–3 vs. codebase alignment audits
        ├── chapters/
        │   ├── approved/             # Submitted & approved CHAPTER-1/2/3.docx
        │   └── *.md                  # Chapter markdown drafts & references
        └── diagrams/
            ├── finals/               # Pure-white academic Figures 1, 3, 4, 5 & Pseudocodes 1–3
            ├── additional/           # Supplementary architecture, CIPP, DFD, Framework diagrams
            └── scripts/              # Python scripts that generated the diagrams
```

---

## Local Setup (For Groupmates After Cloning)

> **Security Note:** Real `.env` files are excluded from Git. Ask Nazgar/your team privately for the Supabase, Hugging Face, and WithoutBG API keys.

### 1. Backend (FastAPI + Python 3.11+)
```powershell
cd ai-image-editor/backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # Paste your SUPABASE_URL, SUPABASE_KEY, HF_TOKEN, WITHOUTBG_API_KEY
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. Frontend (React 19 + Vite)
```powershell
cd ai-image-editor/frontend
npm install
copy .env.example .env   # Paste VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Open **http://localhost:5173** in your browser.
