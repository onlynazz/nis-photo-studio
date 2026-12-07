import { motion } from 'framer-motion'
import { ArrowRight, ShieldCheck, Cpu, SlidersHorizontal, Zap } from 'lucide-react'

export default function Hero({ onLaunchStudio }) {
  const scrollToGuidelines = () => {
    const el = document.querySelector('#guidelines')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="top" className="min-h-screen pt-28 pb-16 flex items-center relative overflow-hidden bg-[#0d1116] bg-grid-pattern">
      {/* Huge subtle typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[18vw] text-white opacity-[0.02] tracking-tighter">
          STUDIO
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-1/4 left-[-10%] w-[500px] h-[500px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-5%] w-[450px] h-[450px] bg-[#00b373]/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Text Content */}
          <motion.div
            className="lg:col-span-7 flex flex-col items-start"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Subheading pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14181f] border border-white/10 text-[11px] sm:text-xs tracking-wider sm:tracking-widest uppercase text-gray-300 mb-6 shadow-sm whitespace-nowrap">
              <span className="text-gray-400 font-medium">RESEARCH SYSTEM</span>
              <span className="text-gray-600">•</span>
              <span className="text-white font-semibold">AI FORMAL PORTRAITS</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter leading-[0.98] font-display text-white">
              DIGITAL <br />
              <span className="text-transparent text-stroke-green">FORMAL PORTRAITS</span>
              <span className="text-[#00df8f]">.</span>
            </h1>

            {/* Body Description */}
            <p className="mt-6 text-base sm:text-lg text-gray-400 font-sans leading-relaxed max-w-xl">
              Transform casual photos into studio-standard formal attire and neutral studio backdrops with
              <span className="text-white font-semibold"> zero complex prompt engineering</span>. Powered by deep diffusion and low-rank adaptation (LoRA) for strict facial identity retention.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.button
                onClick={onLaunchStudio}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-[#00df8f] to-[#00b373] text-black font-display font-bold text-sm tracking-wide shadow-[0_0_25px_rgba(0,223,143,0.35)] hover:shadow-[0_0_35px_rgba(0,223,143,0.5)] transition-all cursor-pointer group"
              >
                <span>LAUNCH STUDIO PASS</span>
                <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <button
                onClick={scrollToGuidelines}
                className="flex items-center gap-2.5 px-6 py-4 rounded-full bg-[#14181f] hover:bg-[#1a202c] border border-white/15 hover:border-white/30 text-white font-medium text-sm transition-all"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#00df8f]" />
                <span>Pre-Flight Guidelines</span>
              </button>
            </div>

            {/* Metric Highlights */}
            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-3 gap-6 w-full max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-display font-extrabold text-white">0</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-1 font-medium">Text Prompts Needed</div>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="text-2xl sm:text-3xl font-display font-extrabold text-[#00df8f]">100%</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-1 font-medium">Facial Identity Lock</div>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="text-2xl sm:text-3xl font-display font-extrabold text-white">&lt;15s</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-1 font-medium">Cloud Generation</div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Draggable ID Pass */}
          <div className="lg:col-span-5 flex justify-center items-center relative pt-4 pb-6 lg:py-6 mt-4 lg:mt-0">

            {/* Lanyard Strap extending upwards on desktop split layout only */}
            <div className="hidden lg:flex absolute -top-32 left-1/2 transform -translate-x-1/2 w-8 h-36 bg-gradient-to-b from-[#1b222d] to-[#14181f] border-x border-white/10 z-0 items-center justify-center">
              <div className="w-1 h-full bg-[#00df8f]/40"></div>
            </div>

            {/* Lanyard Metal Clasp */}
            <div className="hidden lg:flex absolute top-4 left-1/2 transform -translate-x-1/2 w-12 h-6 bg-[#252d3a] border border-white/20 rounded-md z-10 items-center justify-center shadow-lg">
              <div className="w-5 h-2 bg-black/60 rounded-full"></div>
            </div>

            {/* Physical ID Pass Motion Card */}
            <motion.div
              drag
              dragElastic={0.2}
              dragConstraints={{ top: -20, bottom: 20, left: -20, right: 20 }}
              dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
              animate={{
                y: [0, -14, 0],
                rotateZ: [-1, 1, -1]
              }}
              transition={{
                repeat: Infinity,
                duration: 6,
                ease: "easeInOut"
              }}
              whileHover={{ scale: 1.02, cursor: "grab" }}
              whileTap={{ cursor: "grabbing" }}
              className="w-[320px] sm:w-[360px] bg-[#14181f] border border-white/15 hover:border-[#00df8f]/50 rounded-3xl p-6 shadow-[0_25px_50px_rgba(0,0,0,0.8)] relative z-10 transition-colors"
            >
              {/* Lanyard punch-hole slot */}
              <div className="w-16 h-3 bg-black/70 border border-white/20 rounded-full mx-auto mb-5 shadow-inner"></div>

              {/* Pass Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-sm tracking-wider text-white">NIS STUDIO PASS</span>
                </div>
                <span className="text-[10px] font-mono tracking-widest text-[#00df8f] bg-[#00df8f]/10 px-2 py-0.5 rounded border border-[#00df8f]/20">
                  VERIFIED ID
                </span>
              </div>

              {/* Portrait Display Container */}
              <div className="my-5 relative rounded-2xl overflow-hidden border border-white/15 aspect-[4/5] bg-gradient-to-b from-[#1b222d] to-[#0d1116] group">
                <img
                  src="/hero-pass-portrait.png"
                  alt="NIS Formal Attire Transformation"
                  className="w-full h-full object-cover object-center filter contrast-105"
                />

                {/* Micro AI Watermark badge */}
                <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-gray-300 flex items-center font-mono">
                  <span>LoRA #2511</span>
                </div>

                {/* Dark gradient overlay with details */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0d1116] via-[#0d1116]/80 to-transparent">
                  <div className="text-white font-display font-bold text-base">Authorized Candidate</div>
                  <div className="text-[#00df8f] text-xs font-medium">Business Attire Transformation</div>
                </div>
              </div>

              {/* Pass Footer / Barcode details */}
              <div className="pt-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Credential</div>
                  <div className="text-xs font-mono text-gray-300">#NIS-STUDIO-2026-AI</div>
                </div>
                {/* Simulated Barcode */}
                <div className="flex gap-[2px] h-7 items-center opacity-70">
                  <span className="w-[2px] h-full bg-white"></span>
                  <span className="w-[1px] h-full bg-white"></span>
                  <span className="w-[3px] h-full bg-white"></span>
                  <span className="w-[1px] h-full bg-white"></span>
                  <span className="w-[2px] h-full bg-white"></span>
                  <span className="w-[4px] h-full bg-white"></span>
                  <span className="w-[1px] h-full bg-white"></span>
                  <span className="w-[2px] h-full bg-white"></span>
                </div>
              </div>

              {/* Draggable hint */}
              <div className="mt-4 text-center">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-mono">
                  [ Click & Drag Badge  ]
                </span>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  )
}
