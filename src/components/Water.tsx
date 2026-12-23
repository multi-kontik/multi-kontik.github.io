import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../liquid'
import { rng } from '../random'

// Same box as the scene's SVG (1600x1000, "slice" fit), so canvas drawing
// uses scene coordinates. Duplicated here to keep this file self-contained.
const W = 1600
const H = 1000
const SEA = 560

/**
 * Canvas layer over the scene: glints on the water, rising bubbles and a few
 * twinkling stars. Draws at about 30fps, stops while the tab is hidden, and
 * draws a single still frame for reduced motion.
 */
export default function Water() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const r = rng(11)
    const bubbles = Array.from({ length: 22 }, () => ({
      x: r() * W, y: SEA + r() * (H - SEA), size: 1.5 + r() * 4, speed: 14 + r() * 30, phase: r() * 6.28,
    }))
    const glints = Array.from({ length: 34 }, () => ({
      x: r() * W, y: SEA + 6 + Math.pow(r(), 1.7) * 260, len: 16 + r() * 70, speed: (r() - 0.5) * 16, phase: r() * 6.28,
    }))
    const twinkles = Array.from({ length: 22 }, () => ({
      x: r() * W, y: r() * (SEA - 170), phase: r() * 6.28, speed: 0.6 + r() * 1.4,
    }))

    const still = prefersReducedMotion()
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      const s = Math.max(w / W, h / H)
      ctx.setTransform(s * dpr, 0, 0, s * dpr, ((w - W * s) / 2) * dpr, ((h - H * s) / 2) * dpr)
    }

    const draw = (t: number, dt: number) => {
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.restore()

      ctx.lineWidth = 2
      for (const g of glints) {
        g.x += g.speed * dt
        if (g.x > W + 80) g.x = -80
        if (g.x < -80) g.x = W + 80
        const a = 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.3 + g.phase))
        ctx.strokeStyle = `rgba(168, 247, 255, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(g.x, g.y)
        ctx.lineTo(g.x + g.len, g.y)
        ctx.stroke()
      }

      ctx.lineWidth = 1.3
      ctx.strokeStyle = 'rgba(168, 247, 255, 0.35)'
      for (const b of bubbles) {
        b.y -= b.speed * dt
        if (b.y < SEA + 10) {
          b.y = H + 10
          b.x = r() * W
        }
        ctx.beginPath()
        ctx.arc(b.x + Math.sin(t * 2 + b.phase) * 4, b.y, b.size, 0, Math.PI * 2)
        ctx.stroke()
      }

      for (const s of twinkles) {
        const a = 0.1 + 0.75 * Math.pow(Math.max(0, Math.sin(t * s.speed + s.phase)), 3)
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (still) draw(0, 0)
    })
    ro.observe(canvas)

    if (still) {
      draw(0, 0)
      return () => ro.disconnect()
    }

    let raf = 0
    let last = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < 32) return // about 30fps is plenty for slow water
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      draw(now / 1000, dt)
    }
    const start = () => {
      if (!raf && !document.hidden) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)
    start()
    return () => {
      stop()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} />
}
