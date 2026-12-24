<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

const tabs = [
  { name: '主机管理', icon: 'server', id: 'hosts', text: '接入 Linux 主机或用户专属主机，支持 Agent 远程更新与端口范围迁移预检。' },
  { name: '链路管理', icon: 'chain', id: 'chains', text: '按入口、中继、出口编排多跳转发链，按需启用多链负载、ECMP 优选或带宽叠加。' },
  { name: '端口转发', icon: 'route', id: 'rules', text: '通过主机或转发链转发 TCP、UDP 流量，支持前置/后置主机、PROXY Protocol 与批量导入。' },
  { name: '主机监控', icon: 'pulse', id: 'monitor', text: '查看 CPU、内存、磁盘和网络速率，通过拓扑诊断、延迟和丢包率定位异常节点。' },
  { name: '用户管理', icon: 'users', id: 'users', text: '按用户设置流量、规则与套餐配额，通过用户组分配主机、转发链和协议权限。' },
  { name: '访问控制', icon: 'shield', id: 'access', text: '管理隧道准入和内核级 eBPF 协议策略，通过屏蔽记录与运维审计追踪异常。' },
] as const

type TabItem = (typeof tabs)[number]

const active = ref<TabItem>()
const metrics = [
  { title: '在线主机', icon: 'server', value: '24', unit: '/ 26', color: '#6698ff' },
  { title: '转发链', icon: 'chain', value: '36', unit: '', color: '#ad87ff' },
  { title: '启用规则', icon: 'route', value: '128', unit: '', color: '#37d6bd' },
  { title: '24h 总流量', icon: 'bars', value: '2.86', unit: 'TB', color: '#ffac63' },
] as const

const samples: Record<TabItem['id'], string[][]> = {
  hosts: [['主机名称', 'Agent', '可用端口'], ['华东入口', '在线', '20000–20999'], ['华南中继', '在线', '21000–21999'], ['香港出口', '在线', '22000–22999']],
  chains: [['转发链', '入口', '出口'], ['跨区专线', '华东入口', '香港出口'], ['华南双跳', '华南入口', '华北出口'], ['亚太线路', '香港入口', '东京出口']],
  rules: [['名称', '入口端口', '目标地址'], ['网站服务', '20080', 'web.example.com:80'], ['应用接口', '20443', 'api.example.com:443'], ['文件服务', '20808', 'files.example.com:8080']],
  monitor: [['主机名称', 'CPU', '内存'], ['华东入口', '18%', '46%'], ['华南中继', '12%', '35%'], ['香港出口', '27%', '52%']],
  users: [['用户', '已用流量', '总配额'], ['运营组成员', '126 GB', '500 GB'], ['开发组成员', '287 GB', '1 TB'], ['测试组成员', '85 GB', '200 GB']],
  access: [['设备', '入口端口', '屏蔽协议'], ['华东入口', '20808', 'HTTP'], ['华南入口', '21220', 'SOCKS5'], ['香港入口', '22443', 'TLS']],
}

const streams = [
  { name: '入站', color: '#568bff', points: [12,19,17,30,23,34,25,28,44,40,58,49,53,34,30,37,32,40,38,47,68,60,84,66,62,53,55,42,32,40,38,54,49,63,59,73,65,88,75,68,70,57,56,46,50,41,49,45,68] },
  { name: '出站', color: '#a37aff', points: [6,8,14,11,18,14,15,22,19,26,32,21,30,24,16,19,13,22,19,30,28,41,49,35,39,25,21,25,18,23,16,26,24,32,27,41,36,51,48,38,35,27,31,25,28,17,21,19,33] },
]

function line(points: number[]) {
  return points.map((v, i) => {
    if (!i) return 'M0 ' + (100 - v)
    const mid = (i - .5) * 10
    return 'C' + mid + ' ' + (100 - points[i - 1]) + ' ' + mid + ' ' + (100 - v) + ' ' + i * 10 + ' ' + (100 - v)
  }).join(' ')
}

function onTabKeydown(e: KeyboardEvent, index: number) {
  const total = tabs.length + 1
  let next = index
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (index + 1) % total
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (index - 1 + total) % total
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = total - 1
  else return
  e.preventDefault()
  active.value = next === 0 ? undefined : tabs[next - 1]
  const list = (e.currentTarget as HTMLElement)?.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  list?.[next]?.focus()
}
</script>

