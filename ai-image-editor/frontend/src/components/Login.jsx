import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Camera, ArrowLeft, Sparkles, Lock, Mail, KeyRound, AlertCircle } from 'lucide-react'

export default function Login({ onBackToOverview }) {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isRegistering, setIsRegistering] = useState(false)

  const handleAuth = async (e) => {
    e.preventDefault()
    
    if (!email || !password) {
      setError("Please enter both your email and password.")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { error } = !isRegistering
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

      if (error) throw error
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d1116] bg-grid-pattern relative overflow-hidden px-4 py-12">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-[#00df8f]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#00b373]/5 rounded-full blur-[130px] pointer-events-none"></div>

      {/* Back to Overview Floating Button */}
      <div className="absolute top-8 left-8 z-20">
        <button
          onClick={onBackToOverview}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#14181f] border border-white/10 hover:border-[#00df8f]/50 text-gray-300 hover:text-white text-xs font-mono tracking-wider transition-all cursor-pointer group shadow-lg"
        >
          <ArrowLeft className="w-4 h-4 text-[#00df8f] group-hover:-translate-x-1 transition-transform" />
          <span>BACK TO OVERVIEW</span>
        </button>
      </div>

      <div className="z-10 w-full max-w-md p-8 sm:p-10 bg-[#14181f] border border-white/15 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] relative">
        
        {/* Card Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#0d1116] border border-[#00df8f]/40 flex items-center justify-center text-[#00df8f] mx-auto mb-4 shadow-[0_0_20px_rgba(0,223,143,0.2)]">
            <Camera className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
            NIS PHOTO STUDIO<span className="text-[#00df8f]">.</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            {isRegistering ? "Create your studio account" : "Sign in to enter studio workspace"}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5">
          {/* Email input */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-[#0d1116] border border-white/10 rounded-xl focus:border-[#00df8f] focus:ring-1 focus:ring-[#00df8f] transition-all outline-none text-white text-sm"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-[#0d1116] border border-white/10 rounded-xl focus:border-[#00df8f] focus:ring-1 focus:ring-[#00df8f] transition-all outline-none text-white text-sm"
              />
            </div>
          </div>

          {/* Primary Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#00df8f] to-[#00b373] hover:opacity-95 text-black font-display font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(0,223,143,0.3)] hover:shadow-[0_0_30px_rgba(0,223,143,0.5)] cursor-pointer disabled:opacity-50 text-sm tracking-wide"
            >
              {loading 
                ? 'Validating Credentials...' 
                : isRegistering 
                  ? 'CREATE STUDIO ACCOUNT' 
                  : 'SIGN IN TO STUDIO'}
            </button>
          </div>

          {/* Switch Login / Register Toggle */}
          <div className="text-center pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setError(null)
                setIsRegistering(!isRegistering)
              }}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              {isRegistering ? (
                <>Already have an account? <span className="text-[#00df8f] font-semibold underline underline-offset-4">Sign In</span></>
              ) : (
                <>Need a studio test account? <span className="text-[#00df8f] font-semibold underline underline-offset-4">Sign Up</span></>
              )}
            </button>
          </div>
        </form>

        {/* Security badge footer */}
        <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-center gap-2 text-[11px] text-gray-500 font-mono">
          <Lock className="w-3 h-3 text-[#00df8f]" />
          <span>SUPABASE ENCRYPTED AUTH SESSION</span>
        </div>

      </div>
    </div>
  )
}
