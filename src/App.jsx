import { useEffect, useState } from 'react'
import { CheckCircle2, Coffee, Eye, Headphones, RotateCcw, Swords } from 'lucide-react'
import MommyAsmr from './components/MommyAsmr'
import RikkaQuests from './components/RikkaQuests'
import TaigaTimer from './components/TaigaTimer'
import YuiTeaBreak from './components/YuiTeaBreak'
import { audioEngine } from './utils/audioEngine'
import { getDefaultState, loadState, saveState } from './utils/storage'

const AVATARS = {
  taiga: './images/taiga.jpg',
  yui: './images/yui.jpg',
  rikka: './images/rikka.jpg',
}

const TABS = [
  {
    id: 'taiga',
    label: 'Taiga',
    subtitle: 'Focus Timer',
    avatar: AVATARS.taiga,
    icon: Swords,
  },
  {
    id: 'yui',
    label: 'Yui',
    subtitle: 'Tea & Lo-Fi',
    avatar: AVATARS.yui,
    icon: Coffee,
  },
  {
    id: 'rikka',
    label: 'Rikka',
    subtitle: 'Wicked Eye',
    avatar: AVATARS.rikka,
    icon: Eye,
  },
  {
    id: 'mommy',
    label: 'Mommy',
    subtitle: 'Cozy ASMR',
    avatar: null, // Uses currently selected companion in state.mommy.companion
    icon: Headphones,
  },
]

export default function App() {
  const [state, setState] = useState(() => loadState())
  const [savedPulse, setSavedPulse] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  // Persist every state change in localStorage
  useEffect(() => {
    saveState(state)
    setSavedPulse(true)
    const id = window.setTimeout(() => setSavedPulse(false), 900)
    return () => window.clearTimeout(id)
  }, [state])

  // Stop ambient audio only on page unload/unmount
  useEffect(() => {
    return () => {
      audioEngine.stopAllTracks()
    }
  }, [])

  const updateSlice = (slice, patchOrFn) => {
    setState((prev) => {
      const current = prev[slice]
      const patch =
        typeof patchOrFn === 'function' ? patchOrFn(current) : patchOrFn
      return {
        ...prev,
        [slice]: {
          ...current,
          ...patch,
        },
      }
    })
  }

  const handleTabChange = (tabId) => {
    setState((prev) => ({ ...prev, activeTab: tabId }))
    setConfirmReset(false)
  }

  const handleResetAll = () => {
    audioEngine.stopAllTracks()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    const fresh = getDefaultState()
    setState(fresh)
    setConfirmReset(false)
  }

  const themeClass = `theme-${state.activeTab}`

  return (
    <div className={`theme-shell paper-grain ${themeClass}`}>
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Header & Character Tab Switcher */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-7 sm:mb-9">
          <div>
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Study &amp; Break Trio
            </h1>
            <p className="text-sm mt-2" style={{ color: 'var(--ink-secondary)' }}>
              Focus with Taiga · Recharge with Yui · Banish with Rikka · Cozy ASMR
            </p>
          </div>

          <nav
            aria-label="Study companion tabs"
            className="surface-card grid grid-cols-4 sm:inline-flex p-1.5 rounded-2xl gap-1 self-start lg:self-auto w-full sm:w-auto"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = state.activeTab === tab.id
              const avatarSrc =
                tab.avatar || AVATARS[state.mommy?.companion] || AVATARS.yui
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 px-1.5 sm:px-3.5 py-2 rounded-xl transition-all min-w-0"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active
                      ? tab.id === 'rikka'
                        ? '#0b0918'
                        : '#fffaf3'
                      : 'var(--ink-secondary)',
                    boxShadow: active
                      ? '0 8px 18px -10px rgba(0, 0, 0, 0.4)'
                      : 'none',
                  }}
                >
                  <img
                    src={avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover object-top border shrink-0"
                    style={{
                      borderColor: active
                        ? 'rgba(255,255,255,0.65)'
                        : 'var(--border-soft)',
                    }}
                  />
                  <div className="text-center sm:text-left leading-tight min-w-0">
                    <div className="text-[11px] sm:text-sm font-bold flex items-center justify-center sm:justify-start gap-1 whitespace-nowrap">
                      <span>{tab.label}</span>
                      <Icon className="w-3 h-3 opacity-80 hidden sm:inline" />
                    </div>
                    <div
                      className="text-[10px] font-medium hidden sm:block whitespace-nowrap"
                      style={{
                        opacity: active ? 0.88 : 0.72,
                      }}
                    >
                      {tab.subtitle}
                    </div>
                  </div>
                </button>
              )
            })}
          </nav>
        </header>

        {/* Active Companion View */}
        <main>
          {state.activeTab === 'taiga' && (
            <TaigaTimer
              data={state.taiga}
              onUpdate={(patch) => updateSlice('taiga', patch)}
              onSwitchToYui={() => handleTabChange('yui')}
            />
          )}

          {state.activeTab === 'yui' && (
            <YuiTeaBreak
              data={state.yui}
              onUpdate={(patch) => updateSlice('yui', patch)}
            />
          )}

          {state.activeTab === 'rikka' && (
            <RikkaQuests
              data={state.rikka}
              onUpdate={(patch) => updateSlice('rikka', patch)}
            />
          )}

          {state.activeTab === 'mommy' && (
            <MommyAsmr
              data={state.mommy}
              onUpdate={(patch) => updateSlice('mommy', patch)}
            />
          )}
        </main>

        {/* Subtle Footer */}
        <footer
          className="mt-10 pt-5 border-t flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{
            borderColor: 'var(--border-soft)',
            color: 'var(--ink-tertiary)',
          }}
        >
          <div className="inline-flex items-center gap-2">
            <CheckCircle2
              className="w-3.5 h-3.5 transition-transform"
              style={{
                color: savedPulse ? 'var(--accent)' : 'var(--ink-tertiary)',
                transform: savedPulse ? 'scale(1.15)' : 'scale(1)',
              }}
            />
            <span>All streaks, tea breaks, and banished realms save automatically in localStorage.</span>
          </div>

          <div className="flex items-center gap-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <RotateCcw className="w-3 h-3" />
                Reset demo data
              </button>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span>Reset everything?</span>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-2.5 py-1 rounded-lg font-bold"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: state.activeTab === 'rikka' ? '#0b0918' : '#fffaf3',
                  }}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded-lg font-semibold border"
                  style={{ borderColor: 'var(--border-soft)' }}
                >
                  Cancel
                </button>
              </span>
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}
