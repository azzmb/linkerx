---
description: 通过在线自删除、SSH 卸载或节点本地命令安全移除默认实例与命名实例的 LinkerX Agent。
---

# 卸载 Agent

卸载会停止该实例托管的 GOST 和相关转发。先将业务切换到其他可用节点，并确认需要卸载的是哪台主机、哪个实例。若还要卸载面板，请先完成本页操作。

## 从主机管理卸载

进入 **服务器管理 → 主机管理**，在目标主机的操作菜单选择 **一键卸载**。按连接状态选择方式。

| 卸载方式 | 适用情况 | 操作 |
| --- | --- | --- |
| Agent 自删除 | Agent 在线且支持自删除 | 通过当前 gRPC 连接下发卸载任务，等待任务确认 |
| SSH 卸载 | Agent 已离线、旧版本要求 SSH，或自删除未成功 | 填写 SSH 地址、端口、用户和认证信息，非 root 用户还需提供 sudo 密码 |

查看任务日志和最终状态。若自删除超时，请先核对节点服务是否仍存在，再决定是否重试。面板显示离线也可能由网络中断引起。

## 面板不可用时在节点卸载

以下命令仅适用于当前托管目录布局。在目标 Linux 节点以 root 执行。**只执行与目标实例匹配的一种命令。** 卸载程序会停止并移除服务，清理对应实例目录内的程序和本地配置。

### 默认实例

先用 `systemctl cat linkerx-agent.service` 核对启动路径。确认面板里的实例标识为空，且路径属于 `instances/default` 后执行。

```bash
/etc/linkerx/instances/default/linkerx-agent uninstall
```

### 命名实例

以实例标识 `east` 为例。先用 `systemctl cat linkerx-agent-east.service` 检查路径，命令中的目录名和 `--instance` 参数都要换成同一个真实标识。

```bash
/etc/linkerx/instances/named/east/linkerx-agent uninstall --instance east
```

::: warning 多实例或旧版部署
不要直接删除整个 `/etc/linkerx`。如果服务路径与以上示例不符，或卸载程序提示迁移未完成、无法确认目录归属，请保留现场，优先使用对应面板的 SSH 卸载并查看任务日志。
:::

## 确认卸载结果

1. 用 `systemctl list-unit-files 'linkerx-agent*.service'` 检查目标服务已移除，其他实例仍保留。
2. 确认业务已在替代节点正常运行。卸载 Agent 会保留面板中的主机记录，需重新接入时可从原记录[重新安装](./install.md)。
3. 永久移除主机时，再核对并解除关联转发规则、转发链和用户组引用，最后在面板中删除相应记录。
