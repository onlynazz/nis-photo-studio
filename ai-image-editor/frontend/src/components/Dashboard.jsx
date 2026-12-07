import { useState, useRef, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Upload, Image as ImageIcon, Loader2, Download, LogOut, CheckCircle2, ArrowLeft, RefreshCw, Eye, EyeOff, Repeat, Camera } from 'lucide-react'
import { TEMPLATES } from '../constants/templates'
import ParticleImageBackground from './ParticleImageBackground'
import ArchitectureStudio from './ArchitectureStudio'
import QuotaExceededModal from './QuotaExceededModal'
import CameraCaptureModal from './CameraCaptureModal'

export default function Dashboard({ session, onBackToOverview, initialTemplateId }) {
  const [studioMode, setStudioMode] = useState('architecture')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [selectedTemplate, setSelectedTemplate] = useState(() => {
    if (initialTemplateId) {
      return TEMPLATES.find((t) => t.id === initialTemplateId) || null
    }
    return null
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [resultUrl, setResultUrl] = useState(null)
  const [error, setError] = useState(null)
  const [quotaModalOpen, setQuotaModalOpen] = useState(false)
  const [quotaErrorMessage, setQuotaErrorMessage] = useState('')
  const [isWorkspaceCollapsed, setIsWorkspaceCollapsed] = useState(false)
  const [isReusedFeedback, setIsReusedFeedback] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const fileInputRef = useRef(null)

  const handleCameraCapture = (file, dataUrl) => {
    setSelectedFile(file)
    setPreviewUrl(dataUrl)
    setResultUrl(null)
  }

  useEffect(() => {
    if (initialTemplateId) {
      const match = TEMPLATES.find((t) => t.id === initialTemplateId)
      if (match) setSelectedTemplate(match)
    }
  }, [initialTemplateId])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsWorkspaceCollapsed((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSignOut = () => {
    supabase.auth.signOut()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)
      setResultUrl(null)
    }
  }

  const handleReuseAsInput = async () => {
    if (!resultUrl) return
    try {
      const response = await fetch(resultUrl)
      const blob = await response.blob()
      const file = new File([blob], `chained_portrait_${Date.now()}.jpg`, {
        type: blob.type || 'image/jpeg'
      })
      setSelectedFile(file)
      setPreviewUrl(resultUrl)
      setResultUrl(null)
      setIsReusedFeedback(true)
      setTimeout(() => setIsReusedFeedback(false), 3500)
    } catch (err) {
      console.error("Failed to reuse image as input:", err)
      setError("Failed to convert transformed image for reuse.")
    }
  }

  const handleGenerate = async () => {
    if (!selectedFile || !selectedTemplate) {
      setError("Please upload an image and select a template first.")
      return
    }

    // Proactive quota check before uploading or starting generation
    try {
      const statusRes = await fetch('http://localhost:8000/api/model-status')
      if (statusRes.ok) {
        const statusData = await statusRes.json()
        if (statusData.qwen_quota_locked) {
          setQuotaErrorMessage(
            statusData.quota_message ||
            'Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU limit reached.'
          )
          setQuotaModalOpen(true)
          return
        }
      }
    } catch (e) {
      console.warn('Status check deferred:', e)
    }

    setIsGenerating(true)
    setError(null)

    try {
      // 1. Upload Original Image to Supabase
      const fileExt = selectedFile.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `uploads/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, selectedFile)

      if (uploadError) throw new Error("Failed to upload image to storage.")

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      // 2. Call local FastAPI server
      const response = await fetch('http://localhost:8000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: publicUrl,
          lora_id: selectedTemplate.lora_id,
          prompt: selectedTemplate.hidden_prompt
        })
      })

      if (!response.ok) {
        let errMsg = "Failed to generate image."
        let isQuota = response.status === 429
        try {
          const errData = await response.json()
          errMsg = errData.detail || errMsg
          if (response.status === 429 || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('zerogpu')) {
            isQuota = true
          }
        } catch (_) {
          const text = await response.text()
          errMsg = text || `HTTP ${response.status}: Generation failed.`
        }

        if (isQuota) {
          setQuotaErrorMessage(errMsg)
          setQuotaModalOpen(true)
          setError(null)
          return
        }
        throw new Error(errMsg)
      }

      const responseData = await response.json()

      // 3. Display Result
      setResultUrl(responseData.url)

    } catch (err) {
      const msg = err.message || "Failed to generate image."
      if (msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('zerogpu') || msg.toLowerCase().includes('429')) {
        setQuotaErrorMessage(msg)
        setQuotaModalOpen(true)
        setError(null)
      } else {
        setError(msg)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0d1116] text-slate-100 font-sans selection:bg-[#00df8f]/30 overflow-x-hidden">
      {/* Interactive Fullscreen Particle Image Background (Swirling Apollo Statue) */}
      <ParticleImageBackground
        imageSrc="/particle-source.jpg"
        particleGap={4.2}
        swirlStrength={1.9}
        repulsionRadius={170}
      />

      {/* Architecture Studio View (Persistently Mounted) */}
      <div className={studioMode === 'architecture' ? 'block' : 'hidden'}>
        <ArchitectureStudio
          session={session}
          onBackToOverview={onBackToOverview}
          onSwitchToExpress={() => setStudioMode('express')}
          initialTemplateId={initialTemplateId}
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          previewUrl={previewUrl}
          setPreviewUrl={setPreviewUrl}
          selectedTemplate={selectedTemplate}
          setSelectedTemplate={setSelectedTemplate}
        />
      </div>

      {/* Express Studio View (Persistently Mounted) */}
      <div className={studioMode === 'express' ? 'block' : 'hidden'}>
        {/* Main Content Overlay */}
        <div className="relative z-10 p-6 md:p-10 flex flex-col min-h-screen">
          {/* Header */}
        <header className="flex justify-between items-center mb-8 bg-[#14181f]/60 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-2xl shadow-xl">
          <div className="flex items-center gap-4">
            <h1 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight flex items-center">
              NIS Photo Studio<span className="text-[#00df8f]">.</span>
            </h1>
            {onBackToOverview && (
              <button
                onClick={onBackToOverview}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-gray-300 hover:text-white transition-all flex items-center gap-1.5 group"
              >
                <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
                <span>Overview</span>
              </button>
            )}
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[#14181f] p-1 rounded-xl border border-white/10 shadow-inner">
            <button
              onClick={() => setStudioMode('express')}
              className="flex items-center px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/30 shadow-[0_0_15px_rgba(0,223,143,0.25)] transition-all"
            >
              <span>EXPRESS STUDIO</span>
            </button>
            <button
              onClick={() => setStudioMode('architecture')}
              className="flex items-center px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            >
              <span>ARCHITECTURE STUDIO</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Minimize / Maximize Workspace Toggle */}
            <button
              onClick={() => setIsWorkspaceCollapsed((prev) => !prev)}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all flex items-center gap-2 cursor-pointer ${
                isWorkspaceCollapsed
                  ? 'bg-[#00df8f]/15 border-[#00df8f]/60 text-[#00df8f] shadow-[0_0_20px_rgba(0,223,143,0.3)] hover:bg-[#00df8f]/25'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
              }`}
              title={isWorkspaceCollapsed ? "Show Workspace (Esc)" : "View Background in Full Visibility (Esc)"}
            >
              {isWorkspaceCollapsed ? (
                <>
                  <Eye size={14} className="text-[#00df8f]" />
                  <span>Show Workspace</span>
                </>
              ) : (
                <>
                  <EyeOff size={14} className="text-gray-400" />
                  <span className="hidden sm:inline">View Background</span>
                </>
              )}
            </button>

            <span className="text-gray-400 text-xs font-mono hidden md:inline-block bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full">
              {session?.user?.email}
            </span>
            <button
              onClick={handleSignOut}
              className="p-2.5 bg-white/5 hover:bg-red-500/10 rounded-xl transition-colors text-gray-400 hover:text-red-400 border border-white/10 hover:border-red-500/30"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-950/60 backdrop-blur-md border border-red-500/40 rounded-2xl flex items-center gap-3 text-red-200 shadow-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400 animate-ping"></div>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div
          className={`max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-1 transition-all duration-500 ease-out ${
            isWorkspaceCollapsed
              ? 'opacity-0 translate-y-12 pointer-events-none scale-95 select-none'
              : 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          }`}
        >

          {/* Left Column: Image Upload & Preview */}
          <div className="lg:col-span-4 space-y-6">
            <div className={`bg-[#14181f]/30 backdrop-blur-md border rounded-3xl p-6 shadow-2xl relative overflow-hidden group transition-all duration-500 ${
              isReusedFeedback
                ? 'border-[#00df8f] ring-2 ring-[#00df8f]/50 shadow-[0_0_35px_rgba(0,223,143,0.3)]'
                : 'border-white/10 hover:border-[#00df8f]/30'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-display font-bold flex items-center gap-2.5 text-white">
                  <span className="bg-[#00df8f] text-[#0d1116] w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-black">1</span>
                  Input Portrait
                </h2>
                {isReusedFeedback ? (
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#00df8f] bg-[#00df8f]/15 px-2.5 py-1 rounded-full border border-[#00df8f]/40 animate-pulse flex items-center gap-1 font-bold">
                    <Repeat size={11} /> Chained Render
                  </span>
                ) : (
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">Raw Source</span>
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
              />

              {!previewUrl ? (
                <div className="space-y-3">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[4/5] border-2 border-dashed border-white/15 rounded-2xl flex flex-col items-center justify-center gap-3.5 cursor-pointer hover:border-[#00df8f]/60 hover:bg-[#00df8f]/5 transition-all group-hover:scale-[1.01] duration-300 bg-white/[0.02] backdrop-blur-[2px] p-4 text-center"
                  >
                    <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10 group-hover:border-[#00df8f]/30 transition-colors">
                      <Upload size={26} className="text-[#00df8f]" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">Upload Photo</p>
                      <p className="text-gray-400 text-xs mt-1">PNG, JPG, or WEBP (up to 10MB)</p>
                    </div>
                  </div>

                  {/* Live Camera Capture Trigger */}
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-[#00df8f]/10 border border-white/15 hover:border-[#00df8f]/40 text-gray-200 hover:text-[#00df8f] text-xs font-mono font-medium transition-all flex items-center justify-center gap-2 group/cam shadow-sm"
                  >
                    <Camera size={15} className="text-[#00df8f] group-hover/cam:scale-110 transition-transform" />
                    <span>Take Photo with Camera</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 group-hover:ring-2 ring-[#00df8f]/40 transition-all shadow-inner">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"></div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 px-3 py-2 bg-[#0d1116]/85 hover:bg-[#0d1116] backdrop-blur-md rounded-xl text-xs font-mono font-medium transition-colors border border-white/20 text-white flex items-center justify-center gap-1.5"
                      >
                        <Upload size={12} /> Upload New
                      </button>
                      <button
                        onClick={() => setIsCameraOpen(true)}
                        className="flex-1 px-3 py-2 bg-[#0d1116]/85 hover:bg-[#00df8f]/20 backdrop-blur-md rounded-xl text-xs font-mono font-medium transition-colors border border-white/20 hover:border-[#00df8f]/50 text-white hover:text-[#00df8f] flex items-center justify-center gap-1.5"
                      >
                        <Camera size={12} className="text-[#00df8f]" /> Retake
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Middle Column: Templates */}
          <div className="lg:col-span-4 flex flex-col space-y-6">
            <div className="bg-[#14181f]/30 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col hover:border-[#00df8f]/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-display font-bold flex items-center gap-2.5 text-white">
                  <span className="bg-[#00df8f] text-[#0d1116] w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-black">2</span>
                  Studio Preset
                </h2>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#00df8f] bg-[#00df8f]/10 px-2.5 py-1 rounded-full border border-[#00df8f]/20">
                  {TEMPLATES.length} Available
                </span>
              </div>

              <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1.5 custom-scrollbar">
                {TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    onClick={() => setSelectedTemplate(tpl)}
                    className={`relative p-3.5 rounded-2xl cursor-pointer transition-all duration-300 border overflow-hidden group ${
                      selectedTemplate?.id === tpl.id
                        ? 'border-[#00df8f] bg-[#00df8f]/15 shadow-[0_0_20px_rgba(0,223,143,0.18)] translate-x-1'
                        : 'border-white/5 bg-black/20 hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex gap-3.5 items-center">
                      <img src={tpl.previewImage} alt={tpl.name} className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <h3 className="font-semibold text-sm text-white truncate">{tpl.name}</h3>
                          {selectedTemplate?.id === tpl.id && (
                            <CheckCircle2 size={16} className="text-[#00df8f] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">{tpl.description}</p>
                      </div>
                    </div>

                    {/* Active highlight bar */}
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-[#00df8f] transition-all duration-300 ${selectedTemplate?.id === tpl.id ? 'w-full' : 'w-0'}`}></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Result Actions */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#14181f]/30 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center hover:border-[#00df8f]/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-4 w-full">
                <h2 className="text-lg font-display font-bold flex items-center gap-2.5 text-white">
                  <span className="bg-[#00df8f] text-[#0d1116] w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-black">3</span>
                  Studio Render
                </h2>
                <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                  {resultUrl ? 'Completed' : 'Standby'}
                </span>
              </div>

              {!resultUrl ? (
                <div className="w-full aspect-[4/5] border border-white/10 bg-white/[0.02] backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center mb-6 relative overflow-hidden">
                  {isGenerating ? (
                    <div className="flex flex-col items-center z-10 px-4 text-center">
                      <div className="relative mb-3">
                        <Loader2 size={42} className="text-[#00df8f] animate-spin" />
                        <div className="absolute inset-0 bg-[#00df8f] blur-xl opacity-40 animate-pulse"></div>
                      </div>
                      <p className="text-[#00df8f] font-mono text-xs uppercase tracking-wider animate-pulse">Synthesizing Portrait...</p>
                      <p className="text-gray-400 text-[11px] mt-1">Applying LoRA diffusion model</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center opacity-40 text-center px-4">
                      <ImageIcon size={44} className="text-gray-400 mb-2" />
                      <p className="text-xs font-mono text-gray-400">Processed portrait will appear here</p>
                    </div>
                  )}

                  {/* Generation Scanline Effect */}
                  {isGenerating && (
                    <div className="absolute inset-x-0 h-0.5 bg-[#00df8f] shadow-[0_0_15px_rgba(0,223,143,1)] animate-scanline"></div>
                  )}
                </div>
              ) : (
                <div className="w-full space-y-3 mb-6">
                  <div className="w-full relative rounded-2xl overflow-hidden group border border-[#00df8f]/40 shadow-[0_0_25px_rgba(0,223,143,0.15)]">
                    <img src={resultUrl} alt="Generated" className="w-full aspect-[4/5] object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end gap-2 p-3.5 backdrop-blur-sm">
                      <button
                        onClick={handleReuseAsInput}
                        className="w-full flex items-center justify-center gap-2 bg-[#00df8f] hover:bg-[#00f59f] text-[#0d1116] px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-transform transform hover:scale-[1.02] active:scale-95 shadow-lg cursor-pointer"
                      >
                        <Repeat size={14} /> Use as Input Portrait
                      </button>
                      <a
                        href={resultUrl}
                        download="nis_studio_render.jpg"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-xl text-xs font-mono font-medium transition-all"
                      >
                        <Download size={14} /> Save High-Res
                      </a>
                    </div>
                  </div>

                  {/* Dual Action Buttons Visible Directly Below Image */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={handleReuseAsInput}
                      className="flex items-center justify-center gap-1.5 bg-[#00df8f]/15 hover:bg-[#00df8f]/25 border border-[#00df8f]/50 text-[#00df8f] px-3 py-2.5 rounded-xl text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(0,223,143,0.15)] hover:scale-[1.02] active:scale-95 cursor-pointer"
                    >
                      <Repeat size={13} />
                      <span>Use as Input</span>
                    </button>
                    <a
                      href={resultUrl}
                      download="nis_studio_render.jpg"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/15 text-white px-3 py-2.5 rounded-xl text-xs font-mono font-medium transition-all hover:scale-[1.02] active:scale-95"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={!selectedFile || !selectedTemplate || isGenerating}
                className={`w-full py-3.5 rounded-2xl font-display font-extrabold text-sm tracking-wide shadow-xl transform transition-all duration-300 flex items-center justify-center gap-2 ${
                  !selectedFile || !selectedTemplate || isGenerating
                    ? 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                    : 'bg-[#00df8f] hover:bg-[#00f59f] text-[#0d1116] hover:scale-[1.02] active:scale-95 hover:shadow-[0_0_30px_rgba(0,223,143,0.4)] border border-transparent cursor-pointer'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Rendering...</span>
                  </>
                ) : (
                  <span>Transform Portrait Now</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Floating Restore Hint when in Collapsed Full-Visibility Mode */}
        {isWorkspaceCollapsed && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
            <button
              onClick={() => setIsWorkspaceCollapsed(false)}
              className="px-5 py-2.5 rounded-full bg-[#14181f]/90 hover:bg-[#14181f] backdrop-blur-xl border border-[#00df8f]/50 text-xs font-mono text-white hover:text-[#00df8f] shadow-[0_0_30px_rgba(0,223,143,0.35)] transition-all flex items-center gap-2.5 cursor-pointer group hover:scale-105 active:scale-95"
            >
              <Eye size={14} className="text-[#00df8f] group-hover:scale-110 transition-transform" />
              <span>Click or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-gray-200 font-mono">Esc</kbd> to restore workspace</span>
            </button>
          </div>
        )}
        </div>
      </div>

      {/* Quota Exceeded Modal Dialog */}
      <QuotaExceededModal
        isOpen={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
        errorMessage={quotaErrorMessage}
        onSwitchToWhiteBg={() => {
          const whiteBg = TEMPLATES.find((t) => t.id === 2)
          if (whiteBg) setSelectedTemplate(whiteBg)
          setQuotaModalOpen(false)
        }}
        onResetQuota={async () => {
          try {
            await fetch('http://localhost:8000/api/model-status/reset', { method: 'POST' })
            setQuotaModalOpen(false)
            setError(null)
          } catch (_) {}
        }}
      />

      {/* Live Studio Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackToFileUpload={() => fileInputRef.current?.click()}
      />

      <style jsx global>{`
        @keyframes scanline {
          0% { top: 0; opacity: 1; }
          50% { opacity: 0.5; }
          100% { top: 100%; opacity: 1; }
        }
        .animate-scanline {
          animation: scanline 2.2s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.03); 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.12); 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 223, 143, 0.35); 
        }
      `}</style>
    </div>
  )
}
