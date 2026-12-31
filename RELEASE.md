# 1.0.0 验收及投稿

本仓库是待验收版本，不代表已经在 npm 或市场上架。目标：Android 本机引擎，DSH 0.3，支持原生桥的 DSH Go。现有本地版和发行版的插件 ID 不同，不要同时启用。

## 审阅

- 核对 MIT 授权、名称、图标与双语简介。图中百分比仅作示例。
- `npm test`；`npm pack --dry-run` 只应包含清单、补丁、两个 JS、两个 SVG、README 与许可证。不要把主机目录、登录文件或终端记录放入发行包。
- 使用独立测试环境验证：未安装 CLI、未登录、登录后对照官方额度、切换只手动及自动刷新、重启后保留偏好。旧桥没有私有存储时只保留本次设置。
- 插件会在主机启动 `codex app-server`，通过标准输入输出查询，不用 shell、无安装脚本、不打包二进制。可见时默认 5 分钟刷新，最后一个订阅取消时停止轮询。

## 审核通过后才公开发布

1. 确定仓库可公开，确认 npm 发布账号、包名仍可用，核对 `npm whoami` 指向预期维护者及官方 registry。若改名，同步修改包名、补丁、模块导出、文档及市场条目文件名和字段。
2. `npm pack` 后对验收过的同一份归档执行 `npm publish ./dsh-go-codex-quota-1.0.0.tgz --access public --registry=https://registry.npmjs.org`。完成 npm 要求的本人认证。发布版本不可覆盖。
3. Fork https://github.com/ccch1mneyyy/dsh-go-market ，在该仓库仅新增 `plugins/dsh-go-codex-quota.json`（从本项目 market 子目录复制）。按其最新要求运行 `npm ci --ignore-scripts` 和 `node scripts/check.mjs plugins/dsh-go-codex-quota.json`，向 main 提 PR。不要提交 tarball 或源码到目录仓库。

### PR 文案

**新增 Codex 额度助手 1.0.0（Android 原生状态条）**

展示 Codex 5 小时与每周剩余额度、重置倒计时及可配置刷新。需要用户自行安装官方 Codex CLI 并登录。子进程仅启动主机上的 Codex app-server 查询账号类型与限额，插件只保留展示所需数据和刷新偏好，不读取凭据文件，不含安装脚本。请审核 `usage` 分类条目。

### English PR description

**Add Codex Quota Monitor 1.0.0 for DSH Go on Android**

This submission adds one usage entry for `dsh-go-codex-quota@1.0.0` (MIT). The native composer strip shows remaining five-hour and weekly quotas, reset countdowns and configurable refresh intervals. It requires a separately installed official Codex CLI signed in with ChatGPT. The plugin spawns `codex app-server` without a shell and requests account status and rate limits over stdio. It does not read credential files or chat content. Only the refresh interval is persisted. Users sharing the same engine may see the same quota. No install scripts or bundled binaries.

### 两种语言共用的审核链接 / Review links

- [Source](https://github.com/Purerewrite/dsh-go-codex-quota) · [Release](https://github.com/Purerewrite/dsh-go-codex-quota/releases/tag/v1.0.0) · [npm](https://www.npmjs.com/package/dsh-go-codex-quota/v/1.0.0)
- 以上为发布目标地址，投稿前验证可访问性，并附上当次官方检查结果。共享引擎用户可能看到同一主机额度。

### DSH Market Pro

[社区目录收录要求](https://github.com/bruc3van/awesome-dsh-plugin-pro/blob/HEAD/CONTRIBUTING.md)要求公开仓库、准确简介、dsh-plugin Topic 及可安装插件。公开后核对待审队列和目录，未收录时向目录维护者推荐。无需修改市场客户端。

建议简介：DSH Go Android 原生插件，在输入框上方显示 Codex CLI 账号的 5 小时与每周剩余额度、重置倒计时，支持手动和定时刷新。
Topics: dsh-plugin, dsh-go, android, codex, quota
