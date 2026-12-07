import { motion } from 'framer-motion'
import { Server, Code2, CheckCircle, Terminal, Layers, Cpu, Database, Sparkles, ExternalLink } from 'lucide-react'

const TEAM_MEMBERS = [
  {
    name: "Nazgar Kareem Abas",
    role: "Backend Developer",
    badge: "BACKEND ARCHITECTURE",
    initials: "NA",
    image: "/creator-nazgar.png",
    color: "from-emerald-500/20 to-[#00df8f]/10",
    icon: <Server className="w-5 h-5 text-[#00df8f]" />,
    bio: "Architected the FastAPI microservice infrastructure, Hugging Face Gradio client integration, Supabase Cloud Storage pipelines, and model inference payload decoders.",
    responsibilities: [
      "FastAPI server routing & error handling",
      "Hugging Face space endpoint communication",
      "Supabase storage synchronization (uploads/generated)",
      "Base64 image stream optimization"
    ],
    skills: ["Python", "FastAPI", "Hugging Face API", "Supabase", "REST Architecture"]
  },
  {
    name: "Stefhanie Ann Batucan",
    role: "Developer",
    badge: "FRONTEND & UI/UX",
    initials: "SB",
    image: "/creator-stefhanie.png",
    color: "from-teal-500/20 to-emerald-500/10",
    icon: <Code2 className="w-5 h-5 text-[#00df8f]" />,
    bio: "Engineered the modern React client interface, zero-prompt template selector, dynamic state management, interactive 3D physics animations, and responsive dashboard experience.",
    responsibilities: [
      "React.js component hierarchy & state flow",
      "Framer Motion physics & 3D card deck",
      "Tailwind CSS dark system styling",
      "Supabase client authentication & session handling"
    ],
    skills: ["React.js", "Tailwind CSS", "Framer Motion", "Vite", "JavaScript ES6"]
  },
  {
    name: "Jor Ian Fajardo",
    role: "Tester",
    badge: "QA & VALIDATION",
    initials: "JF",
    image: "/creator-ian.png",
    color: "from-cyan-500/20 to-emerald-500/10",
    icon: <CheckCircle className="w-5 h-5 text-[#00df8f]" />,
    bio: "Led system testing, automated benchmark evaluation, boundary testing against input constraints, cosine similarity validation for facial preservation, and turnaround latency recording.",
    responsibilities: [
      "End-to-end system test case design",
      "Single-person portrait boundary validation",
      "Inference turnaround latency benchmarking",
      "Identity preservation quality inspection"
    ],
    skills: ["Test Automation", "QA Protocols", "Model Validation", "Performance Benchmarks", "Edge Cases"]
  }
]

const TOOLKIT = [
  { name: "React 19", category: "Frontend" },
  { name: "Tailwind CSS", category: "Styling" },
  { name: "Framer Motion", category: "Physics & Animation" },
  { name: "FastAPI", category: "Backend Microservice" },
  { name: "Python 3.11", category: "Inference Engine" },
  { name: "Qwen-Image-Edit-2511", category: "Diffusion Foundation" },
  { name: "LoRA Adaptation", category: "Fine-Tuning Layers" },
  { name: "Supabase Storage", category: "Asset Persistence" },
  { name: "Supabase Auth", category: "Session Management" },
  { name: "Vite", category: "Build Tooling" },
  { name: "Lucide Icons", category: "UI Vector Library" },
  { name: "Gradio Client", category: "Model Bridging" }
]

export default function About() {
  return (
    <section id="about" className="py-32 bg-[#0d1116] bg-grid-pattern border-t border-white/5 relative overflow-hidden">
      {/* Huge subtle typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[16vw] text-white opacity-[0.02] tracking-tighter">
          CREATORS
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-1/4 right-[-10%] w-[500px] h-[500px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-[-5%] w-[450px] h-[450px] bg-[#00b373]/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14181f] border border-white/10 text-xs tracking-widest uppercase text-gray-400 mb-4"
          >
            <span>NIS RESEARCH & DEVELOPMENT TEAM</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-white"
          >
            MEET THE CREATORS <br />
            <span className="text-transparent text-stroke-green">NAZGAR, IAN & STEFHANIE</span>
            <span className="text-[#00df8f]">.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-gray-400 text-base leading-relaxed"
          >
            NIS stands for the three core creators behind this system: <strong className="text-white">Nazgar</strong> (Backend), <strong className="text-white">Ian</strong> (Tester & QA), and <strong className="text-white">Stefhanie</strong> (Developer).
          </motion.p>
        </div>

        {/* 3 Developer Profile Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {TEAM_MEMBERS.map((member, idx) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
              whileHover={{ y: -8, borderColor: 'rgba(0, 223, 143, 0.4)' }}
              className="bg-[#14181f] border border-white/10 rounded-3xl p-8 flex flex-col justify-between relative group hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)] transition-all duration-300"
            >
              {/* Card top badge */}
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span className="text-[10px] font-mono tracking-widest text-[#00df8f] bg-[#00df8f]/10 border border-[#00df8f]/20 px-2.5 py-1 rounded-full uppercase">
                  {member.badge}
                </span>
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  {member.icon}
                </div>
              </div>

              {/* Developer Avatar Photo */}
              <div className="my-6 flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/15 group-hover:border-[#00df8f] shadow-xl shrink-0 transition-all bg-[#0d1116]">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover object-center filter contrast-105"
                  />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-[#00df8f] transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs font-mono text-gray-400">
                    {member.role}
                  </p>
                </div>
              </div>

              {/* Bio Statement */}
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6">
                {member.bio}
              </p>

              {/* Key Contributions */}
              <div className="space-y-2 mb-6 pt-4 border-t border-white/5">
                <div className="text-[11px] font-mono text-gray-500 uppercase tracking-wider">Core Focus:</div>
                {member.responsibilities.map((resp, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                    <span>- {resp}</span>
                  </div>
                ))}
              </div>

              {/* Skills Tags */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-1.5">
                {member.skills.map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-white/5 text-gray-300 border border-white/5"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* System Toolkit Glassmorphism Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl relative"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
            <div>
              <div className="text-xs font-mono tracking-widest text-[#00df8f] uppercase">ENGINEERING STACK</div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Project Toolkit & Dependencies</h3>
            </div>
            <div className="text-xs font-mono text-gray-400">
              Interactive Hardware & Software Stack
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {TOOLKIT.map((tool, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="px-4 py-2.5 rounded-xl bg-[#14181f]/80 border border-white/10 text-xs sm:text-sm text-gray-300 flex items-center gap-2 cursor-pointer transition-all duration-300 hover:border-[#00df8f] hover:text-[#00df8f] hover:shadow-[0_0_15px_rgba(0,223,143,0.3)]"
              >
                <span className="font-medium text-white">{tool.name}</span>
                <span className="text-[10px] text-gray-500 font-mono">({tool.category})</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  )
}
