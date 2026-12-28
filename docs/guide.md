---
pageClass: guide-index
description: 按控制面板、Agent 节点、主机与转发配置、监控与权限管理查找 LinkerX 操作说明。
---

# 使用指南

首次部署可按[快速开始](./getting-started.md)完成第一条转发。已有面板时，按下方任务查找配置步骤。普通用户看到的菜单取决于账号和用户组权限。

## 控制面板 {#panel}

- [安装控制面板](./panel/install.md) 在线/离线安装、自定义端口、首次登录
- [系统设置与授权](./panel/settings.md) 授权激活、证书轮换、TLS 校验、多路径与断联保护
- [备份、恢复与升级](./panel/backup.md) 加密离线包、云端同步、CLI 恢复与原地升级
- [卸载控制面板](./panel/uninstall.md) 移除容器、保留数据、恢复服务

## Agent 节点 {#agent}

- [安装 Agent](./agent/install.md) 登记主机、复制命令、SSH 一键安装
- [更新与维护 Agent](./agent/update.md) 分批热更新、重启服务、日志采集
- [卸载 Agent](./agent/uninstall.md) 在线自删除、SSH 和节点本地卸载

## 主机与转发配置 {#forwarding}

- [主机管理与端口迁移](./features/hosts.md) 系统主机、我的主机、批量设置与端口迁移
- [链路管理与传输服务](./features/chains.md) 规划入口、中继和出口，多入口与故障跳过
- [端口转发](./features/rules.md) 前置与后置主机、PROXY Protocol、CSV 批量导入
- [多链负载、ECMP 与叠加](./features/multipath.md) TCP 源端口优选、链路 ECMP 与单流带宽叠加

## 监控与权限管理 {#operations}

- [仪表盘与主机监控](./features/monitor.md) 连通性监控、拓扑诊断、分档检测与带宽测速
- [准入与协议策略](./features/access.md) 隧道准入、eBPF 协议黑白名单与屏蔽记录
- [用户与用户组](./features/users.md) 批量建号、两步验证、限速与用户组权限
- [流量计费与套餐](./features/billing.md) 计费方向、套餐限速、自动续费与批量运维
- [批量操作与运维审计](./features/audit.md) 批量执行任务、两步验证与节点回执查询
- [常见问题](./troubleshooting.md) 账号解锁与应急重置密码/MFA、排查离线、端口冲突和连接超时
