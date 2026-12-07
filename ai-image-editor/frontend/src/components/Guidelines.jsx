import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, UserCheck, ShieldAlert, Sparkles, Layers, Sliders, Lock } from 'lucide-react'

export default function Guidelines() {
  const coreFeatures = [
    {
      icon: <Sliders className="w-6 h-6 text-[#00df8f]" />,
      title: "Zero-Prompt Abstraction",
      description: "Users never need to write descriptive text prompts or parameter tags. The system maps user selections directly into calibrated LoRA conditioning tokens behind the scenes."
    },
    {
      icon: <UserCheck className="w-6 h-6 text-[#00df8f]" />,
      title: "Strict Single-Person Portraits",
      description: "The diffusion model is specifically trained for individual studio portrait sessions. Solo, clear, front-facing images yield the highest fidelity formal transformations."
    },
    {
      icon: <Sparkles className="w-6 h-6 text-[#00df8f]" />,
      title: "Facial Identity Preservation",
      description: "Low-Rank Adaptation (LoRA) isolates clothing and background modifications while locking down individual facial features, bone structure, and expressions."
    },
    {
      icon: <Lock className="w-6 h-6 text-[#00df8f]" />,
      title: "Cloud Session Security",
      description: "All uploaded portraits and generated studio assets are isolated within your authenticated Supabase Cloud Storage session with public access control policies."
    }
  ]

  const dosAndDonts = {
    dos: [
      "Use clear, well-lit portrait photos with even illumination.",
      "Ensure the subject is directly facing the camera with eyes visible.",
      "Keep only one single person in the frame (solo shots).",
      "Use high-resolution images (JPEG or PNG format up to 50MB).",
      "Neutral or standard smiling facial expressions work best."
    ],
    donts: [
      "Avoid group photos, couple shots, or crowded backgrounds.",
      "Avoid wearing heavy dark sunglasses, masks, or hats that hide eyes/hair.",
      "Avoid extreme side angles, sharp profile tilts, or downward angles.",
      "Avoid blurry, pixelated, or heavily filtered low-light shots.",
      "Avoid full-body distant shots where the face is too small to resolve."
    ]
  }

  return (
    <section id="guidelines" className="py-28 bg-[#0d1116] bg-grid-pattern border-t border-white/5 relative overflow-hidden">
      {/* Huge subtle typography watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[16vw] text-white opacity-[0.02] tracking-tighter">
          GUIDELINES
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-1/4 left-[-10%] w-[500px] h-[500px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-5%] w-[450px] h-[450px] bg-[#00b373]/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div id="overview" className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14181f] border border-white/10 text-xs tracking-widest uppercase text-gray-400 mb-4"
          >
            <span>SYSTEM PURPOSE & OVERVIEW</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-white"
          >
            WHAT YOU SHOULD KNOW <br />
            <span className="text-transparent text-stroke-green">BEFORE PROCEEDING</span>
            <span className="text-[#00df8f]">.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-gray-400 text-base leading-relaxed max-w-[60ch] mx-auto"
          >
            NIS Photo Studio (created by Nazgar, Ian, and Stefhanie) eliminates the friction of physical studio visits and prompt engineering. Review the system mechanics and pre-flight checklist before signing in.
          </motion.p>
        </div>

        {/* 4 Feature Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {coreFeatures.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -4, borderColor: 'rgba(0, 223, 143, 0.4)' }}
              className="p-6 rounded-2xl bg-[#14181f] border border-white/10 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="shrink-0">{item.icon}</span>
                  <h3 className="text-base font-display font-bold text-white leading-snug">{item.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{item.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500 font-mono">
                <span>STAGE 0{idx + 1}</span>
                <span className="text-[#00df8f]">ACTIVE</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Visual Pre-Flight Checklist: Dos and Don'ts */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-[#14181f] border border-white/15 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
            <div>
              <div className="text-xs font-mono tracking-widest text-[#00df8f] uppercase">INPUT PROTOCOL CHECKLIST</div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Image Quality Guidelines</h3>
            </div>
            <div className="text-xs text-gray-400 bg-white/5 border border-white/10 rounded-full px-4 py-2">
              Ensures optimal LoRA inference fidelity
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-0 md:divide-x md:divide-white/10">
            
            {/* Recommended (DO) Column */}
            <div className="md:pr-10">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <CheckCircle2 className="w-5 h-5 text-[#00df8f] shrink-0" />
                <h4 className="font-display font-bold text-lg text-white">Recommended Photo Setup (DO)</h4>
              </div>
              <ul className="space-y-4">
                {dosAndDonts.dos.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#00df8f] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Avoid (DON'T) Column */}
            <div className="pt-8 border-t border-white/10 md:pt-0 md:border-t-0 md:pl-10">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                <h4 className="font-display font-bold text-lg text-white">Avoid These Photo Setups (DON'T)</h4>
              </div>
              <ul className="space-y-4">
                {dosAndDonts.donts.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-400 leading-relaxed">
                    <XCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  )
}
