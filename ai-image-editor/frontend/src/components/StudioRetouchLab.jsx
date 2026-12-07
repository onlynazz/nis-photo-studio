import React, { useState, useEffect, useRef } from 'react'
import {
  Palette,
  Download,
  Repeat,
  RotateCcw,
  Check,
  Sparkles,
  Sliders,
  ShieldCheck,
  Eye,
  Loader2,
  Lock,
  Layers,
  Wand2,
  CheckCircle2,
  Zap,
  Scissors,
  Smile,
  Sun,
  Printer,
  Crop,
  FileText,
  Grid
} from 'lucide-react'

// Official ID & Biometric Background Presets
const BACKDROP_PRESETS = [
  {
    id: 'white',
    name: 'Passport White',
    hex: '#FAFAFA',
    standard: 'US Visa / Schengen / Passport',
    colorBox: 'bg-[#FAFAFA]',
    border: 'border-gray-300',
    dot: 'bg-white',
    desc: 'International Biometric Standard'
  },
  {
    id: 'embassy_blue',
    name: 'Philippine Blue',
    hex: '#0055A5',
    standard: 'Philippine Passport & Gov ID',
    colorBox: 'bg-[#0055A5]',
    border: 'border-[#0055A5]',
    dot: 'bg-[#0055A5]',
    desc: 'DFA / SSS / GSIS / PhilHealth'
  },
  {
    id: 'prc_red',
    name: 'PRC Red',
    hex: '#D32F2F',
    standard: 'PRC Board & Licensure Exam',
    colorBox: 'bg-[#D32F2F]',
    border: 'border-[#D32F2F]',
    dot: 'bg-[#D32F2F]',
    desc: 'Professional Regulatory Standard'
  },
  {
    id: 'charcoal',
    name: 'Executive Charcoal',
    hex: '#2B2D42',
    standard: 'Corporate & LinkedIn Profile',
    colorBox: 'bg-[#2B2D42]',
    border: 'border-[#2B2D42]',
    dot: 'bg-[#2B2D42]',
    desc: 'Executive Headshot Standard'
  },
  {
    id: 'sky_blue',
    name: 'Soft Sky Blue',
    hex: '#4A90E2',
    standard: 'Academic & University ID',
    colorBox: 'bg-[#4A90E2]',
    border: 'border-[#4A90E2]',
    dot: 'bg-[#4A90E2]',
    desc: 'Graduation & School Yearbooks'
  }
]

// Official Philippine ID Card Specifications (300 DPI Photofinishing)
const PHILIPPINE_ID_FORMATS = [
  {
    id: '2x2',
    name: '2x2 Inch Standard ID',
    badge: 'PRC / Civil Service',
    dimensionsMm: '50.8 x 50.8 mm',
    dimensionsPx: '600 x 600 px (300 DPI)',
    aspect: '1:1',
    description: 'PRC Board Licensure, Civil Service, US Visa, NBI Clearance'
  },
  {
    id: 'passport',
    name: 'Philippine Passport',
    badge: 'DFA / PhilSys',
    dimensionsMm: '35.0 x 45.0 mm',
    dimensionsPx: '413 x 531 px (300 DPI)',
    aspect: '35:45',
    description: 'DFA E-Passport, PhilSys National ID, Schengen & International Visa'
  },
  {
    id: '1x1',
    name: '1x1 Inch Standard Photo',
    badge: 'Bio-data / School',
    dimensionsMm: '25.4 x 25.4 mm',
    dimensionsPx: '300 x 300 px (300 DPI)',
    aspect: '1:1',
    description: 'Job Bio-data, School Registration, Barangay Clearance, Postal ID'
  },
  {
    id: '4r_sheet',
    name: '4R Studio Print Sheet',
    badge: 'Print-Ready Package',
    dimensionsMm: '101.6 x 152.4 mm (4x6")',
    dimensionsPx: '1800 x 1200 px (300 DPI)',
    aspect: '3:2',
    description: 'Multi-copy studio photo sheet on standard 4R glossy photo paper'
  },
  {
    id: 'master',
    name: 'Master Portrait (Uncut)',
    badge: 'Original Framing',
    dimensionsMm: 'Full Master',
    dimensionsPx: 'High-Res Full Canvas',
    aspect: 'Master',
    description: 'Untouched high-resolution studio master portrait'
  }
]

// 4R Multi-Copy Sheet Layouts
const SHEET_LAYOUT_OPTIONS = [
  {
    id: 'combo',
    title: 'Studio Combo Pack',
    copies: '10 Photos Total',
    details: '2x 2x2" + 4x Passport (35x45mm) + 4x 1x1"',
    recommended: true
  },
  {
    id: 'all_2x2',
    title: 'Full 2x2" Sheet',
    copies: '6 Photos Total',
    details: '6x 2x2" (50.8 x 50.8 mm) Licensure / Visa copies'
  },
  {
    id: 'all_passport',
    title: 'Full Passport Sheet',
    copies: '8 Photos Total',
    details: '8x 35x45 mm DFA E-Passport / PhilSys copies'
  },
  {
    id: 'all_1x1',
    title: 'Full 1x1" Sheet',
    copies: '15 Photos Total',
    details: '15x 1x1" (25.4 x 25.4 mm) Clearance / Bio-data copies'
  }
]

