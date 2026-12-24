---
description: 规划 LinkerX 多跳转发链的入口、中继与出口节点，配置传输服务、跳点负载均衡（含 ECMP）与故障跳过。
---

# 链路管理与传输服务

一条链决定流量经过哪些节点。端口规则决定客户端连哪里、出口访问哪个目标。只有一台主机时，可直接[创建端口转发](./rules.md)。

## 规划路径

以「华东入口 → 华南中继 → 香港出口」为例，先在各主机安装 Agent，再确认主机设备类型（入口 / 出口 / 出入口）与链路方向一致。

<div class="diagram-card">
<svg viewBox="0 0 720 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="转发链路径与故障跳过示意图">
  <defs>
    <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6b9bff"/>
    </marker>
    <marker id="arr-d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#a88bff"/>
    </marker>
  </defs>
  <rect x="12" y="48" width="110" height="54" rx="10" fill="#10192c" stroke="#4b7dff" stroke-width="1.4"/>
  <text x="67" y="72" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">客户端</text>
  <text x="67" y="90" text-anchor="middle" fill="#8ea1c4" font-size="11">业务入口端口</text>

  <rect x="168" y="48" width="124" height="54" rx="10" fill="#12203b" stroke="#6698ff" stroke-width="1.6"/>
  <text x="230" y="72" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">华东入口</text>
  <text x="230" y="90" text-anchor="middle" fill="#8bb3ff" font-size="11">跳点 #1 · 监听入口</text>

  <rect x="342" y="48" width="124" height="54" rx="10" fill="#12203b" stroke="#ad87ff" stroke-width="1.6"/>
  <text x="404" y="72" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">华南中继</text>
  <text x="404" y="90" text-anchor="middle" fill="#c7b0ff" font-size="11">中继 · Relay+TLS</text>

  <rect x="516" y="48" width="114" height="54" rx="10" fill="#12203b" stroke="#37d6bd" stroke-width="1.6"/>
  <text x="573" y="72" text-anchor="middle" fill="#f1f5ff" font-size="13" font-weight="600">香港出口</text>
  <text x="573" y="90" text-anchor="middle" fill="#7be5d3" font-size="11">出口 · 访问目标</text>

  <rect x="652" y="54" width="58" height="42" rx="8" fill="#10192c" stroke="#ffffff30"/>
  <text x="681" y="79" text-anchor="middle" fill="#dce6ff" font-size="12">目标</text>

  <line x1="122" y1="75" x2="164" y2="75" stroke="#6b9bff" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="292" y1="75" x2="338" y2="75" stroke="#6b9bff" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="466" y1="75" x2="512" y2="75" stroke="#6b9bff" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="630" y1="75" x2="648" y2="75" stroke="#6b9bff" stroke-width="1.8" marker-end="url(#arr-c)"/>

  <path d="M230 48 Q404 4 573 46" fill="none" stroke="#a88bff" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#arr-d)"/>
  <text x="404" y="20" text-anchor="middle" fill="#b79eff" font-size="11">可选：启用中间跳故障跳过时直连下一跳</text>
</svg>
</div>

| 节点 | 配置要点 |
| --- | --- |
| 华东入口 | 接受客户端连接，预留业务入口端口；多入口时各入口需有共同空闲端口 |
| 华南中继 | 接受上一跳连接，再访问出口的传输服务。不需要中继时可省略 |
| 香港出口 | 接受上一跳连接，确保能访问目标地址和端口 |

## 配置传输服务 {#transport}

1. 在 **服务器管理 → 主机管理** 中编辑接收上一跳连接的主机，也可以在链路编辑器中直接点击「编辑传输设置」。
2. 点击「添加」，选择 Handler、Listener 和监听端口。例如中继使用 `Relay + TLS`，端口为该节点范围内空闲的 `21001`。确保相应的传输服务已开启。
3. 同一台主机上的每个传输服务使用不同的端口，协议组合也不能重复。按需配置 **Relay 总限速（Mbps）**（`0` 为不限速）和 **多入口（Entries）** 替代地址。
4. 启用「隧道准入授权」时，核对[上一跳的来源 IP](./access.md)。
5. 保存后检查节点状态。在链路编辑器中保存传输设置也会更新主机配置并下发到 Agent。改动已有服务前，检查其他链是否共用它。

需要使用 [TCP 源端口 ECMP 优选](./multipath.md#srcport) 时，请按每一跳的 Listener 核对支持范围，并在发起连接的主机上开启。

## 创建转发链

1. 进入 **链路管理 → 创建转发链**，输入名称，选择入口节点（跳点 #1）。多个入口使用同一条规则时，需要有共同的空闲入口端口。
2. 在转发链配置中按需「新增跳点」，选择中继节点和已开启的传输方式。需要指定替代入口时，在节点的「入口」中选择已配置的多入口地址。
3. 当某一跳包含多个节点时，可在该跳选择 **负载均衡** 策略：
   - 常规策略：**轮询（Round）**、**随机（Rand）**、**主备（FIFO）**、**哈希（Hash）**
   - 智能优选：**ECMP 多路分摊 - 等价探优** 或 **ECMP 最低延时 - 动态漂移**（见[多路径与叠加](./multipath.md#ecmp)）
4. 在出口配置中选择出口节点，设置计费模式和倍率。保存后运行 **诊断与测速**（支持拓扑图探测、端口 ECMP 分档检测与带宽测速），检查每一跳的状态。
5. 到 **端口转发 → 创建转发**，在「选择隧道」中选中刚建立的链，填写目标。请从实际客户端验证最终服务。

## 处理故障跳点

启用跳过中间故障跳点之前，确认前一跳可以直接连接下一跳。启用出口故障跳过后，出口全部不可用时，上一跳可能成为临时出口，目标端看到的来源 IP 会变化。**开启出口故障跳过的链不能用于[单流带宽叠加（Bonding）](./multipath.md#bonding)。**
