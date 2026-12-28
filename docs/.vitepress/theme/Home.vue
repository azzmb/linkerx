<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import Icon from './Icon.vue'
import Waves from './Waves.vue'
import Panel from './Panel.vue'
import { features } from './features'

const menu = ref(false)
const activeNav = ref<'top' | 'features'>('top')
const featuresEl = ref<HTMLElement>()
let navObserver: IntersectionObserver | null = null

const steps = [
  ['安装面板', '准备授权和 Docker 环境，在线或离线安装后登录面板。', '/panel/install.html'],
  ['接入主机', '登记服务器或自有主机并安装 Agent，确认主机在线。', '/agent/install.html'],
  ['创建转发', '选择主机或转发链，填写目标地址，再验证入口连通性。', '/getting-started.html#forward'],
]

onMounted(() => {
  if (typeof IntersectionObserver !== 'undefined' && featuresEl.value) {
    navObserver = new IntersectionObserver(
      (entries) => {
        activeNav.value = entries[0]?.isIntersecting ? 'features' : 'top'
      },
      { rootMargin: '-25% 0px -55% 0px' },
    )
    navObserver.observe(featuresEl.value)
  }
})

onUnmounted(() => {
  navObserver?.disconnect()
})
</script>

<template>
  <div id="top" class="landing" @keydown.esc="menu = false">
    <header @click="menu = false">
      <div class="bar">
        <a href="#top" class="brand"><img src="/linkerx.svg" alt="">LinkerX</a>
        <nav :class="{ open: menu }" aria-label="主导航">
          <a href="#top" :class="{ active: activeNav === 'top' }">首页</a>
          <a href="#features" :class="{ active: activeNav === 'features' }">功能介绍</a>
          <a href="/getting-started.html">快速开始</a>
          <a href="/guide.html">使用指南</a>
        </nav>
        <a class="chat" href="https://t.me/Impart_Chat" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M21.3 3.6 2.4 10.9c-1.3.5-1.3 1.2-.2 1.6l4.9 1.6L18.4 7c.5-.3.9-.1.5.2l-9.1 8.2-.3 4.8c.6 0 .8-.3 1.1-.6l2.4-2.3 5.1 3.8c1 .5 1.6.2 1.9-.9l3.1-15.1c.3-1.4-.6-2-1.8-1.5Z"/>
          </svg>
          交流群 <Icon name="external"/>
        </a>
        <button type="button" aria-label="导航菜单" :aria-expanded="menu" @click.stop="menu = !menu">
          <Icon :name="menu ? 'close' : 'menu'"/>
        </button>
      </div>
    </header>

    <main @click="menu = false">
      <Waves/>
      <section class="hero">
        <div class="eyebrow"><Icon name="network"/> 基于 GOST 与内核级 eBPF 构建</div>
        <h1><span>LinkerX</span> 流量转发面板</h1>
        <p>集中管理主机、转发链、ECMP / 带宽叠加与端口规则，<span>实时掌握流量、监控与配额状态。</span></p>
        <div class="actions">
          <a class="primary" href="/getting-started.html">快速开始 <Icon name="arrow"/></a>
          <a href="/guide.html"><Icon name="book"/> 使用指南</a>
        </div>
      </section>

      <Panel />

      <section id="features" ref="featuresEl" class="section">
        <h2>核心功能</h2>
        <div class="tiles">
          <a v-for="f in features" :key="f.id" :href="'/features/' + f.id + '.html'">
            <Icon :name="f.icon"/><h3>{{ f.name }}</h3><Icon name="arrow"/>
            <p>{{ f.text }}</p>
          </a>
        </div>
      </section>

      <section class="section">
        <h2>三步完成第一条转发</h2>
        <div class="steps">
          <a v-for="(step, i) in steps" :key="step[2]" :href="step[2]">
            <span>0{{ i + 1 }}</span><h3>{{ step[0] }}</h3><Icon name="arrow"/>
            <p>{{ step[1] }}</p>
          </a>
        </div>
      </section>
    </main>

    <footer>
      <div class="foot-brand">
        <a class="brand" href="#top"><img src="/linkerx.svg" alt="">LinkerX</a>
        <span class="meta">Linux amd64 / arm64 · Docker Compose</span>
      </div>
      <div class="foot-links">
        <a href="/getting-started.html">快速开始</a>
        <a href="/guide.html">使用指南</a>
        <a href="/troubleshooting.html">常见问题</a>
        <a href="https://t.me/Impart_Chat" target="_blank" rel="noopener noreferrer">交流群</a>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  background: #060912;
  color: #f6f8ff;
  font-family: var(--vp-font-family-base);
  --width: min(1096px, 90vw);
}
header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #070b15d9;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #ffffff14;
}
.bar, nav, .brand, .chat, footer, .foot-brand, .foot-links, .actions, .actions a, .eyebrow {
  display: flex;
  align-items: center;
}
.bar, footer {
  margin: auto;
  width: min(1200px, 90vw);
  min-height: 76px;
  justify-content: space-between;
  gap: 24px;
}
.brand {
  gap: 10px;
  font: 700 25px/1 Inter, sans-serif;
  letter-spacing: -.9px;
}
.brand img { width: 32px; }
nav { gap: 42px; font-size: 15px; color: #bbc4d8; }
nav a.active { color: #8ab0ff; }
nav a:hover, .chat:hover, footer a:hover { color: #fff; }
.landing a:focus-visible, .landing button:focus-visible {
  outline: 2px solid #85adff;
  outline-offset: 2px;
  border-radius: 6px;
}
.chat {
  gap: 9px;
  padding: 6px 14px;
  border: 1px solid #ffffff24;
  background: #ffffff05;
  border-radius: 9px;
  color: #dfe6fb;
  font-size: 14px;
}
.chat svg:first-child { color: #72aeff; }
.bar button { display: none; cursor: pointer; }
main {
  isolation: isolate;
  position: relative;
  background:
    radial-gradient(ellipse 48% 360px at 20% 430px, #143fa75c, transparent),
    radial-gradient(ellipse 46% 340px at 85% 430px, #5921ca52, transparent),
    radial-gradient(ellipse 60% 540px at 50% 245px, #101f45, transparent);
}
.hero { text-align: center; padding: 72px 16px 60px; position: relative; }
.eyebrow {
  display: inline-flex;
  font-size: 13px;
  line-height: 28px;
  font-weight: 500;
  padding: 1px 14px;
  gap: 8px;
  color: #adc9ff;
  background: #355cbd24;
  border: 1px solid #739fff45;
  border-radius: 24px;
}
.eyebrow svg { font-size: 16px; }
h1 {
  font-size: clamp(46px, 5.25vw, 80px);
  letter-spacing: -.045em;
  font-weight: 680;
  line-height: 1.23;
  margin: 21px auto 17px;
}
h1 span {
  font: 750 1.08em/1 Inter,sans-serif;
  letter-spacing: -.058em;
  background: linear-gradient(110deg, #6cceff, #658dff 55%, #b088ff);
  background-clip: text;
  color: transparent;
  margin-right: .08em;
}
.hero p { color: #b2bed6; font-size: clamp(16px, 1.4vw, 20px); line-height: 1.8; }
.actions { justify-content: center; gap: 16px; margin-top: 33px; }
.actions a {
  height: 49px;
  width: 148px;
  justify-content: center;
  gap: 10px;
  border-radius: 10px;
  border: 1px solid #66769377;
  background: #141d31dc;
  font-size: 16px;
  font-weight: 550;
  transition: filter .2s, transform .2s;
}
.actions svg { font-size: 19px; }
.actions .primary {
  background: linear-gradient(112deg,#3b83ff,#555cf5);
  border-color: #8dbeff66;
  box-shadow: 0 6px 30px #315ffc55, inset 0 1px 0 #ffffff25;
}
.actions a:hover { filter: brightness(1.2); transform: translateY(-2px); }
.section { width: var(--width); margin: auto; padding-top: 90px; scroll-margin-top: 84px; }
h2 { text-align: center; font-size: 34px; font-weight: 650; line-height: 1.4; margin-bottom: 40px; }
.tiles, .steps { display: grid; grid-template-columns: repeat(3,1fr); gap: 18px; }
.section a {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 13px;
  padding: 24px;
  border: 1px solid #ffffff16;
  border-radius: 15px;
  background: linear-gradient(130deg,#10192c,#0a101e);
  transition: border-color .2s, transform .2s;
}
.section a:hover { border-color: #5888f9; transform: translateY(-2px); }
.section svg:first-child, .steps span { font-size: 24px; color: #83adff; }
.section h3 { font-size: 18px; font-weight: 600; }
.section svg:last-of-type { color: #8393b5; font-size: 18px; }
.section p { font-size: 14.5px; line-height: 1.8; color: #9fadc8; grid-column: 1 / -1; }
.steps a { border-width: 1px 0 0; border-radius: 0; background: none; padding: 24px 12px; }
.steps a:hover { transform: none; }
.steps span { font-weight: 650; }
footer {
  margin-top: 75px;
  padding: 24px 0;
  border-top: 1px solid #ffffff16;
  color: #a8b3ca;
  font-size: 14px;
  flex-wrap: wrap;
}
.foot-brand { gap: 16px; flex-wrap: wrap; }
.foot-brand .brand { font-size: 19px; color: #f6f8ff; }
.foot-brand .meta { font-size: 12.5px; color: #7e8da8; }
.foot-links { gap: 22px; flex-wrap: wrap; }
footer img { width: 24px; }
@media (max-width: 900px) {
  nav { gap: 23px; }
  .tiles { grid-template-columns: repeat(2,1fr); }
  .steps { grid-template-columns: 1fr; gap: 0; }
}
@media (max-width: 740px) {
  .bar { min-height: 64px; gap: 16px; }
  .brand { font-size: 22px; gap: 7px; }
  .brand img { width: 27px; }
  nav { display: none; }
  nav.open {
    display: grid;
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    background: #0b1223f5;
    backdrop-filter: blur(12px);
    padding: 16px 5%;
    gap: 0;
    border-bottom: 1px solid #ffffff16;
    box-shadow: 0 12px 40px #0006;
  }
  nav a { padding: 12px 0; }
  .bar button { display: block; font-size: 23px; padding: 7px 0 7px 4px; }
  .chat { margin-left: auto; padding: 4px 9px; font-size: 13px; gap: 5px; }
  .hero { padding: 52px 16px 46px; }
  h1 { font-size: clamp(29px, 8.5vw, 48px); }
  .hero p { font-size: 15px; }
  .hero p span { display: block; }
  .actions { gap: 12px; margin-top: 26px; }
  .actions a { width: 134px; height: 45px; font-size: 15px; }
  .section { padding-top: 58px; }
  .tiles { grid-template-columns: 1fr; gap: 12px; }
  .tiles a { padding: 20px; }
  h2 { font-size: 26px; margin-bottom: 25px; }
  footer { margin-top: 32px; gap: 16px; font-size: 13px; }
  .foot-links { gap: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .actions a, .section a { transition: none; }
  .actions a:hover, .section a:hover { transform: none; }
}
</style>
