import { useMemo, useState } from 'react'
import {
  Check,
  Eye,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { audioEngine } from '../utils/audioEngine'

const RIKKA_QUOTES = [
  'Reality be rent! Synapse break! Vanishment, this world!',
  'The Wicked Eye perceives every unfinished task lurking in the shadow realm.',
  'Seal your errands with intent. Once checked off, they collapse into Banished Realms!',
  'Even dark mages start with small Ember quests before conquering the Abyss.',
  'The Ethereal Horizon awaits... clear one more scroll before midnight!',
  'My Tyrant’s Eye glows cyan when your focus remains unbroken.',
]

const RANKS = [
  { id: 'ember', label: 'Ember', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' },
  { id: 'shadow', label: 'Shadow', color: '#9b7cf6', bg: 'rgba(155, 124, 246, 0.16)' },
  { id: 'abyss', label: 'Abyss', color: '#38d9e8', bg: 'rgba(56, 217, 232, 0.14)' },
]

const TAGS = ['Study', 'Focus', 'Code', 'Space', 'Life']

function getEyePowerTier(banishedCount) {
  if (banishedCount >= 12) return { title: 'Wicked Sovereign', next: null, pct: 100 }
  if (banishedCount >= 7) return { title: 'Ethereal Warden', next: 12, pct: Math.round(((banishedCount - 7) / 5) * 100) }
  if (banishedCount >= 3) return { title: 'Awakened Seer', next: 7, pct: Math.round(((banishedCount - 3) / 4) * 100) }
  return { title: 'Novice Vessel', next: 3, pct: Math.round((banishedCount / 3) * 100) }
}

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
  } catch {
    return 'Today'
  }
}

