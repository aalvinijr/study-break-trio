import { useEffect, useState } from 'react'
import {
  CakeSlice,
  CloudRain,
  Coffee,
  Cookie,
  Disc3,
  Flame,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { audioEngine } from '../utils/audioEngine'

const YUI_QUOTES = [
  'Fuwa fuwa time~ stretch your shoulders and grab something warm to sip!',
  'Fun things are fun! Even a five-minute tea break makes studying feel lighter.',
  'Giita says you worked really hard! One tiny slice of shortcake will not hurt.',
  'Let the rain and warm chords play softly while your brain recharges.',
  'Mmm~ freshly brewed tea smells like afternoon practice in the club room.',
  'Take a slow sip before opening the next tab. No rushing during tea time!',
]

const SNACKS = [
  { id: 'shortcake', name: 'Strawberry Cake', note: 'Clubroom classic', color: '#d96b77', icon: CakeSlice },
  { id: 'cookies', name: 'Butter Cookies', note: 'Crisp & golden', color: '#c4832c', icon: Cookie },
  { id: 'castella', name: 'Honey Castella', note: 'Soft sponge slice', color: '#d49a38', icon: Sparkles },
  { id: 'matcha', name: 'Matcha Roll', note: 'Gentle green tea', color: '#5d8f5e', icon: CakeSlice },
  { id: 'dorayaki', name: 'Dorayaki', note: 'Sweet red bean', color: '#a66238', icon: Cookie },
  { id: 'lemon', name: 'Honey Lemon Tea', note: 'Bright & cozy', color: '#c99324', icon: Coffee },
]

const AUDIO_TRACKS = [
  { id: 'rain', label: 'Afternoon Rain', desc: 'Soft window droplets', icon: CloudRain },
  { id: 'chords', label: 'Lo-Fi Chords', desc: 'Warm mellow keys', icon: Music },
  { id: 'vinyl', label: 'Vinyl Crackle', desc: 'Cozy record dust', icon: Disc3 },
  { id: 'kettle', label: 'Kettle Warmth', desc: 'Gentle tea simmer', icon: Flame },
]

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function formatClockTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return 'just now'
  }
}

