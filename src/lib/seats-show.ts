// '한 명씩' 공개 연출. 배정은 이미 끝난 상태에서, 가려 둔 자리를 하나씩 보여 준다.
//  1) 스포트라이트가 남은 자리를 훑다가 느려지며 한 자리에 멈춘다 (옆자리에서 한 번 멈칫).
//  2) 가운데 큰 칸에서 이름이 돌다가 느려지고, 가끔 다른 이름에서 멈춘 척한 뒤 진짜 이름으로 넘어간다.
//  3) 이름이 자리로 날아가 앉고, 짝이 정해지면 책상이 빛나며 색종이가 터진다.
// 교사가 일부러 고르는 공개 방식이라, Windows에서 애니메이션 효과를 꺼 둔 PC에서도 연출을 그대로 보여 준다.
// 데스크톱 앱(SeatPicker/src/show.ts)과 같은 파일.
import { parseKey } from './seats-core'
import type { Sound } from './seats-sound'

export type ShowHost = {
  stage: HTMLElement
  room: HTMLElement
  /** 공개할 자리 순서 */
  order: string[]
  /** 그 자리에 앉을 학생의 표시 이름 */
  nameAt: (key: string) => string
  /** 같은 책상 바로 옆에서 이미 보이는 학생 이름 (없으면 null) */
  partnerOf: (key: string, covered: ReadonlySet<string>) => string | null
  caption: (partner: string) => string
  sound: Sound
  onChange: () => void
  onEnd: () => void
}

const palette = ['#ffd166', '#f08a3e', '#7cc6a4', '#c9edb8', '#fbf4e4', '#6aa9e9', '#e86a5b']
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]

function shuffled<T>(list: T[]) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const neighbours = (a: string, b: string) => {
  const p = parseKey(a)
  const q = parseKey(b)
  return Math.abs(p.row - q.row) + Math.abs(p.col - q.col) === 1
}

type Particle = { x: number; y: number; vx: number; vy: number; r: number; spin: number; size: number; color: string; life: number }

export class Show {
  readonly covered: Set<string>
  index = 0
  busy = false
  auto = false
  ended = false
  private skipping = false
  private spotKey: string | null = null
  private readonly layer: HTMLElement
  private readonly reel: HTMLElement
  private readonly reelName: HTMLElement
  private readonly reelCaption: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly resize: ResizeObserver
  private particles: Particle[] = []
  private drawing = false

  constructor(private readonly host: ShowHost) {
    this.covered = new Set(host.order)
    this.layer = document.createElement('div')
    this.layer.className = 'show-layer'
    this.layer.innerHTML =
      '<div class="show-dim"></div><canvas class="show-confetti"></canvas>' +
      '<div class="show-reel" aria-live="polite"><span class="show-caption"></span><strong class="show-name"></strong></div>'
    this.reel = this.layer.querySelector('.show-reel')!
    this.reelName = this.layer.querySelector('.show-name')!
    this.reelCaption = this.layer.querySelector('.show-caption')!
    this.canvas = this.layer.querySelector('canvas')!
    host.stage.append(this.layer)
    this.resize = new ResizeObserver(() => {
      this.placeSpot()
      this.sizeCanvas()
    })
    this.resize.observe(host.stage)
    this.sizeCanvas()
  }

  get total() {
    return this.host.order.length
  }

  /** 다음 자리 공개 */
  async next() {
    if (this.busy || this.ended) return
    if (this.index >= this.total) return this.finish()
    this.busy = true
    this.host.onChange()
    const key = this.host.order[this.index]
    const partner = this.host.partnerOf(key, this.covered)
    if (partner) await this.focus(key)
    else await this.sweep(key)
    await this.spin(key, partner)
    await this.land(key, partner !== null)
    this.index++
    this.busy = false
    this.host.onChange()
    if (this.index >= this.total) {
      await this.finish()
      return
    }
    if (this.auto && !this.skipping) {
      await this.sleep(partner ? 1500 : 1000)
      if (this.auto && !this.busy && !this.ended) void this.next()
    }
  }

  setAuto(on: boolean) {
    this.auto = on
    this.host.onChange()
    if (on && !this.busy) void this.next()
  }

  /** 남은 자리를 한꺼번에 공개 */
  async revealAll() {
    if (this.ended || this.skipping) return
    this.skipping = true
    this.auto = false
    this.host.sound.roll(false)
    while (this.busy) await new Promise((r) => requestAnimationFrame(r))
    this.spot(null)
    this.reel.removeAttribute('data-open')
    const rest = this.host.order.filter((key) => this.covered.has(key))
    for (const [i, key] of rest.entries()) {
      this.covered.delete(key)
      this.uncover(key)
      if (i % 2 === 0) this.host.sound.tick(i / rest.length)
      await new Promise((r) => setTimeout(r, 28))
    }
    this.index = this.total
    await this.finish()
  }

