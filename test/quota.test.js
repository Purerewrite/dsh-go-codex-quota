import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,display,parse,query} from '../lib/index.js'

const windowOf=(windowDurationMins,usedPercent,resetsAt)=>({windowDurationMins,usedPercent,resetsAt})
test('按实际周期读取 Codex，忽略其他限额',()=>{
  const v=parse({rateLimitsByLimitId:{codex:{primary:windowOf(10080,80),secondary:windowOf(300,0)}},rateLimits:{primary:windowOf(300,77)}})
  assert.equal(display(v).text,'5小时 100% · 每周 20%')
  assert.equal(display(v).tone,'warn')
  assert.ok(parse({rateLimits:{limitId:'other',primary:windowOf(300,10)}}).error)
})
test('不以满额替代未知数据',()=>{
  for(const w of [windowOf(60,20),windowOf(300,-1),windowOf(300,null)])assert.ok(parse({rateLimits:{primary:w}}).error)
  const info=display(parse({rateLimits:{primary:windowOf(300,103)}}))
  assert.equal(info.week,'—');assert.equal(info.five,'0%');assert.equal(info.tone,'bad')
})
test('重置边界与倒计时',()=>{
  const data=parse({rateLimits:{secondary:windowOf(10080,12,4000)}})
  assert.match(display(data,400000).weekReset,/1小时0分/)
  assert.equal(display(data,4000000).week,'—')
})
test('缺少 CLI 时不尝试读取凭据',async t=>{
  const orig=process.env.PATH;t.after(()=>{process.env.PATH=orig})
  process.env.PATH='.';assert.match((await query()).error,/未找到/)
})
test('只手动模式、保存和非法选项',async t=>{
  let panel,strip,state,saved=0
  const ctx={inject:(_,f)=>f(ctx),dshGo:{panel:(_,p)=>panel=p,strip:(_,s)=>strip=s,storage:{get:async()=>saved,set:async(_,n)=>{saved=n}}}}
  apply(ctx);const off=strip({},v=>{state=v});t.after(off)
  await new Promise(r=>setImmediate(r));assert.equal(state.text,'点击刷新额度');off()
  for(const n of ['1','2','5','10','15','30','60','0','99']){
    await panel.actions.interval(null,{value:{value:n}});assert.equal(saved,n==='99'?0:Number(n))
  }
})
