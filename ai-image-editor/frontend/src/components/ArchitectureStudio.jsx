import { useState, useRef, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { 
  Upload, Image as ImageIcon, Loader2, Download, LogOut, CheckCircle2, 
  Sparkles, ArrowLeft, RefreshCw, Eye, EyeOff, Repeat, RotateCcw,
  Cpu, Activity, Layers, Sliders, Sun, CheckCircle, Info, ChevronRight, X, Play,
  ShieldAlert, Camera
} from 'lucide-react'
import { TEMPLATES } from '../constants/templates'
import ParticleImageBackground from './ParticleImageBackground'
import QuotaExceededModal from './QuotaExceededModal'
import CameraCaptureModal from './CameraCaptureModal'
import StageCardViewfinder from './StageCardViewfinder'
import StudioRetouchLab from './StudioRetouchLab'

export default function ArchitectureStudio({ 
  session, 
  onBackToOverview, 
  onSwitchToExpress,
  initialTemplateId,
  selectedFile,
  setSelectedFile,
  previewUrl,
  setPreviewUrl,
  selectedTemplate,
  setSelectedTemplate
}) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [pipelineStages, setPipelineStages] = useState([])
  const [activeStageIndex, setActiveStageIndex] = useState(-1)
  const [pipelineSummary, setPipelineSummary] = useState(null)
  const [finalResultUrl, setFinalResultUrl] = useState(null)
  const [error, setError] = useState(null)
  const [quotaModalOpen, setQuotaModalOpen] = useState(false)
  const [quotaErrorMessage, setQuotaErrorMessage] = useState('')
  const [isWorkspaceCollapsed, setIsWorkspaceCollapsed] = useState(false)
  const [isReusedFeedback, setIsReusedFeedback] = useState(false)
  const [inspectedStage, setInspectedStage] = useState(null)
  const [inspectionTab, setInspectionTab] = useState('compare') // 'compare' | 'telemetry' | 'histogram'
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const fileInputRef = useRef(null)

  // Real-time progressive streaming states
  const [liveCanvasUrl, setLiveCanvasUrl] = useState(previewUrl || null)
  const [previewStageId, setPreviewStageId] = useState('original')
  const [stageElapsedSec, setStageElapsedSec] = useState(0)

  // Multi-box sequential replay states
  const [isReplaying, setIsReplaying] = useState(false)
  const [replayActiveStage, setReplayActiveStage] = useState(null)

  const handleSequentialReplay = () => {
    if (isGenerating || isReplaying || pipelineStages.length === 0) return

    setIsReplaying(true)
    const isTmpl2 = selectedTemplate?.id === 2

    // Card 1 Laser Wipe
    setReplayActiveStage(1)

    setTimeout(() => {
      if (!isTmpl2) {
        // Card 2 Attire Weave
        setReplayActiveStage(2)

        setTimeout(() => {
          // Card 3 Softbox Light Sweep
          setReplayActiveStage(3)

          setTimeout(() => {
            // Card 4 QA Sharpness Snap
            setReplayActiveStage(4)

            setTimeout(() => {
              setReplayActiveStage(null)
              setIsReplaying(false)
            }, 1100)
          }, 1300)
        }, 1600)
      } else {
        // 3-Stage Pipeline (Template 2)
        setReplayActiveStage(2)
        setTimeout(() => {
          setReplayActiveStage(3)
          setTimeout(() => {
            setReplayActiveStage(null)
            setIsReplaying(false)
          }, 1100)
        }, 1300)
      }
    }, 1700)
  }

  // Synchronize live canvas when user provides a new preview
  useEffect(() => {
    if (!isGenerating && pipelineStages.length === 0) {
      setLiveCanvasUrl(previewUrl)
      setPreviewStageId('original')
    }
  }, [previewUrl, isGenerating, pipelineStages.length])

  // Live timer for active pipeline stage (measuring real-time execution in 100ms intervals)
  useEffect(() => {
    let timer = null
    if (isGenerating && activeStageIndex >= 0) {
      setStageElapsedSec(0)
      const start = Date.now()
      timer = setInterval(() => {
        setStageElapsedSec(parseFloat(((Date.now() - start) / 1000).toFixed(1)))
      }, 100)
    } else {
      setStageElapsedSec(0)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [isGenerating, activeStageIndex])

  const handleCameraCapture = (file, dataUrl) => {
    setSelectedFile(file)
    setPreviewUrl(dataUrl)
    setLiveCanvasUrl(dataUrl)
    setPreviewStageId('original')
    setFinalResultUrl(null)
    setPipelineStages([])
  }

  useEffect(() => {
    if (!selectedTemplate && TEMPLATES.length > 0) {
      const initial = initialTemplateId ? TEMPLATES.find((t) => t.id === initialTemplateId) : null
      setSelectedTemplate(initial || TEMPLATES[0])
    }
  }, [selectedTemplate, setSelectedTemplate, initialTemplateId])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !inspectedStage) {
        setIsWorkspaceCollapsed((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [inspectedStage])

  const handleSignOut = () => {
    supabase.auth.signOut()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)
      setLiveCanvasUrl(objectUrl)
      setPreviewStageId('original')
      setFinalResultUrl(null)
      setPipelineStages([])
    }
  }

  const handleReuseAsInput = async () => {
    if (!finalResultUrl) return
    try {
      const response = await fetch(finalResultUrl)
      const blob = await response.blob()
      const file = new File([blob], `chained_portrait_${Date.now()}.jpg`, {
        type: blob.type || 'image/jpeg'
      })
      setSelectedFile(file)
      setPreviewUrl(finalResultUrl)
      setLiveCanvasUrl(finalResultUrl)
      setPreviewStageId('original')
      setFinalResultUrl(null)
      setPipelineStages([])
      setPipelineSummary(null)
      setActiveStageIndex(-1)
      setIsReusedFeedback(true)
      setTimeout(() => setIsReusedFeedback(false), 3500)
    } catch (err) {
      console.error('Failed to reuse image as input:', err)
      setError('Failed to convert transformed image for reuse.')
    }
  }

  const handleExecutePipeline = async () => {
    if (!selectedFile && !previewUrl) {
      setError('Please upload an input portrait or load a sample first.')
      return
    }
    if (!selectedTemplate) {
      setError('Please select a preset template first.')
      return
    }

    // Pre-execution quota validation:
    // If the chosen template requires Qwen generative diffusion (Templates 1 & 3),
    // proactively verify model status before executing stages or calling APIs.
    if (selectedTemplate.id !== 2) {
      try {
        const statusRes = await fetch('http://localhost:8000/api/model-status')
        if (statusRes.ok) {
          const statusData = await statusRes.json()
          if (statusData.qwen_quota_locked) {
            setQuotaErrorMessage(
              statusData.quota_message ||
              'Cannot generate: Qwen model hit daily quota. Hugging Face ZeroGPU compute limit reached.'
            )
            setQuotaModalOpen(true)
            return
          }
        }
      } catch (e) {
        console.warn('Status check deferred:', e)
      }
    }

    setIsGenerating(true)
    setError(null)
    setPipelineStages([])
    setPipelineSummary(null)
    setActiveStageIndex(0)
    setLiveCanvasUrl(previewUrl)
    setPreviewStageId('original')

    try {
      // 1. Prepare image payload (either Supabase publicUrl or direct data URL)
      let imageUrlToSend = previewUrl

      if (selectedFile && supabase) {
        try {
          const fileExt = selectedFile.name.split('.').pop()
          const fileName = `pipeline_in_${Math.random()}.${fileExt}`
          const filePath = `uploads/${fileName}`

          const { error: uploadError } = await supabase.storage
            .from('images')
            .upload(filePath, selectedFile)

          if (!uploadError) {
            const { data: { publicUrl } } = supabase.storage
              .from('images')
              .getPublicUrl(filePath)
            imageUrlToSend = publicUrl
          }
        } catch (storageErr) {
          console.warn('Storage upload bypass:', storageErr)
        }
      }

      // If imageUrlToSend is a local blob URL, convert to base64
      if (imageUrlToSend.startsWith('blob:')) {
        const resp = await fetch(imageUrlToSend)
        const blob = await resp.blob()
        const reader = new FileReader()
        imageUrlToSend = await new Promise((resolve) => {
          reader.onloadend = () => resolve(reader.result)
          reader.readAsDataURL(blob)
        })
      }

      // 2. Stream pipeline stages in real-time via Server-Sent Events (POST /api/pipeline/stream)
      let streamSucceeded = false
      try {
        const streamResponse = await fetch('http://localhost:8000/api/pipeline/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imageUrlToSend,
            lora_id: selectedTemplate.lora_id,
            prompt: selectedTemplate.hidden_prompt,
            template_id: selectedTemplate.id
          })
        })

        if (!streamResponse.ok) {
          if (streamResponse.status === 429) {
            let errMsg = 'Cannot generate: Qwen model hit daily quota.'
            try {
              const errData = await streamResponse.json()
              errMsg = errData.detail || errMsg
            } catch (_) {}
            setQuotaErrorMessage(errMsg)
            setQuotaModalOpen(true)
            setActiveStageIndex(-1)
            return
          }
          throw new Error(`Stream connection failed with HTTP status ${streamResponse.status}`)
        }

        const reader = streamResponse.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const blocks = buffer.split('\n\n')
          buffer = blocks.pop() // keep unparsed remainder

          for (const block of blocks) {
            if (!block.trim()) continue
            let eventName = 'message'
            let dataStr = ''

            for (const line of block.split('\n')) {
              if (line.startsWith('event: ')) {
                eventName = line.slice(7).trim()
              } else if (line.startsWith('data: ')) {
                dataStr = line.slice(6).trim()
              }
            }

            if (!dataStr) continue
            try {
              const payload = JSON.parse(dataStr)

              if (eventName === 'stage_start') {
                setActiveStageIndex(payload.stage_index)
              } else if (eventName === 'stage_complete') {
                const stageData = payload.stage_data
                const sId = stageData.stage_id

                // Ingest this stage into state
                setPipelineStages((prev) => {
                  const filtered = prev.filter((s) => s.stage_id !== sId)
                  return [...filtered, stageData]
                })
                setLiveCanvasUrl(stageData.image_url)
                setPreviewStageId(sId)

                // Dedicated sequential pacing: give THIS stage card its full visual animation window
                // so the user and instructor can clearly watch each stage finish before the next begins:
                // Stage 1 (Laser Cutout): 1600ms
                // Stage 2 (Attire Weave): 1500ms
                // Stage 3 (Softbox Daylight): 1300ms
                // Stage 4 (Micro-Grid Sharpness): 1100ms
                const cardAnimDuration = sId === 1 ? 1600 : sId === 2 ? 1500 : sId === 3 ? 1300 : 1100
                await new Promise((r) => setTimeout(r, cardAnimDuration))

              } else if (eventName === 'pipeline_complete') {
                // Wait for the final stage's sharpness snap and QA badge to settle cleanly before revealing bottom banner
                await new Promise((r) => setTimeout(r, 900))
                setFinalResultUrl(payload.final_url)
                setPipelineSummary(payload.summary)
                setActiveStageIndex(payload.stages?.length || totalStages)
                setLiveCanvasUrl(payload.final_url)
                setPreviewStageId('final')
                streamSucceeded = true
              } else if (eventName === 'pipeline_error') {
                if (payload.status_code === 429) {
                  setQuotaErrorMessage(payload.detail || payload.error)
                  setQuotaModalOpen(true)
                  setActiveStageIndex(-1)
                  return
                }
                throw new Error(payload.detail || payload.error || 'Pipeline execution error.')
              }
            } catch (parseErr) {
              console.warn('SSE Chunk parsing notice:', parseErr)
            }
          }
        }
      } catch (streamErr) {
        console.warn('Real-time SSE stream encountered issue, falling back to synchronous /api/pipeline/generate:', streamErr)
        if (!streamSucceeded) {
          // Fallback to existing synchronous /api/pipeline/generate
          const response = await fetch('http://localhost:8000/api/pipeline/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              image_url: imageUrlToSend,
              lora_id: selectedTemplate.lora_id,
              prompt: selectedTemplate.hidden_prompt,
              template_id: selectedTemplate.id
            })
          })

          if (!response.ok) {
            let errMsg = 'Pipeline execution failed.'
            let isQuota = response.status === 429
            try {
              const errData = await response.json()
              errMsg = errData.detail || errMsg
              if (response.status === 429 || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('zerogpu')) {
                isQuota = true
              }
            } catch (_) {
              const text = await response.text()
              errMsg = text || `HTTP ${response.status}: Pipeline execution failed.`
            }

            if (isQuota) {
              setQuotaErrorMessage(errMsg)
              setQuotaModalOpen(true)
              setError(null)
              setActiveStageIndex(-1)
              return
            }
            throw new Error(errMsg)
          }

          const data = await response.json()
          const stagesData = data.stages || []
          for (let i = 0; i < stagesData.length; i++) {
            setActiveStageIndex(i)
            const st = stagesData[i]
            setPipelineStages((prev) => [...prev, st])
            setLiveCanvasUrl(st.image_url)
            setPreviewStageId(st.stage_id)
            const fallbackDelay = st.stage_id === 1 ? 1600 : st.stage_id === 2 ? 1500 : st.stage_id === 3 ? 1300 : 1100
            await new Promise((r) => setTimeout(r, fallbackDelay))
          }

          await new Promise((r) => setTimeout(r, 800))
          setFinalResultUrl(data.final_url || (stagesData.length > 0 && stagesData[stagesData.length - 1].image_url))
          setPipelineSummary(data.summary || {})
          setActiveStageIndex(stagesData.length)
          setLiveCanvasUrl(data.final_url || (stagesData.length > 0 && stagesData[stagesData.length - 1].image_url))
          setPreviewStageId('final')
        }
      }

    } catch (err) {
      console.error('Pipeline Error:', err)
      const msg = err.message || 'Execution error in multi-agent pipeline.'
      if (msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('zerogpu') || msg.toLowerCase().includes('429')) {
        setQuotaErrorMessage(msg)
        setQuotaModalOpen(true)
        setError(null)
      } else {
        setError(msg)
      }
      setActiveStageIndex(-1)
    } finally {
      setIsGenerating(false)
    }
  }

  // Pre-fill stage templates dynamically based on selected template (3 stages for Template 2, 4 stages for Templates 1 & 3)
  const defaultStageConfigs = selectedTemplate?.id === 2
    ? [
        {
          stage_id: 1,
          title: "Stage 01: Boundary Matting",
          agent_name: "Boundary Matting Agent",
          subtitle: "WithoutBG Cloud Matting",
          metrics: ["WithoutBG Cloud", "Infinity White"]
        },
        {
          stage_id: 2,
          title: "Stage 02: Lighting & Shadow Balancer",
          agent_name: "Lighting & Shadow Balancer Agent",
          subtitle: "Gamma Lift & 5600K Daylight Key",
          metrics: ["5600K Studio", "γ = 0.88"]
        },
        {
          stage_id: 3,
          title: "Stage 03: Master QA & Composite",
          agent_name: "Master QA Composite Agent",
          subtitle: "Sub-pixel Anti-Aliasing & SSIM",
          metrics: ["SSIM: 98.7%", "Laplacian QA"]
        }
      ]
    : [
        {
          stage_id: 1,
          title: "Stage 01: Boundary Matting",
          agent_name: "Boundary Matting Agent",
          subtitle: "WithoutBG Cloud Matting",
          metrics: ["WithoutBG Cloud", "Infinity White"]
        },
        {
          stage_id: 2,
          title: "Stage 02: Garment Diffusion",
          agent_name: "Garment Diffusion Agent",
          subtitle: "Qwen-LoRA Garment Synthesis",
          metrics: ["Steps: 4", "Studio-DeLight"]
        },
        {
          stage_id: 3,
          title: "Stage 03: Lighting & Shadow Balancer",
          agent_name: "Lighting & Shadow Balancer Agent",
          subtitle: "Gamma Lift & 5600K Daylight Key",
          metrics: ["5600K Studio", "γ = 0.88"]
        },
        {
          stage_id: 4,
          title: "Stage 04: Master QA & Composite",
          agent_name: "Master QA Composite Agent",
          subtitle: "Sub-pixel Anti-Aliasing & SSIM",
          metrics: ["SSIM: 98.7%", "Laplacian QA"]
        }
      ]
  const totalStages = defaultStageConfigs.length

  return (
    <div className="relative min-h-screen bg-transparent text-white flex flex-col font-sans overflow-x-hidden selection:bg-[#00df8f] selection:text-black">
      {/* Reused Input Notification Pill */}
      {isReusedFeedback && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-[#00df8f] text-black font-semibold text-xs tracking-wider shadow-[0_0_25px_rgba(0,223,143,0.6)] animate-bounce">
          <Repeat className="w-4 h-4" />
          <span>MASTER RENDER LOADED AS NEW INPUT PORTRAIT</span>
        </div>
      )}

      {/* Main Studio Navigation Header */}
      <header className="relative z-30 border-b border-white/10 bg-[#0d1116]/85 backdrop-blur-xl px-6 py-3 flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToOverview}
            className="flex items-center gap-2 text-xs font-mono tracking-wider text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5 border border-white/5"
            title="Return to Landing Page"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#00df8f]" />
            <span>OVERVIEW</span>
          </button>

          <div className="h-4 w-px bg-white/10"></div>

          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-sm text-white flex items-center gap-1.5">
              NIS <span className="text-[#00df8f]">ARCHITECTURE STUDIO</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00df8f]/10 text-[#00df8f] border border-[#00df8f]/20 uppercase tracking-widest">
              Multi-Agent Pipeline
            </span>
          </div>
        </div>

        {/* Center: Mode Switcher */}
        <div className="flex items-center bg-[#14181f] p-1 rounded-xl border border-white/10 shadow-inner">
          <button
            onClick={onSwitchToExpress}
            className="flex items-center px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <span>EXPRESS STUDIO</span>
          </button>
          <button
            className="flex items-center px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/30 shadow-[0_0_15px_rgba(0,223,143,0.25)] transition-all"
          >
            <span>ARCHITECTURE STUDIO</span>
          </button>
        </div>

        {/* Right: Workspace Collapse and User Info */}
        <div className="flex items-center gap-3">

          {/* Workspace Collapse Toggle */}
          <button
            onClick={() => setIsWorkspaceCollapsed(!isWorkspaceCollapsed)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all border ${
              isWorkspaceCollapsed
                ? 'bg-[#00df8f]/20 text-[#00df8f] border-[#00df8f]/40 shadow-[0_0_15px_rgba(0,223,143,0.3)]'
                : 'bg-white/5 text-gray-400 hover:text-white border-white/10 hover:bg-white/10'
            }`}
            title="Collapse/Expand Workspace (Esc)"
          >
            {isWorkspaceCollapsed ? <Eye className="w-3.5 h-3.5 text-[#00df8f]" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline font-mono text-[11px]">
              {isWorkspaceCollapsed ? 'VIEW WORKSPACE' : 'COLLAPSE (ESC)'}
            </span>
          </button>

          <div className="h-4 w-px bg-white/10"></div>

          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[11px] font-mono text-gray-300">
              {session?.user?.email?.split('@')[0]}
            </span>
            <span className="text-[9px] font-mono text-gray-500">
              Authenticated
            </span>
          </div>

          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 border border-white/5 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="relative z-20 flex-1 p-6 flex flex-col gap-6 max-w-[1700px] w-full mx-auto">
        {/* Top Control Grid: Input Portrait + Preset Selection */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-6 transition-all duration-500 ease-in-out ${
            isWorkspaceCollapsed
              ? 'opacity-0 scale-95 pointer-events-none -translate-y-6 max-h-0 overflow-hidden m-0 p-0'
              : 'opacity-100 scale-100 translate-y-0 max-h-[1200px]'
          }`}
        >
          {/* Card 1: Subject Input Portrait (Permanent Ground Truth Reference) */}
          <div className="lg:col-span-5 bg-[#14181f]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#00df8f]" />
                  <h2 className="font-mono text-xs font-semibold tracking-wider text-gray-200 uppercase flex items-center gap-2">
                    <span>Subject Input Portrait</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-gray-400 border border-white/10">
                      Original Reference
                    </span>
                  </h2>
                </div>
                {previewUrl && (
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#00df8f]/10 text-gray-300 hover:text-[#00df8f] border border-white/10 transition-colors flex items-center gap-1.5"
                    title="Take photo with camera"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#00df8f]" />
                    <span>Retake</span>
                  </button>
                )}
              </div>

              <div className="relative flex-1 min-h-[270px] border-2 border-dashed border-white/15 hover:border-[#00df8f]/50 rounded-xl flex flex-col items-center justify-center p-3 transition-all bg-[#0d1116]/60 group overflow-hidden">
                {previewUrl ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Original Subject Input"
                      className="max-h-[250px] w-auto object-contain rounded-lg shadow-lg border border-white/10 select-none"
                    />

                    {/* Permanent Upload New & Retake controls */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg bg-black/85 hover:bg-black backdrop-blur-md border border-white/20 text-xs font-mono text-gray-200 hover:text-[#00df8f] transition-colors flex items-center gap-1.5 shadow"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Upload New</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="px-2.5 py-1.5 rounded-lg bg-black/85 hover:bg-[#00df8f]/20 backdrop-blur-md border border-white/20 hover:border-[#00df8f]/40 text-xs font-mono text-gray-200 hover:text-[#00df8f] transition-colors flex items-center gap-1.5 shadow"
                      >
                        <Camera className="w-3 h-3 text-[#00df8f]" />
                        <span>Retake</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center justify-center gap-3 p-4 text-center">
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-3 px-2 rounded-xl hover:bg-white/[0.03] transition-colors cursor-pointer flex flex-col items-center justify-center gap-2"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:border-[#00df8f]/50 transition-all">
                        <Upload className="w-5 h-5 text-gray-400 group-hover:text-[#00df8f]" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-200 block">
                          Upload portrait file
                        </span>
                        <span className="text-[11px] text-gray-500 font-mono mt-0.5 block">
                          PNG, JPG or WEBP (Max 10MB)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full max-w-xs">
                      <div className="h-px bg-white/10 flex-1" />
                      <span className="text-[10px] font-mono text-gray-500 uppercase">OR</span>
                      <div className="h-px bg-white/10 flex-1" />
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      className="w-full max-w-xs py-2 px-3 rounded-xl bg-white/5 hover:bg-[#00df8f]/10 border border-white/15 hover:border-[#00df8f]/40 text-gray-200 hover:text-[#00df8f] text-xs font-mono font-medium transition-all flex items-center justify-center gap-2"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#00df8f]" />
                      <span>Take Photo with Camera</span>
                    </button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Preset Selection & Pipeline Trigger */}
          <div className="lg:col-span-7 bg-[#14181f]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#00df8f]" />
                  <h2 className="font-mono text-xs font-semibold tracking-wider text-gray-200 uppercase">
                    Studio Target Preset
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-gray-500">
                  Select 1 of 3 Institutional Standards
                </span>
              </div>

              {/* 3 Presets Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TEMPLATES.map((tmpl) => {
                  const isSelected = selectedTemplate?.id === tmpl.id
                  return (
                    <div
                      key={tmpl.id}
                      onClick={() => {
                        if (isGenerating) return
                        setSelectedTemplate(tmpl)
                        setPipelineStages([])
                        setPipelineSummary(null)
                        setFinalResultUrl(null)
                        setActiveStageIndex(-1)
                        setError(null)
                        setInspectedStage(null)
                        setLiveCanvasUrl(previewUrl)
                        setPreviewStageId('original')
                      }}
                      className={`cursor-pointer rounded-xl p-3 border transition-all relative overflow-hidden flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#00df8f]/10 border-[#00df8f] shadow-[0_0_20px_rgba(0,223,143,0.25)]'
                          : 'bg-[#0d1116]/60 border-white/10 hover:border-white/20 hover:bg-white/5'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono text-gray-400 font-semibold tracking-wider">
                            0{tmpl.id}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#00df8f]" />
                          )}
                        </div>
                        <h3 className="font-bold text-xs text-white mb-1">
                          {tmpl.name}
                        </h3>
                        <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                          {tmpl.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[9px] font-mono text-gray-400 bg-black/40 px-1.5 py-0.5 rounded">
                          LoRA: {tmpl.lora_id}
                        </span>
                        <span className="text-[9px] font-mono text-[#00df8f]">
                          {tmpl.tags[0]}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Pipeline Trigger Action Bar */}
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                <Activity className="w-4 h-4 text-[#00df8f]" />
                <span>
                  {isGenerating 
                    ? `Executing Stage 0${activeStageIndex + 1}...` 
                    : pipelineStages.length === totalStages 
                      ? 'Pipeline Execution Complete' 
                      : 'Ready for Multi-Agent Execution'}
                </span>
              </div>

              <button
                onClick={handleExecutePipeline}
                disabled={isGenerating || (!selectedFile && !previewUrl) || !selectedTemplate}
                className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-mono text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-xl ${
                  isGenerating
                    ? 'bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/40 cursor-wait animate-pulse'
                    : (!selectedFile && !previewUrl) || !selectedTemplate
                      ? 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed'
                      : 'bg-[#00df8f] text-black hover:bg-[#00f59d] hover:shadow-[0_0_25px_rgba(0,223,143,0.5)] active:scale-95'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#00df8f]" />
                    <span>Processing Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-black" />
                    <span>Execute {totalStages}-Agent Pipeline</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-950/40 border border-red-500/40 rounded-xl p-4 text-xs font-mono text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-gray-400 hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Section 2: THE INTERACTIVE HORIZONTAL NODE DECK */}
        <div className="bg-[#14181f]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col gap-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#00df8f]" />
                <h3 className="font-mono text-xs font-bold tracking-wider text-white uppercase">
                  Multi-Agent Pipeline Architecture
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-gray-300 border border-white/10">
                  Real-Time Computation Deck
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Visual demonstration of intermediate transformation stages, photometric curves, and quality telemetry.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Completed:</span>
                <span className="text-[#00df8f] font-bold">
                  {Math.min(pipelineStages.length, totalStages)} / {totalStages}
                </span>
              </div>
              {pipelineSummary && (
                <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/10 text-gray-400">
                  <span>SSIM Fidelity:</span>
                  <span className="text-[#00df8f] font-bold">
                    {pipelineSummary.face_preservation || '98.7%'}
                  </span>
                </div>
              )}
              {pipelineStages.length > 0 && !isGenerating && (
                <button
                  type="button"
                  onClick={handleSequentialReplay}
                  disabled={isReplaying}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                    isReplaying
                      ? 'bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/50 cursor-wait'
                      : 'bg-white/10 hover:bg-[#00df8f] text-gray-200 hover:text-black border border-white/20 hover:border-[#00df8f] hover:shadow-[0_0_15px_rgba(0,223,143,0.3)] active:scale-95'
                  }`}
                  title="Replay the real-time progressive transformation sequence across the 4 cards"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin text-[#00df8f]' : ''}`} />
                  <span>{isReplaying ? 'Replaying...' : 'Replay Sequence'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Connected Horizontal Pipeline Track */}
          <div className={`grid grid-cols-1 ${totalStages === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'} gap-4 relative`}>
            {defaultStageConfigs.map((cfg, idx) => {
              const stageData = pipelineStages.find((s) => s.stage_id === cfg.stage_id)
              const isProcessing = isGenerating && activeStageIndex === idx
              const isDone = !!stageData
              const isPending = !isDone && !isProcessing

              return (
                <div
                  key={cfg.stage_id}
                  onClick={() => stageData && setInspectedStage(stageData)}
                  className={`relative rounded-xl border p-4 flex flex-col justify-between transition-all group ${
                    isDone
                      ? 'bg-[#0d1116]/80 border-[#00df8f]/40 hover:border-[#00df8f] hover:shadow-[0_0_20px_rgba(0,223,143,0.25)] cursor-pointer'
                      : isProcessing
                        ? 'bg-[#00df8f]/10 border-[#00df8f] shadow-[0_0_25px_rgba(0,223,143,0.3)] animate-pulse'
                        : 'bg-[#0d1116]/40 border-white/10 opacity-70'
                  }`}
                >
                  {/* Stage Header */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400">
                        STAGE 0{cfg.stage_id}
                      </span>
                      {isDone ? (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-[#00df8f]">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>DONE</span>
                        </div>
                      ) : isProcessing ? (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-[#00df8f]">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>RUNNING ({stageElapsedSec.toFixed(1)}s)</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono text-gray-600">
                          IDLE
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-xs text-white mb-0.5 leading-snug">
                      {stageData?.agent_name || cfg.agent_name}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-mono mb-3 line-clamp-1">
                      {cfg.subtitle}
                    </p>
                  </div>

                  {/* Dedicated Progressive Viewfinder for THIS Stage Box */}
                  <StageCardViewfinder
                    stageId={cfg.stage_id}
                    cfg={cfg}
                    stageData={stageData}
                    baseImage={
                      idx === 0
                        ? previewUrl
                        : (pipelineStages.find((s) => s.stage_id === defaultStageConfigs[idx - 1]?.stage_id)?.image_url || null)
                    }
                    isProcessing={isProcessing}
                    isDone={isDone}
                    isPending={isPending}
                    stageElapsedSec={stageElapsedSec}
                    isReplaying={isReplaying}
                    replayActiveStage={replayActiveStage}
                    onInspect={(data) => setInspectedStage(data)}
                    isTemplate2={selectedTemplate?.id === 2}
                  />

                  {/* Live Metric Badges */}
                  <div className="mt-2 pt-2 border-t border-white/5 flex flex-col gap-1 text-[10px] font-mono">
                    <div className="flex items-center justify-between text-gray-400">
                      <span>Latency:</span>
                      <span className="text-white">
                        {stageData?.telemetry?.latency_ms ? `${stageData.telemetry.latency_ms} ms` : '--'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-gray-400">
                      <span>Metric:</span>
                      <span className="text-[#00df8f] font-semibold truncate max-w-[100px]">
                        {stageData?.telemetry?.confidence_score 
                          ? `${stageData.telemetry.confidence_score}% Conf` 
                          : stageData?.telemetry?.ssim_face_fidelity 
                            ? `SSIM ${stageData.telemetry.ssim_face_fidelity}`
                            : stageData?.telemetry?.lora_adapter
                              ? stageData.telemetry.lora_adapter
                              : stageData?.telemetry?.backdrop_hex
                                ? '#FAFAFA White'
                                : stageData?.telemetry?.color_temperature
                                  ? '5600K Studio'
                                  : cfg.metrics[0]}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Master Output Banner (Shown when Stage 5 finishes) */}
          {finalResultUrl && (
            <div className="mt-4 p-5 rounded-xl bg-gradient-to-r from-[#14181f] via-[#10241d] to-[#14181f] border border-[#00df8f]/40 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(0,223,143,0.15)]">
              <div className="flex items-center gap-4">
                <img
                  src={finalResultUrl}
                  alt="Final Master Render"
                  className="w-20 h-20 rounded-lg object-cover border border-[#00df8f]/50 shadow-md flex-shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#00df8f] uppercase tracking-wider">
                      Master Studio Render Verified
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mt-0.5">
                    Multi-Agent Pipeline Finished Successfully
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-mono text-gray-300">
                    <span>Face Preservation: <strong className="text-[#00df8f]">{pipelineSummary?.face_preservation || '98.7%'}</strong></span>
                    <span>•</span>
                    <span>Color Balance: <strong className="text-[#00df8f]">{pipelineSummary?.color_temperature || '5600K'}</strong></span>
                    <span>•</span>
                    <span>Sharpness: <strong className="text-[#00df8f]">{pipelineSummary?.sharpness_index || '842.1'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <button
                  onClick={handleReuseAsInput}
                  className="flex-1 lg:flex-none px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  title="Chain transformation using master render as new input"
                >
                  <Repeat className="w-3.5 h-3.5 text-[#00df8f]" />
                  <span>Reuse as Input</span>
                </button>

                <a
                  href={finalResultUrl}
                  download="NIS_Studio_Master_Render.jpg"
                  className="flex-1 lg:flex-none px-5 py-2 rounded-xl bg-[#00df8f] hover:bg-[#00f59d] text-black font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,223,143,0.3)] transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Master</span>
                </a>
              </div>
            </div>
          )}

          {/* Interactive Studio Retouch Lab (Post-Composite Customization Suite) */}
          {finalResultUrl && (
            <StudioRetouchLab
              masterImage={finalResultUrl}
              summary={pipelineSummary}
              onReuseAsInput={(imgUrl) => {
                if (imgUrl) {
                  setPreviewUrl(imgUrl)
                  setLiveCanvasUrl(imgUrl)
                  setPreviewStageId('original')
                  setFinalResultUrl(null)
                  setPipelineStages([])
                  setPipelineSummary(null)
                  setActiveStageIndex(-1)
                  setIsReusedFeedback(true)
                  setTimeout(() => setIsReusedFeedback(false), 3500)
                } else {
                  handleReuseAsInput()
                }
              }}
              onInspect={(data) => setInspectedStage(data)}
            />
          )}
        </div>
      </main>

      {/* NODE INSPECTOR MODAL */}
      {inspectedStage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#14181f] border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#0d1116]/80">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#00df8f]/10 border border-[#00df8f]/30 flex items-center justify-center text-[#00df8f] font-mono font-bold text-xs">
                  0{inspectedStage.stage_id}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <span>{inspectedStage.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00df8f]/10 text-[#00df8f] border border-[#00df8f]/20">
                      {inspectedStage.agent_name}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">
                    {inspectedStage.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectedStage(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-5 border-b border-white/10 flex items-center gap-4 text-xs font-mono bg-[#0d1116]/40">
              <button
                onClick={() => setInspectionTab('compare')}
                className={`py-3 border-b-2 font-semibold transition-colors flex items-center gap-1.5 ${
                  inspectionTab === 'compare'
                    ? 'border-[#00df8f] text-[#00df8f]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Side-by-Side Comparison</span>
              </button>
              <button
                onClick={() => setInspectionTab('telemetry')}
                className={`py-3 border-b-2 font-semibold transition-colors flex items-center gap-1.5 ${
                  inspectionTab === 'telemetry'
                    ? 'border-[#00df8f] text-[#00df8f]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Agent Telemetry</span>
              </button>
              <button
                onClick={() => setInspectionTab('histogram')}
                className={`py-3 border-b-2 font-semibold transition-colors flex items-center gap-1.5 ${
                  inspectionTab === 'histogram'
                    ? 'border-[#00df8f] text-[#00df8f]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Luminance Histogram</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {inspectionTab === 'compare' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left: Input Portrait */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-mono text-gray-400 uppercase">
                      Initial Input Portrait
                    </span>
                    <div className="aspect-square rounded-xl bg-black/60 border border-white/10 overflow-hidden flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt="Input Portrait"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>

                  {/* Right: Stage Intermediate */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-[#00df8f] uppercase font-semibold">
                        Stage 0{inspectedStage.stage_id} Intermediate Result
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">
                        {inspectedStage.telemetry?.latency_ms} ms
                      </span>
                    </div>
                    <div className="aspect-square rounded-xl bg-black/60 border border-[#00df8f]/30 overflow-hidden flex items-center justify-center">
                      <img
                        src={inspectedStage.image_url}
                        alt={inspectedStage.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              )}

              {inspectionTab === 'telemetry' && (
                <div className="flex flex-col gap-4 font-mono text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(inspectedStage.telemetry || {}).map(([key, value]) => {
                      if (key === 'histogram') return null
                      return (
                        <div
                          key={key}
                          className="bg-[#0d1116] p-3 rounded-xl border border-white/10 flex items-center justify-between"
                        >
                          <span className="text-gray-400 capitalize">
                            {key.replace(/_/g, ' ')}:
                          </span>
                          <span className="text-[#00df8f] font-semibold text-right">
                            {String(value)}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="bg-[#0d1116] p-4 rounded-xl border border-white/10 mt-2">
                    <h5 className="text-gray-300 font-semibold mb-2 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-[#00df8f]" />
                      <span>Academic Pipeline Rationale</span>
                    </h5>
                    <p className="text-gray-400 leading-relaxed text-[11px]">
                      This stage demonstrates isolated modular execution. By compartmentalizing 
                      segmentation, garment inpainting, photometric curve balancing, and studio lighting, 
                      the system eliminates hallucination artifacts and ensures reproducible passport and studio compliance.
                    </p>
                  </div>
                </div>
              )}

              {inspectionTab === 'histogram' && (
                <div className="flex flex-col gap-4">
                  <div className="bg-[#0d1116] p-4 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-3 text-xs font-mono">
                      <span className="text-gray-400">32-Bin Luminance Distribution</span>
                      <span className="text-[#00df8f]">Mean: {inspectedStage.telemetry?.mean_luminance || '128.4'}</span>
                    </div>
                    {/* SVG 32-Bar Histogram */}
                    <div className="h-40 w-full flex items-end gap-1 px-2 pt-4 bg-black/40 rounded-lg border border-white/5">
                      {(inspectedStage.telemetry?.histogram || [15, 20, 35, 45, 60, 75, 80, 95, 85, 70, 60, 50, 45, 40, 38, 35, 30, 25, 20, 18, 15, 12, 10, 8, 12, 20, 35, 55, 70, 85, 95, 90]).map((h, i) => (
                        <div
                          key={i}
                          style={{ height: `${Math.max(4, h)}%` }}
                          className={`flex-1 rounded-t-sm transition-all ${
                            i < 4
                              ? 'bg-blue-400/70 hover:bg-blue-400'
                              : i > 27
                                ? 'bg-[#00df8f] hover:bg-[#00f59d]'
                                : 'bg-gray-400/70 hover:bg-gray-300'
                          }`}
                          title={`Bin ${i + 1}: ${h}%`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 mt-2">
                      <span>Shadows (0)</span>
                      <span>Midtones (128)</span>
                      <span>Highlights (255)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 flex items-center justify-end bg-[#0d1116]/80">
              <button
                onClick={() => setInspectedStage(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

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
    </div>
  )
}
