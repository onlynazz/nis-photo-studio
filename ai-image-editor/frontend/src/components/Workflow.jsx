import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, ArrowUpRight } from 'lucide-react'

const STAGES = [
  {
    number: "01",
    title: "PROFILE UPLOAD & VALIDATION",
    subtitle: "Solo portrait validation and cloud ingestion",
    content: "The user selects a high-resolution solo portrait. The file is uploaded directly to your authenticated Supabase Cloud Storage bucket (`images/uploads/`), establishing a persistent reference URL for subsequent processing."
  },
  {
    number: "02",
    title: "ZERO-PROMPT TEMPLATE MATCHING",
    subtitle: "Eliminating descriptive complexity",
    content: "Instead of requiring manual prompt engineering, the user selects a preset card (e.g., Executive Business Suit or Solid White Backdrop). The system internally links the calibrated LoRA weights and tailored instruction vectors without user intervention."
  },
  {
    number: "03",
    title: "FAST LORA DIFFUSION INFERENCE",
    subtitle: "Low-rank adaptation on Qwen-Image-Edit",
    content: "The FastAPI backend relays the image payload to the high-throughput diffusion server. Using low-rank adaptation matrices, the model edits attire and background textures while locking facial geometry and identity fidelity."
  },
  {
    number: "04",
    title: "HIGH-RES EXPORT & CLOUD SYNC",
    subtitle: "Turnaround delivery under 15 seconds",
    content: "The generated portrait is decoded and saved to the Supabase bucket (`images/generated/`). The user interface immediately displays the side-by-side comparison and provides high-resolution single-click downloading."
  }
]

export default function Workflow() {
  const [openIndex, setOpenIndex] = useState(0)

  const toggleStage = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx)
  }

  return (
    <section id="workflow" className="py-32 bg-[#0d1116] bg-grid-pattern border-t border-white/5 relative overflow-hidden">
      {/* Huge subtle typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[16vw] text-white opacity-[0.02] tracking-tighter">
          PIPELINE
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-1/3 left-[-10%] w-[500px] h-[500px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-5%] w-[450px] h-[450px] bg-[#00b373]/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">

        {/* Section Heading */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14181f] border border-white/10 text-xs tracking-widest uppercase text-gray-400 mb-4"
          >
            <span>PIPELINE ARCHITECTURE</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-white"
          >
            STAGES OF SYSTEM <br />
            <span className="text-transparent text-stroke-green">WORKFLOW & EXECUTION</span>
            <span className="text-[#00df8f]">.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-gray-400 text-base leading-relaxed"
          >
            An end-to-end automated pipeline linking React, FastAPI, Supabase, and diffusion inference.
          </motion.p>
        </div>

        {/* Accordion Stages List */}
        <div className="space-y-4">
          {STAGES.map((stage, idx) => {
            const isOpen = openIndex === idx

            return (
              <motion.div
                key={stage.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${isOpen
                    ? 'bg-[#14181f] border-[#00df8f]/50 shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
                    : 'bg-[#14181f]/60 hover:bg-[#14181f] border-white/10 hover:border-white/20'
                  }`}
              >
                {/* Accordion Header */}
                <button
                  onClick={() => toggleStage(idx)}
                  className="w-full p-6 sm:p-8 flex items-center justify-between text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-6 sm:gap-8">
                    <span className="font-mono text-xs sm:text-sm text-[#00df8f] font-semibold tracking-wider">
                      {stage.number}
                    </span>
                    <div>
                      <h3 className="text-lg sm:text-2xl font-display font-bold text-white group-hover:text-[#00df8f] transition-colors">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        {stage.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all shrink-0 ml-4 ${isOpen
                      ? 'bg-[#00df8f] text-black border-[#00df8f]'
                      : 'bg-white/5 text-white border-white/10 group-hover:border-white/30'
                    }`}>
                    {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  </div>
                </button>

                {/* Accordion Collapsible Content */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-8 sm:px-8 sm:pb-8 pt-2 border-t border-white/5">
                        <p className="text-gray-300 text-sm sm:text-base leading-relaxed pl-0 sm:pl-14">
                          {stage.content}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
