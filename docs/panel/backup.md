---
description: 生成加密离线备份包（.lxbak）、配置 WebDAV/S3/R2 定期云端备份、通过 Web 或无头 CLI 恢复数据以及原地升级控制面板。
---

# 备份、恢复与升级

升级面板、迁移服务器或卸载服务前，先保存可恢复的副本。备份包采用端到端加密（`.lxbak`，PBKDF2-HMAC-SHA256 + AES-256-GCM），包含数据库、配置及证书材料，支持在新服务器上从 0 完成全量恢复与无缝授权接管。

## 生成离线备份与云端定时同步 {#export}

1. 打开 **系统设置 → 数据同步与备份恢复**，点击 **生成离线备份包 (.lxbak)**，按迁移需求选择备份数据范围。整机迁移时选完整备份。
2. 设置备份加密口令，下载完成后确认文件可读。将备份包和口令分开保管，并在面板服务器之外留存副本。
3. 另存原安装目录中的 `docker-compose.yml`、`config/`、自定义证书和原镜像版本。升级前保留旧镜像供回退使用。

需要定期备份时，在 **数据同步与备份恢复** 中添加 WebDAV、S3 / S3 兼容存储或 Cloudflare R2 存储目标，测试连接并配置备份周期与保留份数。建议先触发一次立即备份并检查任务结果。

## 恢复数据 {#restore}

::: warning 全量恢复会覆盖目标面板数据库
先备份目标环境。在预检阶段核对备份时间、范围、用户数、节点数和规则数。只检查备份时，停在预检摘要即可。
:::

### 通过面板恢复（Web UI）

1. 打开 **系统设置 → 数据同步与备份恢复** 中的恢复窗口，选择离线备份包或云端历史版本，填写创建备份时的口令。
2. 校验备份清单。跨服务器迁移时，核对 gRPC 证书重签、目标地址保留和授权保留选项，再按提示确认覆盖。
3. 恢复后用原管理员账号登录。检查授权、节点在线情况和代表性转发规则。确认旧面板已经停止写入同一备份位置后，再恢复周期备份。

### 无头 / 离线环境通过 CLI 恢复 {#cli-restore}

当新服务器需要命令行自动化恢复或无法先通过 Web 操作时，可在面板安装目录使用 `backup-restore` 子命令。先用 `--preview` 核对备份清单，确认无误后再执行恢复：

```bash
# 1. 仅预检备份清单（不修改目标数据）
docker compose exec backend linkerx-backend backup-restore \
  -file /data/backup.lxbak -preview

# 2. 执行全量恢复（可按需保留本地面板地址并重签 gRPC 服务端证书）
docker compose exec backend linkerx-backend backup-restore \
  -c /etc/linkerx/linkerx_conf.json \
  -db /data/linkerx.db \
  -data-dir /data \
  -file /data/backup.lxbak
```

常用参数包括 `-passphrase`（或环境变量 `LINKERX_BACKUP_KEY`，留空时交互输入）、`-keep-local-endpoint`（默认 `true`）、`-reissue-cert`（默认 `true`）和 `-preserve-local-license`（默认 `false`）。

## 原地升级控制面板 {#upgrade}

在面板服务器上运行[在线安装命令](./install.md#online)，选择 **1）仅升级**。安装器读取原目录中的 Compose 配置并原地重建前后端容器，保留原账号、转发配置、证书和数据库。升级期间管理界面和节点接入可能短暂中断。

自定义目录或固定版本示例如下，请把路径与版本号改为实际值：

```bash
INSTALL_DIR=/srv/LinkerX IMAGE_TAG=v1.3.1 INSTALL_MODE=upgrade \
  bash <(curl https://raw.githubusercontent.com/azzmb/linkerx-agent/main/install.sh)
```

离线环境解压对应架构的新版发行归档后，在归档目录执行 `INSTALL_MODE=upgrade bash ./install_offline.sh` 即可原地升级。

升级完成后，在原安装目录运行 `docker compose ps`。用原账号登录，核对主机和规则。节点版本需在[更新与维护 Agent](../agent/update.md)中单独更新。