  /** 연출 없이 바로 끝낸다 (명단을 바꾸는 등) */
  cancel() {
    this.ended = true
    this.auto = false
    this.skipping = true
    this.host.sound.roll(false)
    this.resize.disconnect()
    this.layer.remove()
  }

  /* ───────── 단계 ───────── */

  private seat(key: string) {
    return this.host.room.querySelector<HTMLElement>(`.seat[data-key="${key}"]`)
  }

  private sleep(ms: number) {
    if (this.skipping) return Promise.resolve()
    return new Promise<void>((resolve) => setTimeout(resolve, ms))
  }

  /** 스포트라이트가 남은 자리를 훑다가 목표에 멈춘다 */
  private async sweep(target: string) {
    const candidates = [...this.covered]
    if (candidates.length <= 1) {
      this.spot(target)
      this.host.sound.tick(1)
      await this.sleep(600)
      return
    }
    this.host.sound.whoosh()
    const hops = Math.min(17, 8 + Math.floor(candidates.length / 3))
    const path: string[] = []
    let previous = this.spotKey
    for (let i = 0; i < hops - 1; i++) {
      let key = pick(candidates)
      for (let tries = 0; tries < 6 && (key === previous || (key === target && i > hops - 5)); tries++) key = pick(candidates)
      path.push(key)
      previous = key
    }
    // 바로 옆자리에서 한 번 멈칫했다가 넘어간다
    const near = candidates.filter((key) => key !== target && neighbours(key, target))
    if (near.length && Math.random() < 0.7) path[path.length - 1] = pick(near)
    path.push(target)
    for (let i = 0; i < path.length; i++) {
      const t = i / (path.length - 1)
      this.spot(path[i])
      this.host.sound.tick(t)
      const delay = 70 + 520 * t ** 2.4
      await this.sleep(i === path.length - 2 ? delay + 380 : delay)
    }
  }

  /** 짝 자리는 바로 비춘다 */
  private async focus(target: string) {
    this.spot(target)
    this.seat(target)?.closest('.desk')?.setAttribute('data-waiting', '')
    this.host.sound.tick(1)
    await this.sleep(500)
  }

