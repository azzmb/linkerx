---
description: 通过在线脚本或离线归档部署 LinkerX 控制面板，配置自定义端口、镜像版本与首次管理员登录。
---

# 安装控制面板

## 准备环境

在面板服务器上准备 Bash、curl、Docker、Docker Compose v2 和 OpenSSL，并备好授权信息。在线安装时确认服务器能访问 GitHub 的脚本地址并拉取前后端镜像。

脚本默认将面板装到 `/opt/LinkerX`。若父目录不可写且目标目录不存在，安装器会使用 `$HOME/LinkerX`。也可以设置 `INSTALL_DIR` 指定路径。记下实际目录，升级、应急重置和卸载时都要用到。

## 在线安装 {#online}

在面板服务器的 Bash 终端运行以下命令，按提示完成安装。

```bash
bash <(curl https://raw.githubusercontent.com/azzmb/linkerx-agent/main/install.sh)
```

如需指定安装目录、端口、固定版本或私有镜像仓库，可在运行前传入对应环境变量：

| 环境变量 | 说明 | 默认值 |
| --- | --- | --- |
| `INSTALL_DIR` | 面板安装目录 | `/opt/LinkerX` |
| `WEB_PORT` | 面板 HTTPS 访问端口 | `6443` |
| `GRPC_PORT` | Agent gRPC 接入端口 | `6080` |
| `IMAGE_TAG` | 固定前后端镜像标签（如 `v1.3.1`） | `latest` |
| `BACKEND_IMAGE` / `FRONTEND_IMAGE` | 私有仓库完整镜像名 | 官方镜像 |

## 离线安装 {#offline}

在无外网或私有化环境中，下载与面板主机架构（`linux/amd64` 或 `linux/arm64`）匹配的离线发行归档，先核对 `SHA256SUMS`，解压后在归档目录中执行：

```bash
bash ./install_offline.sh
```

脚本会校验包内清单、导入本地前后端镜像（后端镜像已内置两种架构的 Linux Agent 二进制与校验值），并按交互提示完成目录与证书初始化。

## 设置地址与登录 {#login}

1. 全新部署使用空的安装目录，选择「重新安装」（选项 2）。若目录中已有旧数据库，安装器会中止以保护原有数据；已有面板请先备份，按[备份与升级说明](./backup.md)操作。
2. 将 `PUBLIC_BASE_URL` 设为浏览器和节点都能访问的面板地址，例如 `https://panel.example.com:6443`。填写授权方提供的 License ID 和 Enroll Token。**留空 License ID 时面板为只读，无法创建规则。**
3. 安装完成后，打开终端输出的 `ui` 地址，使用同次输出的 `username` 和 16 位随机生成的 `password` 登录。妥善保存凭据。

| 连接方向 | 安装脚本默认端口 | 用途 |
| --- | --- | --- |
| 浏览器、节点 → 面板 | TCP 6443 | HTTPS 管理界面和 Agent 下载 |
| 节点 → 面板 | TCP 6080 | Agent 通过 gRPC 接入和上报 |

自定义端口以安装结果中的 `ui` 和 `grpc` 为准。客户端访问业务使用节点上的入口端口。

## 检查安装结果

在实际安装目录运行以下命令。新装面板应能看到运行中的 `backend` 和 `nginx`，部分旧版使用 `frontend` 作为前端服务名。

```bash
docker compose ps
```

能登录且管理员仪表盘显示授权正常后，继续[安装 Agent](../agent/install.md)。若安装时暂未填写授权，也可以登录后到[系统设置](./settings.md#license)补充。
