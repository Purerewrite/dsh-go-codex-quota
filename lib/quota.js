import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { createInterface } from 'node:readline'
import { delimiter, isAbsolute } from 'node:path'

// Use only the Codex quota bucket, never a model-specific or unrelated counter.
export function parse(result) {
  const limits = result?.rateLimitsByLimitId?.codex ?? result?.rateLimits
  const data = {}
  if (!limits?.limitId || limits.limitId === 'codex') {
    for (const w of [limits?.primary, limits?.secondary]) {
      const key = w?.windowDurationMins === 300 ? 'five' : w?.windowDurationMins === 10080 ? 'week' : null
      if (!key || !Number.isFinite(w.usedPercent) || w.usedPercent < 0) continue
      const reset = Number.isSafeInteger(w.resetsAt) && w.resetsAt > 0 && w.resetsAt < 8640000000000
        ? w.resetsAt * 1000 : null
      data[key] = { left: Math.max(0, 100 - w.usedPercent), reset }
    }
  }
  return data.five || data.week ? data : { error: '未返回对应额度' }
}

export function query() {
  return new Promise(resolve => {
    // Reject relative PATH entries; do not pick up executables in the user's workspace.
    const PATH = (process.env.PATH || '').split(delimiter).filter(isAbsolute).join(delimiter)
    const missing = { error: '未找到 Codex CLI', hint: '请在引擎主机安装 @openai/codex，确保 codex 在 PATH 中。' }
    if (!PATH) return resolve(missing)
    const child = spawn('codex', ['app-server'], {
      cwd: homedir(), env: { ...process.env, PATH }, stdio: ['pipe', 'pipe', 'ignore'], shell: false
    })
    let done = false
    let expected = 1
    const finish = value => {
      if (done) return
      done = true
      clearTimeout(timer)
      child.stdin.destroy()
      child.kill()
      resolve(value)
    }
    const fail = () => finish({ error: '额度同步失败', hint: '请检查网络、Codex 版本和登录状态，再刷新。' })
    const timer = setTimeout(() => finish({ error: '额度查询超时' }), 20000)
    child.on('error', e => e.code === 'ENOENT' ? finish(missing) : fail()).on('close', fail)
    child.stdin.on('error', fail)
    child.stdout.on('error', fail)
    const send = (method, id, params) => child.stdin.write(JSON.stringify({ method, id, params }) + '\n')
    const lines = createInterface({ input: child.stdout })
    lines.on('error', fail).on('line', line => {
      if (done) return
      try {
        const { id, result, error, method } = JSON.parse(line)
        if (method || id !== expected) return
        if (error) return fail()
        if (id === 1) {
          send('initialized')
          send('account/read', ++expected, { refreshToken: false })
        } else if (id === 2) {
          if (!result?.account || result.account.type === 'apiKey') {
            return finish({ error: 'Codex 待登录', hint: '在主机终端执行 codex login --device-auth，使用 ChatGPT 登录后刷新。' })
          }
          send('account/rateLimits/read', ++expected)
        } else finish(parse(result))
      } catch { fail() }
    })
    send('initialize', 1, { clientInfo: { name: 'dsh_go_codex_quota', version: '1.0.0' } })
  })
}

export const time = t => new Date(t).toLocaleString('zh-CN', {
  timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
})

export function display(data, now = Date.now()) {
  const out = {}
  const values = []
  for (const key of ['five', 'week']) {
    const w = data[key]
    out[key] = '—'
    out[key + 'Reset'] = '未提供'
    if (!w) continue
    if (w.reset && w.reset <= now) {
      out[key + 'Reset'] = '已到重置时间，待刷新'
      continue
    }
    values.push(w.left)
    out[key] = Number(w.left.toFixed(1)) + '%'
    if (w.reset) {
      const m = Math.ceil((w.reset - now) / 60000)
      out[key + 'Reset'] = `${time(w.reset)} 重置 · 还剩 ${Math.floor(m / 60)}小时${m % 60}分`
    }
  }
  const min = Math.min(...values)
  out.text = data.error ?? `5小时 ${out.five} · 每周 ${out.week}`
  out.tone = data.error || !values.length ? 'warn' : min < 20 ? 'bad' : min <= 50 ? 'warn' : 'good'
  return out
}
