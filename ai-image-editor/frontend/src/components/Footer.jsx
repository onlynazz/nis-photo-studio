import { Camera, ArrowRight, ShieldCheck } from 'lucide-react'

export default function Footer({ onLaunchStudio }) {
  const scrollTo = (href) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer id="contact" className="pt-28 pb-12 bg-[#0d1116] bg-grid-pattern border-t border-white/10 relative overflow-hidden">
      
      {/* Huge Bottom Graphic Watermark */}
      <div className="absolute inset-x-0 bottom-[-5%] flex justify-center pointer-events-none select-none overflow-hidden">
        <span className="font-display font-black text-[22vw] text-white opacity-[0.02] tracking-tighter leading-none">
          NIS
        </span>
      </div>

      {/* Ambient gradient glow spheres */}
      <div className="absolute top-10 left-[-5%] w-[450px] h-[450px] bg-[#00df8f]/5 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-5 right-[-5%] w-[450px] h-[450px] bg-[#00b373]/5 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Top Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20 border-b border-white/10 items-start">
          
          {/* Left Column (7 cols): System Mission & CTA */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-[#14181f] border border-[#00df8f]/40 flex items-center justify-center text-[#00df8f]">
                <Camera className="w-5 h-5" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white">
                NIS PHOTO STUDIO<span className="text-[#00df8f]">.</span>
              </span>
            </div>

            <h3 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight leading-tight max-w-lg">
              READY TO GENERATE YOUR <br />
              <span className="text-transparent text-stroke-green">FORMAL STUDIO PORTRAIT?</span>
            </h3>

            <p className="mt-4 text-gray-400 text-sm sm:text-base leading-relaxed max-w-md">
              Step directly into the studio workspace. Upload your single-person portrait, select your professional attire template, and receive high-resolution results in seconds.
            </p>

            <div className="mt-8">
              <button
                onClick={onLaunchStudio}
                className="flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-display font-bold text-xs tracking-wider uppercase hover:bg-[#00df8f] transition-all shadow-xl group cursor-pointer"
              >
                <span>LAUNCH STUDIO NOW</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column (5 cols): Links & Credits */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-8">
            <div>
              <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4">
                NAVIGATION
              </div>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>
                  <button onClick={() => scrollTo('#top')} className="hover:text-[#00df8f] transition-colors">
                    Back to Top
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollTo('#guidelines')} className="hover:text-[#00df8f] transition-colors">
                    Pre-Flight Guidelines
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollTo('#showcase')} className="hover:text-[#00df8f] transition-colors">
                    Presets & Showcase
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollTo('#workflow')} className="hover:text-[#00df8f] transition-colors">
                    Workflow Stages
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollTo('#about')} className="hover:text-[#00df8f] transition-colors">
                    Research & Dev Team
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4">
                DEVELOPMENT TEAM
              </div>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex flex-col">
                  <span className="text-white font-medium">Nazgar Kareem Abas</span>
                  <span className="text-xs text-gray-500">Backend Architecture</span>
                </li>
                <li className="flex flex-col">
                  <span className="text-white font-medium">Stefhanie Ann Batucan</span>
                  <span className="text-xs text-gray-500">Frontend & UI/UX</span>
                </li>
                <li className="flex flex-col">
                  <span className="text-white font-medium">Jor Ian Fajardo</span>
                  <span className="text-xs text-gray-500">QA & Model Testing</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Bottom Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
          <div>
            © 2026 NIS Photo Studio (Nazgar, Ian, Stefhanie). An Applied AI Thesis System.
          </div>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-gray-400">
              Powered by Qwen-Image-Edit & LoRA
            </span>
          </div>
        </div>

      </div>
    </footer>
  )
}