export default function RikkaQuests({ data, onUpdate }) {
  const [title, setTitle] = useState('')
  const [rank, setRank] = useState('shadow')
  const [tag, setTag] = useState('Study')
  const [vanishingId, setVanishingId] = useState(null)
  const [burstInfo, setBurstInfo] = useState(null)

  const filteredQuests = useMemo(() => {
    if (data.filter === 'all') return data.quests
    return data.quests.filter((q) => q.rank === data.filter)
  }, [data.quests, data.filter])

  const tier = getEyePowerTier(data.banishedRealms.length)
  const currentQuote = RIKKA_QUOTES[data.quoteIndex % RIKKA_QUOTES.length]

  const handleAddQuest = (e) => {
    e.preventDefault()
    const clean = title.trim()
    if (!clean) return
    audioEngine.playTeaPop()

    const newQuest = {
      id: `quest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      rank,
      tag,
      createdAt: new Date().toISOString(),
    }

    onUpdate({
      quests: [newQuest, ...data.quests],
    })
    setTitle('')
  }

  const handleBanishQuest = (quest) => {
    if (vanishingId) return
    setVanishingId(quest.id)
    setBurstInfo({ id: Date.now(), title: quest.title })
    audioEngine.playVanishmentChord()

    window.setTimeout(() => {
      const nextNum = data.banishedRealms.length + 1
      const realmCode = `R-${String(nextNum).padStart(3, '0')}`
      const banishedEntry = {
        ...quest,
        banishedAt: new Date().toISOString(),
        realmCode,
      }
      onUpdate({
        quests: data.quests.filter((item) => item.id !== quest.id),
        banishedRealms: [banishedEntry, ...data.banishedRealms],
        quoteIndex: 0,
      })
      setVanishingId(null)
    }, 460)

    window.setTimeout(() => {
      setBurstInfo(null)
    }, 1200)
  }

  const handleRestoreRealm = (realm) => {
    audioEngine.playTeaPop()
    const { banishedAt, realmCode, ...restored } = realm
    onUpdate({
      banishedRealms: data.banishedRealms.filter((r) => r.id !== realm.id),
      quests: [restored, ...data.quests],
    })
  }

  const handleDeleteQuest = (questId) => {
    onUpdate({
      quests: data.quests.filter((q) => q.id !== questId),
    })
  }

  const handleEraseRealm = (realmId) => {
    onUpdate({
      banishedRealms: data.banishedRealms.filter((r) => r.id !== realmId),
    })
  }

  const handleClearArchive = () => {
    onUpdate({ banishedRealms: [] })
  }

  const getRankMeta = (rankId) => RANKS.find((r) => r.id === rankId) || RANKS[1]

  return (
    <section
      id="rikka-panel"
      aria-label="Rikka Wicked Eye to-do list and Banished Realms"
      className="animate-tab-enter relative grid grid-cols-1 lg:grid-cols-[1.36fr_0.9fr] gap-6 items-start"
    >
      {/* Dramatic Vanishment burst overlay */}
      {burstInfo && (
        <div
          key={burstInfo.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          <div className="absolute inset-0 bg-[#0b081b]/45 backdrop-blur-[2px]" />
          <div className="relative flex flex-col items-center justify-center text-center">
            <svg
              viewBox="0 0 260 260"
              className="w-64 h-64 sm:w-80 sm:h-80 animate-vanishment-ring"
              aria-hidden="true"
            >
              <circle cx="130" cy="130" r="118" fill="none" stroke="#38d9e8" strokeWidth="1.8" opacity="0.85" />
              <circle cx="130" cy="130" r="96" fill="none" stroke="#9b7cf6" strokeWidth="1.5" strokeDasharray="8 6" />
              <polygon
                points="130,22 224,185 36,185"
                fill="none"
                stroke="#38d9e8"
                strokeWidth="1.6"
                opacity="0.78"
              />
              <polygon
                points="130,238 224,75 36,75"
                fill="none"
                stroke="#9b7cf6"
                strokeWidth="1.6"
                opacity="0.78"
              />
              <circle cx="130" cy="130" r="46" fill="none" stroke="#38d9e8" strokeWidth="2.2" />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 animate-vanishment-banner">
              <span
                className="text-xs uppercase tracking-[0.28em] font-semibold mb-1.5"
                style={{ color: '#9b7cf6', fontFamily: 'var(--font-arcane)' }}
              >
                Realm Sealed
              </span>
              <span
                className="text-2xl sm:text-3xl font-bold uppercase"
                style={{
                  color: '#edf2ff',
                  fontFamily: 'var(--font-arcane)',
                  textShadow: '0 0 24px rgba(56, 217, 232, 0.72)',
                }}
              >
                Vanishment, this world!
              </span>
              <span
                className="mt-2 text-xs font-medium max-w-xs truncate"
                style={{ color: '#9feef6' }}
              >
                {burstInfo.title}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Left: Quests & Banished Realms */}
      <div className="flex flex-col gap-6">
        {/* Add Quest Card */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <div
                className="text-xs font-bold uppercase tracking-[0.18em] flex items-center gap-1.5"
                style={{ color: 'var(--accent)', fontFamily: 'var(--font-arcane)' }}
              >
                <Eye className="w-3.5 h-3.5" />
                Wicked Eye Ledger
              </div>
              <h2
                className="text-xl sm:text-2xl font-bold mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Active Quests
              </h2>
            </div>

            <div className="flex items-center gap-4 text-right">
              <div>
                <div className="font-mono text-xl font-bold tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                  {data.quests.length}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--ink-tertiary)' }}>Active</div>
              </div>
              <div className="w-px h-7" style={{ backgroundColor: 'var(--border-soft)' }} />
              <div>
                <div
                  id="rikka-banished-count"
                  className="font-mono text-xl font-bold tabular-nums"
                  style={{ color: 'var(--accent)' }}
                >
                  {data.banishedRealms.length}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--ink-tertiary)' }}>Banished</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddQuest} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="rikka-quest-input" className="sr-only">
                New quest title
              </label>
              <input
                id="rikka-quest-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Inscribe a new quest to conquer..."
                className="flex-1 px-4 py-3 rounded-2xl text-sm border outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--ink-primary)',
                }}
              />
              <button
                id="rikka-add-quest"
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl text-sm font-bold transition-transform active:scale-[0.98] shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#0b0918',
                  boxShadow: '0 10px 22px -10px rgba(56, 217, 232, 0.55)',
                }}
              >
                <Plus className="w-4 h-4" />
                Seal Quest
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold mr-1" style={{ color: 'var(--ink-tertiary)' }}>
                  Rank:
                </span>
                {RANKS.map((r) => {
                  const selected = rank === r.id
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRank(r.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all"
                      style={{
                        backgroundColor: selected ? r.bg : 'transparent',
                        borderColor: selected ? r.color : 'var(--border-soft)',
                        color: selected ? r.color : 'var(--ink-secondary)',
                      }}
                    >
                      {r.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <label htmlFor="rikka-tag-select" className="text-[11px] font-semibold" style={{ color: 'var(--ink-tertiary)' }}>
                  Tag:
                </label>
                <select
                  id="rikka-tag-select"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="text-xs font-semibold rounded-xl px-2.5 py-1 border outline-none"
                  style={{
                    backgroundColor: 'var(--surface-canvas)',
                    borderColor: 'var(--border-soft)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {TAGS.map((t) => (
                    <option key={t} value={t} style={{ backgroundColor: '#181430', color: '#edf2ff' }}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>

          {/* Filter pills */}
          <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            {[{ id: 'all', label: 'All Quests' }, ...RANKS].map((f) => {
              const active = data.filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdate({ filter: f.id })}
                  className="px-3 py-1 rounded-full text-xs font-semibold border transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    borderColor: active ? 'var(--accent)' : 'var(--border-soft)',
                    color: active ? 'var(--accent)' : 'var(--ink-secondary)',
                  }}
                >
                  {f.label}
                </button>
              )
            })}
          </div>

          {/* Active Quests list */}
          <div className="mt-4 space-y-2.5">
            {filteredQuests.length === 0 ? (
              <div
                className="rounded-2xl p-6 text-center border border-dashed"
                style={{
                  borderColor: 'var(--border-soft)',
                  color: 'var(--ink-tertiary)',
                }}
              >
                <Sparkles className="w-5 h-5 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
                <p className="text-sm font-medium">All quiet in this realm. Inscribe a quest above!</p>
              </div>
            ) : (
              filteredQuests.map((quest) => {
                const meta = getRankMeta(quest.rank)
                const isVanishing = vanishingId === quest.id
                return (
                  <div
                    key={quest.id}
                    className={`rounded-2xl p-3.5 sm:p-4 border flex items-center justify-between gap-3 transition-colors ${isVanishing ? 'animate-realm-banish' : ''}`}
                    style={{
                      backgroundColor: 'var(--surface-canvas)',
                      borderColor: 'var(--border-soft)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleBanishQuest(quest)}
                        aria-label={`Banish quest: ${quest.title}`}
                        className="w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all hover:scale-105"
                        style={{
                          borderColor: 'var(--accent)',
                          backgroundColor: isVanishing ? 'var(--accent)' : 'transparent',
                          color: '#0b0918',
                        }}
                        title="Check off to banish into the archive"
                      >
                        {isVanishing && <Check className="w-4 h-4 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-snug break-words" style={{ color: 'var(--ink-primary)' }}>
                          {quest.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                          <span className="text-[11px]" style={{ color: 'var(--ink-tertiary)' }}>
                            {quest.tag}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuest(quest.id)}
                      aria-label={`Delete quest: ${quest.title}`}
                      className="p-2 rounded-xl transition-colors shrink-0 opacity-65 hover:opacity-100"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Banished Realms Archive */}
        <div className="surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3
                className="text-base font-bold tracking-tight flex items-center gap-2"
                style={{ fontFamily: 'var(--font-arcane)' }}
              >
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Banished Realms
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-tertiary)' }}>
                Completed quests sealed away from the mortal plane.
              </p>
            </div>

            {data.banishedRealms.length > 0 && (
              <button
                type="button"
                onClick={handleClearArchive}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors"
                style={{
                  borderColor: 'var(--border-soft)',
                  color: 'var(--ink-tertiary)',
                }}
              >
                Clear archive
              </button>
            )}
          </div>

          {data.banishedRealms.length === 0 ? (
            <p className="text-xs py-4 text-center" style={{ color: 'var(--ink-tertiary)' }}>
              No banished realms yet. Complete an active quest to trigger Vanishment!
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.banishedRealms.map((realm) => {
                const meta = getRankMeta(realm.rank)
                return (
                  <div
                    key={realm.id}
                    className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'rgba(155, 124, 246, 0.08)',
                      borderColor: 'rgba(155, 124, 246, 0.22)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent)',
                          }}
                        >
                          {realm.realmCode || 'REALM'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: meta.color }}>
                          {meta.label}
                        </span>
                        <span className="text-[11px]" style={{ color: 'var(--ink-tertiary)' }}>
                          Sealed {formatShortDate(realm.banishedAt)}
                        </span>
                      </div>
                      <p
                        className="text-sm font-medium line-through decoration-[#38d9e8]/55 break-words"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {realm.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRestoreRealm(realm)}
                        className="p-2 rounded-xl transition-colors"
                        style={{ color: 'var(--ink-secondary)' }}
                        aria-label={`Restore quest: ${realm.title}`}
                        title="Restore back to Active Quests"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEraseRealm(realm.id)}
                        className="p-2 rounded-xl transition-colors"
                        style={{ color: 'var(--ink-tertiary)' }}
                        aria-label={`Erase banished realm: ${realm.title}`}
                        title="Erase permanently"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Rikka Portrait & Power Rank */}
      <div className="flex flex-col gap-5">
        <div className="surface-card rounded-3xl p-5 sm:p-6 relative overflow-hidden">
          {/* Subtle rotating arcane geometry */}
          <svg
            viewBox="0 0 220 220"
            className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 opacity-20 animate-arcane-spin-slow"
            aria-hidden="true"
          >
            <circle cx="110" cy="110" r="92" fill="none" stroke="#38d9e8" strokeWidth="1.2" />
            <circle cx="110" cy="110" r="70" fill="none" stroke="#9b7cf6" strokeWidth="1" strokeDasharray="5 5" />
            <polygon points="110,20 188,155 32,155" fill="none" stroke="#38d9e8" strokeWidth="1" />
          </svg>

          <div className="relative flex items-center gap-4 mb-4">
            <div className="relative w-24 h-24 shrink-0">
              <div
                className="w-24 h-24 rounded-2xl overflow-hidden border-2 relative z-10"
                style={{ borderColor: 'var(--accent)' }}
              >
                <img
                  src="./images/rikka.jpg"
                  alt="Rikka Takanashi summoning a glowing cyan rune ring"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em]"
                style={{ color: 'var(--accent)', fontFamily: 'var(--font-arcane)' }}
              >
                <Eye className="w-3.5 h-3.5" />
                Wicked Eye
              </div>
              <h2
                className="text-2xl font-bold leading-tight mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Rikka Takanashi
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Quest Banisher &amp; Archive
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTeaPop()
              onUpdate({ quoteIndex: (data.quoteIndex + 1) % RIKKA_QUOTES.length })
            }}
            className="relative w-full text-left rounded-2xl p-4 border transition-colors"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-soft)',
            }}
            title="Click for another incantation"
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
              Tap quote for next incantation →
            </span>
          </button>
        </div>

        {/* Eye Power Tier Card */}
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-xs uppercase tracking-[0.16em] font-semibold"
              style={{ color: 'var(--accent-2)', fontFamily: 'var(--font-arcane)' }}
            >
              Eye Resonance
            </span>
            <span className="font-mono text-xs font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
              {tier.pct}%
            </span>
          </div>
          <div className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {tier.title}
          </div>
          <div
            className="h-2.5 rounded-full overflow-hidden mt-3"
            style={{ backgroundColor: 'var(--surface-muted)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${tier.pct}%`,
                background: 'linear-gradient(90deg, #9b7cf6 0%, #38d9e8 100%)',
              }}
            />
          </div>
          <p className="text-xs mt-2.5" style={{ color: 'var(--ink-tertiary)' }}>
            {tier.next
              ? `Banish ${tier.next - data.banishedRealms.length} more quest(s) to awaken the next rank.`
              : 'Maximum resonance achieved across all realms.'}
          </p>
        </div>
      </div>
    </section>
  )
}
