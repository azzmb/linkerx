---
description: 配置 LinkerX 的 TCP 源端口 ECMP 优选、内置链路 ECMP（多路分摊与最低延时）以及多链单流带宽叠加（Bonding）。
---

# 多链负载、ECMP 与叠加

LinkerX 提供三层多路径优化能力：单主机发包层的 **TCP 源端口 ECMP 优选**、多跳或多链连接层的 **链路 ECMP 优选**，以及面向单条 TCP 连接吞吐的 **单流带宽叠加（Bonding）**。

<div class="diagram-card">
<svg viewBox="0 0 720 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="三种多路径模式对比示意图">
  <rect x="12" y="14" width="218" height="148" rx="12" fill="#10192c" stroke="#6698ff" stroke-width="1.4"/>
  <text x="28" y="42" fill="#8bb3ff" font-size="14" font-weight="600">1. TCP 源端口 ECMP</text>
  <text x="28" y="66" fill="#dce6ff" font-size="12">作用层：单台发包主机</text>
  <text x="28" y="90" fill="#9fb2d4" font-size="12">• 按源端口分档优选低延迟路径</text>
  <text x="28" y="112" fill="#9fb2d4" font-size="12">• 直连/中继/出口均可独立启用</text>
  <text x="28" y="134" fill="#9fb2d4" font-size="12">• 支持 IPv4/IPv6 TCP，无分档直通</text>

  <rect x="251" y="14" width="218" height="148" rx="12" fill="#10192c" stroke="#ad87ff" stroke-width="1.4"/>
  <text x="267" y="42" fill="#c7b0ff" font-size="14" font-weight="600">2. 链路 ECMP 优选</text>
  <text x="267" y="66" fill="#dce6ff" font-size="12">作用层：多节点跳点 / 多链负载</text>
  <text x="267" y="90" fill="#9fb2d4" font-size="12">• 内置「多路分摊」「最低延时」</text>
  <text x="267" y="112" fill="#9fb2d4" font-size="12">• 自动摘除高延迟/高丢包链路</text>
  <text x="267" y="134" fill="#9fb2d4" font-size="12">• 支持 TCP/UDP，新连漂移不中断</text>

  <rect x="490" y="14" width="218" height="148" rx="12" fill="#10192c" stroke="#37d6bd" stroke-width="1.4"/>
  <text x="506" y="42" fill="#7be5d3" font-size="14" font-weight="600">3. 单流带宽叠加 Bonding</text>
  <text x="506" y="66" fill="#dce6ff" font-size="12">作用层：单条 TCP 流多链汇聚</text>
  <text x="506" y="90" fill="#9fb2d4" font-size="12">• 需共享共同入口与共同出口主机</text>
  <text x="506" y="112" fill="#9fb2d4" font-size="12">• 主路溢流 / 并发分摊两种调度</text>
  <text x="506" y="134" fill="#9fb2d4" font-size="12">• 多共同出口热备 + 独享出口兜底</text>
</svg>
</div>

## TCP 源端口 ECMP 优选 {#srcport}

当同一目标经不同 TCP 源端口连接时延迟存在明显分档差异，Agent 会为新连接优先选择延迟较低的源端口。单台主机直连也能使用，无需开启多链负载。客户端使用的入口端口保持不变，已有连接不受影响，无分档链路自动零开销直通。

<div class="diagram-card">
<svg viewBox="0 0 720 172" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TCP 源端口 ECMP 优选拓扑示意图">
  <defs>
    <marker id="sp-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#37d6bd"/>
    </marker>
    <marker id="sp-arr-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6d7c99"/>
    </marker>
  </defs>
  <rect x="16" y="48" width="154" height="68" rx="10" fill="#12203b" stroke="#6698ff" stroke-width="1.5"/>
  <text x="93" y="76" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">发包主机</text>
  <text x="93" y="96" text-anchor="middle" fill="#8bb3ff" font-size="11">入口 / 中继 / 出口</text>

  <rect x="272" y="16" width="176" height="44" rx="9" fill="#0f282a" stroke="#37d6bd" stroke-width="1.5"/>
  <text x="360" y="36" text-anchor="middle" fill="#7be5d3" font-size="12" font-weight="600">优质源端口池（如 :41022）</text>
  <text x="360" y="52" text-anchor="middle" fill="#a8e8dc" font-size="11">低延迟等价路由 · 38 ms ✓</text>

  <rect x="272" y="96" width="176" height="44" rx="9" fill="#131929" stroke="#53617d" stroke-dasharray="4 3"/>
  <text x="360" y="116" text-anchor="middle" fill="#8f9db8" font-size="12">劣化源端口段（如 :52319）</text>
  <text x="360" y="132" text-anchor="middle" fill="#72809b" font-size="11">高延迟绕路路径 · 115 ms ✕</text>

  <rect x="548" y="48" width="156" height="68" rx="10" fill="#10192c" stroke="#ffffff38" stroke-width="1.4"/>
  <text x="626" y="76" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">下一跳 / 目标服务</text>
  <text x="626" y="96" text-anchor="middle" fill="#9fb2d4" font-size="11">同一目标 · IPv4 / IPv6 TCP</text>

  <path d="M170 74 C216 74 226 38 268 38" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#sp-arr-g)"/>
  <path d="M448 38 C494 38 504 74 544 74" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#sp-arr-g)"/>

  <path d="M170 92 C216 92 226 118 268 118" fill="none" stroke="#6d7c99" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#sp-arr-m)"/>
  <path d="M448 118 C494 118 504 92 544 92" fill="none" stroke="#6d7c99" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#sp-arr-m)"/>

  <text x="360" y="162" text-anchor="middle" fill="#8ea1c4" font-size="11">新建 TCP 连接自动挑选低延迟分档源端口，入口端口与存量连接不受影响</text>
