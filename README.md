<img src="assets/icon.svg" width="72" alt="双环图标">

# Codex 额度助手 · Codex Quota Monitor

Android 本机引擎 · DSH 0.3（需 DSH Go 原生桥） · MIT

在手机聊天输入框上方查看 Codex 的 **5 小时和每周剩余额度**。点击状态条查看重置时间、倒计时和同步状态。独立社区项目，与 OpenAI、DeepSeek 及 DSH Go 官方无隶属关系。

![功能示意，非实际截图](assets/preview.svg)

## 在 Android 本机引擎使用

1. 在 DSH Go 终端执行 `codex --version`。若找不到命令，先安装官方客户端：`npm install -g @openai/codex`。插件不附带客户端。需使用支持 `app-server` 额度查询的版本。
2. 执行 `codex login status`。若未登录，执行 `codex login --device-auth`，只在官方授权页面输入设备码。用你自己的 ChatGPT 账号登录，不要把验证码或令牌发给他人。
3. 在解压后的项目根目录安装本地版本：

   ```sh
   dsh plugin --profile web add "$PWD"
   ```

   保留该目录。若安装过本地试用版，先停用旧插件，避免两条状态条重复查询。请勿删除旧版目录中仍被使用的 Codex 客户端。
4. 返回聊天，点开额度条。默认每 5 分钟刷新，可选 1、2、5、10、15、30、60 分钟，也可只手动刷新。若未显示，检查插件开关并重启本机引擎。

发布到 npm 后，也可用以下命令安装指定版本。与本地安装二选一。

    dsh plugin --profile web add dsh-go-codex-quota@1.0.0

## 如何看状态条

状态颜色取两个有效窗口中较低的剩余比例。超过 50% 为正常，20% 到 50% 为提醒，低于 20% 为警示。破折号表示暂无有效数据。重置后点「刷新额度」即可重新查询。

仅手动模式下，打开面板后点「刷新额度」获取数据。自动模式只在状态条或面板有订阅时查询。倒计时每 15 秒更新显示，不会每 15 秒请求额度。若提示「仅本次生效」，当前原生桥无法保存设置，重启后请重新选择。

## 数据从哪里来？

插件启动本机 `codex app-server` 子进程，使用标准输入输出读取账号状态和 `account/rateLimits/read`。按窗口长度识别 300 分钟和 10080 分钟，以 100% 减去官方已用百分比，不根据消息数估算。未返回或已过期的窗口不当作满额。重置时间按北京时间显示。

**以 Codex CLI 登录的账号为准**，不跟随聊天模型自动切换，也不代表 Skydive 单独试用时长、API 余额或其他账号的额度。仅在可信的个人主机使用；共享同一引擎的用户可能看到同一份额度。

授权和网络请求由官方 CLI 处理。插件不读取登录文件，不收集聊天文本，不上报统计，不需要额外的 API Key。插件只向原生存储写入刷新间隔（minutes）。查询结果保留在引擎内存中。子进程继承主机环境，请确保 PATH 中的 codex 来自可信安装。卸载插件不会注销 CLI。

## 常见问题

- **未登录或同步失败**：在同一引擎的终端确认 `codex login status`、网络和版本，然后手动刷新。不要向维护者发送原始登录日志。
- **只有一项额度**：你的账号可能只返回一个窗口，另一项不会凭空补齐。
- **已在 DSH Go 登录**：这不一定等于 Codex CLI 已经登录。
- **卸载**：执行 `dsh plugin --profile web remove dsh-go-codex-quota`。若要退出官方客户端，另行执行 `codex logout`，其他共用该客户端的工具也会退出。

## 开发与许可

运行 `npm test` 执行离线测试，`npm pack --dry-run` 核对发行文件。见 [发行检查表](https://github.com/Purerewrite/dsh-go-codex-quota/blob/main/RELEASE.md)和[版本说明](https://github.com/Purerewrite/dsh-go-codex-quota/blob/main/CHANGELOG.md)。MIT 许可。

**English:** Native DSH Go quota strip for Android. Install and sign in to the official Codex CLI on the engine host, then run the local installation command above. Shows remaining 5-hour and weekly limits supplied by Codex, not an estimate or an API balance. Refresh manually or at a chosen interval. Reset times use UTC+8.
