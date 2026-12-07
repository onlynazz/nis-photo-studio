import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { TEMPLATES } from '../constants/templates'

export default function Showcase({ onLaunchStudio }) {
  const [activeIdx, setActiveIdx] = useState(0)

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TEMPLATES.length)
  }

  const activePreset = TEMPLATES[activeIdx]

  return (
    <section id="showcase" className="py-32 bg-[#0d1116] bg-grid-pattern border-t border-white/5 relative overflow-hidden">
      {/* Huge subtle typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[18vw] text-white opacity-[0.02] tracking-tighter">
          PRESETS
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-1/4 right-[-10%] w-[500px] h-[500px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-[-5%] w-[450px] h-[450px] bg-[#00b373]/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14181f] border border-white/10 text-xs tracking-widest uppercase text-gray-400 mb-3">
              <span>CURATED TEMPLATES</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-white">
              STUDIO PRESETS & <br />
              <span className="text-transparent text-stroke-green">TRANSFORMATION DECK</span>
              <span className="text-[#00df8f]">.</span>
            </h2>
          </div>

          <button
            onClick={() => onLaunchStudio()}
            className="self-start md:self-end flex items-center gap-2 px-6 py-3 rounded-full bg-[#14181f] hover:bg-[#1a202c] border border-white/15 hover:border-[#00df8f]/50 text-white text-xs font-semibold tracking-wider uppercase transition-all duration-300"
          >
            <span>Open Studio Workspace</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#00df8f]" />
          </button>
        </div>

        {/* 3D Stacked Deck Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column (7 cols): The 3D Stack */}
          <div className="lg:col-span-7 flex flex-col items-center">
            
            <div className="relative w-full max-w-[420px] sm:max-w-[440px] h-[460px] sm:h-[530px] md:h-[570px] perspective-[1000px] flex items-center justify-center">
              {TEMPLATES.map((preset, index) => {
                // Calculate position relative to activeIdx
                const count = TEMPLATES.length
                const diff = (index - activeIdx + count) % count

                const isFront = diff === 0

                return (
                  <motion.div
                    key={preset.id}
                    onClick={() => {
                      if (isFront) {
                        handleNext()
                      } else {
                        setActiveIdx(index)
                      }
                    }}
                    animate={{
                      y: diff * 28,
                      scale: 1 - diff * 0.05,
                      rotateX: diff * 2,
                      zIndex: count - diff,
                      opacity: 1 - diff * 0.15,
                    }}
                    transition={{
                      duration: 0.6,
                      ease: [0.32, 0.72, 0, 1]
                    }}
                    whileHover={isFront ? { scale: 1.02 } : {}}
                    className={`absolute w-full h-[420px] sm:h-[480px] md:h-[520px] rounded-3xl overflow-hidden cursor-pointer shadow-2xl border transition-colors ${
                      isFront
                        ? 'border-[#00df8f]/60 shadow-[0_25px_60px_rgba(0,0,0,0.85)]'
                        : 'border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
                    }`}
                  >
                    <img
                      src={preset.previewImage}
                      alt={preset.name}
                      className="w-full h-full object-cover object-bottom filter contrast-105 brightness-95"
                    />

                    {/* Lower gradient scrim grounding bottom typography directly on the frame */}
                    <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0d1116] via-[#0d1116]/65 to-transparent pointer-events-none"></div>

                    {/* Top Category Badge */}
                    <div className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-xs font-mono text-white flex items-center shadow-lg">
                      <span>{preset.category}</span>
                    </div>

                    {/* Direct Scrim-Grounded Bottom Bar (zero nested card borders) */}
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-mono text-[#00df8f] uppercase tracking-wider font-semibold">
                          PRESET 0{preset.id}
                        </div>
                        <h4 className="text-base sm:text-lg font-display font-bold text-white tracking-tight leading-snug">
                          {preset.name}
                        </h4>
                      </div>

                      {isFront && (
                        <div className="text-[10px] font-mono text-gray-300 hidden sm:flex items-center gap-1.5 shrink-0 pb-1">
                          <span>Tap Card</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Pagination Navigation Dots */}
            <div className="flex items-center gap-3 mt-8">
              {TEMPLATES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === activeIdx
                      ? 'w-8 bg-[#00df8f]'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Column (5 cols): Description Panel */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePreset.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00df8f]/10 border border-[#00df8f]/30 text-xs font-mono text-[#00df8f] uppercase tracking-wider">
                  <span>PRESET 0{activePreset.id} / 0{TEMPLATES.length}</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
                  {activePreset.name}
                </h3>

                <p className="text-gray-400 text-base leading-relaxed">
                  {activePreset.description}
                </p>

                {/* Tag Pills */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {activePreset.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-gray-300 hover:border-[#00df8f]/40 transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Trigger */}
                <div className="pt-6">
                  <button
                    onClick={() => onLaunchStudio(activePreset.id)}
                    className="flex items-center gap-3 px-6 py-3.5 rounded-full bg-white text-black font-display font-bold text-xs tracking-wider uppercase hover:bg-[#00df8f] transition-all shadow-lg group cursor-pointer"
                  >
                    <span>Use This Preset in Studio</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  )
}
