# v1.0.0 · Codex 额度助手 / Codex Quota Monitor

首版面向支持原生桥的 DSH Go Android 本机引擎（DSH 0.3）。在引擎终端安装官方 Codex CLI 并用 ChatGPT 登录。解压源码后，在项目根目录运行 `dsh plugin --profile web add "$PWD"`，保留该目录。若已启用旧试用版，请先停用。

- 输入框上方显示 5 小时与每周剩余额度，按较低余量变色。点开查看北京时间和重置倒计时。
- 默认每 5 分钟查询，也可选 1、2、10、15、30、60 分钟或仅手动刷新。旧桥无法保存时仅本次生效。
- 未登录、未安装或超时会显示提示。缺失或过期窗口显示为「—」。

For DSH Go on Android with the native bridge and DSH 0.3. Sign in to the official Codex CLI on the engine host before installing. The composer strip shows remaining five-hour and weekly quotas. Tap for reset times (UTC+8), countdowns and refresh controls. Only the refresh interval is stored by the plugin. A shared engine exposes the same host quota to its users.
