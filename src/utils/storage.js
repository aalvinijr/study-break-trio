const STORAGE_KEY = 'study_companions_state_v1'

export function getTodayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getDefaultState() {
  const today = getTodayKey()
  const nowIso = new Date().toISOString()

  return {
    activeTab: 'taiga',
    taiga: {
      mode: 'focus',
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      completedToday: 1,
      totalSessions: 4,
      totalFocusMinutes: 100,
      dailyGoal: 4,
      streakDays: 3,
      lastStudyDate: today,
      soundEnabled: true,
      quoteIndex: 0,
    },
    yui: {
      teaCupsToday: 2,
      totalTeaCups: 7,
      totalBreaksTaken: 5,
      selectedSnackId: 'shortcake',
      snackCounts: {
        shortcake: 3,
        castella: 1,
        cookies: 2,
        matcha: 1,
        dorayaki: 0,
        lemon: 1,
      },
      breakMinutes: 5,
      masterVolume: 0.55,
      activeTracks: {
        rain: false,
        vinyl: false,
        chords: false,
        kettle: false,
      },
      lastBreakDate: today,
      recentBreaks: [
        {
          id: 'seed-break-1',
          snackId: 'shortcake',
          label: 'Afternoon warm-up tea',
          timestamp: nowIso,
        },
      ],
      quoteIndex: 0,
    },
    rikka: {
      filter: 'all',
      quoteIndex: 0,
      quests: [
        {
          id: 'quest-seed-1',
          title: 'Finish reading Chapter 4 notes',
          rank: 'shadow',
          tag: 'Study',
          createdAt: nowIso,
        },
        {
          id: 'quest-seed-2',
          title: 'Sort desk & clear stray tabs',
          rank: 'ember',
          tag: 'Space',
          createdAt: nowIso,
        },
        {
          id: 'quest-seed-3',
          title: 'Complete practice problem set',
          rank: 'abyss',
          tag: 'Focus',
          createdAt: nowIso,
        },
      ],
      banishedRealms: [
        {
          id: 'banished-seed-1',
          title: 'Answer pending study group message',
          rank: 'ember',
          tag: 'Social',
          createdAt: nowIso,
          banishedAt: nowIso,
          realmCode: 'R-001',
        },
      ],
    },
    mommy: {
      companion: 'yui',
      category: 'pride',
      scriptIndex: 0,
      voiceRate: 0.86,
      voicePitch: 1.0,
      masterVolume: 0.55,
      autoCycle: false,
      breathsCompleted: 3,
      comfortSessions: 1,
      activeTracks: {
        softRain: false,
        heartbeat: false,
        hush: false,
        musicbox: false,
        fireplace: false,
        brush: false,
      },
    },
  }
}

export function loadState() {
  const defaults = getDefaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return defaults

    const today = getTodayKey()
    const mergedTaiga = { ...defaults.taiga, ...(parsed.taiga || {}) }
    if (mergedTaiga.lastStudyDate !== today) {
      mergedTaiga.completedToday = 0
      mergedTaiga.lastStudyDate = today
    }

    const mergedYui = {
      ...defaults.yui,
      ...(parsed.yui || {}),
      snackCounts: {
        ...defaults.yui.snackCounts,
        ...(parsed.yui?.snackCounts || {}),
      },
      // Ambient audio starts off on fresh reload (browser autoplay policy),
      // while user snack/cup stats and volume persist cleanly.
      activeTracks: {
        rain: false,
        vinyl: false,
        chords: false,
        kettle: false,
      },
      recentBreaks: Array.isArray(parsed.yui?.recentBreaks)
        ? parsed.yui.recentBreaks
        : defaults.yui.recentBreaks,
    }
    if (mergedYui.lastBreakDate !== today) {
      mergedYui.teaCupsToday = 0
      mergedYui.lastBreakDate = today
    }

    const mergedRikka = {
      ...defaults.rikka,
      ...(parsed.rikka || {}),
      quests: Array.isArray(parsed.rikka?.quests)
        ? parsed.rikka.quests
        : defaults.rikka.quests,
      banishedRealms: Array.isArray(parsed.rikka?.banishedRealms)
        ? parsed.rikka.banishedRealms
        : defaults.rikka.banishedRealms,
    }

    const mergedMommy = {
      ...defaults.mommy,
      ...(parsed.mommy || {}),
      activeTracks: {
        ...defaults.mommy.activeTracks,
      },
    }

    return {
      activeTab: ['taiga', 'yui', 'rikka', 'mommy'].includes(parsed.activeTab)
        ? parsed.activeTab
        : defaults.activeTab,
      taiga: mergedTaiga,
      yui: mergedYui,
      rikka: mergedRikka,
      mommy: mergedMommy,
    }
  } catch {
    return defaults
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
