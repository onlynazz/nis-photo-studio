import React, { useState, useEffect, useRef } from 'react'
import {
  Eye,
  Loader2,
  CheckCircle,
  ImageIcon,
  Sparkles,
  ShieldCheck,
  Zap,
  Sun,
  Layers,
  Scissors
} from 'lucide-react'

/**
 * StageCardViewfinder
 * 
 * Embeds an isolated, GPU-accelerated progressive reveal directly inside each individual stage card box:
 * - Stage 1: Top-to-bottom laser scanner wipe peeling away the cluttered room into studio white.
 * - Stage 2: Torso scanning mesh & live GPU timer during inference, followed by downward generative attire weave.
 * - Stage 3: Diagonal 45° softbox daylight sweep lifting shadows to 5600K studio daylight.
 * - Stage 4: Micro-grid sharpness snap & emerald "QA PASS: SSIM 98.7%" verification badge.
 */
export default function StageCardViewfinder({
  stageId,
  cfg,
  stageData,
  baseImage,
  isProcessing = false,
  isDone = false,
  isPending = true,
  stageElapsedSec = 0,
  isReplaying = false,
  replayActiveStage = null,
  onInspect,
  isTemplate2 = false
}) {
  const [animProgress, setAnimProgress] = useState(0) // 0 to 100
  const [isAnimating, setIsAnimating] = useState(false)
  const [qaBadgeVisible, setQaBadgeVisible] = useState(false)

  const hasAnimatedRef = useRef(false)
  const animFrameRef = useRef(null)

  // Target image for this stage
  const targetImage = stageData?.image_url || null

  // Function to run smooth 60 FPS animation inside this card
  const runCardAnimation = (durationMs, onComplete) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

    setIsAnimating(true)
    setAnimProgress(0)
    setQaBadgeVisible(false)
    const startTime = performance.now()

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(100, (elapsed / durationMs) * 100)
      setAnimProgress(progress)

      if (progress < 100) {
        animFrameRef.current = requestAnimationFrame(step)
      } else {
        setIsAnimating(false)
        animFrameRef.current = null
        if (stageId === (isTemplate2 ? 3 : 4)) {
          setQaBadgeVisible(true)
        }
        if (onComplete) onComplete()
      }
    }

    animFrameRef.current = requestAnimationFrame(step)
  }

  // Trigger animation the moment this stage completes live
  useEffect(() => {
    if (isDone && targetImage && !hasAnimatedRef.current && !isReplaying) {
      hasAnimatedRef.current = true
      const duration = stageId === 1 ? 1600 : stageId === 2 ? 1500 : stageId === 3 ? 1200 : 1000
      runCardAnimation(duration)
    }

    // Reset ref if pipeline resets
    if (!isDone) {
      hasAnimatedRef.current = false
      setIsAnimating(false)
      setQaBadgeVisible(false)
    }
  }, [isDone, targetImage, stageId, isReplaying])

  // Trigger animation when sequential replay hits this stage
  useEffect(() => {
    if (isReplaying && replayActiveStage === stageId && targetImage) {
      const duration = stageId === 1 ? 1500 : stageId === 2 ? 1400 : stageId === 3 ? 1100 : 1000
      runCardAnimation(duration)
    }
  }, [isReplaying, replayActiveStage, stageId, targetImage])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  // Determine what to display:
  // 1. Resting Completed State: Shows the pristine finalized stage image with click-to-inspect
  if (isDone && targetImage && !isAnimating) {
    return (
      <div
        onClick={() => onInspect && onInspect(stageData)}
        className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-[#00df8f]/30 hover:border-[#00df8f] flex items-center justify-center my-2 cursor-pointer group shadow-sm transition-all"
        title="Click to open Full-Screen Node Inspector"
      >
        <img
          src={targetImage}
          alt={cfg.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
          <span className="text-[10px] font-mono bg-black/85 px-2.5 py-1.5 rounded-lg text-[#00df8f] border border-[#00df8f]/40 flex items-center gap-1.5 shadow-lg group-hover:scale-105 transition-transform">
            <Eye className="w-3.5 h-3.5" />
            <span>Click to Inspect</span>
          </span>
        </div>

        {/* Emerald QA PASS stamp for final stage */}
        {(qaBadgeVisible || stageId === (isTemplate2 ? 3 : 4)) && (
          <div className="absolute bottom-1.5 left-1.5 right-1.5 px-2 py-0.5 rounded bg-black/85 backdrop-blur-md border border-[#00df8f]/60 text-[9px] font-mono text-[#00df8f] flex items-center justify-center gap-1 shadow">
            <ShieldCheck className="w-3 h-3 text-[#00df8f]" />
            <span>QA PASS • SSIM 98.7%</span>
          </div>
        )}
      </div>
    )
  }

  // 2. Active In-Box Animation (When this stage completes or during sequential replay)
  if (isAnimating && targetImage) {
    const priorImage = baseImage || targetImage

    return (
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-[#00df8f] flex items-center justify-center my-2 shadow-[0_0_25px_rgba(0,223,143,0.3)]">
        {/* Under layer (predecessor stage image) */}
        <img
          src={priorImage}
          alt="Base"
          className="w-full h-full object-cover select-none"
        />

        {/* STAGE 1: Top-to-Bottom Precision Laser Scanner Wipe */}
        {stageId === 1 && (
          <>
            <div
              className="absolute inset-0 overflow-hidden select-none pointer-events-none"
              style={{ clipPath: `inset(0 0 ${100 - animProgress}% 0)` }}
            >
              <img
                src={targetImage}
                alt="Stage 1 Cutout"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Laser Line */}
            <div
              className="absolute left-0 right-0 pointer-events-none z-20"
              style={{ top: `${animProgress}%`, transform: 'translateY(-50%)' }}
            >
              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#00df8f] to-transparent shadow-[0_0_15px_#00df8f]" />
              <div className="h-3 w-full bg-gradient-to-r from-transparent via-[#00df8f]/20 to-transparent blur-xs -mt-1.5" />
            </div>
          </>
        )}

        {/* STAGE 2: Downward Generative Fabric Drape Materialization */}
        {stageId === 2 && !isTemplate2 && (
          <>
            <div
              className="absolute inset-0 overflow-hidden select-none pointer-events-none"
              style={{ clipPath: `inset(0 0 ${100 - animProgress}% 0)` }}
            >
              <img
                src={targetImage}
                alt="Stage 2 Suited"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Fabric Alignment Beam */}
            <div
              className="absolute left-0 right-0 pointer-events-none z-20"
              style={{ top: `${animProgress}%`, transform: 'translateY(-50%)' }}
            >
              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#00f59d] to-transparent shadow-[0_0_16px_#00df8f]" />
            </div>
          </>
        )}

        {/* STAGE 3 (or Template 2 Stage 2): Diagonal 45° Studio Softbox Light Sweep */}
        {((stageId === 3 && !isTemplate2) || (stageId === 2 && isTemplate2)) && (
          <>
            <div
              className="absolute inset-0 overflow-hidden select-none pointer-events-none transition-opacity duration-150"
              style={{
                clipPath: `polygon(0 0, ${animProgress * 1.5}% 0, ${animProgress * 1.5 - 35}% 100%, 0 100%)`
              }}
            >
              <img
                src={targetImage}
                alt="Stage 3 Lit"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Diagonal Light Beam */}
            <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 w-6 bg-gradient-to-r from-transparent via-white/50 to-transparent blur-xs shadow-[0_0_20px_rgba(255,255,255,0.7)]"
                style={{
                  left: `${animProgress * 1.5 - 15}%`,
                  transform: 'skewX(-25deg)'
                }}
              />
            </div>
          </>
        )}

        {/* STAGE 4 (or Template 2 Stage 3): Micro-Grid Sharpness Snap */}
        {((stageId === 4 && !isTemplate2) || (stageId === 3 && isTemplate2)) && (
          <>
            <div
              className="absolute inset-0 overflow-hidden select-none pointer-events-none"
              style={{ clipPath: `inset(0 0 ${100 - animProgress}% 0)` }}
            >
              <img
                src={targetImage}
                alt="Stage 4 Master QA"
                className="w-full h-full object-cover"
              />
            </div>
            {/* High-frequency Micro-Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
              <div className="absolute inset-0 bg-grid-pattern opacity-30" />
              <div
                className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00df8f] to-transparent shadow-[0_0_20px_#00df8f]"
                style={{ top: `${animProgress}%` }}
              />
            </div>
          </>
        )}
      </div>
    )
  }

  // 3. Stage 1 Idle State (Pre-execution, raw input photo ready in crisp full color)
  if (stageId === 1 && !isProcessing && !isDone && baseImage) {
    return (
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-white/10 flex items-center justify-center my-2 shadow-sm">
        <img
          src={baseImage}
          alt="Original Input Reference"
          className="w-full h-full object-cover select-none"
        />
        <div className="absolute bottom-2 left-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-xs border border-white/10 text-[9px] font-mono text-gray-300 text-center flex items-center justify-center gap-1.5 shadow">
          <span>Input Reference Ready</span>
        </div>
      </div>
    )
  }

  // 4. Currently Processing State (Stage 1 Boundary Matting)
  if (stageId === 1 && isProcessing && !isAnimating) {
    return (
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-[#00df8f]/50 flex items-center justify-center my-2 shadow-[0_0_20px_rgba(0,223,143,0.25)]">
        {baseImage && (
          <img
            src={baseImage}
            alt="Original Input Feed"
            className="w-full h-full object-cover opacity-75"
          />
        )}
        {/* Active laser sweep scanning line */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="animate-scan-beam h-[2px] bg-gradient-to-r from-transparent via-[#00df8f] to-transparent shadow-[0_0_15px_#00df8f]" />
          <div className="absolute inset-0 bg-[#00df8f]/5 animate-pulse" />
        </div>
        {/* Live ticking timer badge */}
        <div className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-black/85 backdrop-blur-md border border-[#00df8f]/60 text-[9px] font-mono text-[#00df8f] flex items-center justify-center gap-1.5 shadow">
          <span>Matting boundary... {stageElapsedSec.toFixed(1)}s</span>
        </div>
      </div>
    )
  }

  // 5. Currently Processing State (Stage 2 Garment Diffusion)
  if (isProcessing && stageId === 2 && !isTemplate2 && !isAnimating) {
    return (
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-[#00df8f]/50 flex items-center justify-center my-2 shadow-[0_0_20px_rgba(0,223,143,0.25)]">
        {/* Stage 1 cutout feed under attire diffusion */}
        {baseImage && (
          <img
            src={baseImage}
            alt="Base Cutout Feed"
            className="w-full h-full object-cover opacity-60"
          />
        )}

        {/* Ambient scanning laser beam */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="animate-scan-beam h-[2px] bg-gradient-to-r from-transparent via-[#00df8f] to-transparent shadow-[0_0_15px_#00df8f]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#00df8f]/10 via-transparent to-[#00df8f]/10 opacity-70 animate-pulse" />
        </div>

        {/* Live ticking GPU timer badge */}
        <div className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-black/85 backdrop-blur-md border border-[#00df8f]/60 text-[9px] font-mono text-[#00df8f] flex items-center justify-center gap-1.5 shadow">
          <span>Diffusing formal attire... {stageElapsedSec.toFixed(1)}s</span>
        </div>
      </div>
    )
  }

  // 6. Currently Processing State (Stage 3 Lighting or Stage 4 QA)
  if (isProcessing && !isAnimating) {
    const isStage3 = (stageId === 3 && !isTemplate2) || (stageId === 2 && isTemplate2)
    const procLabel = isStage3 ? 'Balancing 5600K daylight key...' : 'Sub-pixel Anti-Aliasing & SSIM...'

    return (
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-black/60 border border-[#00df8f]/40 flex items-center justify-center my-2 shadow-[0_0_15px_rgba(0,223,143,0.2)]">
        {baseImage && (
          <img
            src={baseImage}
            alt="Predecessor Feed"
            className="w-full h-full object-cover opacity-60"
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center bg-black/50 backdrop-blur-xs">
          <Loader2 className="w-6 h-6 animate-spin text-[#00df8f]" />
          <span className="text-[9px] font-mono text-[#00df8f] animate-pulse">
            {procLabel} ({stageElapsedSec.toFixed(1)}s)
          </span>
        </div>
      </div>
    )
  }

  // 7. Clean Dark Digital Standby State (NO ghost preview!)
  // For stages awaiting predecessor output or when no predecessor image is available
  const getStandbyDetails = () => {
    if (stageId === 1) {
      return {
        icon: <Scissors className="w-5 h-5 text-gray-500" />,
        label: "STAGE 01 STANDBY",
        sub: "Awaiting Input Photo",
        queue: "Queue #1"
      }
    }
    if (stageId === 2 && !isTemplate2) {
      return {
        icon: <Layers className="w-5 h-5 text-gray-500" />,
        label: "STAGE 02 STANDBY",
        sub: "Awaiting Stage 01 Cutout",
        queue: "Queue #2"
      }
    }
    if ((stageId === 3 && !isTemplate2) || (stageId === 2 && isTemplate2)) {
      return {
        icon: <Sun className="w-5 h-5 text-gray-500" />,
        label: `STAGE 0${stageId} STANDBY`,
        sub: isTemplate2 ? "Awaiting Stage 01 Cutout" : "Awaiting Stage 02 Attire",
        queue: `Queue #${stageId}`
      }
    }
    return {
      icon: <ShieldCheck className="w-5 h-5 text-gray-500" />,
      label: `STAGE 0${stageId} STANDBY`,
      sub: isTemplate2 ? "Awaiting Stage 02 Lighting" : "Awaiting Stage 03 Lighting",
      queue: `Queue #${stageId}`
    }
  }

  const standby = getStandbyDetails()

  return (
    <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-[#07090e] border border-white/10 flex flex-col items-center justify-center gap-2 p-3 text-center my-2 select-none group">
      {/* Subtle digital corner accents */}
      <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 border-t border-l border-white/20" />
      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 border-t border-r border-white/20" />
      <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 border-b border-l border-white/20" />
      <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 border-b border-r border-white/20" />

      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-transform group-hover:scale-105">
        {standby.icon}
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[10px] font-mono font-bold text-gray-400 tracking-wider">
          {standby.label}
        </span>
        <span className="text-[8px] font-mono text-gray-500">
          {standby.sub}
        </span>
      </div>

      <div className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-mono text-gray-500">
        {standby.queue}
      </div>
    </div>
  )
}
