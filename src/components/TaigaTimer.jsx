import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Coffee,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { audioEngine } from '../utils/audioEngine'

const TAIGA_QUOTES = [
  'B-baka! I am only keeping watch with this wooden sword so you do not slack off.',
  'Eyes on your work! Twenty-five minutes of pure focus—then I might let you blink.',
  'Do not dare touch your phone while the countdown is running. Got it?',
  'Hmph. That streak is not terrible... keep swinging until the daily goal is clear.',
  'You look tired. Stand up and stretch during the rest block—that is an order!',
  'Even the Palmtop Tiger takes a proper breather. Earn your tea with Yui next.',
]

const FOCUS_PRESETS = [15, 25, 45, 50]

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function BokkenSwordProgress({ progress, swinging }) {
  const clamped = Math.max(0, Math.min(1, progress))
  const bladeLength = 250
  const fillWidth = Math.round(bladeLength * clamped)

  return (
    <div className="w-full max-w-md mx-auto select-none" aria-hidden="true">
      <svg
        viewBox="0 0 380 48"
        className={`w-full h-11 overflow-visible ${swinging ? 'animate-bokken-swing' : ''}`}
      >
        <defs>
          <linearGradient id="bokkenWood" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#6f4222" />
            <stop offset="50%" stopColor="#9c6334" />
            <stop offset="100%" stopColor="#b97b42" />
          </linearGradient>
          <linearGradient id="bladeFill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#8c1828" />
            <stop offset="72%" stopColor="#c42537" />
            <stop offset="100%" stopColor="#e1a934" />
          </linearGradient>
        </defs>

        {/* Hilt wrap (tsuka) */}
        <rect x="18" y="18" width="76" height="12" rx="5" fill="#4f291c" />
        {[28, 40, 52, 64, 76].map((x) => (
          <path
            key={x}
            d={`M${x} 18 L${x + 6} 24 L${x} 30`}
            stroke="#c99224"
            strokeWidth="2"
            fill="none"
            opacity="0.82"
          />
        ))}

        {/* Guard (tsuba) */}
        <rect x="92" y="9" width="12" height="30" rx="5" fill="#c99224" />
        <rect x="95" y="12" width="6" height="24" rx="3" fill="#7c5210" opacity="0.35" />

        {/* Wooden blade track */}
        <path
          d="M104 16 L342 15 Q358 15 362 21 Q354 29 338 30 L104 31 Z"
          fill="url(#bokkenWood)"
          opacity="0.28"
        />

        {/* Active crimson-gold charge fill */}
        <clipPath id="bladeClip">
          <path d="M104 16 L342 15 Q358 15 362 21 Q354 29 338 30 L104 31 Z" />
        </clipPath>
        <g clipPath="url(#bladeClip)">
          <rect
            x="104"
            y="12"
            width={Math.max(8, fillWidth + 8)}
            height="22"
            fill="url(#bladeFill)"
            style={{ transition: 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
          {clamped > 0.04 && (
            <circle
              cx={104 + fillWidth}
              cy="22"
              r="6"
              fill="#f9d976"
              opacity="0.7"
            />
          )}
        </g>

        {/* Crisp outline */}
        <path
          d="M104 16 L342 15 Q358 15 362 21 Q354 29 338 30 L104 31 Z"
          fill="none"
          stroke="#6f4222"
          strokeWidth="1.5"
          opacity="0.55"
        />
      </svg>
    </div>
  )
}

export default function TaigaTimer({ data, onUpdate, onSwitchToYui }) {
  const modeMinutes = useMemo(() => {
    if (data.mode === 'short') return data.shortBreakMinutes
    if (data.mode === 'long') return data.longBreakMinutes
    return data.focusMinutes
  }, [data.mode, data.focusMinutes, data.shortBreakMinutes, data.longBreakMinutes])

  const totalSeconds = modeMinutes * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [slashKey, setSlashKey] = useState(0)
  const [swordSwinging, setSwordSwinging] = useState(false)
  const [justCompleted, setJustCompleted] = useState(false)
  const [sessionLabel, setSessionLabel] = useState('')
  const prevTotalRef = useRef(totalSeconds)

  // Keep timer synchronized when mode or preset duration changes while paused
  useEffect(() => {
    if (prevTotalRef.current !== totalSeconds) {
      prevTotalRef.current = totalSeconds
      setIsRunning(false)
      setSecondsLeft(totalSeconds)
      setJustCompleted(false)
    }
  }, [totalSeconds])

  const triggerSwordAction = () => {
    setSlashKey((k) => k + 1)
    setSwordSwinging(true)
    window.setTimeout(() => setSwordSwinging(false), 520)
  }

  const finishSession = (manual = false) => {
    setIsRunning(false)
    setSecondsLeft(totalSeconds)
    setJustCompleted(true)
    triggerSwordAction()

    if (data.soundEnabled) {
      audioEngine.playBellChime()
    }

    if (data.mode === 'focus') {
      const earnedMinutes = manual
        ? Math.max(1, Math.round((totalSeconds - secondsLeft) / 60) || data.focusMinutes)
        : data.focusMinutes
      onUpdate((prev) => ({
        completedToday: prev.completedToday + 1,
        totalSessions: prev.totalSessions + 1,
        totalFocusMinutes: prev.totalFocusMinutes + earnedMinutes,
        quoteIndex: (prev.quoteIndex + 1) % TAIGA_QUOTES.length,
      }))
    } else {
      onUpdate((prev) => ({
        quoteIndex: (prev.quoteIndex + 1) % TAIGA_QUOTES.length,
      }))
    }
  }

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          window.setTimeout(() => finishSession(false), 20)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isRunning, data.mode, data.focusMinutes, data.soundEnabled, totalSeconds])

  const handleToggleRun = () => {
    const next = !isRunning
    setIsRunning(next)
    setJustCompleted(false)
    if (next) {
      triggerSwordAction()
      if (data.soundEnabled) {
        audioEngine.playBokkenClack()
      }
    }
  }

  const handleReset = () => {
    setIsRunning(false)
    setSecondsLeft(totalSeconds)
    setJustCompleted(false)
  }

  const handleModeChange = (nextMode) => {
    setIsRunning(false)
    setJustCompleted(false)
    onUpdate({ mode: nextMode })
  }

  const handleAdjustMinutes = (delta) => {
    if (isRunning) return
    const next = Math.max(1, Math.min(90, modeMinutes + delta))
    if (data.mode === 'focus') onUpdate({ focusMinutes: next })
    else if (data.mode === 'short') onUpdate({ shortBreakMinutes: next })
    else onUpdate({ longBreakMinutes: next })
  }

  const handlePreset = (mins) => {
    setIsRunning(false)
    setJustCompleted(false)
    onUpdate({ mode: 'focus', focusMinutes: mins })
  }

  const cycleQuote = () => {
    onUpdate({ quoteIndex: (data.quoteIndex + 1) % TAIGA_QUOTES.length })
    if (data.soundEnabled) audioEngine.playBokkenClack()
  }

  const elapsed = Math.max(0, totalSeconds - secondsLeft)
  const progress = totalSeconds > 0 ? elapsed / totalSeconds : 0
  const ringRadius = 108
  const circumference = 2 * Math.PI * ringRadius
  const dashOffset = circumference * (1 - progress)

  const goalPips = Math.max(data.dailyGoal, data.completedToday)
  const currentQuote = TAIGA_QUOTES[data.quoteIndex % TAIGA_QUOTES.length]

  const modeTitle =
    data.mode === 'focus'
      ? 'Focus Strike'
      : data.mode === 'short'
        ? 'Short Rest'
        : 'Full Rest'

  return (
    <section
      id="taiga-panel"
      aria-label="Taiga wooden-sword Pomodoro focus timer"
      className="animate-tab-enter grid grid-cols-1 lg:grid-cols-[1.32fr_0.92fr] gap-6 items-start"
    >
      {/* Left: Fierce Pomodoro Timer Card */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        {/* Diagonal slash sheen micro-interaction */}
        {slashKey > 0 && (
          <div
            key={slashKey}
            aria-hidden="true"
            className="animate-sword-slash pointer-events-none absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-transparent via-[#e1a934]/30 to-transparent"
          />
        )}

        {/* Top mode selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div
            role="group"
            aria-label="Timer mode"
            className="inline-flex p-1 rounded-2xl border"
            style={{
              backgroundColor: 'var(--surface-muted)',
              borderColor: 'var(--border-soft)',
            }}
          >
            {[
              { id: 'focus', label: 'Focus Strike' },
              { id: 'short', label: 'Short Rest' },
              { id: 'long', label: 'Full Rest' },
            ].map((mode) => {
              const active = data.mode === mode.id
              return (
                <button
                  key={mode.id}
                  id={`taiga-mode-${mode.id}`}
                  type="button"
                  onClick={() => handleModeChange(mode.id)}
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? '#fffaf3' : 'var(--ink-secondary)',
                    boxShadow: active
                      ? '0 6px 14px -6px rgba(139, 29, 44, 0.55)'
                      : 'none',
                  }}
                >
                  {mode.label}
                </button>
              )
            })}
          </div>

          <button
            id="taiga-sound-toggle"
            type="button"
            onClick={() => onUpdate({ soundEnabled: !data.soundEnabled })}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors"
            style={{
              backgroundColor: data.soundEnabled
                ? 'var(--accent-2-soft)'
                : 'transparent',
              borderColor: 'var(--border-soft)',
              color: data.soundEnabled ? 'var(--ink-primary)' : 'var(--ink-tertiary)',
            }}
            aria-label={data.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {data.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{data.soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>

        {/* Optional current focus intent */}
        <div className="mb-5">
          <label htmlFor="taiga-session-intent" className="sr-only">
            What are you focusing on?
          </label>
          <input
            id="taiga-session-intent"
            type="text"
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            placeholder="Name your focus target (e.g., Linear algebra proofs)..."
            className="w-full px-4 py-2.5 rounded-xl text-sm border outline-none transition-colors"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
              color: 'var(--ink-primary)',
            }}
          />
        </div>

        {/* Circular countdown gauge */}
        <div className="flex flex-col items-center justify-center my-2">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <svg viewBox="0 0 248 248" className="w-full h-full -rotate-90">
              <circle
                cx="124"
                cy="124"
                r={ringRadius}
                fill="none"
                stroke="var(--surface-muted)"
                strokeWidth="12"
              />
              <circle
                cx="124"
                cy="124"
                r={ringRadius}
                fill="none"
                stroke={isRunning ? 'var(--accent)' : 'var(--accent-2)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{
                  transition: 'stroke-dashoffset 320ms linear, stroke 300ms ease',
                }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span
                className="text-xs uppercase tracking-[0.2em] font-semibold mb-2"
                style={{ color: 'var(--accent)' }}
              >
                {isRunning ? 'Strike Active' : modeTitle}
              </span>
              <div
                id="taiga-countdown"
                className="font-mono text-5xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatTime(secondsLeft)}
              </div>

              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => handleAdjustMinutes(-1)}
                  disabled={isRunning || modeMinutes <= 1}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-opacity disabled:opacity-35"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-secondary)',
                    backgroundColor: 'var(--surface-canvas)',
                  }}
                  aria-label="Decrease minutes by 1"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span
                  className="text-xs font-semibold tabular-nums min-w-[3.8rem]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {modeMinutes} min
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustMinutes(1)}
                  disabled={isRunning || modeMinutes >= 90}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-opacity disabled:opacity-35"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-secondary)',
                    backgroundColor: 'var(--surface-canvas)',
                  }}
                  aria-label="Increase minutes by 1"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Wooden bokken blade progress */}
          <BokkenSwordProgress progress={progress} swinging={swordSwinging} />
        </div>

        {/* Presets */}
        {data.mode === 'focus' && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2 mb-6">
            {FOCUS_PRESETS.map((mins) => {
              const selected = data.focusMinutes === mins
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handlePreset(mins)}
                  className="px-3 py-1 rounded-full text-xs font-semibold border transition-all"
                  style={{
                    backgroundColor: selected
                      ? 'var(--accent-soft)'
                      : 'transparent',
                    borderColor: selected
                      ? 'var(--accent)'
                      : 'var(--border-soft)',
                    color: selected ? 'var(--accent)' : 'var(--ink-secondary)',
                  }}
                >
                  {mins}m
                </button>
              )
            })}
          </div>
        )}

        {/* Primary Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <button
            id="taiga-start-btn"
            type="button"
            onClick={handleToggleRun}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm sm:text-base font-bold transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#fffaf3',
              boxShadow: '0 12px 24px -10px rgba(166, 30, 46, 0.55)',
            }}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                Pause Strike
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                {secondsLeft < totalSeconds ? 'Resume Strike' : 'Start Strike'}
              </>
            )}
          </button>

          <button
            id="taiga-reset-btn"
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-sm font-semibold border transition-colors"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
              color: 'var(--ink-secondary)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>

          <button
            id="taiga-complete-btn"
            type="button"
            onClick={() => finishSession(true)}
            className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-sm font-semibold border transition-colors"
            style={{
              backgroundColor: 'var(--accent-2-soft)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
            title="Log this session complete right away"
          >
            <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            Finish
          </button>
        </div>

        {/* Completion handoff banner */}
        {justCompleted && (
          <div
            className="mt-6 rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--accent-2-soft)',
              borderColor: 'var(--accent-2)',
            }}
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>
                {data.mode === 'focus'
                  ? 'Clean strike! Focus block saved to your streak.'
                  : 'Rest complete! Ready for the next round?'}
              </span>
            </div>
            <button
              type="button"
              onClick={onSwitchToYui}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: '#fffaf3',
              }}
            >
              <Coffee className="w-3.5 h-3.5" />
              Tea Break with Yui
            </button>
          </div>
        )}
      </div>

      {/* Right: Taiga Portrait & Streak Card */}
      <div className="flex flex-col gap-5">
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2"
              style={{ borderColor: 'var(--accent-2)' }}
            >
              <img
                src="./images/taiga.jpg"
                alt="Taiga Aisaka holding a wooden bokken sword"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
                <Swords className="w-3.5 h-3.5" />
                Palmtop Tiger
              </div>
              <h2
                className="text-2xl font-bold leading-tight mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Taiga Aisaka
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Fierce Focus &amp; Discipline
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cycleQuote}
            className="w-full text-left rounded-2xl p-4 border transition-colors"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
            }}
            title="Click for another pep talk"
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
              Tap quote for next line →
            </span>
          </button>
        </div>

        {/* Daily Focus Stats */}
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <Flame className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Dojo Focus Record
            </h3>
            <span
              className="text-xs font-semibold tabular-nums"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Goal: {data.completedToday} / {data.dailyGoal}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-5">
            {Array.from({ length: goalPips }).map((_, idx) => {
              const filled = idx < data.completedToday
              return (
                <div
                  key={idx}
                  className="h-3 flex-1 rounded-full transition-all"
                  style={{
                    backgroundColor: filled
                      ? 'var(--accent)'
                      : 'var(--surface-muted)',
                  }}
                />
              )
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div
              className="rounded-2xl py-3 px-2 border"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                {data.streakDays}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Day Streak
              </div>
            </div>
            <div
              className="rounded-2xl py-3 px-2 border"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                {data.totalSessions}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Strikes
              </div>
            </div>
            <div
              className="rounded-2xl py-3 px-2 border"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                {data.totalFocusMinutes}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Focus Min
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
              Daily goal strikes
            </span>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ dailyGoal: Math.max(1, data.dailyGoal - 1) })}
                className="w-7 h-7 rounded-lg border flex items-center justify-center"
                style={{ borderColor: 'var(--border-soft)', color: 'var(--ink-secondary)' }}
                aria-label="Decrease daily goal"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-mono text-xs font-bold w-4 text-center">{data.dailyGoal}</span>
              <button
                type="button"
                onClick={() => onUpdate({ dailyGoal: Math.min(10, data.dailyGoal + 1) })}
                className="w-7 h-7 rounded-lg border flex items-center justify-center"
                style={{ borderColor: 'var(--border-soft)', color: 'var(--ink-secondary)' }}
                aria-label="Increase daily goal"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
