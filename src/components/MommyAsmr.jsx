import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CloudRain,
  Feather,
  Flame,
  Headphones,
  Heart,
  Moon,
  Music,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react'
import { audioEngine } from '../utils/audioEngine'

const COMPANIONS = {
  taiga: {
    id: 'taiga',
    name: 'Taiga Aisaka',
    short: 'Taiga',
    vibe: 'Soft Tsundere Comfort',
    avatar: './images/taiga.jpg',
    accent: '#a61e2e',
    soft: 'rgba(166, 30, 46, 0.12)',
    defaultPitch: 1.06,
    scripts: {
      pride: [
        'H-hey... sit down for a second. You actually worked really hard today, okay? I’m proud of you.',
        'Don’t look at me like that. I just brought you a warm blanket because you earned a proper rest.',
        'You stayed focused way longer than I expected. Good job... seriously.',
      ],
      breath: [
        'Alright, drop your shoulders. Breathe in with me... slowly. Nobody is rushing you right now.',
        'Exhale... let all that annoying tension leave your head. I’m right here keeping watch.',
        'One more quiet breath. Good. Even tough days get lighter when you slow down for a minute.',
      ],
      sleep: [
        'Close your eyes already, dummy. I’ll keep the room warm and quiet until you drift off.',
        'Put the notes away for tonight. You did plenty—tomorrow can wait while you rest.',
        'Good night. Listen to the rain... everything will be fine in the morning.',
      ],
      peptalk: [
        'You’re not falling behind. Stop beating yourself up and take one small step at a time.',
        'If anyone tells you that you aren’t trying hard enough, they can answer to my wooden sword.',
        'Rest a little, get some water, and come back when you’re ready. I know you’ve got this.',
      ],
    },
  },
  yui: {
    id: 'yui',
    name: 'Yui Hirasawa',
    short: 'Yui',
    vibe: 'Warm Clubroom Comfort',
    avatar: './images/yui.jpg',
    accent: '#c46d27',
    soft: 'rgba(196, 109, 39, 0.13)',
    defaultPitch: 1.12,
    scripts: {
      pride: [
        'You did so wonderfully today! Come sit by the warm lamp—I saved you a cozy corner.',
        'Look how much you kept going even when it felt tricky. I’m super proud of you, really~',
        'Gold star for getting through today! Let’s celebrate with soft music and zero worries.',
      ],
      breath: [
        'Fuwa fuwa~ take a gentle slow breath in like smelling warm honey tea.',
        'Now breathe out softly... let your jaw relax and your shoulders melt right down.',
        'Mmm, nice and peaceful. There’s no rush at all when we’re relaxing together.',
      ],
      sleep: [
        'Let the music box play quietly while you get super comfy under the covers.',
        'Think of warm strawberry cake and rainy afternoons... time to let your brain rest soundly.',
        'Sweet dreams~ I’ll keep the soft fireplace humming nicely for you.',
      ],
      peptalk: [
        'Fun things are fun, and hard things are totally okay to pause for a little break!',
        'Even small progress counts big time. I’m cheering for you with my whole heart.',
        'You’re doing better than you think. Be gentle with yourself today, okay?',
      ],
    },
  },
  rikka: {
    id: 'rikka',
    name: 'Rikka Takanashi',
    short: 'Rikka',
    vibe: 'Hushed Midnight Comfort',
    avatar: './images/rikka.jpg',
    accent: '#6f52c7',
    soft: 'rgba(111, 82, 199, 0.14)',
    defaultPitch: 0.98,
    scripts: {
      pride: [
        'The Wicked Eye confirms it... you conquered countless trials today. Well done, brave ally.',
        'Even heroes must lower their shields beneath the quiet stars. You have earned true rest.',
        'Your efforts shine brighter than the Ethereal Horizon tonight. I am genuinely proud of you.',
      ],
      breath: [
        'Draw in the cool twilight air... slowly, quietly, letting the noise of the world fade away.',
        'Release the heavy shadows on the exhale. Here in this sanctuary, nothing can disturb you.',
        'Listen to the steady heartbeat rhythm... let your thoughts grow still and weightless.',
      ],
      sleep: [
        'The night seal is complete. Close your eyes and drift peacefully past the starlight veil.',
        'No quests remain until sunrise. Rest safely while the gentle rain guards your dreams.',
        'Good night, contract holder. Sleep deeply—dawn will bring fresh strength.',
      ],
      peptalk: [
        'Doubt is only an illusion cast by tired eyes. Tomorrow everything will look clearer.',
        'Even the strongest mages pause to recharge their mana. Take the care you need right now.',
        'You never have to face overwhelming days all at once. One small spell at a time.',
      ],
    },
  },
}