</svg>
</div>

### 支持哪些协议

按**发包主机到下一跳或目标的实际连接**判断。当前源端口优选支持 IPv4 与 IPv6 TCP 连接。

| 连接位置 | 支持范围 |
| --- | --- |
| 直连主机或链出口 → 目标服务 | 支持 TCP。`TCP/UDP` 混合规则只优选 TCP 部分，纯 UDP 不参与 |
| 入口或中继 → 下一跳 | 支持 `TCP`、`TLS`、`WS`、`WSS`、`MWS`、`MWSS`、`MTCP`、`MTLS` 这 8 种 Listener |
| 基于 UDP 的传输 | 不参与 TCP 源端口优选，包括 `KCP`、`QUIC` |

例如，入口通过 `Relay + TLS` 连接中继，中继再通过 `Relay + KCP` 连接出口。入口到中继这一段可优选，中继到出口这一段不参与。出口到目标若使用 TCP，可在出口主机上单独开启。

### 开启与验证

1. 可先在转发链或规则的「诊断与测速」中运行 **端口 ECMP 分档检测**，查看是否存在双峰分档或分位优选空间。
2. 在 **服务器管理 → 主机管理** 编辑发起连接的主机，在 **基本信息** 打开「端口 ECMP 优选」并保存（也可在「批量设置」或「ECMP 仪表盘」中按主机快速开关）。
3. 在同一主机的 **协议策略** 页签查看「端口 ECMP 能力」。显示 `ebpf_connect4` 表示节点具备该能力；「就绪」表示当前尚无正在优选的目标，「生效中」表示已激活源端口筛选。
4. 打开 **仪表盘 → ECMP 仪表盘 → 端口 ECMP 优选（源端口）**，查看生效的发包段和延迟变化，并可针对单个目标点击重测。

## 常规多链负载 {#load}

