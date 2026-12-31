import { display, query, time } from './quota.js'
export { display, parse, query } from './quota.js'
export const name = 'dsh-go-codex-quota'

const intervals = [1, 2, 5, 10, 15, 30, 60, 0]
const label = n => n ? `${n} 分钟` : '仅手动'
const bind = key => ({ $: `data.${key}` })

function view() {
  return { type: 'stack', children: [
    ...['five', 'week'].map(key => ({
      type: 'metric', label: key === 'five' ? '5 小时剩余' : '每周剩余',
      value: bind(key), caption: bind(key + 'Reset')
    })),
    { type: 'text', text: bind('status') },
    { type: 'text', text: bind('hint'), tone: 'muted' },
    { type: 'actions', items: [{ label: '刷新额度', action: 'sync', icon: 'refresh' }] },
    { type: 'text', text: bind('interval') },
    { type: 'options', id: 'interval', options: intervals.map(n => ({ label: label(n), value: String(n) })) }
  ] }
}

export function apply(ctx) {
  ctx.inject(['dshGo'], ctx => {
    const bridge = ctx.dshGo
    const watchers = new Set()
    let minutes = 5
    let timer, last, attempt
    let busy = false
    let saving = false
    let data = { error: '点击刷新额度' }
    const ready = (async () => {
      try {
        const saved = await bridge.storage?.get('minutes')
        if (intervals.includes(saved)) minutes = saved
      } catch { /* Older bridges can still use in-memory settings. */ }
    })()

    function update() {
      const v = display(data)
      v.interval = '刷新方式：' + label(minutes)
      v.status = (busy ? '同步中' : data.error ?? 'Codex · 北京时间') + (last ? ` · 上次成功 ${time(last)}` : '')
      v.hint = data.hint ?? '仅显示主机 Codex 账号额度，不估算其他服务。'
      if (busy && data.error) v.text = '正在查询 Codex'
      for (const emit of watchers) emit(v)
    }

    async function refresh() {
      if (busy) return
      busy = true
      update()
      try { data = await query() } catch { data = { error: '额度同步失败' } }
      busy = false
      attempt = Date.now()
      if (!data.error) last = attempt
      update()
    }

    function tick() {
      if (!watchers.size) return
      if (minutes && !busy && (attempt == null || Date.now() - attempt >= minutes * 60000)) void refresh()
      else update()
    }

    function watch(_, emit) {
      watchers.add(emit)
      if (watchers.size === 1) timer = setInterval(tick, 15000)
      ready.then(tick)
      return () => {
        watchers.delete(emit)
        if (!watchers.size) clearInterval(timer)
      }
    }

    async function interval(_, event) {
      const raw = event?.value?.value
      if (!intervals.map(String).includes(raw)) return { toast: '请选择刷新间隔' }
      if (saving) return { toast: '正在保存' }
      saving = true
      await ready
      let persisted = false
      try {
        if (bridge.storage?.set) {
          await bridge.storage.set('minutes', Number(raw))
          persisted = true
        }
      } catch { /* Apply to this engine session even if persistence failed. */ }
      saving = false
      minutes = Number(raw)
      tick()
      return { toast: (persisted ? '已保存：' : '仅本次生效：') + label(minutes) }
    }

    bridge.strip('quota', (scope, emit) => watch(scope, ({ text, tone }) => emit({ text, tone })))
    bridge.panel('details', { view, data: watch, actions: {
      interval,
      sync: () => { void refresh(); return { toast: '正在查询 Codex' } }
    } })
  })
}