const CATEGORIES = [
  { id: 'pride', label: 'Study Pride', icon: Heart },
  { id: 'breath', label: 'Take a Breath', icon: Wind },
  { id: 'sleep', label: 'Wind-Down', icon: Moon },
  { id: 'peptalk', label: 'Gentle Pep Talk', icon: Sparkles },
]

const ASMR_TRACKS = [
  { id: 'softRain', label: 'Soft Rain', desc: 'Warm low-passed drizzle', icon: CloudRain },
  { id: 'heartbeat', label: 'Warm Heartbeat', desc: 'Slow 54 BPM steady pulse', icon: Heart },
  { id: 'hush', label: 'Gentle Hush', desc: 'Breathing wind sway', icon: Wind },
  { id: 'musicbox', label: 'Music Box', desc: 'Delicate lullaby chimes', icon: Music },
  { id: 'fireplace', label: 'Cozy Fireplace', desc: 'Soft ember & crackle', icon: Flame },
  { id: 'brush', label: 'Soft Brush', desc: 'Periodic gentle sweeps', icon: Feather },
]

const BREATH_PHASES = [
  { id: 'inhale', label: 'Inhale gently', duration: 4, scale: 1.24 },
  { id: 'hold', label: 'Hold softly', duration: 4, scale: 1.24 },
  { id: 'exhale', label: 'Exhale slowly', duration: 6, scale: 0.92 },
]