在 **端口转发 → 创建转发** 中开启「多链负载」，保持路由模式为 **常规多链负载**，并选择多条可用的转发链。先分别验证每条链能访问目标。若「多链负载」开关不可用，请管理员检查[用户组权限](./users.md#permissions)。

<div class="diagram-card">
<svg viewBox="0 0 720 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="常规多链负载拓扑示意图">
  <defs>
    <marker id="ld-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6698ff"/>
    </marker>
    <marker id="ld-arr-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#ad87ff"/>
    </marker>
  </defs>
  <rect x="14" y="48" width="112" height="66" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="70" y="75" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">多个连接</text>
  <text x="70" y="95" text-anchor="middle" fill="#8ea1c4" font-size="11">Conn 1 / 2 / 3</text>

  <rect x="166" y="48" width="134" height="66" rx="10" fill="#12203b" stroke="#6698ff" stroke-width="1.5"/>
  <text x="233" y="75" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">共同入口主机</text>
  <text x="233" y="95" text-anchor="middle" fill="#8bb3ff" font-size="11">轮询/随机/主备/哈希</text>

  <rect x="356" y="18" width="198" height="44" rx="9" fill="#12203b" stroke="#6698ff" stroke-width="1.4"/>
  <text x="455" y="38" text-anchor="middle" fill="#dce6ff" font-size="12" font-weight="600">转发链 A（中继 A → 出口 A）</text>
  <text x="455" y="54" text-anchor="middle" fill="#8bb3ff" font-size="11">承载 Conn 1、Conn 3</text>

  <rect x="356" y="98" width="198" height="44" rx="9" fill="#1b1838" stroke="#ad87ff" stroke-width="1.4"/>
  <text x="455" y="118" text-anchor="middle" fill="#ebe2ff" font-size="12" font-weight="600">转发链 B（中继 B → 出口 B）</text>
  <text x="455" y="134" text-anchor="middle" fill="#c7b0ff" font-size="11">承载 Conn 2（可独立出口）</text>

  <rect x="608" y="48" width="98" height="66" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="657" y="75" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">目标服务</text>
  <text x="657" y="95" text-anchor="middle" fill="#8ea1c4" font-size="11">TCP / UDP</text>

  <line x1="126" y1="81" x2="162" y2="81" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ld-arr-b)"/>
  <path d="M300 72 C328 72 328 40 352 40" fill="none" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ld-arr-b)"/>
  <path d="M300 90 C328 90 328 120 352 120" fill="none" stroke="#ad87ff" stroke-width="1.8" marker-end="url(#ld-arr-p)"/>
  <path d="M554 40 C580 40 582 72 604 72" fill="none" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ld-arr-b)"/>
  <path d="M554 120 C580 120 582 90 604 90" fill="none" stroke="#ad87ff" stroke-width="1.8" marker-end="url(#ld-arr-p)"/>

  <text x="360" y="166" text-anchor="middle" fill="#8ea1c4" font-size="11">按连接粒度分流：每条独立连接固定走一条转发链，候选链允许使用不同出口</text>
</svg>
</div>

在「多链负载策略」中选择常规策略（轮询、随机、主备、哈希）时，连接会按对应策略分配到不同转发链；若希望入口 Agent 自动剔除劣化链路，请直接选择下方的内置 ECMP 策略。

## 链路 ECMP 优选 {#ecmp}

入口 Agent 持续探测各候选路径的延迟与丢包率，自动摘除劣化线路并在优质路径池内热切换分流（新连接平滑漂移、存量连接不中断，支持 TCP 和 UDP）。链路 ECMP 既可用于**单条链内包含多节点的跳点**，也可用于**开启「多链负载」后的多条候选链**。

<div class="diagram-card">
<svg viewBox="0 0 720 218" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="链路 ECMP 优选与劣化摘除拓扑示意图">
  <defs>
    <marker id="ec-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#37d6bd"/>
    </marker>
    <marker id="ec-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6698ff"/>
    </marker>
    <marker id="ec-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#e06c75"/>
    </marker>
  </defs>
  <rect x="14" y="68" width="94" height="60" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="61" y="95" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">客户端</text>
  <text x="61" y="113" text-anchor="middle" fill="#8ea1c4" font-size="11">TCP / UDP</text>

  <rect x="142" y="58" width="144" height="80" rx="10" fill="#12203b" stroke="#6698ff" stroke-width="1.6"/>
  <text x="214" y="84" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">共同入口 Agent</text>
  <text x="214" y="104" text-anchor="middle" fill="#8bb3ff" font-size="11">实时探测 RTT / 丢包</text>
  <text x="214" y="122" text-anchor="middle" fill="#7be5d3" font-size="11">动态维护活跃优选池</text>

  <!-- Active pool container -->
  <rect x="330" y="12" width="234" height="114" rx="11" fill="#0f1d33" stroke="#37d6bd55" stroke-dasharray="4 3"/>
  <text x="342" y="29" fill="#7be5d3" font-size="11" font-weight="600">活跃优选池（等价分摊 / 最低延时主备）</text>

  <rect x="342" y="38" width="210" height="34" rx="7" fill="#0f282a" stroke="#37d6bd" stroke-width="1.4"/>
  <text x="447" y="59" text-anchor="middle" fill="#d8fff7" font-size="12">链 A · 42 ms · 0% 丢包 [主/活跃]</text>

  <rect x="342" y="82" width="210" height="34" rx="7" fill="#12203b" stroke="#6698ff" stroke-width="1.4"/>
  <text x="447" y="103" text-anchor="middle" fill="#dce6ff" font-size="12">链 B · 48 ms · 0.2% 丢包 [活跃/热备]</text>

  <!-- Degraded chain -->
  <rect x="342" y="146" width="210" height="34" rx="7" fill="#23141c" stroke="#e06c75" stroke-dasharray="4 3"/>
  <text x="447" y="167" text-anchor="middle" fill="#f29ca3" font-size="12">链 C · 180 ms · 8% 丢包 [已摘除 ✕]</text>

  <rect x="608" y="68" width="98" height="60" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="657" y="95" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">目标服务</text>
  <text x="657" y="113" text-anchor="middle" fill="#8ea1c4" font-size="11">可不同出口</text>

  <line x1="108" y1="98" x2="138" y2="98" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ec-arr-b)"/>
  <path d="M286 84 C312 84 316 55 338 55" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#ec-arr-g)"/>
  <path d="M286 98 C312 98 316 99 338 99" fill="none" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ec-arr-b)"/>
  <path d="M286 116 C312 116 314 163 338 163" fill="none" stroke="#e06c75" stroke-width="1.3" stroke-dasharray="4 4" marker-end="url(#ec-arr-r)"/>

  <path d="M552 55 C580 55 584 88 604 88" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#ec-arr-g)"/>
  <path d="M552 99 C580 99 584 104 604 104" fill="none" stroke="#6698ff" stroke-width="1.8" marker-end="url(#ec-arr-b)"/>

  <text x="360" y="206" text-anchor="middle" fill="#8ea1c4" font-size="11">劣化链路自动踢出，恢复稳定后自动回池；切换时新连接无感漂移，存量连接不中断</text>
