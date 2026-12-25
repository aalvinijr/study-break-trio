// Lightweight Web Audio API sound effects + cozy lo-fi ambience mixer.
// Synthesized in-browser so everything works offline with zero external audio assets.

class StudyAudioEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.trackNodes = {}
    this.chordInterval = null
    this.volume = 0.55
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.volume
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06)
    }
  }

  // Taiga wooden bokken clack on start / strike
  playBokkenClack() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(620, now)
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.085)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.32, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.12)

    // Secondary wood resonance tap
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(340, now + 0.015)
    osc2.frequency.exponentialRampToValueAtTime(140, now + 0.11)
    gain2.gain.setValueAtTime(0.18, now + 0.015)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    osc2.connect(gain2)
    gain2.connect(this.masterGain)
    osc2.start(now + 0.015)
    osc2.stop(now + 0.13)
  }

  // Crisp victory chime for Pomodoro / break completion
  playBellChime() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.11)
      gain.gain.setValueAtTime(0.001, now + i * 0.11)
      gain.gain.linearRampToValueAtTime(0.2, now + i * 0.11 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.11 + 1.1)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now + i * 0.11)
      osc.stop(now + i * 0.11 + 1.15)
    })
  }

  // Rikka dramatic shimmer chord when banishing a quest
  playVanishmentChord() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const chord = [220, 329.63, 440, 587.33, 659.25]
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq * 0.92, now + idx * 0.045)
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.55 + idx * 0.05)

      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(2400, now)
      filter.frequency.exponentialRampToValueAtTime(700, now + 0.95)

      gain.gain.setValueAtTime(0.001, now + idx * 0.045)
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.045 + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.0)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now + idx * 0.045)
      osc.stop(now + 1.05)
    })
  }

  // Soft pop for Yui snack / teacup actions
  playTeaPop() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(420, now)
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.09)
    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.15)
  }

  createNoiseBuffer(seconds = 3, pink = true) {
    const ctx = this.ensureContext()
    const sampleRate = ctx.sampleRate
    const length = sampleRate * seconds
    const buffer = ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)

    if (pink) {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.969 * b2 + white * 0.153852
        b3 = 0.8665 * b3 + white * 0.3104856
        b4 = 0.55 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.016898
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07
        b6 = white * 0.115926
      }
    } else {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.65 : (Math.random() * 2 - 1) * 0.025
      }
    }
    return buffer
  }

  setTrack(trackName, active) {
    if (active) {
      this.startTrack(trackName)
    } else {
      this.stopTrack(trackName)
    }
  }

  startTrack(trackName) {
    if (this.trackNodes[trackName]) return
    const ctx = this.ensureContext()
    if (!ctx) return

    if (trackName === 'rain') {
      const source = ctx.createBufferSource()
      source.buffer = this.createNoiseBuffer(4, true)
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1150
      const gain = ctx.createGain()
      gain.gain.value = 0.001
      gain.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.5)
      source.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      source.start()
      this.trackNodes.rain = { source, gain }
      return
    }

    if (trackName === 'vinyl') {
      const source = ctx.createBufferSource()
      source.buffer = this.createNoiseBuffer(4, false)
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.value = 900
      const gain = ctx.createGain()
      gain.gain.value = 0.001
      gain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.4)
      source.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      source.start()
      this.trackNodes.vinyl = { source, gain }
      return
    }

    if (trackName === 'kettle') {
      const source = ctx.createBufferSource()
      source.buffer = this.createNoiseBuffer(4, true)
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 420
      filter.Q.value = 1.6
      const gain = ctx.createGain()
      gain.gain.value = 0.001
      gain.gain.linearRampToValueAtTime(0.38, ctx.currentTime + 0.6)
      source.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      source.start()
      this.trackNodes.kettle = { source, gain }
      return
    }

    if (trackName === 'chords') {
      const progression = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23], // G7
      ]
      let step = 0
      const gain = ctx.createGain()
      gain.gain.value = 0.22
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 820
      filter.connect(gain)
      gain.connect(this.masterGain)

      const playChord = () => {
        if (!this.trackNodes.chords || !this.ctx) return
        const now = this.ctx.currentTime
        const notes = progression[step % progression.length]
        step += 1
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator()
          const noteGain = this.ctx.createGain()
          osc.type = i === 0 ? 'sine' : 'triangle'
          osc.frequency.setValueAtTime(freq, now + i * 0.04)
          noteGain.gain.setValueAtTime(0.001, now + i * 0.04)
          noteGain.gain.linearRampToValueAtTime(i === 0 ? 0.22 : 0.12, now + i * 0.04 + 0.18)
          noteGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2)
          osc.connect(noteGain)
          noteGain.connect(filter)
          osc.start(now + i * 0.04)
          osc.stop(now + 3.35)
        })
      }

      this.trackNodes.chords = { gain, filter }
      playChord()
      this.chordInterval = window.setInterval(playChord, 3200)
    }
  }

  stopTrack(trackName) {
    const node = this.trackNodes[trackName]
    if (!node) return
    if (trackName === 'chords' && this.chordInterval) {
      window.clearInterval(this.chordInterval)
      this.chordInterval = null
    }
    try {
      if (node.gain && this.ctx) {
        node.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08)
      }
      if (node.source) {
        window.setTimeout(() => {
          try {
            node.source.stop()
            node.source.disconnect()
          } catch {
            // already stopped
          }
        }, 240)
      }
    } catch {
      // ignore cleanup errors
    }
    delete this.trackNodes[trackName]
  }

  stopAllTracks() {
    Object.keys(this.trackNodes).forEach((name) => this.stopTrack(name))
  }
}

export const audioEngine = new StudyAudioEngine()
