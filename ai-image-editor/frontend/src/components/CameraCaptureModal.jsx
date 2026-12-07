import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  Camera,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Timer,
  Upload,
  SwitchCamera,
  Eye,
  EyeOff
} from 'lucide-react'

export default function CameraCaptureModal({
  isOpen,
  onClose,
  onCapture,
  onFallbackToFileUpload
}) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const [streamActive, setStreamActive] = useState(false)
  const [capturedBlob, setCapturedBlob] = useState(null)
  const [capturedDataUrl, setCapturedDataUrl] = useState(null)
  const [error, setError] = useState(null)
  const [facingMode, setFacingMode] = useState('user') // 'user' or 'environment'
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false)
  const [countdownSeconds, setCountdownSeconds] = useState(0)
  const [timerEnabled, setTimerEnabled] = useState(true) // 3-second countdown by default
  const [showGuide, setShowGuide] = useState(true)
  const [isFlashing, setIsFlashing] = useState(false)

  // Stop active camera stream tracks
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setStreamActive(false)
  }, [])

  // Start webcam stream
  const startStream = useCallback(async (facing = facingMode) => {
    stopStream()
    setError(null)
    setCapturedBlob(null)
    setCapturedDataUrl(null)

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Live camera capture is not supported on this browser or requires a secure (HTTPS or localhost) connection.')
      return
    }

    try {
      // Check for available video input devices
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter((d) => d.kind === 'videoinput')
      setHasMultipleCameras(videoDevices.length > 1)

      const constraints = {
        video: {
          facingMode: facing,
          width: { ideal: 1920, min: 1280 },
          height: { ideal: 1080, min: 720 },
          aspectRatio: { ideal: 4 / 3 }
        },
        audio: false
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch((err) => {
            console.warn('Auto-play was blocked or failed:', err)
          })
          setStreamActive(true)
        }
      }
    } catch (err) {
      console.error('Camera access error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission was denied. Please allow camera access in your browser settings to take your studio photo.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera device detected on this system. Please connect a webcam or upload a photo instead.')
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Your webcam is currently being used by another application. Please close other camera apps and try again.')
      } else {
        setError(`Unable to access camera: ${err.message || 'Unknown error'}`)
      }
    }
  }, [facingMode, stopStream])

  // Mount/Unmount stream management
  useEffect(() => {
    if (isOpen) {
      startStream(facingMode)
    } else {
      stopStream()
      setCapturedBlob(null)
      setCapturedDataUrl(null)
      setError(null)
      setCountdownSeconds(0)
    }
    return () => {
      stopStream()
    }
  }, [isOpen, facingMode, startStream, stopStream])

  // Handle camera switch (front/rear)
  const handleToggleCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(nextMode)
    startStream(nextMode)
  }

  // Snap the photo from the video feed onto off-screen canvas
  const executeSnap = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const vWidth = video.videoWidth || 1280
    const vHeight = video.videoHeight || 960

    // Crop to 4:5 studio portrait ratio centered on video feed
    const targetAspect = 4 / 5
    let cropWidth = vWidth
    let cropHeight = vWidth / targetAspect

    if (cropHeight > vHeight) {
      cropHeight = vHeight
      cropWidth = vHeight * targetAspect
    }

    const startX = (vWidth - cropWidth) / 2
    const startY = (vHeight - cropHeight) / 2

    canvas.width = cropWidth
    canvas.height = cropHeight

    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Mirror horizontal if using front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }

    ctx.drawImage(
      video,
      startX,
      startY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    )

    // Visual screen flash
    setIsFlashing(true)
    setTimeout(() => setIsFlashing(false), 160)

    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95)
        setCapturedBlob(blob)
        setCapturedDataUrl(dataUrl)
        stopStream()
      },
      'image/jpeg',
      0.95
    )
  }

  // Shutter action (triggers countdown or instant snap)
  const handleShutterClick = () => {
    if (countdownSeconds > 0) return

    if (!timerEnabled) {
      executeSnap()
      return
    }

    setCountdownSeconds(3)
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          executeSnap()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // Retake photo: discard snapshot and re-start live stream
  const handleRetake = () => {
    setCapturedBlob(null)
    setCapturedDataUrl(null)
    startStream(facingMode)
  }

  // Confirm photo: convert blob to File object and pass to parent
  const handleConfirm = () => {
    if (!capturedBlob) return
    const file = new File(
      [capturedBlob],
      `studio_portrait_${Date.now()}.jpg`,
      { type: 'image/jpeg' }
    )
    onCapture(file, capturedDataUrl)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-fade-in overflow-hidden">
      
      {/* Dynamic Sizing Container: Never exceeds viewport height on laptops or mobile */}
      <div className="relative w-full max-w-lg md:max-w-xl max-h-[92vh] sm:max-h-[88vh] bg-[#0d1116] border border-white/15 rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_0_60px_rgba(0,223,143,0.15)] flex flex-col my-auto">
        
        {/* Header Bar - Fixed height */}
        <div className="flex-shrink-0 px-4 py-3 sm:px-5 sm:py-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#00df8f]/10 border border-[#00df8f]/30 flex items-center justify-center text-[#00df8f]">
              <Camera size={16} />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-display font-bold text-white tracking-wide">
                Live Studio Camera
              </h3>
              <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono">
                {capturedDataUrl ? 'Review Captured Portrait' : 'Align face inside the studio guide'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close camera"
          >
            <X size={18} />
          </button>
        </div>

        {/* Viewfinder Area: Flexibly scales to fit available height without overflowing */}
        <div className="relative flex-1 min-h-0 bg-black flex items-center justify-center overflow-hidden select-none p-1 sm:p-2">
          
          {/* Centered 4:5 Aspect Ratio Viewport */}
          <div className="relative h-full aspect-[4/5] max-w-full max-h-full rounded-xl sm:rounded-2xl overflow-hidden bg-black flex items-center justify-center shadow-inner">
            
            {/* Flash Effect on Snap */}
            {isFlashing && (
              <div className="absolute inset-0 bg-white z-40 animate-pulse pointer-events-none" />
            )}

            {/* Hidden Off-Screen Canvas for Image Extraction */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Live Video Feed */}
            {!capturedDataUrl && !error && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                }`}
              />
            )}

            {/* Captured Freeze-Frame Preview */}
            {capturedDataUrl && (
              <img
                src={capturedDataUrl}
                alt="Captured Portrait"
                className="w-full h-full object-cover"
              />
            )}

            {/* Oval Head & Shoulder Alignment Guide Overlay */}
            {!capturedDataUrl && !error && showGuide && streamActive && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 400 500"
                  className="w-full h-full max-h-[85%] text-[#00df8f]/60 drop-shadow-[0_0_8px_rgba(0,223,143,0.4)]"
                  fill="none"
                >
                  {/* Outer Head Oval */}
                  <ellipse
                    cx="200"
                    cy="195"
                    rx="75"
                    ry="105"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  {/* Horizontal Eye Level Guideline */}
                  <line
                    x1="140"
                    y1="190"
                    x2="260"
                    y2="190"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    opacity="0.7"
                  />
                  <text
                    x="200"
                    y="180"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="10"
                    fontFamily="monospace"
                    opacity="0.8"
                  >
                    EYE LEVEL
                  </text>

                  {/* Shoulder Contours */}
                  <path
                    d="M 125 300 C 120 340, 60 380, 20 440 L 380 440 C 340 380, 280 340, 275 300 Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    opacity="0.6"
                  />
                  {/* Chin Center Notch */}
                  <line
                    x1="200"
                    y1="290"
                    x2="200"
                    y2="310"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.7"
                  />
                </svg>

                <div className="absolute bottom-3 px-3 py-1 bg-black/65 backdrop-blur-md rounded-full border border-white/10 text-[10px] sm:text-[11px] font-mono text-gray-300">
                  Position eyes along the dashed line
                </div>
              </div>
            )}

            {/* Visual Countdown Numbers */}
            {countdownSeconds > 0 && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#00df8f] text-[#0d1116] flex items-center justify-center font-display text-4xl sm:text-5xl font-extrabold shadow-[0_0_50px_rgba(0,223,143,0.8)] animate-ping">
                  {countdownSeconds}
                </div>
              </div>
            )}

            {/* Viewfinder Controls Toolbar (Top Right Overlay) */}
            {!capturedDataUrl && !error && streamActive && (
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-20">
                {/* Toggle Guideline Overlay */}
                <button
                  type="button"
                  onClick={() => setShowGuide((prev) => !prev)}
                  className={`p-1.5 sm:p-2 rounded-xl backdrop-blur-md border text-xs transition-colors ${
                    showGuide
                      ? 'bg-[#00df8f]/20 border-[#00df8f]/50 text-[#00df8f]'
                      : 'bg-black/50 border-white/15 text-gray-400 hover:text-white'
                  }`}
                  title={showGuide ? 'Hide Silhouette Guide' : 'Show Silhouette Guide'}
                >
                  {showGuide ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>

                {/* 3s Timer Toggle */}
                <button
                  type="button"
                  onClick={() => setTimerEnabled((prev) => !prev)}
                  className={`p-1.5 sm:p-2 rounded-xl backdrop-blur-md border text-xs font-mono flex items-center gap-1 transition-colors ${
                    timerEnabled
                      ? 'bg-[#00df8f]/20 border-[#00df8f]/50 text-[#00df8f]'
                      : 'bg-black/50 border-white/15 text-gray-400 hover:text-white'
                  }`}
                  title={timerEnabled ? '3s Timer Enabled' : 'Instant Shutter'}
                >
                  <Timer size={14} />
                  <span className="text-[10px] font-bold">{timerEnabled ? '3s' : '0s'}</span>
                </button>

                {/* Multi-Camera Switch */}
                {hasMultipleCameras && (
                  <button
                    type="button"
                    onClick={handleToggleCamera}
                    className="p-1.5 sm:p-2 rounded-xl bg-black/50 border border-white/15 text-gray-300 hover:text-white hover:bg-black/70 backdrop-blur-md transition-colors"
                    title="Switch Camera (Front / Rear)"
                  >
                    <SwitchCamera size={14} />
                  </button>
                )}
              </div>
            )}

            {/* Error / Permission Denied State */}
            {error && (
              <div className="p-6 text-center max-w-sm flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <AlertCircle size={24} />
                </div>
                <h4 className="text-white text-sm font-semibold">Camera Access Required</h4>
                <p className="text-gray-400 text-xs leading-relaxed">{error}</p>
                
                <div className="flex items-center gap-2 mt-2 w-full">
                  <button
                    type="button"
                    onClick={() => startStream(facingMode)}
                    className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-mono font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw size={13} /> Try Again
                  </button>
                  {onFallbackToFileUpload && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onFallbackToFileUpload()
                      }}
                      className="flex-1 py-2 px-3 bg-[#00df8f] hover:bg-[#00f59f] text-[#0d1116] rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Upload size={13} /> Upload File
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Control Bar - Perfectly Centered Shutter Button */}
        <div className="flex-shrink-0 px-4 py-3 sm:py-3.5 border-t border-white/10 bg-white/[0.02]">
          {!capturedDataUrl ? (
            /* Live Capture Trigger Bar */
            <div className="relative w-full flex items-center justify-between min-h-[58px] sm:min-h-[66px]">
              
              {/* Left Column: Responsive Status Chips */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2 max-w-[32%] z-10">
                <span className="text-[10px] sm:text-[11px] font-mono text-gray-300 bg-white/5 px-2 py-0.5 rounded-md border border-white/10 truncate">
                  4:5 Studio
                </span>
                <span className={`text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded-md border truncate ${
                  timerEnabled
                    ? 'text-[#00df8f] bg-[#00df8f]/10 border-[#00df8f]/30 font-semibold'
                    : 'text-gray-400 bg-white/5 border-white/10'
                }`}>
                  {timerEnabled ? '3s Timer' : 'Instant'}
                </span>
              </div>

              {/* Center: Absolute Mathematically Centered Shutter Button */}
              <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center z-20">
                <button
                  type="button"
                  disabled={!streamActive || countdownSeconds > 0}
                  onClick={handleShutterClick}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all ${
                    !streamActive || countdownSeconds > 0
                      ? 'opacity-40 cursor-not-allowed bg-white/10'
                      : 'bg-[#00df8f] hover:bg-[#00f59f] hover:scale-105 active:scale-95 shadow-[0_0_28px_rgba(0,223,143,0.45)] cursor-pointer'
                  }`}
                  title="Capture Photo"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[#0d1116] flex items-center justify-center">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#0d1116]" />
                  </div>
                </button>
              </div>

              {/* Right Column: Cancel Button */}
              <div className="flex items-center justify-end max-w-[32%] z-10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
              </div>

            </div>
          ) : (
            /* Review Confirmation Bar */
            <div className="w-full flex items-center justify-center sm:justify-between gap-3 min-h-[58px] sm:min-h-[66px]">
              <button
                type="button"
                onClick={handleRetake}
                className="flex-1 sm:flex-initial py-2.5 px-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white text-xs font-mono font-medium transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={13} /> Retake
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 sm:flex-initial py-2.5 px-6 rounded-xl bg-[#00df8f] hover:bg-[#00f59f] text-[#0d1116] text-xs font-mono font-bold transition-all shadow-[0_0_20px_rgba(0,223,143,0.3)] hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={15} /> Use Photo
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
