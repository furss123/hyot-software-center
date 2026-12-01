// 자리 뽑기 효과음. 소리 파일 없이 Web Audio로 그 자리에서 만든다.
// 데스크톱 앱(SeatPicker/src/sound.ts)과 같은 파일.

type ToneOptions = { type?: OscillatorType; gain?: number; attack?: number; glide?: number }

export class Sound {
  enabled: boolean
  private ctx: AudioContext | null = null
  private out: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private rolling: { source: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null = null

  constructor(enabled = true) {
    this.enabled = enabled
  }

  /** 브라우저는 사용자가 누른 뒤에만 소리를 내 준다. 단추를 누를 때 한 번 부른다. */
  unlock() {
    this.audio()
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (!on) this.roll(false)
  }

  private audio(): AudioContext | null {
    if (!this.enabled) return null
    if (!this.ctx) {
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Context) return null
      this.ctx = new Context()
      this.out = this.ctx.createGain()
      this.out.gain.value = 0.6
      const limiter = this.ctx.createDynamicsCompressor()
      limiter.threshold.value = -14
      limiter.ratio.value = 6
      this.out.connect(limiter).connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  private noise(ctx: AudioContext) {
    if (!this.noiseBuffer) {
      this.noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = this.noiseBuffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    return this.noiseBuffer
  }

  private tone(ctx: AudioContext, freq: number, start: number, length: number, options: ToneOptions = {}) {
    const { type = 'sine', gain = 0.25, attack = 0.004, glide } = options
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, start + length)
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.exponentialRampToValueAtTime(gain, start + attack)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(amp).connect(this.out!)
    osc.start(start)
    osc.stop(start + length + 0.05)
  }

  /** 칸이 넘어갈 때 '틱'. progress(0~1)가 클수록 조금 높고 또렷하다. */
  tick(progress = 0) {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    this.tone(ctx, 1500 + 900 * progress, t, 0.05, { type: 'triangle', gain: 0.16 + 0.1 * progress })
    this.tone(ctx, 3200 + 1200 * progress, t, 0.018, { gain: 0.05 })
  }

  /** 다 멈춘 것처럼 들리는 둔탁한 소리 */
  thunk() {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    this.tone(ctx, 190, t, 0.22, { gain: 0.4, glide: 80 })
    this.tone(ctx, 950, t, 0.05, { type: 'triangle', gain: 0.1 })
  }

  /** 스포트라이트가 움직이기 시작할 때 '슉' */
  whoosh() {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noise(ctx)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.2
    filter.frequency.setValueAtTime(350, t)
    filter.frequency.exponentialRampToValueAtTime(2600, t + 0.35)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(0.16, t + 0.08)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
    source.connect(filter).connect(amp).connect(this.out!)
    source.start(t)
    source.stop(t + 0.45)
  }

  /** 이름이 돌아가는 동안의 작은북 소리 */
  roll(on: boolean) {
    if (!on || !this.enabled) {
      const rolling = this.rolling
      this.rolling = null
      if (rolling && this.ctx) {
        const t = this.ctx.currentTime
        rolling.gain.gain.cancelScheduledValues(t)
        rolling.gain.gain.setTargetAtTime(0.0001, t, 0.03)
        rolling.source.stop(t + 0.2)
        rolling.lfo.stop(t + 0.2)
      }
      return
    }
    const ctx = this.audio()
    if (!ctx || this.rolling) return
    const t = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noise(ctx)
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1700
    filter.Q.value = 0.7
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.4)
    // 빠르게 떨리는 음량 = 북을 굴리는 느낌
    const lfo = ctx.createOscillator()
    lfo.type = 'square'
    lfo.frequency.value = 19
    const depth = ctx.createGain()
    depth.gain.value = 0.045
    lfo.connect(depth).connect(gain.gain)
    source.connect(filter).connect(gain).connect(this.out!)
    source.start(t)
    lfo.start(t)
    this.rolling = { source, gain, lfo }
  }

  /** 이름이 정해질 때 맑은 종소리 */
  land() {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    this.tone(ctx, 1318.5, t, 1.3, { gain: 0.26 })
    this.tone(ctx, 1318.5 * 2.76, t, 0.5, { gain: 0.05 })
    this.tone(ctx, 659.25, t, 0.9, { type: 'triangle', gain: 0.12 })
  }

  /** 짝이 정해질 때 짧은 화음 */
  pair() {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    ;[1046.5, 1318.5, 1568, 2093].forEach((freq, i) => this.tone(ctx, freq, t + i * 0.075, 0.55, { type: 'triangle', gain: 0.13 }))
  }

  /** 모두 공개됐을 때 */
  finale() {
    const ctx = this.audio()
    if (!ctx) return
    const t = ctx.currentTime
    ;[523.25, 659.25, 783.99].forEach((freq, i) => this.tone(ctx, freq, t + i * 0.09, 0.5, { type: 'triangle', gain: 0.14 }))
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq) => this.tone(ctx, freq, t + 0.3, 1.9, { gain: 0.08, attack: 0.03 }))
    for (let i = 0; i < 9; i++) this.tone(ctx, 2000 + Math.random() * 2400, t + 0.35 + i * 0.11, 0.25, { gain: 0.04 })
  }
}