</svg>
</div>

1. 在「多链负载」中将路由模式保持为 **常规多链负载**（至少选择 2 条共享共同入口主机的转发链，仅支持使用链入口模式；也可直接在单条链编辑器的多节点跳点负载均衡中选用），直接选择两档内置策略之一：
   - **ECMP 多路分摊 - 等价探优**：活跃池 3 条、延迟比 `1.5×` 或差值 `30 ms` 内、丢包 `≤ 2%`，将并发连接在等价优质路径间均衡分摊。
   - **ECMP 最低延时 - 动态漂移**：活跃池 3 条、丢包 `≤ 2%`，优先走最低延迟主路并保持热备，质量波动时新连接自动漂移。
2. 管理员可在 **系统设置 → 多路径与智能优选设置** 中开启「直探业务目标 TCP」或「放宽候选链上限（解除默认 12 条限制）」，详见[系统设置](../panel/settings.md#multipath)。
3. 保存后，可在 **仪表盘 → ECMP 仪表盘 → 节点链路 ECMP 池** 或规则的「诊断与测速」拓扑图中查看实时生效路径、热备与摘除状态。

## 单流带宽叠加（Bonding） {#bonding}

适合让**单条 TCP 连接**同时聚合多条转发链的带宽。实际速率还受出口带宽、路径延迟差和目标服务能力影响。

<div class="diagram-card">
<svg viewBox="0 0 720 228" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="单流带宽叠加 Bonding 拓扑示意图">
  <defs>
    <marker id="bd-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#37d6bd"/>
    </marker>
    <marker id="bd-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6698ff"/>
    </marker>
    <marker id="bd-arr-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#ffac63"/>
    </marker>
  </defs>
  <rect x="12" y="54" width="90" height="62" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="57" y="81" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">单客户端</text>
  <text x="57" y="100" text-anchor="middle" fill="#7be5d3" font-size="11">1 条 TCP 流</text>

  <rect x="132" y="44" width="136" height="82" rx="10" fill="#12203b" stroke="#6698ff" stroke-width="1.6"/>
  <text x="200" y="70" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">共同入口主机</text>
  <text x="200" y="90" text-anchor="middle" fill="#8bb3ff" font-size="11">拆分并行子流 (K≥2)</text>
  <text x="200" y="108" text-anchor="middle" fill="#9fb2d4" font-size="10.5">主路溢流 / 并发分摊</text>

  <rect x="310" y="18" width="128" height="42" rx="8" fill="#0f282a" stroke="#37d6bd" stroke-width="1.5"/>
  <text x="374" y="37" text-anchor="middle" fill="#d8fff7" font-size="12" font-weight="600">转发链 1（子流 1）</text>
  <text x="374" y="52" text-anchor="middle" fill="#7be5d3" font-size="10.5">中继路径 1 · 主路</text>

  <rect x="310" y="76" width="128" height="42" rx="8" fill="#12203b" stroke="#6698ff" stroke-width="1.5"/>
  <text x="374" y="95" text-anchor="middle" fill="#dce6ff" font-size="12" font-weight="600">转发链 2（子流 2）</text>
  <text x="374" y="110" text-anchor="middle" fill="#8bb3ff" font-size="10.5">中继路径 2 · 溢流/并发</text>

  <rect x="478" y="44" width="134" height="82" rx="10" fill="#0f282a" stroke="#37d6bd" stroke-width="1.6"/>
  <text x="545" y="70" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">共同出口主机</text>
  <text x="545" y="90" text-anchor="middle" fill="#7be5d3" font-size="11">多路汇聚 · 保序重组</text>
  <text x="545" y="108" text-anchor="middle" fill="#a8e8dc" font-size="10.5">支持多共同出口热备</text>

  <rect x="640" y="54" width="68" height="62" rx="10" fill="#10192c" stroke="#ffffff30"/>
  <text x="674" y="81" text-anchor="middle" fill="#f1f5ff" font-size="12.5" font-weight="600">目标</text>
  <text x="674" y="100" text-anchor="middle" fill="#8ea1c4" font-size="11">服务</text>

  <!-- Fallback exclusive exit path -->
  <rect x="310" y="150" width="302" height="36" rx="8" fill="#211a12" stroke="#ffac6388" stroke-dasharray="4 3"/>
  <text x="461" y="172" text-anchor="middle" fill="#ffc98f" font-size="11.5">可选兜底：共同出口全挂 → 新连接自动降级至独享出口（链路 ECMP）</text>

  <line x1="102" y1="85" x2="128" y2="85" stroke="#37d6bd" stroke-width="2" marker-end="url(#bd-arr-g)"/>
  <path d="M268 70 C288 70 290 39 306 39" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#bd-arr-g)"/>
  <path d="M268 92 C288 92 290 97 306 97" fill="none" stroke="#6698ff" stroke-width="2" marker-end="url(#bd-arr-b)"/>
  <path d="M438 39 C456 39 458 70 474 70" fill="none" stroke="#37d6bd" stroke-width="2" marker-end="url(#bd-arr-g)"/>
  <path d="M438 97 C456 97 458 92 474 92" fill="none" stroke="#6698ff" stroke-width="2" marker-end="url(#bd-arr-b)"/>
  <line x1="612" y1="85" x2="636" y2="85" stroke="#37d6bd" stroke-width="2" marker-end="url(#bd-arr-g)"/>

  <path d="M200 126 C200 168 242 168 306 168" fill="none" stroke="#ffac63" stroke-width="1.3" stroke-dasharray="4 4" marker-end="url(#bd-arr-y)"/>
  <path d="M612 168 C656 168 674 150 674 120" fill="none" stroke="#ffac63" stroke-width="1.3" stroke-dasharray="4 4" marker-end="url(#bd-arr-y)"/>

  <text x="360" y="214" text-anchor="middle" fill="#8ea1c4" font-size="11">共同入口负责拆流调度，共同出口负责保序重组，单条 TCP 连接即可叠加多条链路带宽</text>
</svg>
</div>

1. 在「多链负载」中将路由模式切换为 **单流带宽叠加 (Bonding)**。候选链（至少 2 条）必须**同时满足**：
   - **共享至少 1 台共同入口主机**（仅支持使用链入口模式，不支持前置/后置主机）；
   - **共享至少 1 台共同出口主机**（常规上限 4 台），且所有候选链均不能开启「出口故障跳过」；
   - 共同入口主机与共同出口主机均需运行支持多路径叠加引擎的 Agent 版本（独享兜底出口无此要求）。
   面板会自动高亮存在共同出口交集的兼容候选链，并展示「共同叠加出口」与「独享兜底出口」。
2. 设置 **活跃叠加路径数（K）**，建议从 `K = 2` 开始（常规上限 4，管理员可在系统设置中放宽；用户受用户组上限约束）。超过 `K` 的兼容路径自动作为热备；当 `K > 4` 时可能增加乱序重组缓冲与尾部延迟风险。
3. 可在 **系统设置 → 多路径与智能优选设置** 调整全局 Bonding 策略：
   - **分流调度模式**：**主路优先溢流（推荐）**（主路未满时 100% 走最低延迟主路，满载自动溢流）或 **全路并发分摊**；
   - **吞吐与延迟模式**：**自适应高吞吐（推荐）** 或 **均衡低延时**；
   - **多共同出口高可用与兜底**：共享 `≥ 2` 台共同出口时可选「主出口锚定 + 热备」或「共同出口间链路 ECMP」；若开启「共同出口全挂自动降级链路 ECMP」，共同出口全挂时新连接将自动降级至独享兜底出口保活。
4. 保存后，在规则的「诊断与测速」中点击 **叠加测速 (单TCP)** 与 **逐链基准测速** 对比实际加速效果。

::: tip 协议支持说明
纯 `UDP` 规则无法使用单流带宽叠加（Bonding）。使用 `TCP/UDP` 组合协议时，TCP 流量走单流带宽叠加，UDP 流量自动走链路 ECMP 优选。
:::