function SteamingTeacup({ active }) {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 96 96" className="w-full h-full">
        {/* Steam plumes */}
        <path
          d="M36 30 C32 22, 40 16, 36 10"
          fill="none"
          stroke="#c46d27"
          strokeWidth="2.5"
          strokeLinecap="round"
          className={active ? 'animate-steam-1' : ''}
          opacity={active ? 0.72 : 0.35}
        />
        <path
          d="M48 28 C44 19, 52 14, 48 7"
          fill="none"
          stroke="#d98287"
          strokeWidth="2.5"
          strokeLinecap="round"
          className={active ? 'animate-steam-2' : ''}
          opacity={active ? 0.72 : 0.35}
        />
        <path
          d="M60 30 C56 22, 64 16, 60 10"
          fill="none"
          stroke="#c46d27"
          strokeWidth="2.5"
          strokeLinecap="round"
          className={active ? 'animate-steam-3' : ''}
          opacity={active ? 0.72 : 0.35}
        />

        {/* Saucer */}
        <ellipse cx="48" cy="76" rx="34" ry="7" fill="#ecd5bd" />
        <ellipse cx="48" cy="74" rx="28" ry="4.5" fill="#fffaf3" />

        {/* Handle */}
        <path
          d="M68 44 C82 44, 82 62, 66 62"
          fill="none"
          stroke="#c46d27"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Cup body */}
        <path
          d="M24 38 L72 38 C72 64, 62 73, 48 73 C34 73, 24 64, 24 38 Z"
          fill="#fffdf7"
          stroke="#c46d27"
          strokeWidth="2.5"
        />

        {/* Tea surface */}
        <ellipse cx="48" cy="39" rx="22" ry="5" fill="#b86b2d" />
        <ellipse cx="46" cy="38.5" rx="14" ry="2.2" fill="#e0a25e" opacity="0.55" />

        {/* Cute ribbon stripe */}
        <path
          d="M29 56 Q48 63 67 56"
          fill="none"
          stroke="#e89c9a"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export default function YuiTeaBreak({ data, onUpdate }) {
  const [secondsLeft, setSecondsLeft] = useState(data.breakMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [poppingSnack, setPoppingSnack] = useState(null)

  useEffect(() => {
    setIsRunning(false)
    setSecondsLeft(data.breakMinutes * 60)
  }, [data.breakMinutes])

  useEffect(() => {
    audioEngine.setVolume(data.masterVolume)
  }, [data.masterVolume])

  useEffect(() => {
    if (!isRunning) return
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval)
          setIsRunning(false)
          audioEngine.playBellChime()
          onUpdate((curr) => {
            const selectedSnack =
              SNACKS.find((s) => s.id === curr.selectedSnackId) || SNACKS[0]
            return {
              teaCupsToday: curr.teaCupsToday + 1,
              totalTeaCups: curr.totalTeaCups + 1,
              totalBreaksTaken: curr.totalBreaksTaken + 1,
              recentBreaks: [
                {
                  id: `break-${Date.now()}`,
                  snackId: selectedSnack.id,
                  label: `${curr.breakMinutes}m tea break`,
                  timestamp: new Date().toISOString(),
                },
                ...curr.recentBreaks,
              ].slice(0, 6),
            }
          })
          return data.breakMinutes * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [isRunning, data.breakMinutes])

  const handleBrewCup = () => {
    audioEngine.playTeaPop()
    const selectedSnack = SNACKS.find((s) => s.id === data.selectedSnackId) || SNACKS[0]
    onUpdate({
      teaCupsToday: data.teaCupsToday + 1,
      totalTeaCups: data.totalTeaCups + 1,
      totalBreaksTaken: data.totalBreaksTaken + 1,
      quoteIndex: (data.quoteIndex + 1) % YUI_QUOTES.length,
      recentBreaks: [
        {
          id: `cup-${Date.now()}`,
          snackId: selectedSnack.id,
          label: `Warm cup + ${selectedSnack.name}`,
          timestamp: new Date().toISOString(),
        },
        ...data.recentBreaks,
      ].slice(0, 6),
    })
  }

  const handleSelectSnack = (snackId) => {
    audioEngine.playTeaPop()
    setPoppingSnack(snackId)
    window.setTimeout(() => setPoppingSnack(null), 350)
    onUpdate({
      selectedSnackId: snackId,
      snackCounts: {
        ...data.snackCounts,
        [snackId]: (data.snackCounts[snackId] || 0) + 1,
      },
      quoteIndex: (data.quoteIndex + 1) % YUI_QUOTES.length,
    })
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

  const handleToggleCozyMix = () => {
    if (anyTrackActive) {
      audioEngine.stopAllTracks()
      onUpdate({
        activeTracks: { rain: false, vinyl: false, chords: false, kettle: false },
      })
    } else {
      audioEngine.setTrack('rain', true)
      audioEngine.setTrack('chords', true)
      onUpdate({
        activeTracks: { rain: true, vinyl: false, chords: true, kettle: false },
      })
    }
  }

  const currentQuote = YUI_QUOTES[data.quoteIndex % YUI_QUOTES.length]
  const currentSnack = SNACKS.find((s) => s.id === data.selectedSnackId) || SNACKS[0]

  return (
    <section
      id="yui-panel"
      aria-label="Yui After School Tea Time break tracker"
      className="animate-tab-enter grid grid-cols-1 lg:grid-cols-[1.32fr_0.92fr] gap-6 items-start"
    >
      {/* Left column: Tea break timer, snacks & lo-fi mixer */}
      <div className="flex flex-col gap-6">
        {/* Teacup Counter + Break Timer */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <SteamingTeacup active={isRunning || anyTrackActive} />
              <div>
                <div
                  className="text-xs font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--accent)' }}
                >
                  After School Tea Time
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span
                    id="yui-cup-count"
                    className="font-mono text-4xl font-bold tabular-nums"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {data.teaCupsToday}
                  </span>
                  <span className="text-sm font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                    {data.teaCupsToday === 1 ? 'cup today' : 'cups today'}
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--ink-tertiary)' }}>
                  {data.totalTeaCups} lifetime cups · Paired with {currentSnack.name}
                </p>
              </div>
            </div>

            <button
              id="yui-brew-btn"
              type="button"
              onClick={handleBrewCup}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-transform active:scale-[0.98] shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#fffdf7',
                boxShadow: '0 10px 22px -10px rgba(196, 109, 39, 0.55)',
              }}
            >
              <Plus className="w-4 h-4" />
              Brew a Cup
            </button>
          </div>

          <div
            className="mt-6 pt-5 border-t flex flex-wrap items-center justify-between gap-4"
            style={{ borderColor: 'var(--border-soft)' }}
          >
            <div className="flex items-center gap-3">
              <span
                className="font-mono text-2xl sm:text-3xl font-bold tabular-nums"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatTime(secondsLeft)}
              </span>
              <div className="inline-flex gap-1.5">
                {[5, 10, 15].map((mins) => {
                  const selected = data.breakMinutes === mins
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onUpdate({ breakMinutes: mins })}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'transparent',
                        borderColor: selected ? 'var(--accent)' : 'var(--border-soft)',
                        color: selected ? 'var(--accent)' : 'var(--ink-secondary)',
                      }}
                    >
                      {mins}m
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsRunning((r) => !r)
                  audioEngine.playTeaPop()
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors"
                style={{
                  backgroundColor: isRunning ? 'var(--accent-2-soft)' : 'var(--surface-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isRunning ? 'Pause Break' : 'Start Break'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false)
                  setSecondsLeft(data.breakMinutes * 60)
                }}
                className="p-2 rounded-xl border"
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--ink-secondary)',
                }}
                aria-label="Reset tea break timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Lo-Fi Audio Mixer */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Music className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Clubroom Lo-Fi Audio
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Blend cozy ambient sounds generated live in your browser.
              </p>
            </div>

            <button
              id="yui-cozy-mix-btn"
              type="button"
              onClick={handleToggleCozyMix}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors"
              style={{
                backgroundColor: anyTrackActive ? 'var(--accent)' : 'var(--accent-soft)',
                borderColor: anyTrackActive ? 'var(--accent)' : 'var(--border-soft)',
                color: anyTrackActive ? '#fffdf7' : 'var(--accent)',
              }}
            >
              {anyTrackActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              {anyTrackActive ? 'Mute All' : 'Play Cozy Mix'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AUDIO_TRACKS.map((track) => {
              const Icon = track.icon
              const active = Boolean(data.activeTracks[track.id])
              return (
                <button
                  key={track.id}
                  id={`yui-audio-${track.id}`}
                  type="button"
                  onClick={() => handleToggleTrack(track.id)}
                  className="text-left rounded-2xl p-4 border flex items-center justify-between gap-3 transition-all"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-canvas)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-soft)',
                  }}
                  aria-pressed={active}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--surface-muted)',
                        color: active ? '#fffdf7' : 'var(--ink-secondary)',
                      }}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{track.label}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                        {track.desc}
                      </div>
                    </div>
                  </div>

                  {/* Mini equalizer indicator */}
                  <div className="flex items-end gap-0.5 h-5 w-5 justify-end" aria-hidden="true">
                    {[0, 1, 2].map((bar) => (
                      <span
                        key={bar}
                        className="w-1 rounded-full"
                        style={{
                          height: active ? '100%' : '35%',
                          backgroundColor: active ? 'var(--accent)' : 'var(--border-strong)',
                          animation: active
                            ? `wave-bounce ${0.85 + bar * 0.18}s ease-in-out infinite`
                            : 'none',
                          transformOrigin: 'bottom',
                        }}
                      />
                    ))}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-3 mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <Volume2 className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-secondary)' }} />
            <label htmlFor="yui-volume-slider" className="text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--ink-secondary)' }}>
              Master Volume
            </label>
            <input
              id="yui-volume-slider"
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

        {/* Snack Tray */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
              <CakeSlice className="w-4 h-4" style={{ color: 'var(--accent-2)' }} />
              Tea Table Snacks
            </h3>
            <span className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
              Tap a treat to pair &amp; log
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {SNACKS.map((snack) => {
              const Icon = snack.icon
              const selected = data.selectedSnackId === snack.id
              const count = data.snackCounts[snack.id] || 0
              const popping = poppingSnack === snack.id
              return (
                <button
                  key={snack.id}
                  id={`yui-snack-${snack.id}`}
                  type="button"
                  onClick={() => handleSelectSnack(snack.id)}
                  className={`text-left rounded-2xl p-3.5 border transition-all ${popping ? 'animate-snack-pop' : ''}`}
                  style={{
                    backgroundColor: selected ? 'var(--accent-2-soft)' : 'var(--surface-canvas)',
                    borderColor: selected ? 'var(--accent-2)' : 'var(--border-soft)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${snack.color}20`, color: snack.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className="font-mono text-xs font-bold px-2 py-0.5 rounded-full tabular-nums"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      ×{count}
                    </span>
                  </div>
                  <div className="text-xs font-bold leading-snug">{snack.name}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-tertiary)' }}>
                    {snack.note}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Right column: Yui portrait & recent breaks log */}
      <div className="flex flex-col gap-5">
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2"
              style={{ borderColor: 'var(--accent-2)' }}
            >
              <img
                src="./images/yui.jpg"
                alt="Yui Hirasawa smiling with a warm teacup in the music clubroom"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
                <Coffee className="w-3.5 h-3.5" />
                Light Music Club
              </div>
              <h2
                className="text-2xl font-bold leading-tight mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Yui Hirasawa
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Warm Breaks &amp; Lo-Fi Calm
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTeaPop()
              onUpdate({ quoteIndex: (data.quoteIndex + 1) % YUI_QUOTES.length })
            }}
            className="w-full text-left rounded-2xl p-4 border transition-colors"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
            }}
            title="Click for another cozy note"
          >
            <p
              className="text-sm leading-relaxed italic"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--ink-primary)',
              }}
            >
              “{currentQuote}”
            </p>
            <span
              className="inline-block mt-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-tertiary)' }}
            >
              Tap quote for next note →
            </span>
          </button>
        </div>

        {/* Recent Tea Breaks */}
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <Coffee className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Recent Tea Breaks
            </h3>
            <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
              {data.totalBreaksTaken} total
            </span>
          </div>

          {data.recentBreaks.length === 0 ? (
            <p className="text-xs py-4 text-center" style={{ color: 'var(--ink-tertiary)' }}>
              No tea breaks logged yet. Brew your first cup!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {data.recentBreaks.slice(0, 5).map((entry) => {
                const snack = SNACKS.find((s) => s.id === entry.snackId) || SNACKS[0]
                const SnackIcon = snack.icon
                return (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 border"
                    style={{
                      backgroundColor: 'var(--surface-canvas)',
                      borderColor: 'var(--border-soft)',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${snack.color}20`, color: snack.color }}
                      >
                        <SnackIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-semibold truncate">{entry.label}</span>
                    </div>
                    <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--ink-tertiary)' }}>
                      {formatClockTime(entry.timestamp)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
