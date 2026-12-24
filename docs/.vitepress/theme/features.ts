export const features = [
  { name: '主机管理', icon: 'server', id: 'hosts', text: '接入 Linux 主机或用户专属主机，支持 Agent 远程更新与端口范围迁移预检。' },
  { name: '链路管理', icon: 'chain', id: 'chains', text: '按入口、中继、出口编排多跳转发链，灵活配置传输服务、多入口与故障跳过。' },
  { name: '端口转发', icon: 'route', id: 'rules', text: '转发 TCP/UDP 流量，支持前置/后置主机、PROXY Protocol 与 CSV 批量导入。' },
  { name: '多路径与叠加', icon: 'multipath', id: 'multipath', text: '提供 TCP 源端口优选、链路 ECMP 动态漂移与单流带宽叠加（Bonding）。' },
  { name: '监控与诊断', icon: 'pulse', id: 'monitor', text: '实时监控主机资源、延迟与丢包，提供拓扑图诊断、分档检测与带宽测速。' },
  { name: '准入与策略', icon: 'shield', id: 'access', text: '控制隧道来源白名单，通过内核级 eBPF 拦截或放行协议并追踪屏蔽记录。' },
  { name: '用户与权限', icon: 'users', id: 'users', text: '支持单人与批量建号、两步验证（MFA），按用户组分配主机、链路与协议权限。' },
  { name: '计费与套餐', icon: 'billing', id: 'billing', text: '支持多方向计费、周期套餐订阅、自动续费、流量赠送与带宽/并发/IP 限制。' },
  { name: '批量运维审计', icon: 'terminal', id: 'audit', text: '批量下发命令、测速或卸载任务，结合两步验证与审计日志核对每台节点回执。' },
] as const
