---
description: 创建与管理 LinkerX 端口转发规则，支持直连、转发链、我的前置与我的后置落地、PROXY Protocol 及 CSV 批量导入导出。
---

# 端口转发

进入 **端口转发 → 创建转发**。一条规则把入口主机上的 TCP 或 UDP 端口连接到一个或多个目标服务。第一次操作可跟随[完整示例](../getting-started.md#forward)。

## 选择转发方式

| 场景 | 配置 |
| --- | --- |
| 一台主机直接连接目标 | 关闭「多链负载」，在「选择隧道」的 `Service` 分组中选主机 |
| 需要指定中继或出口 | 在「选择隧道」的 `Chain` 分组中选择已建好的[转发链](./chains.md) |
| 先经自有主机再接入链 | 选择转发链，将「链位置」设为 **我的前置** 并选择自有主机 |
| 经转发链后再走自有落地 | 选择转发链，将「链位置」设为 **我的后置**，选择自有落地主机与后置 Handler / Listener |
| 多条路径共同承载流量 | 开启「多链负载」，按需配置[ECMP 或单流带宽叠加](./multipath.md) |

## 填写连接参数

1. 设置便于识别的名称。按业务选择 `TCP`、`UDP` 或 `TCP/UDP`，实际可选协议取决于线路与用户组授权。
2. 填写范围内未占用的 **入口端口**，留空可自动分配。多入口链需要各入口都能使用该端口。
3. 在 **目标地址** 中每行填写一个 `域名:端口` 或 `IP:端口`。填多个目标时按业务需要设置分配策略（轮询、随机、主备、哈希）及最大失败次数/失败超时。确认每个目标都能从最终出口访问。
4. 若需要透传客户端真实源 IP，可按需开启 **PROXY Protocol**（见下文）。
5. 点击 **创建转发**，在列表核对启用状态及「IP:端口」。复制入口地址，使用对应协议的客户端验证服务，再查看已用流量。

## 链位置：使用链入口、我的前置与我的后置 {#placement}

选择单条转发链时，可将用户[我的主机](./hosts.md#my-hosts)接在转发链的前端或后端：

<div class="diagram-card">
<svg viewBox="0 0 720 198" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="三种链位置拓扑对比：使用链入口、我的前置、我的后置">
  <defs>
    <marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 1L8 5L0 9Z" fill="#6b9bff"/>
    </marker>
  </defs>
  <!-- Row 1 -->
  <text x="14" y="34" fill="#9fb2d4" font-size="12" font-weight="600">使用链入口</text>
  <rect x="114" y="14" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="156" y="34" text-anchor="middle" fill="#e6eeff" font-size="12">客户端</text>
  <rect x="240" y="14" width="236" height="32" rx="7" fill="#12203b" stroke="#6698ff"/><text x="358" y="34" text-anchor="middle" fill="#a8c7ff" font-size="12">转发链（入口 → 中继 → 出口）</text>
  <rect x="520" y="14" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="562" y="34" text-anchor="middle" fill="#e6eeff" font-size="12">目标服务</text>
  <line x1="198" y1="30" x2="236" y2="30" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
  <line x1="476" y1="30" x2="516" y2="30" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>

  <!-- Row 2 -->
  <text x="14" y="102" fill="#8bb3ff" font-size="12" font-weight="600">我的前置</text>
  <rect x="114" y="82" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="156" y="102" text-anchor="middle" fill="#e6eeff" font-size="12">客户端</text>
  <rect x="234" y="82" width="114" height="32" rx="7" fill="#1b2647" stroke="#ad87ff"/><text x="291" y="102" text-anchor="middle" fill="#d4beff" font-size="12">我的主机 (前置)</text>
  <rect x="384" y="82" width="186" height="32" rx="7" fill="#12203b" stroke="#6698ff"/><text x="477" y="102" text-anchor="middle" fill="#a8c7ff" font-size="12">转发链（链入口 → 出口）</text>
  <rect x="606" y="82" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="648" y="102" text-anchor="middle" fill="#e6eeff" font-size="12">目标服务</text>
  <line x1="198" y1="98" x2="230" y2="98" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
  <line x1="348" y1="98" x2="380" y2="98" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
  <line x1="570" y1="98" x2="602" y2="98" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>

  <!-- Row 3 -->
  <text x="14" y="170" fill="#7be5d3" font-size="12" font-weight="600">我的后置</text>
  <rect x="114" y="150" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="156" y="170" text-anchor="middle" fill="#e6eeff" font-size="12">客户端</text>
  <rect x="234" y="150" width="186" height="32" rx="7" fill="#12203b" stroke="#6698ff"/><text x="327" y="170" text-anchor="middle" fill="#a8c7ff" font-size="12">转发链（入口 → 出口）</text>
  <rect x="456" y="150" width="114" height="32" rx="7" fill="#102a2e" stroke="#37d6bd"/><text x="513" y="170" text-anchor="middle" fill="#8df0df" font-size="12">我的主机 (落地)</text>
  <rect x="606" y="150" width="84" height="32" rx="7" fill="#10192c" stroke="#ffffff28"/><text x="648" y="170" text-anchor="middle" fill="#e6eeff" font-size="12">目标服务</text>
  <line x1="198" y1="166" x2="230" y2="166" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
  <line x1="420" y1="166" x2="452" y2="166" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
  <line x1="570" y1="166" x2="602" y2="166" stroke="#6b9bff" stroke-width="1.6" marker-end="url(#arr-r)"/>
</svg>
</div>

- **我的前置**：客户端连接的是前置主机。假如前置允许 `19000–19999`，链入口允许 `31000–31999`，手填前置端口 `19002` 后，链侧可能分配到 `31008`，此时客户端仍连接前置主机的 `19002`。两侧端口均留空时，系统优先分配共同空闲的同一端口；列表或卡片点击「IP:端口」可分别复制两侧地址。
- **我的后置**：客户端仍连接转发链入口，流量经过转发链出口后再连接你的自有落地主机，并由该落地主机访问最终目标。配置时需确保后置主机已开启对应的 **后置 Handler / Listener** 传输服务。

## PROXY Protocol 透传 {#proxy-protocol}

当上游代理向入口发送 PROXY Protocol 头，或下游目标服务（如 Nginx、HAProxy）需要获取客户端真实 IP 时，可在规则表单中分别开关：

- **接受 Proxy Protocol**：入口监听解析上游发来的 PROXY Protocol 头。
- **发送 Proxy Protocol**：出口转发至目标地址时附带 PROXY Protocol 头。

::: tip 仅支持 TCP 流量
PROXY Protocol 仅对 TCP 转发生效；在 `TCP/UDP` 混合规则中启用时，只作用于 TCP 部分，UDP 转发不会附带头信息。链路内部跳点会自动透传源地址，无需手工逐跳配置。
:::

## 批量导入与导出

勾选现有规则，选择 **导出 CSV** 获取列名和示例。按相同格式准备数据后，选择 **导入 CSV**，可按需选择冲突处理策略（跳过已存在 / 覆盖已存在 / 自动重命名），先点击 **预检** 查看新增、更新、跳过与错误行，确认无误后再导入。完成后抽查目标、入口端口和启用状态。