  /** 가운데 큰 칸에서 이름을 돌린다 */
  private async spin(target: string, partner: string | null) {
    const final = this.host.nameAt(target)
    const others = shuffled([...this.covered].filter((key) => key !== target).map((key) => this.host.nameAt(key)))
    this.reelCaption.textContent = partner ? this.host.caption(partner) : ''
    this.reel.toggleAttribute('data-partner', partner !== null)
    this.reel.dataset.speed = 'fast'
    this.placeReel(target)
    this.reel.setAttribute('data-open', '')
    if (!others.length) {
      this.reelName.textContent = final
      await this.sleep(700)
      return
    }
    this.host.sound.roll(true)
    const steps = (partner ? 26 : 20) + Math.floor(Math.random() * 5)
    let last = ''
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1)
      let name = others[i % others.length]
      if (name === last && others.length > 1) name = others[(i + 1) % others.length]
      last = name
      this.reelName.textContent = name
      this.reel.dataset.speed = t < 0.5 ? 'fast' : t < 0.82 ? 'mid' : 'slow'
      this.host.sound.tick(t * 0.7)
      await this.sleep(42 + 600 * t ** 3)
    }
    this.host.sound.roll(false)
    // 다른 이름에서 멈춘 척 — 짝 공개 때 더 자주
    if (!this.skipping && Math.random() < (partner ? 0.55 : 0.3)) {
      this.reel.dataset.speed = 'stop'
      this.host.sound.thunk()
      await this.sleep(1150)
      this.host.sound.tick(1)
    }
    this.reelName.textContent = final
  }

  /** 이름을 확정하고 자리로 보낸다 */
  private async land(target: string, partner: boolean) {
    this.reel.dataset.speed = 'landed'
    this.host.sound.land()
    await this.sleep(partner ? 950 : 750)
    const seat = this.seat(target)
    if (seat && !this.skipping) await this.fly(seat)
    this.reel.removeAttribute('data-open')
    this.covered.delete(target)
    this.uncover(target)
    const desk = seat?.closest<HTMLElement>('.desk')
    desk?.removeAttribute('data-waiting')
    if (partner && desk) {
      desk.removeAttribute('data-pair')
      void desk.offsetWidth
      desk.setAttribute('data-pair', '')
      this.host.sound.pair()
      this.burst(desk, 46)
    }
    await this.sleep(partner ? 600 : 300)
    this.spot(null)
  }

  private async finish() {
    if (this.ended) return
    this.ended = true
    this.spot(null)
    this.reel.removeAttribute('data-open')
    this.host.sound.finale()
    const rect = this.host.stage.getBoundingClientRect()
    for (let i = 0; i < 3; i++) this.burstAt(rect.width * (0.2 + 0.3 * i), rect.height * 0.25, 70, 1.25)
    this.resize.disconnect()
    this.host.onEnd()
    setTimeout(() => this.layer.remove(), 2600)
  }

  /* ───────── 화면 ───────── */

  private uncover(key: string) {
    const seat = this.seat(key)
    if (!seat) return
    seat.removeAttribute('data-covered')
    seat.removeAttribute('data-spot')
    seat.setAttribute('data-flip', '')
  }

  private spot(key: string | null) {
    if (this.spotKey) this.seat(this.spotKey)?.removeAttribute('data-spot')
    this.spotKey = key
    if (key) this.seat(key)?.setAttribute('data-spot', '')
    this.layer.toggleAttribute('data-dim', key !== null)
    this.placeSpot()
  }

  private placeSpot() {
    const seat = this.spotKey ? this.seat(this.spotKey) : null
    if (!seat) return
    const box = this.host.stage.getBoundingClientRect()
    const rect = seat.getBoundingClientRect()
    this.layer.style.setProperty('--spot-x', `${rect.left - box.left + rect.width / 2}px`)
    this.layer.style.setProperty('--spot-y', `${rect.top - box.top + rect.height / 2}px`)
    this.layer.style.setProperty('--spot-r', `${Math.max(rect.width, rect.height) * 0.78}px`)
  }

  /** 이름 칸이 비추고 있는 자리를 가리면 위나 아래로 옮긴다 */
  private placeReel(target: string) {
    const seat = this.seat(target)
    const box = this.host.stage.getBoundingClientRect()
    let top = 50
    if (seat && box.height) {
      const rect = seat.getBoundingClientRect()
      const centre = (rect.top + rect.height / 2 - box.top) / box.height
      const reelHalf = (this.reel.offsetHeight || box.height * 0.3) / 2 / box.height
      const seatHalf = rect.height / 2 / box.height
      if (Math.abs(centre - 0.5) < reelHalf + seatHalf) top = centre < 0.5 ? 74 : 27
    }
    this.reel.style.top = `${top}%`
  }

  private async fly(seat: HTMLElement) {
    const from = this.reel.getBoundingClientRect()
    const to = seat.getBoundingClientRect()
    const dx = to.left + to.width / 2 - (from.left + from.width / 2)
    const dy = to.top + to.height / 2 - (from.top + from.height / 2)
    const scale = Math.max(0.2, Math.min(to.width / from.width, to.height / from.height))
    const animation = this.reel.animate(
      [
        { transform: 'translate(-50%, -50%)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale})`, opacity: 0.2 },
      ],
      { duration: 460, easing: 'cubic-bezier(.55, 0, .7, .2)' },
    )
    await animation.finished.catch(() => {})
  }

  private sizeCanvas() {
    const rect = this.host.stage.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    this.canvas.width = Math.round(rect.width * ratio)
    this.canvas.height = Math.round(rect.height * ratio)
  }

  private burst(element: HTMLElement, count: number) {
    const box = this.host.stage.getBoundingClientRect()
    const rect = element.getBoundingClientRect()
    this.burstAt(rect.left - box.left + rect.width / 2, rect.top - box.top + rect.height / 2, count, 1)
  }

  private burstAt(x: number, y: number, count: number, power: number) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3
      const speed = (5 + Math.random() * 7) * power
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.4,
        size: 5 + Math.random() * 6,
        color: pick(palette),
        life: 1,
      })
    }
    if (!this.drawing) {
      this.drawing = true
      requestAnimationFrame(() => this.drawParticles())
    }
  }

  private drawParticles() {
    const ctx = this.canvas.getContext('2d')!
    const ratio = window.devicePixelRatio || 1
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    for (const p of this.particles) {
      p.vy += 0.32
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.r += p.spin
      p.life -= 0.0085
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6))
      ctx.translate(p.x, p.y)
      ctx.rotate(p.r)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.restore()
    }
    const height = this.canvas.height / ratio
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < height + 20)
    if (this.particles.length) requestAnimationFrame(() => this.drawParticles())
    else {
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
      this.drawing = false
    }
  }
}
