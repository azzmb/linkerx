<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref<HTMLCanvasElement>()
let observer: ResizeObserver | null = null
let timer: number | undefined
let rafId: number | undefined
let lastW = 0
let lastH = 0

function scheduleDraw() {
  const el = canvas.value
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight
  if (w <= 0 || h <= 0) return
  if (w === lastW && h === lastH) return
  if (timer) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (rafId) window.cancelAnimationFrame(rafId)
    rafId = window.requestAnimationFrame(draw)
  }, lastW === 0 ? 0 : 120)
}

onMounted(() => {
  draw()
  if (typeof ResizeObserver !== 'undefined' && canvas.value) {
    observer = new ResizeObserver(scheduleDraw)
    observer.observe(canvas.value)
  }
})

onUnmounted(() => {
  observer?.disconnect()
  if (timer) window.clearTimeout(timer)
  if (rafId) window.cancelAnimationFrame(rafId)
})

// Draw once per size. The two bundles use different bends and converge behind the panel.
function draw() {
  const el = canvas.value
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight
  if (w <= 0 || h <= 0) return
  if (w === lastW && h === lastH) return
  lastW = w
  lastH = h
  const ctx = el.getContext('2d')
  if (!ctx) return
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  el.width = Math.round(w * scale)
  el.height = Math.round(h * scale)
  ctx.scale(scale, scale)
  const seed = (n: number) => Math.abs(Math.sin(n * 75.731 + 0.19) * 13721.93) % 1
  for (let i = 0; i < w / 2; i++) {
    const x = seed(i) * w
    const y = seed(i + 4000) * h
    const size = .3 + seed(i + 2000) ** 6 * 1.1
    ctx.fillStyle = 'rgba(150,188,255,' + seed(i + 3000) * .64 + ')'
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'lighter'
  for (const right of [false, true]) {
    ctx.save()
    if (right) {
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    const color = right ? '134,86,255' : '43,121,255'
    const fade = ctx.createLinearGradient(0, 0, w * .48, 0)
    fade.addColorStop(0, 'rgba(' + color + ',.75)')
    fade.addColorStop(.43, 'rgba(' + color + ',.54)')
    fade.addColorStop(1, 'rgba(' + color + ',0)')
    ctx.strokeStyle = fade
    const span = w * .55
    for (let i = 0; i < 100; i++) {
      const t = i / 100
      const phase = right ? .45 : 0
      const y = (u: number) => h * (.60 + u * .17 +
        (.10 + t * .038) * Math.sin(8 * u - 1.64 + 3.6 * t + phase) +
        (t - .5) * (.21 - .4 * u) + .04 * Math.sin(10 * u + 4 * t))
      ctx.beginPath()
      ctx.moveTo(0, y(0))
      for (let x = 2; x <= span; x += 2) ctx.lineTo(x, y(x / span))
      ctx.globalAlpha = i % 19 === 0 ? .95 : .16 + .35 * t
      ctx.lineWidth = i % 19 === 0 ? 1.2 : .65
      ctx.stroke()
      if (i % 19 === 0) {
        ctx.lineWidth = 9
        ctx.globalAlpha = .085
        ctx.stroke()
      }
      for (let p = 0; p < 9; p++) {
        const u = seed(i * 9 + p)
        ctx.globalAlpha = seed(i * 9 + p + 1211) * (1 - u)
        ctx.fillStyle = '#9bc8ff'
        ctx.fillRect(span * u, y(u), 1.35, 1.35)
      }
    }
    ctx.restore()
  }
}
</script>

<template><canvas ref="canvas" aria-hidden="true" /></template>

<style scoped>
canvas {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: clamp(498px, 41vw, 590px);
  pointer-events: none;
  mask-image: linear-gradient(transparent, black 15%, black 76%, transparent);
  -webkit-mask-image: linear-gradient(transparent, black 15%, black 76%, transparent);
}
@media (max-width: 700px) { canvas { height: 520px; } }
</style>