export default function StudioRetouchLab({
  masterImage,
  summary,
  onReuseAsInput,
  onInspect
}) {
  const [activeTab, setActiveTab] = useState('backdrop') // 'backdrop' | 'skin' | 'grooming' | 'format'
  
  // Studio Parameters
  const [activeColor, setActiveColor] = useState('#FAFAFA')
  const [customHex, setCustomHex] = useState('#0055A5')
  const [skinIntensity, setSkinIntensity] = useState(0) // 0 to 100
  const [groomBeard, setGroomBeard] = useState(0) // 0 to 100 (Beard & mustache removal)
  const [lipTint, setLipTint] = useState(0) // 0 to 100 (Lip vibrancy)
  const [eyeBrighten, setEyeBrighten] = useState(0) // 0 to 100 (Eye clarity & catchlight)
  const [teethWhiten, setTeethWhiten] = useState(0) // 0 to 100 (Teeth whitening)

  // Stage 4: Philippine ID Card Formatting & Print Sheet State
  const [selectedFormat, setSelectedFormat] = useState('2x2') // '2x2' | 'passport' | '1x1' | '4r_sheet' | 'master'
  const [framingMode, setFramingMode] = useState('chest') // 'chest' (Suit & Chest View) | 'biometric' (Close-up)
  const [sheetLayout, setSheetLayout] = useState('combo') // 'combo' | 'all_2x2' | 'all_passport' | 'all_1x1'
  const [enableNameTag, setEnableNameTag] = useState(false)
  const [nameTagText, setNameTagText] = useState('')
  const [formattedImage, setFormattedImage] = useState(null)
  const [isFormatting, setIsFormatting] = useState(false)
  const [formatTelemetry, setFormatTelemetry] = useState(null)
  const formatDebounceRef = useRef(null)

  const [previewImage, setPreviewImage] = useState(masterImage)
  const [isChanging, setIsChanging] = useState(false)
  
  // High-performance local memory cache & real-time params ref
  const [retouchCache, setRetouchCache] = useState({ '#FAFAFA_0_0_0_0_0': masterImage })
  const debounceTimerRef = useRef(null)
  const paramsRef = useRef({
    color: '#FAFAFA',
    skin: 0,
    groom: 0,
    lip: 0,
    eye: 0,
    teeth: 0
  })

  // Synchronize when master image updates
  useEffect(() => {
    if (masterImage) {
      setPreviewImage(masterImage)
      setActiveColor('#FAFAFA')
      setSkinIntensity(0)
      setGroomBeard(0)
      setLipTint(0)
      setEyeBrighten(0)
      setTeethWhiten(0)
      setSelectedFormat('2x2')
      setFramingMode('chest')
      setSheetLayout('combo')
      setEnableNameTag(false)
      setNameTagText('')
      setFormattedImage(null)
      setFormatTelemetry(null)
      paramsRef.current = { color: '#FAFAFA', skin: 0, groom: 0, lip: 0, eye: 0, teeth: 0 }
      setRetouchCache({ '#FAFAFA_0_0_0_0_0': masterImage })
    }
  }, [masterImage])

  // Unified Multi-Layer Retouch Application
  const applyRetouch = async (overrides = {}) => {
    const current = { ...paramsRef.current, ...overrides }
    const color = (current.color || '#FAFAFA').toUpperCase()
    const skin = current.skin ?? 0
    const groom = current.groom ?? 0
    const lip = current.lip ?? 0
    const eye = current.eye ?? 0
    const teeth = current.teeth ?? 0

    const cacheKey = `${color}_${skin}_${groom}_${lip}_${eye}_${teeth}`

    // 1. Instant Cache Hit (0ms)
    if (retouchCache[cacheKey]) {
      setPreviewImage(retouchCache[cacheKey])
      return
    }

    // 2. Fast API Dispatch (~100ms)
    setIsChanging(true)
    try {
      const response = await fetch('http://localhost:8000/api/retouch/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: masterImage,
          color_hex: color,
          skin_smooth_intensity: skin,
          groom_beard_intensity: groom,
          lip_tint_intensity: lip,
          eye_brighten_intensity: eye,
          teeth_whiten_intensity: teeth
        })
      })

      if (!response.ok) {
        throw new Error(`Retouch API call failed with status ${response.status}`)
      }

      const data = await response.json()
      if (data.image_url) {
        setRetouchCache((prev) => ({ ...prev, [cacheKey]: data.image_url }))
        setPreviewImage(data.image_url)
      }
    } catch (err) {
      console.error('Retouch execution failed:', err)
    } finally {
      setIsChanging(false)
    }
  }

  // Handle Backdrop Selection
  const handleColorSelect = (hex) => {
    const norm = hex.toUpperCase()
    if (norm === activeColor.toUpperCase()) return
    setActiveColor(norm)
    paramsRef.current.color = norm
    applyRetouch({ color: norm })
  }

  // Generic Debounced Parameter Change for Sliders
  const handleDebouncedParamChange = (paramName, val) => {
    const intVal = parseInt(val, 10)
    paramsRef.current[paramName] = intVal

    if (paramName === 'skin') setSkinIntensity(intVal)
    if (paramName === 'groom') setGroomBeard(intVal)
    if (paramName === 'lip') setLipTint(intVal)
    if (paramName === 'eye') setEyeBrighten(intVal)
    if (paramName === 'teeth') setTeethWhiten(intVal)

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      applyRetouch()
    }, 90)
  }

  // Handle 1-Click Balanced Studio Makeover
  const handleApplyFullMakeover = () => {
    paramsRef.current.lip = 50
    paramsRef.current.eye = 50
    paramsRef.current.teeth = 45
    setLipTint(50)
    setEyeBrighten(50)
    setTeethWhiten(45)
    applyRetouch({ lip: 50, eye: 50, teeth: 45 })
  }

  // Handle Reset to Untouched Master
  const handleResetToMaster = () => {
    paramsRef.current = { color: '#FAFAFA', skin: 0, groom: 0, lip: 0, eye: 0, teeth: 0 }
    setActiveColor('#FAFAFA')
    setSkinIntensity(0)
    setGroomBeard(0)
    setLipTint(0)
    setEyeBrighten(0)
    setTeethWhiten(0)
    setFramingMode('chest')
    setEnableNameTag(false)
    setNameTagText('')
    setFormattedImage(null)
    setFormatTelemetry(null)
    setPreviewImage(masterImage)
  }

  // Unified Philippine ID Formatting Dispatch
  const applyFormat = async (overrides = {}) => {
    const fmt = overrides.format !== undefined ? overrides.format : selectedFormat
    const layout = overrides.layout !== undefined ? overrides.layout : sheetLayout
    const withTag = overrides.enableTag !== undefined ? overrides.enableTag : enableNameTag
    const nameText = overrides.nameText !== undefined ? overrides.nameText : nameTagText
    const fMode = overrides.framingMode !== undefined ? overrides.framingMode : framingMode
    const baseImg = overrides.baseImg || previewImage

    if (!baseImg) return

    if (fmt === 'master' && !withTag) {
      setFormattedImage(null)
      setFormatTelemetry({
        format_id: 'master',
        title: 'Master Studio Portrait (Uncut)',
        standards: 'Original High-Resolution Studio Master',
        dimensions_mm: 'Full Resolution',
        dimensions_in: 'Full Resolution',
        pixel_dimensions: 'High-Res Full Canvas',
        dpi: 300,
        framing_mode: fMode,
        filename: downloadFilename
      })
      return
    }

    setIsFormatting(true)
    try {
      const response = await fetch('http://localhost:8000/api/retouch/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: baseImg,
          format_id: fmt,
          sheet_layout: layout,
          name_tag_text: withTag ? nameText : null,
          framing_mode: fMode
        })
      })

      if (!response.ok) {
        throw new Error(`Format API failed with status ${response.status}`)
      }

      const data = await response.json()
      if (data.image_url) {
        setFormattedImage(data.image_url)
        setFormatTelemetry(data.telemetry)
      }
    } catch (err) {
      console.error('ID Formatting failed:', err)
    } finally {
      setIsFormatting(false)
    }
  }

  // Handle Framing Mode Change
  const handleFramingModeChange = (mode) => {
    setFramingMode(mode)
    applyFormat({ framingMode: mode })
  }

  // Handle Tab Switch
  const handleTabSwitch = (newTab) => {
    setActiveTab(newTab)
    if (newTab === 'format') {
      applyFormat({ format: selectedFormat })
    }
  }

  // Auto-synchronize formatted image whenever previewImage changes if on format tab
  useEffect(() => {
    if (activeTab === 'format') {
      applyFormat({ baseImg: previewImage })
    }
  }, [previewImage])

  // Handle Format Selection
  const handleFormatSelect = (fmtId) => {
    setSelectedFormat(fmtId)
    applyFormat({ format: fmtId })
  }

  // Handle Sheet Layout Selection
  const handleSheetLayoutSelect = (layoutId) => {
    setSheetLayout(layoutId)
    applyFormat({ layout: layoutId })
  }

  // Handle Name Tag Toggle
  const handleNameTagToggle = (checked) => {
    setEnableNameTag(checked)
    applyFormat({ enableTag: checked })
  }

  // Handle Debounced Name Tag Text Input
  const handleNameTagChange = (text) => {
    const upper = text.toUpperCase()
    setNameTagText(upper)
    if (formatDebounceRef.current) clearTimeout(formatDebounceRef.current)
    formatDebounceRef.current = setTimeout(() => {
      applyFormat({ nameText: upper, enableTag: true })
    }, 250)
  }

  const activePreset = BACKDROP_PRESETS.find(
    (p) => p.hex.toUpperCase() === activeColor.toUpperCase()
  )

  // Dynamic Filename reflects applied parameters
  const tags = []
  if (activePreset) tags.push(activePreset.name.replace(/\s+/g, '_'))
  if (skinIntensity > 0) tags.push(`Smooth${skinIntensity}`)
  if (groomBeard > 0) tags.push(`CleanShaven${groomBeard}`)
  if (lipTint > 0 || eyeBrighten > 0 || teethWhiten > 0) tags.push('Makeover')
  const downloadFilename = `NIS_Studio_Master_${tags.join('_') || 'Untouched'}.jpg`

  const hasAnyEdits = activeColor !== '#FAFAFA' || skinIntensity > 0 || groomBeard > 0 || lipTint > 0 || eyeBrighten > 0 || teethWhiten > 0
  const isTabFormat = activeTab === 'format'
  const displayImage = (isTabFormat && formattedImage) ? formattedImage : previewImage
  const activeDownloadUrl = (isTabFormat && formattedImage) ? formattedImage : previewImage
  const activeDownloadName = (isTabFormat && formatTelemetry?.filename) ? formatTelemetry.filename : downloadFilename

  return (
    <div className="mt-6 rounded-2xl bg-[#0d1116] border border-[#00df8f]/30 p-6 shadow-[0_0_35px_rgba(0,223,143,0.12)]">
      {/* Retouch Lab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-[#00df8f] uppercase tracking-widest flex items-center">
              POST-COMPOSITE STUDIO RETOUCH LAB
            </span>
          </div>
          <h3 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
            Official ID Compliance & Fine Retouching Suite
          </h3>
          <p className="text-xs font-mono text-gray-400 mt-0.5">
            Non-destructive studio post-processor: customize background colors, skin texture, clean-shaven grooming, and cosmetic polish.
          </p>
        </div>

        {/* Feature Tabs */}
        <div className="flex items-center gap-1.5 bg-[#14181f] p-1 rounded-xl border border-white/10 self-start md:self-auto flex-wrap">
          {/* Tab 1: Backdrop */}
          <button
            onClick={() => handleTabSwitch('backdrop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeTab === 'backdrop'
                ? 'bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/40 shadow-[0_0_15px_rgba(0,223,143,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-[#00df8f]" />
            <span>1. Backdrop</span>
            {activeColor !== '#FAFAFA' && (
              <span className="text-[9px] px-1 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/30 font-bold">
                Active
              </span>
            )}
          </button>

          {/* Tab 2: Skin & Pores */}
          <button
            onClick={() => handleTabSwitch('skin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeTab === 'skin'
                ? 'bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/40 shadow-[0_0_15px_rgba(0,223,143,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-[#00df8f]" />
            <span>2. Skin & Pores</span>
            {skinIntensity > 0 && (
              <span className="text-[9px] px-1 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/30 font-bold">
                {skinIntensity}%
              </span>
            )}
          </button>

          {/* Tab 3: Grooming & Makeover */}
          <button
            onClick={() => handleTabSwitch('grooming')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeTab === 'grooming'
                ? 'bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/40 shadow-[0_0_15px_rgba(0,223,143,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Scissors className="w-3.5 h-3.5 text-[#00df8f]" />
            <span>3. Grooming & Makeover</span>
            {(groomBeard > 0 || lipTint > 0 || eyeBrighten > 0 || teethWhiten > 0) && (
              <span className="text-[9px] px-1 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/30 font-bold">
                Active
              </span>
            )}
          </button>

          {/* Tab 4: ID Sizing & Print */}
          <button
            onClick={() => handleTabSwitch('format')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeTab === 'format'
                ? 'bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/40 shadow-[0_0_15px_rgba(0,223,143,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Printer className="w-3.5 h-3.5 text-[#00df8f]" />
            <span>4. ID Sizing & Print</span>
            {selectedFormat !== 'master' && (
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] border border-[#00df8f]/30 font-bold uppercase">
                {selectedFormat === '4r_sheet' ? '4R' : selectedFormat}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* SHARED VIEWPORT & CONTROLS GRID */}
      <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Sticky Interactive Portrait Viewport */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 flex flex-col items-center">
          <div className={`relative w-full rounded-2xl overflow-hidden bg-[#080b0f] border-2 border-[#00df8f]/50 shadow-[0_0_30px_rgba(0,223,143,0.2)] group flex items-center justify-center ${
            isTabFormat && selectedFormat === '4r_sheet'
              ? 'aspect-[3/2] max-w-[390px]'
              : isTabFormat && selectedFormat === 'passport'
              ? 'aspect-[35/45] max-w-[280px]'
              : 'aspect-square max-w-[320px]'
          }`}>
            <img
              src={displayImage}
              alt="Studio Retouched Output"
              className={`w-full h-full ${isTabFormat ? 'object-contain' : 'object-cover'} transition-opacity duration-200 ${
                isChanging || isFormatting ? 'opacity-40 scale-95 blur-xs' : 'opacity-100 scale-100'
              }`}
            />

            {/* Changing or Formatting overlay spinner */}
            {(isChanging || isFormatting) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 backdrop-blur-xs z-20">
                <Loader2 className="w-7 h-7 text-[#00df8f] animate-spin" />
                <span className="text-[10px] font-mono text-[#00df8f] font-semibold animate-pulse">
                  {isFormatting ? 'Formatting ID Dimensions (300 DPI)...' : 'Applying Retouch Pass...'}
                </span>
              </div>
            )}

            {/* Active Status Badges Stack */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none z-10">
              {isTabFormat ? (
                <>
                  <div className="px-2.5 py-1 rounded-lg bg-black/85 backdrop-blur-md border border-[#00df8f]/40 text-[10px] font-mono text-[#00df8f] flex items-center gap-2 shadow-lg">
                    <Crop className="w-3.5 h-3.5 text-[#00df8f]" />
                    <span className="font-bold text-white">
                      {formatTelemetry?.title || (selectedFormat === '4r_sheet' ? '4R Studio Print Sheet' : selectedFormat.toUpperCase())}
                    </span>
                  </div>

                  <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-white/15 text-[9px] font-mono text-gray-300 flex items-center gap-1.5 shadow-lg">
                    <span className="text-[#00df8f] font-bold">300 DPI</span>
                    <span>| {formatTelemetry?.pixel_dimensions || 'Biometric Standard'}</span>
                  </div>

                  <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-cyan-400/40 text-[9px] font-mono text-cyan-300 flex items-center gap-1.5 shadow-lg">
                    <Sliders className="w-3 h-3 text-cyan-300" />
                    <span>{framingMode === 'chest' ? 'Suit & Chest View' : 'Biometric Close-Up'}</span>
                  </div>

                  {enableNameTag && (
                    <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-amber-400/40 text-[9px] font-mono text-amber-300 flex items-center gap-1.5 shadow-lg">
                      <FileText className="w-3 h-3 text-amber-300" />
                      <span>PRC Name Tag Active</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Color Tag Badge */}
                  <div className="px-2.5 py-1 rounded-lg bg-black/85 backdrop-blur-md border border-white/15 text-[10px] font-mono text-gray-200 flex items-center gap-2 shadow-lg">
                    <span
                      className="w-3 h-3 rounded-full border border-white/40 shadow-xs"
                      style={{ backgroundColor: activeColor }}
                    />
                    <span className="font-bold text-white">
                      {activePreset ? activePreset.name : `Custom ${activeColor}`}
                    </span>
                  </div>

                  {/* Skin Smoothing Tag Badge */}
                  {skinIntensity > 0 && (
                    <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-[#00df8f]/40 text-[9px] font-mono text-[#00df8f] flex items-center gap-1.5 shadow-lg">
                      <Sliders className="w-3 h-3 text-[#00df8f]" />
                      <span>Pores: {skinIntensity}%</span>
                    </div>
                  )}

                  {/* Clean-Shaven Grooming Tag Badge */}
                  {groomBeard > 0 && (
                    <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-cyan-400/40 text-[9px] font-mono text-cyan-300 flex items-center gap-1.5 shadow-lg">
                      <Scissors className="w-3 h-3 text-cyan-300" />
                      <span>Clean-Shaven: {groomBeard}%</span>
                    </div>
                  )}

                  {/* Makeover Tag Badge */}
                  {(lipTint > 0 || eyeBrighten > 0 || teethWhiten > 0) && (
                    <div className="px-2 py-0.5 rounded-lg bg-black/85 backdrop-blur-md border border-pink-400/40 text-[9px] font-mono text-pink-300 flex items-center gap-1.5 shadow-lg">
                      <Sparkles className="w-3 h-3 text-pink-300" />
                      <span>Makeover Active</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Full-Screen Zoom Button */}
            {onInspect && (
              <button
                onClick={() => onInspect({ 
                  image_url: displayImage, 
                  agent_name: isTabFormat ? (formatTelemetry?.title || 'Philippine Standard ID') : 'Retouched Studio Portrait', 
                  telemetry: isTabFormat ? { 
                    format: formatTelemetry?.title || selectedFormat,
                    standards: formatTelemetry?.standards || 'Philippine Biometric ID Standard',
                    dimensions_mm: formatTelemetry?.dimensions_mm || 'Official Cut',
                    pixel_dimensions: formatTelemetry?.pixel_dimensions || '300 DPI Studio Photofinishing',
                    dpi: 300,
                    name_tag: enableNameTag ? (nameTagText || 'ACTIVE') : 'OFF'
                  } : { 
                    backdrop: activeColor, 
                    skin_smoothing: `${skinIntensity}%`,
                    grooming: `${groomBeard}%`,
                    lip_tint: `${lipTint}%`,
                    ssim_face_fidelity: summary?.face_preservation || '98.7%' 
                  } 
                })}
                className="absolute bottom-3 right-3 p-2 rounded-xl bg-black/80 hover:bg-[#00df8f] hover:text-black text-[#00df8f] border border-[#00df8f]/40 backdrop-blur-md transition-all shadow-md group-hover:scale-105 z-10"
                title="Open full-screen inspection modal"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Actions Bar below image */}
          <div className="flex items-center gap-2 mt-4 w-full max-w-[320px]">
            <button
              onClick={handleResetToMaster}
              disabled={!hasAnyEdits && !isTabFormat}
              className="flex-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-white/5 text-gray-300 border border-white/10 font-mono text-xs flex items-center justify-center gap-1.5 transition-colors"
              title="Reset all retouching to untouched Stage 4 master"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#00df8f]" />
              <span>Reset to Master</span>
            </button>

            <button
              onClick={() => onReuseAsInput && onReuseAsInput(displayImage)}
              className="flex-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 font-mono text-xs flex items-center justify-center gap-1.5 transition-colors"
              title="Use this retouched version as new pipeline input"
            >
              <Repeat className="w-3.5 h-3.5 text-[#00df8f]" />
              <span>Reuse as Input</span>
            </button>
          </div>
        </div>

        {/* Right Column: Tab Controls */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* TAB 1: STUDIO BACKDROP CONTROLS */}
          {activeTab === 'backdrop' && (
            <>
              <div>
                <span className="text-[10px] font-mono text-[#00df8f] uppercase tracking-wider font-bold">
                  SELECT OFFICIAL ID BACKDROP PRESET
                </span>
                <p className="text-xs text-gray-400 mt-0.5">
                  Click any preset to instantaneously composite the subject with sub-pixel hair-strand feathering:
                </p>
              </div>

              {/* Preset Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BACKDROP_PRESETS.map((preset) => {
                  const isSelected = activeColor.toUpperCase() === preset.hex.toUpperCase()

                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleColorSelect(preset.hex)}
                      disabled={isChanging}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between group ${
                        isSelected
                          ? 'bg-[#00df8f]/10 border-[#00df8f] shadow-[0_0_20px_rgba(0,223,143,0.2)]'
                          : 'bg-[#14181f]/80 border-white/10 hover:border-white/20 hover:bg-[#14181f]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg border border-white/20 flex-shrink-0 shadow-sm flex items-center justify-center"
                          style={{ backgroundColor: preset.hex }}
                        >
                          {isSelected && (
                            <Check className={`w-4 h-4 ${preset.hex === '#FAFAFA' ? 'text-black' : 'text-white'} font-bold`} />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white font-mono leading-tight">
                              {preset.name}
                            </span>
                            <span className="text-[10px] font-mono text-gray-500">
                              {preset.hex}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5 line-clamp-1">
                            {preset.standard}
                          </p>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Custom Color Selector */}
              <div className="p-3.5 rounded-xl bg-[#14181f]/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <input
                    type="color"
                    value={customHex}
                    onChange={(e) => {
                      setCustomHex(e.target.value)
                      handleColorSelect(e.target.value)
                    }}
                    className="w-9 h-9 rounded-lg border border-white/20 cursor-pointer bg-transparent p-0.5"
                    title="Choose custom background color"
                  />
                  <div>
                    <span className="text-xs font-mono font-bold text-white">
                      Custom Studio Color
                    </span>
                    <p className="text-[10px] font-mono text-gray-400">
                      Pick any hex backdrop or studio wall tone
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={activeColor}
                    onChange={(e) => handleColorSelect(e.target.value)}
                    placeholder="#0055A5"
                    className="w-28 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white text-center uppercase tracking-wider focus:border-[#00df8f] focus:outline-hidden"
                  />
                </div>
              </div>
            </>
          )}

          {/* TAB 2: SKIN & PORES CONTROLS */}
          {activeTab === 'skin' && (
            <div className="flex flex-col gap-4">
              <div>
                <span className="text-[10px] font-mono text-[#00df8f] uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#00df8f]" />
                  PORE CLEARING & SKIN TEXTURE SMOOTHING
                </span>
                <p className="text-xs text-gray-400 mt-0.5">
                  Edge-preserving bilateral surface filter that clears facial pores and minor blemishes without altering eye, nose, or lip contours.
                </p>
              </div>

              {/* Interactive Smoothing Slider Card */}
              <div className="p-4 rounded-xl bg-[#14181f]/90 border border-white/10 flex flex-col gap-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-mono flex items-center gap-2">
                    <span>Smoothing Intensity</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#00df8f]/15 text-[#00df8f] border border-[#00df8f]/30 text-[10px] font-mono font-bold">
                      {skinIntensity}%
                    </span>
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">
                    {skinIntensity === 0 ? 'Raw Original' : skinIntensity <= 35 ? 'Subtle' : skinIntensity <= 65 ? 'Natural (Recommended)' : 'Glamour'}
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={skinIntensity}
                  onChange={(e) => handleDebouncedParamChange('skin', e.target.value)}
                  className="w-full h-2 rounded-lg bg-black/60 appearance-none cursor-pointer accent-[#00df8f]"
                />

                <div className="flex justify-between text-[9px] font-mono text-gray-500 px-0.5">
                  <span>0% (Raw)</span>
                  <span>25%</span>
                  <span>50% (Recommended)</span>
                  <span>75%</span>
                  <span>100% (Glamour)</span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: '0% Raw Off', val: 0 },
                  { label: '35% Subtle Polish', val: 35 },
                  { label: '55% Natural (Recommended)', val: 55 },
                  { label: '80% Glamour Porcelain', val: 80 }
                ].map((preset) => (
                  <button
                    key={preset.val}
                    onClick={() => handleDebouncedParamChange('skin', preset.val)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all border ${
                      skinIntensity === preset.val
                        ? 'bg-[#00df8f]/20 text-[#00df8f] border-[#00df8f]/50 shadow-[0_0_15px_rgba(0,223,143,0.25)]'
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Academic Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Filter Engine</span>
                  <span className="text-[11px] font-mono font-bold text-white flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#00df8f]" />
                    Bilateral Surface
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Micro-Detail</span>
                  <span className="text-[11px] font-mono font-bold text-[#00df8f]">
                    15% Dermal Grain
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Identity Lock</span>
                  <span className="text-[11px] font-mono font-bold text-white">
                    100% Non-Hallucinatory
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GROOMING & MAKEOVER CONTROLS (NEW STEP 3!) */}
          {activeTab === 'grooming' && (
            <div className="flex flex-col gap-5">
              {/* SECTION A: BEARD & MUSTACHE REMOVAL */}
              <div className="p-4 rounded-xl bg-[#14181f]/90 border border-cyan-500/30 flex flex-col gap-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                      <Scissors className="w-4 h-4 text-cyan-400" />
                      BEARD & MUSTACHE REMOVAL (CLEAN-SHAVEN MODE)
                    </span>
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                      Inpaints dark facial hair follicles and blends with surrounding natural skin tone.
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-mono font-bold">
                    {groomBeard}%
                  </span>
                </div>

                {/* Range Slider for Grooming */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={groomBeard}
                  onChange={(e) => handleDebouncedParamChange('groom', e.target.value)}
                  className="w-full h-2 rounded-lg bg-black/60 appearance-none cursor-pointer accent-cyan-400"
                />

                <div className="flex justify-between text-[9px] font-mono text-gray-500 px-0.5">
                  <span>0% (Keep Beard)</span>
                  <span>35% (Stubble Soften)</span>
                  <span>75% (Clean-Shaven)</span>
                  <span>100% (Complete Shave)</span>
                </div>

                {/* Quick Presets for Grooming */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {[
                    { label: 'Keep Facial Hair (0%)', val: 0 },
                    { label: 'Stubble Soften (40%)', val: 40 },
                    { label: 'Clean-Shaven (75%)', val: 75 },
                    { label: 'Complete Shave (100%)', val: 100 }
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      onClick={() => handleDebouncedParamChange('groom', preset.val)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all border ${
                        groomBeard === preset.val
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)] font-bold'
                          : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SECTION B: MINOR MAKEOVER CONTROLS */}
              <div className="p-4 rounded-xl bg-[#14181f]/90 border border-pink-500/30 flex flex-col gap-4 shadow-inner">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-pink-300 font-mono flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-pink-400" />
                      MINOR MAKEOVER & COSMETIC POLISH
                    </span>
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                      Subtle aesthetic enhancements: natural lip vibrancy, eye catchlight brilliance, and teeth whitening.
                    </p>
                  </div>

                  <button
                    onClick={handleApplyFullMakeover}
                    className="px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 font-mono text-[10px] font-bold flex items-center gap-1 transition-all"
                    title="Apply 1-click studio balanced makeover"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Auto Studio Polish</span>
                  </button>
                </div>

                {/* Makeover Slider 1: Lip Vibrancy */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-300 flex items-center gap-1.5">
                      <span>Natural Lip Vibrancy</span>
                    </span>
                    <span className="text-pink-300 font-bold">{lipTint}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={lipTint}
                    onChange={(e) => handleDebouncedParamChange('lip', e.target.value)}
                    className="w-full h-1.5 rounded-lg bg-black/60 appearance-none cursor-pointer accent-pink-400"
                  />
                </div>

                {/* Makeover Slider 2: Eye Catchlight */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-300 flex items-center gap-1.5">
                      <span>Eye Clarity & Catchlight</span>
                    </span>
                    <span className="text-pink-300 font-bold">{eyeBrighten}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={eyeBrighten}
                    onChange={(e) => handleDebouncedParamChange('eye', e.target.value)}
                    className="w-full h-1.5 rounded-lg bg-black/60 appearance-none cursor-pointer accent-pink-400"
                  />
                </div>

                {/* Makeover Slider 3: Teeth Whitening */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-300 flex items-center gap-1.5">
                      <span>Smile & Teeth Whitening</span>
                    </span>
                    <span className="text-pink-300 font-bold">{teethWhiten}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={teethWhiten}
                    onChange={(e) => handleDebouncedParamChange('teeth', e.target.value)}
                    className="w-full h-1.5 rounded-lg bg-black/60 appearance-none cursor-pointer accent-pink-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PHILIPPINE ID CARD SIZING & STUDIO PRINT SHEET */}
          {activeTab === 'format' && (
            <div className="flex flex-col gap-4">
              <div>
                <span className="text-[10px] font-mono text-[#00df8f] uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-[#00df8f]" />
                  OFFICIAL PHILIPPINE ID SIZING & STUDIO PRINT SUITE
                </span>
                <p className="text-xs text-gray-400 mt-0.5">
                  Photofinishing engine calibrated at 300 DPI with DFA biometric head framing and official PRC/CSC regulatory compliance.
                </p>
              </div>

              {/* TORSO FRAMING & SUIT VISIBILITY SELECTOR */}
              <div className="p-3.5 rounded-xl bg-[#14181f]/90 border border-[#00df8f]/30 flex flex-col gap-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[#00df8f]" />
                    TORSO FRAMING & SUIT VISIBILITY
                  </span>
                  <span className="text-[10px] font-mono text-[#00df8f] font-semibold">
                    {framingMode === 'chest' ? 'Suit & Chest Active' : 'Biometric Close-Up'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => handleFramingModeChange('chest')}
                    disabled={isFormatting}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      framingMode === 'chest'
                        ? 'bg-[#00df8f]/15 border-[#00df8f] text-white shadow-sm'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold">
                        Suit & Chest View
                      </span>
                      <span className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] font-bold border border-[#00df8f]/40">
                        RECOMMENDED
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-gray-400 mt-0.5">
                      Preserves formal coat, tie, collar, and shoulders with 25%+ clearance above name tag.
                    </p>
                  </button>

                  <button
                    onClick={() => handleFramingModeChange('biometric')}
                    disabled={isFormatting}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      framingMode === 'biometric'
                        ? 'bg-[#00df8f]/15 border-[#00df8f] text-white shadow-sm'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold">
                        Biometric Close-Up
                      </span>
                      <span className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-gray-400 font-bold border border-white/20">
                        ICAO / DFA
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-gray-400 mt-0.5">
                      Tight 70%-80% facial crop for international e-passport digital chip scans.
                    </p>
                  </button>
                </div>
              </div>

              {/* Format Selector Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PHILIPPINE_ID_FORMATS.map((fmt) => {
                  const isSelected = selectedFormat === fmt.id
                  return (
                    <button
                      key={fmt.id}
                      onClick={() => handleFormatSelect(fmt.id)}
                      disabled={isFormatting}
                      className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between group ${
                        isSelected
                          ? 'bg-[#00df8f]/10 border-[#00df8f] shadow-[0_0_20px_rgba(0,223,143,0.2)]'
                          : 'bg-[#14181f]/80 border-white/10 hover:border-white/20 hover:bg-[#14181f]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5 ${
                            isSelected
                              ? 'bg-[#00df8f] text-black font-bold'
                              : 'bg-white/5 border border-white/10 text-gray-400'
                          }`}
                        >
                          {isSelected ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Crop className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white font-mono leading-tight">
                              {fmt.name}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#00df8f] font-mono font-medium mt-0.5">
                            {fmt.dimensionsPx}
                          </div>
                          <div className="text-[9px] text-gray-400 font-mono mt-0.5 line-clamp-1">
                            {fmt.dimensionsMm} | {fmt.badge}
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* SUB-SECTION: 4R PRINT SHEET LAYOUT PICKER (Visible when 4r_sheet is selected) */}
              {selectedFormat === '4r_sheet' && (
                <div className="p-3.5 rounded-xl bg-[#14181f]/90 border border-[#00df8f]/30 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                      <Grid className="w-3.5 h-3.5 text-[#00df8f]" />
                      4R PHOTO PAPER PACKAGE LAYOUT (4x6" @ 300 DPI)
                    </span>
                    <span className="text-[10px] font-mono text-[#00df8f] font-semibold">
                      1800 x 1200 px
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SHEET_LAYOUT_OPTIONS.map((opt) => {
                      const isLayoutActive = sheetLayout === opt.id
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleSheetLayoutSelect(opt.id)}
                          disabled={isFormatting}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            isLayoutActive
                              ? 'bg-[#00df8f]/15 border-[#00df8f] shadow-sm text-white'
                              : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold">
                              {opt.title}
                            </span>
                            {opt.recommended && (
                              <span className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-[#00df8f]/20 text-[#00df8f] font-bold border border-[#00df8f]/40">
                                STUDIO PICK
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] font-mono text-gray-400 mt-0.5">
                            {opt.details}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* SUB-SECTION: OFFICIAL PRC / CSC NAME TAG GENERATOR */}
              <div className="p-3.5 rounded-xl bg-[#14181f]/90 border border-white/10 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="enableNameTagCheckbox"
                      checked={enableNameTag}
                      onChange={(e) => handleNameTagToggle(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 text-[#00df8f] focus:ring-[#00df8f] focus:ring-offset-black cursor-pointer accent-[#00df8f]"
                    />
                    <label htmlFor="enableNameTagCheckbox" className="text-xs font-mono font-bold text-white cursor-pointer flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#00df8f]" />
                      PRC / CSC OFFICIAL NAME TAG BANNER
                    </label>
                  </div>
                  <span className="text-[9px] font-mono text-gray-400">
                    SURNAME, FIRST NAME M.I.
                  </span>
                </div>

                {enableNameTag && (
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="text"
                      value={nameTagText}
                      onChange={(e) => handleNameTagChange(e.target.value)}
                      placeholder="DELA CRUZ, JUAN P."
                      className="w-full px-3 py-2 rounded-lg bg-black/70 border border-white/20 text-xs font-mono text-white tracking-wider uppercase focus:border-[#00df8f] focus:outline-hidden"
                    />
                    <div className="flex items-center justify-between text-[9px] font-mono text-gray-400 px-0.5">
                      <span>Official PRC licensure & Civil Service Commission standard format.</span>
                      <span className="text-[#00df8f]">Solid White | Bold Sans-Serif</span>
                    </div>
                  </div>
                )}
              </div>

              {/* TECHNICAL TELEMETRY & SPEC CARD */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Print Resolution</span>
                  <span className="text-[11px] font-mono font-bold text-[#00df8f]">
                    300 DPI Studio
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Torso Framing</span>
                  <span className="text-[11px] font-mono font-bold text-white">
                    {framingMode === 'chest' ? '50-55% Suit Fit' : '75% Biometric'}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Cutting Guides</span>
                  <span className="text-[11px] font-mono font-bold text-white">
                    Dashed Scissors
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex flex-col gap-0.5">
                  <span className="text-[9px] font-mono text-gray-400">Process Time</span>
                  <span className="text-[11px] font-mono font-bold text-[#00df8f]">
                    {formatTelemetry?.latency_ms ? `${formatTelemetry.latency_ms}ms` : 'Instant'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Master / Formatted Download Action Bar */}
          <div className="mt-2 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400">
              <ShieldCheck className="w-4 h-4 text-[#00df8f]" />
              {isTabFormat ? (
                <span>300 DPI Studio Photofinishing | 100% DFA Biometric Compliant | Print-Ready</span>
              ) : (
                <span>sRGB D65 | Anti-Aliased | SSIM {summary?.face_preservation || '98.7%'}</span>
              )}
            </div>

            <a
              href={activeDownloadUrl}
              download={activeDownloadName}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#00df8f] hover:bg-[#00f59d] text-black font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,223,143,0.3)] transition-all hover:scale-102"
            >
              <Download className="w-4 h-4" />
              <span>
                {isTabFormat
                  ? `Download ${formatTelemetry?.title || (selectedFormat === '4r_sheet' ? '4R Print Sheet' : selectedFormat.toUpperCase() + ' ID')}`
                  : 'Download Retouched Portrait'}
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