export default function MommyAsmr({ data, onUpdate }) {
  const companionKey = COMPANIONS[data.companion] ? data.companion : 'yui'
  const companion = COMPANIONS[companionKey]
  const activeCategory = companion.scripts[data.category] ? data.category : 'pride'
  const scripts = companion.scripts[activeCategory]
  const currentLine = scripts[data.scriptIndex % scripts.length]

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [voices, setVoices] = useState([])
  const [selectedVoiceName, setSelectedVoiceName] = useState('')
  const [breathingActive, setBreathingActive] = useState(false)
  const [breathPhaseIdx, setBreathPhaseIdx] = useState(0)
  const [breathSeconds, setBreathSeconds] = useState(BREATH_PHASES[0].duration)
  const autoTimerRef = useRef(null)

  useEffect(() => {
    audioEngine.setVolume(data.masterVolume)
  }, [data.masterVolume])

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    setSpeechSupported(true)
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || []
      setVoices(list)
      if (!selectedVoiceName && list.length > 0) {
        const preferred =
          list.find((v) => /female|samantha|victoria|karen|zira|aria|jenny|natural/i.test(v.name) && /en/i.test(v.lang)) ||
          list.find((v) => /en/i.test(v.lang)) ||
          list[0]
        if (preferred) setSelectedVoiceName(preferred.name)
      }
    }
    loadVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices)
      window.speechSynthesis.cancel()
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current)
    }
  }, [])

  // Guided 4-4-6 breathing timer
  useEffect(() => {
    if (!breathingActive) return
    const timer = window.setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          setBreathPhaseIdx((idx) => {
            const next = (idx + 1) % BREATH_PHASES.length
            if (next === 0) {
              onUpdate((curr) => ({
                breathsCompleted: curr.breathsCompleted + 1,
              }))
            }
            setBreathSeconds(BREATH_PHASES[next].duration)
            return next
          })
          return 1
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [breathingActive])

  const stopSpeech = () => {
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current)
      autoTimerRef.current = null
    }
    if (speechSupported) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
  }

  const speakLine = (text, idxForAuto) => {
    if (!speechSupported) {
      audioEngine.playTeaPop()
      return
    }
    window.speechSynthesis.cancel()
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current)
      autoTimerRef.current = null
    }

    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = data.voiceRate
    utter.pitch = data.voicePitch
    utter.volume = Math.min(1, Math.max(0.25, data.masterVolume + 0.15))
    const chosen = voices.find((v) => v.name === selectedVoiceName)
    if (chosen) utter.voice = chosen

    utter.onstart = () => setIsSpeaking(true)
    utter.onend = () => {
      setIsSpeaking(false)
      if (data.autoCycle) {
        autoTimerRef.current = window.setTimeout(() => {
          const nextIdx = (idxForAuto + 1) % scripts.length
          onUpdate({ scriptIndex: nextIdx })
          speakLine(scripts[nextIdx], nextIdx)
        }, 2200)
      }
    }
    utter.onerror = () => setIsSpeaking(false)

    setIsSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeech()
    } else {
      onUpdate((curr) => ({ comfortSessions: curr.comfortSessions + 1 }))
      speakLine(currentLine, data.scriptIndex % scripts.length)
    }
  }

  const handleNextLine = () => {
    stopSpeech()
    audioEngine.playTeaPop()
    const nextIdx = (data.scriptIndex + 1) % scripts.length
    onUpdate({ scriptIndex: nextIdx })
  }

  const handleSelectCompanion = (id) => {
    stopSpeech()
    audioEngine.playTeaPop()
    const next = COMPANIONS[id]
    onUpdate({
      companion: id,
      scriptIndex: 0,
      voicePitch: next.defaultPitch,
    })
  }

  const handleSelectCategory = (catId) => {
    stopSpeech()
    audioEngine.playTeaPop()
    onUpdate({ category: catId, scriptIndex: 0 })
  }

  const handleToggleTrack = (trackId) => {
    const nextActive = !data.activeTracks[trackId]
    audioEngine.setTrack(trackId, nextActive)
    onUpdate({
      activeTracks: {
        ...data.activeTracks,
        [trackId]: nextActive,
      },
    })
  }

  const anyTrackActive = Object.values(data.activeTracks).some(Boolean)

  const handleToggleComfortMix = () => {
    if (anyTrackActive) {
      ASMR_TRACKS.forEach((t) => audioEngine.setTrack(t.id, false))
      onUpdate({
        activeTracks: {
          softRain: false,
          heartbeat: false,
          hush: false,
          musicbox: false,
          fireplace: false,
          brush: false,
        },
      })
    } else {
      audioEngine.setTrack('softRain', true)
      audioEngine.setTrack('heartbeat', true)
      audioEngine.setTrack('musicbox', true)
      onUpdate({
        activeTracks: {
          softRain: true,
          heartbeat: true,
          hush: false,
          musicbox: true,
          fireplace: false,
          brush: false,
        },
      })
    }
  }

  const phase = BREATH_PHASES[breathPhaseIdx]
  const enVoices = useMemo(
    () => voices.filter((v) => /en/i.test(v.lang)).slice(0, 12),
    [voices],
  )

  return (
    <section
      id="mommy-panel"
      aria-label="Cozy Comfort ASMR Sanctuary"
      className="animate-tab-enter grid grid-cols-1 lg:grid-cols-[1.32fr_0.92fr] gap-6 items-start"
    >
      {/* Left: Companion Picker, Whisper Reader & Soundscape Mixer */}
      <div className="flex flex-col gap-6">
        {/* Character Picker + Whisper Script Card */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <div
                className="text-xs font-bold uppercase tracking-[0.16em] flex items-center gap-1.5"
                style={{ color: companion.accent }}
              >
                <Headphones className="w-3.5 h-3.5" />
                Cozy Comfort ASMR
              </div>
              <h2
                className="text-xl sm:text-2xl font-bold mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Choose Your Companion
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {Object.values(COMPANIONS).map((c) => {
                const selected = c.id === companionKey
                return (
                  <button
                    key={c.id}
                    id={`asmr-pick-${c.id}`}
                    type="button"
                    onClick={() => handleSelectCompanion(c.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl border text-xs font-bold transition-all"
                    style={{
                      backgroundColor: selected ? c.soft : 'var(--surface-canvas)',
                      borderColor: selected ? c.accent : 'var(--border-soft)',
                      color: selected ? c.accent : 'var(--ink-secondary)',
                    }}
                    aria-pressed={selected}
                  >
                    <img
                      src={c.avatar}
                      alt=""
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full object-cover object-top"
                    />
                    <span>{c.short}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Mood / Script Category Pills */}
          <div className="flex flex-wrap gap-2 mb-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              const active = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  id={`asmr-cat-${cat.id}`}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                  style={{
                    backgroundColor: active ? companion.soft : 'transparent',
                    borderColor: active ? companion.accent : 'var(--border-soft)',
                    color: active ? companion.accent : 'var(--ink-secondary)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* Active Comfort Script Box */}
          <div
            className="rounded-2xl p-5 sm:p-6 border mb-5"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
            }}
          >
            <p
              id="asmr-current-line"
              className="text-lg sm:text-xl leading-relaxed italic"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--ink-primary)',
              }}
            >
              “{currentLine}”
            </p>
            <div className="flex items-center justify-between mt-3 text-[11px] font-semibold" style={{ color: 'var(--ink-tertiary)' }}>
              <span>— {companion.name}</span>
              <span className="font-mono tabular-nums">
                {(data.scriptIndex % scripts.length) + 1} / {scripts.length}
              </span>
            </div>
          </div>

          {/* Voice Playback Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="asmr-speak-btn"
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: companion.accent,
                color: '#fffaf8',
                boxShadow: '0 10px 22px -10px rgba(45, 29, 33, 0.42)',
              }}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Stop Voice
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Read Aloud
                </>
              )}
            </button>

            <button
              id="asmr-next-btn"
              type="button"
              onClick={handleNextLine}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl text-xs font-bold border"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-soft)',
                color: 'var(--ink-secondary)',
              }}
            >
              <SkipForward className="w-3.5 h-3.5" />
              Next Line
            </button>

            <button
              id="asmr-auto-btn"
              type="button"
              onClick={() => onUpdate({ autoCycle: !data.autoCycle })}
              className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-bold border"
              style={{
                backgroundColor: data.autoCycle ? 'var(--accent-2-soft)' : 'transparent',
                borderColor: data.autoCycle ? 'var(--accent-2)' : 'var(--border-soft)',
                color: data.autoCycle ? 'var(--ink-primary)' : 'var(--ink-tertiary)',
              }}
              aria-pressed={data.autoCycle}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Auto-Cycle {data.autoCycle ? 'On' : 'Off'}
            </button>
          </div>

          {speechSupported && (
            <div
              className="mt-5 pt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-4"
              style={{ borderColor: 'var(--border-soft)' }}
            >
              <div>
                <label htmlFor="asmr-voice-select" className="block text-[11px] font-semibold mb-1.5" style={{ color: 'var(--ink-tertiary)' }}>
                  Voice
                </label>
                <select
                  id="asmr-voice-select"
                  value={selectedVoiceName}
                  onChange={(e) => setSelectedVoiceName(e.target.value)}
                  className="w-full text-xs font-medium rounded-xl px-2.5 py-2 border outline-none"
                  style={{
                    backgroundColor: 'var(--surface-canvas)',
                    borderColor: 'var(--border-soft)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {enVoices.length === 0 ? (
                    <option value="">Default browser voice</option>
                  ) : (
                    enVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name.slice(0, 26)}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold mb-1.5" style={{ color: 'var(--ink-tertiary)' }}>
                  <label htmlFor="asmr-rate">Pace</label>
                  <span className="font-mono">{data.voiceRate.toFixed(2)}×</span>
                </div>
                <input
                  id="asmr-rate"
                  type="range"
                  min="0.65"
                  max="1.08"
                  step="0.01"
                  value={data.voiceRate}
                  onChange={(e) => onUpdate({ voiceRate: parseFloat(e.target.value) })}
                  className="tea-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold mb-1.5" style={{ color: 'var(--ink-tertiary)' }}>
                  <label htmlFor="asmr-pitch">Tone Pitch</label>
                  <span className="font-mono">{data.voicePitch.toFixed(2)}</span>
                </div>
                <input
                  id="asmr-pitch"
                  type="range"
                  min="0.78"
                  max="1.25"
                  step="0.01"
                  value={data.voicePitch}
                  onChange={(e) => onUpdate({ voicePitch: parseFloat(e.target.value) })}
                  className="tea-slider w-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* 6-Layer ASMR Soundscape Mixer */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Headphones className="w-4 h-4" style={{ color: companion.accent }} />
                Layered ASMR Soundscape
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Blend calming offline sounds synthesized live in your browser.
              </p>
            </div>

            <button
              id="asmr-mix-btn"
              type="button"
              onClick={handleToggleComfortMix}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors"
              style={{
                backgroundColor: anyTrackActive ? companion.accent : companion.soft,
                borderColor: anyTrackActive ? companion.accent : 'var(--border-soft)',
                color: anyTrackActive ? '#fffaf8' : companion.accent,
              }}
            >
              {anyTrackActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              {anyTrackActive ? 'Mute All' : 'Play Comfort Mix'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ASMR_TRACKS.map((track) => {
              const Icon = track.icon
              const active = Boolean(data.activeTracks[track.id])
              return (
                <button
                  key={track.id}
                  id={`asmr-track-${track.id}`}
                  type="button"
                  onClick={() => handleToggleTrack(track.id)}
                  className="text-left rounded-2xl p-3.5 border flex items-center justify-between gap-2.5 transition-all"
                  style={{
                    backgroundColor: active ? companion.soft : 'var(--surface-canvas)',
                    borderColor: active ? companion.accent : 'var(--border-soft)',
                  }}
                  aria-pressed={active}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: active ? companion.accent : 'var(--surface-muted)',
                        color: active ? '#fffaf8' : 'var(--ink-secondary)',
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{track.label}</div>
                      <div className="text-[10px] truncate" style={{ color: 'var(--ink-tertiary)' }}>
                        {track.desc}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-3 mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <Volume2 className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-secondary)' }} />
            <label htmlFor="asmr-vol" className="text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--ink-secondary)' }}>
              Ambience Volume
            </label>
            <input
              id="asmr-vol"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={data.masterVolume}
              onChange={(e) => onUpdate({ masterVolume: parseFloat(e.target.value) })}
              className="tea-slider flex-1"
            />
            <span className="font-mono text-xs font-bold w-9 text-right tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
              {Math.round(data.masterVolume * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Right: Selected Companion Portrait & Guided Breathing */}
      <div className="flex flex-col gap-5">
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div
              className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition-colors"
              style={{ borderColor: companion.accent }}
            >
              <img
                id="asmr-companion-img"
                src={companion.avatar}
                alt={companion.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]"
                style={{ color: companion.accent }}
              >
                <Heart className="w-3.5 h-3.5" />
                {companion.short} Mode
              </div>
              <h3
                id="asmr-companion-name"
                className="text-2xl font-bold leading-tight mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {companion.name}
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                {companion.vibe}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-5 text-center">
            <div
              className="rounded-2xl py-3 px-2 border"
              style={{ backgroundColor: 'var(--surface-canvas)', borderColor: 'var(--border-soft)' }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: companion.accent }}>
                {data.breathsCompleted}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Calm Breaths
              </div>
            </div>
            <div
              className="rounded-2xl py-3 px-2 border"
              style={{ backgroundColor: 'var(--surface-canvas)', borderColor: 'var(--border-soft)' }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                {data.comfortSessions}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Sessions
              </div>
            </div>
          </div>
        </div>

        {/* Guided 4-4-6 Breathing Pacer */}
        <div className="surface-card rounded-3xl p-5 sm:p-6 text-center">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <Wind className="w-4 h-4" style={{ color: companion.accent }} />
              4-4-6 Breathing Guide
            </h3>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--ink-tertiary)' }}>
              {breathingActive ? phase.label : 'Ready'}
            </span>
          </div>

          <div className="relative w-36 h-36 mx-auto my-2 flex items-center justify-center">
            <div
              className="w-24 h-24 rounded-full transition-transform ease-in-out"
              style={{
                backgroundColor: companion.soft,
                border: `2px solid ${companion.accent}`,
                transform: breathingActive ? `scale(${phase.scale})` : 'scale(1)',
                transitionDuration: `${phase.duration}s`,
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold tabular-nums" style={{ color: companion.accent }}>
                {breathingActive ? breathSeconds : '4'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                {breathingActive ? phase.id : 'sec'}
              </span>
            </div>
          </div>

          <button
            id="asmr-breath-btn"
            type="button"
            onClick={() => {
              const next = !breathingActive
              setBreathingActive(next)
              if (next) {
                setBreathPhaseIdx(0)
                setBreathSeconds(BREATH_PHASES[0].duration)
                audioEngine.playTeaPop()
              }
            }}
            className="mt-3 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-bold border transition-colors"
            style={{
              backgroundColor: breathingActive ? companion.soft : 'var(--surface-canvas)',
              borderColor: breathingActive ? companion.accent : 'var(--border-soft)',
              color: breathingActive ? companion.accent : 'var(--ink-primary)',
            }}
          >
            {breathingActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {breathingActive ? 'Pause Pacer' : 'Start Breathing'}
          </button>
        </div>
      </div>
    </section>
  )
}
