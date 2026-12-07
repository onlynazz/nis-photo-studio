import React from 'react'
import { ShieldAlert, Sparkles, X, RotateCcw, AlertTriangle } from 'lucide-react'

export default function QuotaExceededModal({
  isOpen,
  onClose,
  errorMessage,
  onSwitchToWhiteBg,
  onResetQuota
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#14181f] border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden p-6 text-slate-100 flex flex-col gap-5">
        {/* Glow Accent Stripe */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center flex-shrink-0 text-amber-400 shadow-lg shadow-amber-500/10">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Daily Model Quota Reached
              </h3>
              <p className="text-xs text-amber-400 font-mono mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>Hugging Face ZeroGPU Limit Exceeded • HTTP 429</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Message */}
        <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex flex-col gap-3 text-xs text-gray-300 leading-relaxed font-sans">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="font-medium text-slate-200">
              {errorMessage || 'Cannot generate: Qwen model hit daily quota. Upstream Hugging Face ZeroGPU limit reached.'}
            </p>
          </div>
          
          <p className="text-gray-400 text-[11px] pl-6.5">
            Generative attire synthesis (<span className="text-white font-medium">Professional Suit</span> and <span className="text-white font-medium">White T-Shirt</span>) requires active remote GPU compute. New generations for these presets are blocked to prevent wasted time and failed requests until the daily quota resets.
          </p>

          <div className="mt-1 p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 flex-shrink-0 text-[#00df8f] mt-0.5" />
            <div>
              <strong className="text-emerald-200 font-semibold block mb-0.5">White Background Preset is Ready & Active!</strong>
              The White Background preset uses pure boundary matting (WithoutBG Cloud API) and photometric studio lighting without requiring Qwen GPU inference. You can continue generating compliant passport photos right now.
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {onSwitchToWhiteBg && (
            <button
              onClick={onSwitchToWhiteBg}
              className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00df8f] text-black font-semibold text-xs flex items-center justify-center gap-2 hover:brightness-110 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Switch to White Background</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs transition-colors cursor-pointer"
          >
            Close & Wait
          </button>
        </div>

        {/* Developer Override Testing Tool */}
        {onResetQuota && (
          <div className="pt-1 text-center border-t border-white/5">
            <button
              onClick={onResetQuota}
              className="inline-flex items-center gap-1.5 text-[10px] text-gray-500 hover:text-gray-300 underline transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Developer override: Reset Quota Lock State</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
