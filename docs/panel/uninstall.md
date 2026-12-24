---
description: 安全移除 LinkerX 控制面板容器，按需保留数据用于恢复或彻底清理安装目录。
---

# 卸载控制面板

适用于发行安装脚本部署的 Docker Compose 面板。以下步骤移除面板容器，保留数据库、配置、证书和本地镜像。仅需升级时请用[原地升级](./backup.md#upgrade)。

::: warning 先处理转发节点
面板下线后无法再通过它操作节点。启用断联保护的 Agent 超时后会停止转发。若要整套退役，先迁移业务、[备份面板](./backup.md#export)，再[卸载各节点 Agent](../agent/uninstall.md)，最后移除面板。
:::

## 1. 核对部署目录

登录面板服务器，进入实际安装目录。默认目录示例如下。若使用了 `INSTALL_DIR` 或安装在用户主目录，请先替换路径。

```bash
cd /opt/LinkerX && docker compose ps -a
```

确认当前项目属于目标面板，通常包含 `backend` 和 `nginx` 或 `frontend`。如果路径不存在、服务不匹配或项目中还有其他业务，先核对 Compose 配置再继续。

## 2. 移除面板容器

在核对过的目录执行以下命令。若只计划暂停面板，可用 `docker compose stop`，之后用 `docker compose start` 恢复。

```bash
docker compose down
docker compose ps -a
```

当列表中不再有该项目的容器时，面板服务已移除。此操作不会卸载远端 Agent，也不会删除脚本挂载的 `data/` 和 `config/`。

## 3. 保留或清理数据

- **计划恢复**时，保留原目录和镜像。在该目录运行 `docker compose up -d`，再检查登录、授权和节点连接。
- **永久退役**时，确认备份已移到其他位置且通过预检，再按实际路径清理该面板专用的安装目录。目录包含数据库及授权和证书材料，删除后无法从原目录启动。最后按需撤销专用域名解析、防火墙规则和反向代理配置。

若节点还承担其他面板的业务，保留相应实例。无需卸载 Docker 或清理整台服务器的共享镜像。