<template>
  <section class="frame" aria-label="面板功能示意，数据为示例">
    <div class="panel">
      <aside>
        <div class="logo"><img src="/linkerx.svg" alt=""> LinkerX</div>
        <div class="tabs" role="tablist" aria-label="面板视图切换" aria-orientation="vertical">
          <button
            type="button"
            role="tab"
            :aria-selected="!active"
            :tabindex="!active ? 0 : -1"
            @click="active = undefined"
            @keydown="onTabKeydown($event, 0)"
          >
            <Icon name="grid"/>仪表盘
          </button>
          <button
            v-for="(f, idx) in tabs"
            :key="f.id"
            type="button"
            role="tab"
            :aria-selected="active?.id === f.id"
            :tabindex="active?.id === f.id ? 0 : -1"
            @click="active = f"
            @keydown="onTabKeydown($event, idx + 1)"
          >
            <Icon :name="f.icon"/>{{ f.name }}
          </button>
        </div>
      </aside>
      <div class="content" role="tabpanel">
        <div class="title">
          <h2>{{ active?.name ?? '仪表盘' }}</h2>
          <span>示例数据</span>
          <small>系统运行正常</small>
          <b>A</b>
        </div>
        <div v-if="active" class="detail">
          <p>{{ active.text }}</p>
          <table :class="{ rules: active.id === 'rules' }">
            <thead>
              <tr>
                <th v-for="(cell, j) in samples[active.id][0]" :key="j" scope="col">{{ cell }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in samples[active.id].slice(1)" :key="i">
                <td v-for="(cell, j) in row" :key="j">{{ cell }}</td>
              </tr>
            </tbody>
          </table>
          <a :href="'/features/' + active.id + '.html'">查看{{ active.name }}指南 <Icon name="arrow"/></a>
        </div>
        <div v-else class="overview">
          <div class="metrics">
            <div v-for="(m, i) in metrics" :key="m.title" class="box" :style="{ '--accent': m.color }">
              <div class="label"><Icon :name="m.icon"/>{{ m.title }}</div>
              <div class="stat">{{ m.value }} <span>{{ m.unit }}</span></div>
              <svg class="spark" aria-hidden="true" viewBox="0 0 160 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient :id="'spark' + i" x2="0" y2="1">
                    <stop stop-color="currentColor" stop-opacity=".42"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
                  </linearGradient>
                </defs>
                <path :d="line(streams[0].points.slice(i * 7, i * 7 + 17)) + 'L160 100H0Z'" :fill="'url(#spark' + i + ')'"/>
                <path :d="line(streams[0].points.slice(i * 7, i * 7 + 17))" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="1.7"/>
              </svg>
            </div>
          </div>
          <div class="charts">
            <div class="box traffic">
              <div class="heading">
                <h3>24 小时流量</h3>
                <span v-for="s in streams" :key="s.name" :style="{ '--accent': s.color }">{{ s.name }}</span>
              </div>
              <div class="graph">
                <div v-for="n in [100, 75, 50, 25, 0]" :key="n">{{ n }} GB</div>
                <svg viewBox="0 0 480 100" preserveAspectRatio="none" aria-hidden="true">
                  <g v-for="(s, i) in streams" :key="s.name">
                    <defs>
                      <linearGradient :id="'stream' + i" x2="0" y2="1">
                        <stop :stop-color="s.color" stop-opacity=".42"/><stop offset="1" :stop-color="s.color" stop-opacity=".01"/>
                      </linearGradient>
                    </defs>
                    <path :d="line(s.points) + 'L480 100H0Z'" :fill="'url(#stream' + i + ')'"/>
                    <path :d="line(s.points)" :stroke="s.color" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/>
                  </g>
                </svg>
              </div>
              <div class="times"><span v-for="hour in ['00', '06', '12', '18', '24']" :key="hour">{{ hour }}:00</span></div>
            </div>
            <div class="box hosts">
              <h3>主机状态</h3>
              <div class="ring"><strong>26</strong>主机总数</div>
              <div class="legend"><span>在线 24</span><span>离线 2</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.frame {
  width: var(--width);
  position: relative;
  margin: auto;
  padding: 7px;
  border-radius: 22px;
  border: 1px solid #a6baff54;
  background: linear-gradient(140deg,#a4bdff20,#7870fa0c);
  box-shadow: 0 -10px 70px #4465f32b, 0 25px 80px #0005;
}
.panel {
  background: #0a0f1d;
  border: 1px solid #808fbb45;
  border-radius: 15px;
  display: grid;
  grid-template-columns: 17% minmax(0,1fr);
  overflow: hidden;
  color: #edf2ff;
  font-size: 14px;
  line-height: 1.5;
}
aside { border-right: 1px solid #ffffff12; background: #0d1323; }
.logo, button, .title, .label, .heading, .legend, .times, .detail a { display: flex; align-items: center; }
.logo, .title { height: 63px; gap: 12px; }
.logo { padding-left: 23px; font: 700 20px/1 Inter, sans-serif; gap: 9px; letter-spacing: -.6px; }
.logo img { width: 25px; }
.tabs { display: grid; gap: 6px; padding: 13px; }
button {
  font-size: 14px;
  gap: 13px;
  padding: 11px 15px;
  border-radius: 8px;
  color: #a1aec6;
  white-space: nowrap;
  cursor: pointer;
}
button svg { font-size: 17px; }
button:hover { background: #ffffff09; color: white; }
button:focus-visible, .detail a:focus-visible { outline: 2px solid #85adff; outline-offset: 2px; }
button[aria-selected=true] { background: #416fff32; color: #75a5ff; font-weight: 550; }
.title { padding: 0 24px; border-bottom: 1px solid #ffffff12; }
h2 { font-size: 18px; font-weight: 600; }
.title span { font-size: 11px; color: #98a7c5; padding: 2px 7px; background: #ffffff0a; border-radius: 5px; }
.title small { margin-left: auto; color: #aab6ce; font-size: 12px; }
.title small::before, .heading span::before, .legend span::before {
  content: ''; display: inline-block; height: 7px; width: 7px; border-radius: 100%; margin-right: 7px;
  background: var(--accent, #39d7ac); vertical-align: 1px;
}
.title small::before { box-shadow: 0 0 9px #39d7ac99; }
.title b {
  font-size: 13px;
  font-weight: 600;
  line-height: 29px;
  width: 29px;
  border-radius: 50%;
  text-align: center;
  background: linear-gradient(135deg,#4884ea,#7658eb);
  margin-left: 8px;
}
.overview, .detail { padding: 22px; }
.metrics, .charts { display: grid; gap: 14px; grid-template-columns: repeat(4,minmax(0,1fr)); }
.box { border-radius: 11px; background: #101828; border: 1px solid #ffffff13; padding: 17px; position: relative; }
.label { gap: 9px; color: #bdc9e0; font-size: 13px; }
.label svg { font-size: 18px; color: var(--accent); }
.stat { font-size: 27px; font-weight: 600; line-height: 1.2; letter-spacing: -.6px; margin-top: 13px; }
.stat span { font-size: 13px; letter-spacing: 0; font-weight: 450; color: #9babc8; }
.spark { position: absolute; bottom: 15px; right: 8%; height: 35px; width: 39%; color: var(--accent); }
.charts { margin-top: 16px; grid-template-columns: 2.2fr 1fr; }
h3 { font-size: 15px; font-weight: 600; margin-right: auto; }
.heading, .legend { gap: 16px; font-size: 12px; color: #b2bed7; }
.heading h3 { color: white; }
.graph, .times { font-size: 11px; color: #8393b2; }
.graph { display: grid; align-content: space-between; margin-top: 20px; height: 152px; position: relative; }
.graph div { display: flex; align-items: center; }
.graph div::after { content: ''; position: absolute; left: 49px; width: calc(100% - 49px); border-bottom: 1px dashed #ffffff1a; }
.graph svg { position: absolute; left: 49px; width: calc(100% - 49px); height: calc(100% - 16px); top: 8px; }
.times { margin: 5px 0 0 40px; justify-content: space-between; }
.ring {
  margin: 18px auto;
  width: 138px;
  aspect-ratio: 1;
  position: relative;
  display: grid;
  place-content: center;
  text-align: center;
  color: #97a8c6;
  font-size: 12px;
}
.ring::before {
  content: ''; position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(#6599ff, #4285ff 60%, #7977ff 92%, transparent 92% 93%, #394663 93% 99%, transparent 99%);
  -webkit-mask: radial-gradient(transparent 54%, black 55%);
  mask: radial-gradient(transparent 54%, black 55%);
}
.ring strong { font-size: 29px; color: white; }
.legend { justify-content: center; --accent: #588dff; }
.legend span + span { --accent: #596884; }
.detail { min-height: 421px; }
.detail p { color: #bdcae4; line-height: 1.85; }
table { width: 100%; margin: 22px 0; border-radius: 10px; overflow: hidden; background: #101828; border-collapse: collapse; }
th, td { padding: 16px; border-bottom: 1px solid #ffffff10; text-align: left; }
th { color: #a1b3d5; background: #162138; font-weight: 500; }
tbody tr:last-child td { border-bottom: 0; }
.detail a { color: #8bb3ff; gap: 8px; width: fit-content; border-radius: 4px; }
.detail a:hover { text-decoration: underline; }
@media (max-width: 1060px) {
  .spark { width: 30%; height: 29px; }
  .box { padding: 13px; }
  .stat { font-size: 23px; }
  .overview, .detail { padding: 15px; }
  .detail { min-height: 378px; }
  .tabs { padding: 9px; }
  button { padding: 12px 8px; gap: 8px; }
  .logo { padding-left: 14px; font-size: 17px; }
  .metrics, .charts { gap: 9px; }
}
@media (max-width: 880px) {
  .panel { grid-template-columns: 124px minmax(0,1fr); }
  .logo { height: 48px; }
  .tabs { gap: 4px; padding: 7px; }
  button { font-size: 13px; padding: 12px 10px; }
  .title { height: 48px; padding: 0 15px; }
  h2 { font-size: 16px; }
  .overview, .detail { padding: 12px; }
  .detail { min-height: 357px; }
  .box { padding: 10px; }
  .label { gap: 6px; font-size: 12px; }
  .label svg { font-size: 15px; }
  .stat { font-size: 21px; }
  .stat span { font-size: 11px; }
  .ring { width: 112px; margin: 31px auto; }
  .legend { gap: 10px; }
  th, td { padding: 14px 10px; font-size: 13px; }
}
@media (max-width: 780px) {
  .frame { padding: 4px; border-radius: 18px; }
  .hosts { display: none; }
  .overview, .detail { padding: 10px; }
  .metrics { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .charts { grid-template-columns: minmax(0,1fr); margin-top: 9px; }
  .stat { margin-top: 7px; }
  .detail { min-height: 427px; }
}
@media (max-width: 600px) {
  .panel { grid-template-columns: 74px minmax(0,1fr); }
  .logo, .title b { display: none; }
  .tabs { gap: 3px; padding: 7px 5px; }
  button { flex-direction: column; gap: 4px; padding: 10px 0; font-size: 12px; }
  button svg { font-size: 19px; }
  .title { padding: 0 10px; gap: 7px; }
  .title small { font-size: 11px; }
  .heading { gap: 8px; }
  h3 { font-size: 14px; }
  th, td { padding: 14px 5px; font-size: 12px; overflow-wrap: anywhere; }
  th:first-child, td:first-child, th:nth-child(2), td:nth-child(2) { white-space: nowrap; }
}
@media (max-width: 460px) {
  .spark, .title small, .times span:nth-child(even) { display: none; }
  .title span { margin-left: auto; }
  .detail { font-size: 13px; }
  .metrics { gap: 6px; }
  .box { padding: 10px 7px; }
  .label { gap: 4px; font-size: 11px; }
  .heading { gap: 6px; font-size: 11px; }
  .heading span::before { margin-right: 4px; }
  .rules thead { display: none; }
  .rules tbody tr {
    display: grid;
    grid-template-columns: 1fr auto;
    padding: 10px;
    border-bottom: 1px solid #ffffff10;
  }
  .rules td { padding: 0; border: 0; }
  .rules td:last-child { grid-column: 1 / -1; margin-top: 3px; color: #a1b3d5; }
}
@media (max-width: 355px) {
  .panel { grid-template-columns: 66px minmax(0,1fr); }
  .label svg { display: none; }
  h3 { font-size: 12px; }
  th, td { padding: 12px 3px; font-size: 11px; }
}
</style>
