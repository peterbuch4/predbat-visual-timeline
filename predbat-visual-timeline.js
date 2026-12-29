// Predbat Visual Timeline Card v2.1.0 — MIT

function patchPredbatMarkup(root, markup) {
  if (!root.__stableMarkupCache) {
    Object.defineProperty(root, '__stableMarkupCache', { value: { html: null }, configurable: true });
  }
  const cache = root.__stableMarkupCache;
  if (cache.html === markup) return;
  const template = document.createElement('template');
  template.innerHTML = markup;
  const sameKind = (a, b) => a && b && a.nodeType === b.nodeType &&
    (a.nodeType !== 1 || (a.localName === b.localName && a.namespaceURI === b.namespaceURI));
  function syncNode(current, desired) {
    if (current.nodeType !== 1) {
      if (current.nodeValue !== desired.nodeValue) current.nodeValue = desired.nodeValue;
      return;
    }
    for (const attr of Array.from(current.attributes)) {
      // Native details is user-controlled; HA custom elements may own extra attributes.
      if ((current.localName === 'details' && attr.name === 'open') ||
          (current.localName.includes('-') && !desired.hasAttributeNS(attr.namespaceURI, attr.localName))) continue;
      if (!desired.hasAttributeNS(attr.namespaceURI, attr.localName)) {
        current.removeAttributeNS(attr.namespaceURI, attr.localName);
      }
    }
    for (const attr of Array.from(desired.attributes)) {
      if (current.getAttributeNS(attr.namespaceURI, attr.localName) !== attr.value) {
        current.setAttributeNS(attr.namespaceURI, attr.name, attr.value);
      }
    }
    syncChildren(current, desired);
  }
  function syncChildren(current, desired) {
    const children = Array.from(desired.childNodes);
    let node = current.firstChild;
    for (const next of children) {
      if (sameKind(node, next)) {
        syncNode(node, next);
        node = node.nextSibling;
      } else {
        // Reuse a later matching node (for example an open Predbat details panel).
        let match = node;
        while (match && !sameKind(match, next)) match = match.nextSibling;
        if (match) {
          current.insertBefore(match, node);
          syncNode(match, next);
          node = match.nextSibling;
        } else {
          current.insertBefore(next.cloneNode(true), node);
        }
      }
    }
    while (node) {
      const following = node.nextSibling;
      node.remove();
      node = following;
    }
  }
  syncChildren(root, template.content);
  cache.html = markup;
}

const PB_CURRENCIES = {GBP:['£','p'],EUR:['€','¢'],USD:['$','¢'],AUD:['A$','¢'],CAD:['C$','¢'],NZD:['NZ$','¢']};
const PB_SAVINGS = 'predbat.savings_yesterday_predbat';
function pbTimeZone(...choices) {
  for(const choice of choices) {
    if(!choice || choice==='auto') continue;
    try { new Intl.DateTimeFormat('en-GB',{timeZone:choice}); return choice; } catch(e) {}
  }
  return 'Europe/London';
}
function pbCurrency(config,data) {
  const explicit=String(config.currency || '').toUpperCase();
  const source=String(data?.currency_code || '').toUpperCase();
  if(Object.hasOwn(PB_CURRENCIES,explicit)) return explicit;
  if(Object.hasOwn(PB_CURRENCIES,source)) return source;
  const major=Array.isArray(data?.currency_symbols)?data.currency_symbols[0]:null;
  return Object.keys(PB_CURRENCIES).find(code=>PB_CURRENCIES[code][0]===major) || 'GBP';
}
function pbSavingsId(config) {
  return config.savings_entity || (config.savings_mode==='disabled' ? null : PB_SAVINGS);
}
function pbSavingsValue(entity,id,currency) {
  const value=entity?.state;
  if(value===null||value===undefined||String(value).trim()===''||!Number.isFinite(Number(value))) return null;
  const unit=String(entity?.attributes?.unit_of_measurement||'').trim();
  const [major,minor]=PB_CURRENCIES[currency];
  if(unit===currency||unit===major||(id===PB_SAVINGS&&['USD','AUD','CAD','NZD'].includes(currency)&&unit==='$')) return Number(value);
  if(unit===minor||(currency==='GBP'&&unit.toLowerCase()==='pence')||(currency!=='GBP'&&['c','ct','cent','cents'].includes(unit.toLowerCase()))||(id===PB_SAVINGS&&['p','pence'].includes(unit))) return Number(value)/100;
  return null;
}
class PredbatVisualTimeline extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    const style=document.createElement('style');
    style.textContent=":host{display:block;min-width:0;} .pb { box-sizing:border-box;width:100%;min-width:0;color:#f3f7fa;background:radial-gradient(circle at top left,rgba(38,198,218,.07) 0%,transparent 40%),linear-gradient(120deg,#15191f,#101318);border:1px solid rgba(38,198,218,.43);border-top:3px solid rgba(38,198,218,.78);border-radius:18px;padding:16px;box-shadow:0 0 18px rgba(38,198,218,.09);font-family:inherit;container-type:inline-size; }\n.pb * {box-sizing:border-box;}\n.pb h2,.pb h3 {margin:0;color:#f5f8fa;font-weight:800;}\n.pb h2 {font-size:clamp(20px,3cqw,32px);line-height:1.1;}\n.pb h3 {font-size:16px;}\n.pb small {display:block;color:#b0bec6;font-size:12px;line-height:1.35;}\n.pb ha-icon {--mdc-icon-size:20px;flex-shrink:0;}\n.pb-header {display:flex;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap;}\n.pb-brand {background:#7850e5;border-radius:12px;padding:9px;color:white;display:flex;}\n.pb-brand ha-icon {--mdc-icon-size:28px;}\n.pb-title {flex:1;min-width:180px;}\n.pb-title small {margin-top:5px;}\n.pb-status,.pb-event {display:inline-flex;align-items:center;gap:5px;border-radius:30px;padding:7px 12px;font-weight:750;font-size:12px;border:1px solid #356975;color:#8bdce5;background:#17282d;}\n.pb-event {border-color:#dd6c78;color:#ff929a;background:#47242d;}\n.pb-tiles {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin-bottom:14px;}\n.pb-tile {display:flex;align-items:center;gap:9px;min-width:0;padding:12px 10px;border-radius:12px;border:1px solid #29444b;background:#191e24;}\n.pb-tile>ha-icon {color:#26c6da;--mdc-icon-size:23px;}\n.pb-tile>div {min-width:0;}\n.pb-label {color:#b7c6d0;font-size:11px;font-weight:700;letter-spacing:.3px;}\n.pb-tile strong {display:block;font-size:clamp(13px,1.7cqw,23px);margin:4px 0;white-space:normal;}\n.pb-panel {border:1px solid #29444b;background:#13171c;border-radius:13px;padding:13px;margin-top:12px;}\n.pb-section-head {display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;}\n.pb-legend {display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:#c6d1d5;}\n.pb-legend span {display:inline-flex;align-items:center;gap:4px;white-space:nowrap;}\n.pb-legend i {width:10px;height:10px;border-radius:3px;display:inline-block;}\n.pb-axis {position:relative;height:15px;margin:7px 0 3px 4.33%;width:94%;font-size:11px;color:#b8c6ce;}\n.pb-axis-dates {margin:0 0 7px 4.33%;width:94%;font-size:10px;line-height:1.3;color:#b8c6ce;overflow-wrap:anywhere;}\n.pb-axis span {position:absolute;transform:translateX(-50%);white-space:nowrap;text-align:center;}\n.pb-axis span:first-child {transform:none;text-align:left;}\n.pb-axis .end {transform:translateX(-100%);}\n.pb-timeline {display:flex;height:57px;margin-left:4.33%;width:94%;gap:1px;overflow:hidden;border-radius:7px;}\n.pb-block {display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;overflow:hidden;text-align:center;font-size:12px;font-weight:800;cursor:default;border-radius:4px;}\n.pb-block small {color:inherit;font-size:10px;white-space:nowrap;}\n.pb-block:hover {filter:brightness(1.2);outline:1px solid white;outline-offset:-2px;}\n.pb-block ha-icon {--mdc-icon-size:16px;width:16px!important;height:16px!important;flex:0 0 16px!important;margin:0!important;}\n.pb-block > span {display:block;width:auto!important;flex:0 1 auto!important;min-width:0;margin:0!important;text-align:center!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.pb-block > span > small {text-align:center!important;}\n.pb .charge {background:#60a5fa;color:#102539;}\n.pb .hold {background:#183c59;color:#72baff;border:1px solid #60a5fa;}\n.pb .export {background:#a78bfa;color:#24134a;}\n.pb .freeze {background:#372f52;color:#f7d064;border:1px dashed #f7c74d;}\n.pb .demand {background:#303e49;color:#dbe3e9;}\n.pb .powerdown {background:#f47d86;color:#391821;}\n.pb .powerup {background:#48d6cb;color:#103b37;}\n.pb-chart-title {margin:14px 0 0 4.33%;font-size:14px;font-weight:750;color:#e2e9ea;}\n.pb-chart {width:100%;height:auto;display:block;overflow:visible;}\n.pb-chart text {font-size:12px;fill:#aebcc5;font-family:inherit;}\n.pb-current {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border:1px solid #29444b;border-radius:10px;background:#191e24;padding:10px 6px;gap:5px;}\n.pb-current>div {padding:0 8px;border-right:1px solid #30434e;min-width:0;}\n.pb-current>div:last-child {border:0;}\n.pb-current b {display:block;font-size:13px;margin-top:4px;overflow-wrap:anywhere;}\n.pb-note {display:flex;align-items:center;gap:8px;font-size:12px;color:#b9c9d4;margin-top:10px;line-height:1.4;}\n.pb-note ha-icon {color:#26c6da;}\n.pb-bar {display:flex;height:19px;margin:12px 1.67% 0 4.33%;border-radius:7px;overflow:hidden;}\n.pb-bar>div {min-width:0;}\n.pb-bottom-legend {margin:4px 0 16px;}\n.pb-upcoming {margin-bottom:10px!important;}\n.pb-action {display:flex;align-items:center;gap:10px;background:#191e24;border:1px solid #29444b;border-radius:10px;padding:10px;margin:7px 0;}\n.pb-action-icon {display:flex;align-items:center;justify-content:center;width:35px;height:35px;border-radius:8px;flex-shrink:0;}\n.pb-action-main {flex:1;min-width:0;}\n.pb-action b {font-size:14px;}\n.pb-action small {margin-top:3px;}\n.pb-action-data {text-align:right;flex-shrink:0;}\n.pb-details {margin-top:12px;}\n.pb-details summary {cursor:pointer;display:list-item;width:max-content;padding:7px 12px;border:1px solid #35545f;border-radius:20px;font-size:12px;}\n.pb-table-wrap {overflow:auto;max-height:360px;margin-top:10px;}\n.pb table {width:100%;border-collapse:collapse;font-size:12px;text-align:left;}\n.pb th,.pb td {padding:7px;border-bottom:1px solid #2c3c49;white-space:nowrap;}\n.pb th {position:sticky;top:0;background:#1c242a;}\n.pb-footer {font-size:11px;color:#8da4b0;margin-top:12px;}\n@container (max-width:760px) {\n  .pb-tiles {grid-template-columns:repeat(3,minmax(0,1fr));}\n  .pb-block {font-size:10px;}\n  .pb-block ha-icon {--mdc-icon-size:12px;width:12px!important;height:12px!important;flex-basis:12px!important;}\n  .pb-block small {font-size:8px;}\n  .pb-axis {font-size:9px;}\n  .pb-current {grid-template-columns:repeat(3,minmax(0,1fr));}\n}\n@container (max-width:480px) {\n  .pb-tiles {grid-template-columns:repeat(2,minmax(0,1fr));}\n  .pb-tile {padding:9px 6px;gap:5px;}\n  .pb-tile>ha-icon {--mdc-icon-size:17px;}\n  .pb-axis span:nth-child(even):not(.end) {display:none;}\n  .pb-block span {display:none;}\n  .pb-action {gap:6px;padding:8px;}\n  .pb-action b {font-size:12px;}\n  .pb-action small {font-size:10px;}\n  .pb-action-data {max-width:43%;}\n  .pb-current b {font-size:11px;}\n}\n";
    style.textContent += "@container (max-width:480px){.pb-tile:last-child{grid-column:1/-1}.pb-axis span:nth-last-child(2){display:none}.pb-chart text{font-size:25px}.pb-chart{min-height:85px}.pb-chart circle{r:6px}} @container (min-width:481px) and (max-width:760px){.pb-axis span:nth-last-child(2){display:none}.pb-chart text{font-size:19px}}";
    this.shadowRoot.append(style);
    this._root=document.createElement('div');
    this.shadowRoot.append(this._root);
  }
  setConfig(config) {
    this._config={...config};
    this._last=null;
    this._render();
  }
  set hass(hass) {
    this._hass=hass;
    this._render();
  }
  getCardSize(){return 12;}
  getGridOptions(){return {columns:'full',rows:'auto',min_columns:6};}
  static getStubConfig(){return {};}
  static getConfigElement(){return document.createElement('predbat-visual-timeline-editor');}
  _render(){
    if(!this._config || !this._hass) return;
    const states=this._hass.states;
    const variables=this._config;
    const keys=['predbat.plan_html','predbat.status',variables.battery_soc_entity,variables.battery_capacity_entity,pbSavingsId(variables)];
    const values=[...keys.map(k=>states[k]),this._hass.config?.time_zone];
    if(this._last && values.every((v,i)=>v===this._last[i])) return;
    try{
      const open=this._root.querySelector('details')?.open;
      const scroll=this._root.querySelector('.pb-table-wrap')?.scrollTop||0;
      patchPredbatMarkup(this._root, this._markup(states,variables));
      const details=this._root.querySelector('details');
      if(details && open){if(!details.open) details.open=true; const table=this._root.querySelector('.pb-table-wrap'); if(table && table.scrollTop!==scroll) table.scrollTop=scroll;}
      this._last=values;
    }catch(e){if(this._root.__stableMarkupCache) this._root.__stableMarkupCache.html=null;this._root.textContent='Predbat Visual Timeline: unable to render plan data.';console.error(e);}
  }
  _markup(states,variables){
const raw = states['predbat.plan_html']?.attributes?.raw;
let data;
try { data = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch(e) { data = null; }
const esc = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const num = v => v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
const fmt = (v,d=2) => num(v) === null ? '—' : Number(v).toFixed(d);
const currency=pbCurrency(variables,data), [major,minor]=PB_CURRENCIES[currency];
const money = v => num(v) === null ? '—' : `${v < 0 ? '−' : ''}${major}${Math.abs(v).toFixed(2)}`;
const read = id => id ? num(states[id]?.state) : null;
const timeZone=pbTimeZone(variables.time_zone,this._hass?.config?.time_zone,data?.timezone,Intl.DateTimeFormat().resolvedOptions().timeZone);
const clock=new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const calendar=new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'short',day:'numeric',month:'short'});
const time=t=>clock.format(t);
const date=t=>calendar.format(t);
const duration = ms => { const m = Math.round(ms/60000); return `${Math.floor(m/60) ? Math.floor(m/60)+'h ' : ''}${m%60 ? m%60+'m' : ''}`.trim() || '0m'; };
const rows = (Array.isArray(data?.rows) ? data.rows : []).filter(r=>r && typeof r==='object').map(r => ({...r,t:Date.parse(String(r.time).replace(/([+-]\d{2})(\d{2})$/,'$1:$2'))})).filter(r=>Number.isFinite(r.t)).sort((a,b)=>a.t-b.t);
if(rows.length < 2 || rows[0].t===rows[rows.length-1].t) return '<div class="pb"><h2>Predbat Plan</h2><p>Waiting for live Predbat plan data…</p></div>';
const first = rows[0], last = rows[rows.length-1], start = first.t, end = last.t, span = end-start;
const map = {Chrg:['Charge','charge','mdi:battery-charging'],HoldChrg:['Hold Charge','hold','mdi:battery-lock'],Exp:['Export','export','mdi:transmission-tower-export'],FrzExp:['Freeze export','freeze','mdi:snowflake'],FrzChrg:['Freeze charge','freeze','mdi:snowflake'],HoldExp:['Hold export','freeze','mdi:snowflake'],Demand:['Demand','demand','mdi:home-lightning-bolt']};
const info = r => (Object.hasOwn(map,r.state)?map[r.state]:null) || [String(r.state || 'Unknown'),'demand','mdi:help-circle-outline'];
const eventName = e => ({octopus_power_down:'Power Down',octopus_power_up:'Power Up',axle_export:'Axle VPP',octopus_saving_session:'Saving Session'}[e] || (e ? String(e).replace(/_/g,' ') : ''));
const groups = [];
for(let i=0;i<rows.length-1;i++) {
  const r=rows[i], n=rows[i+1], key=JSON.stringify([r.state,r.state_target,r.rate_event_type]);
  const old=groups[groups.length-1];
  if(old && old.key===key) {old.end=n.t; old.finish=n.soc_percent; old.rows.push(r);}
  else groups.push({key,start:r.t,end:n.t,finish:n.soc_percent,rows:[r],...{label:info(r)[0],cls:info(r)[1],icon:info(r)[2],event:r.rate_event_type,target:r.state_target}});
}
const rateRange=(g,k)=>{const a=g.rows.map(r=>num(r[k])).filter(v=>v!==null);if(!a.length)return '—';const lo=Math.min(...a),hi=Math.max(...a);return `${fmt(lo)}${hi-lo>0.005?'–'+fmt(hi):''}${minor}`;};
const soc = v => num(v)===null?'—':`${Math.round(v)}%`;
const icon = name=>`<ha-icon icon="${name}"></ha-icon>`;
const blockClass = g => g.event==='octopus_power_down'?'powerdown':g.event==='octopus_power_up'?'powerup':g.cls;
const nextCharge=groups.find(g=>g.cls==='charge'), nextExport=groups.find(g=>g.cls==='export');
const current=groups[0];
const battery=read(variables.battery_soc_entity) ?? num(first.soc_percent);
const capacity=read(variables.battery_capacity_entity) ?? num(data.soc_max);
const savingsId=pbSavingsId(variables);
const savings=pbSavingsValue(states[savingsId],savingsId,currency);
const savingsTitle=savingsId===PB_SAVINGS?'SAVINGS YESTERDAY':'SAVINGS';
const savingsSubtitle=!savingsId?'Disabled':savings===null?'Savings data unavailable':savingsId===PB_SAVINGS?'Predbat savings yesterday':'Selected sensor value';
const window = g=>g?`${time(g.start)}–${time(g.end)}`:'Not planned';
const tile=(title,value,sub,ic)=>`<div class="pb-tile">${icon(ic)}<div><div class="pb-label">${title}</div><strong>${value}</strong><small>${sub}</small></div></div>`;
const x=t=>52+(t-start)/span*1128;
const y=v=>126-Math.max(0,Math.min(100,v))*1.02;
const col=v=>v<20?'#ff646c':v<50?'#f9c445':'#42df85';
const ticks=[];
for(let t=Math.ceil(start/900000)*900000;t<end;t+=900000) {
  const label=time(t);
  if(label.endsWith(':00') && Number(label.slice(0,2))%3===0 && t-start>span*.12 && end-t>span*.12)ticks.push(t);
}
const lines=[0,50,100].map(v=>`<line x1="52" x2="1180" y1="${y(v)}" y2="${y(v)}" stroke="#34434b" stroke-dasharray="3 4"/><text x="43" y="${y(v)+4}" text-anchor="end">${v}%</text>`).join('');
const vertical=ticks.map(t=>`<line x1="${x(t)}" x2="${x(t)}" y1="8" y2="126" stroke="#34434b" stroke-dasharray="3 4"/>`).join('');
const segments=rows.slice(0,-1).map((r,i)=>{const n=rows[i+1];if(num(r.soc_percent)===null||num(n.soc_percent)===null)return '';return `<line x1="${x(r.t)}" y1="${y(r.soc_percent)}" x2="${x(n.t)}" y2="${y(n.soc_percent)}" stroke="${col((Number(r.soc_percent)+Number(n.soc_percent))/2)}" stroke-width="3.2" stroke-linecap="round"/>`;}).join('');
const markers=[first,...groups.slice(1).map(g=>g.rows[0]),last].filter((r,i,a)=>i===0||i===a.length-1||r.t-a[i-1].t>span*.018).map(r=>num(r.soc_percent)===null?'':`<circle cx="${x(r.t)}" cy="${y(r.soc_percent)}" r="4.5" fill="${col(r.soc_percent)}"><title>${esc(date(r.t))} ${time(r.t)}: ${soc(r.soc_percent)}</title></circle><text x="${Math.min(1160,Math.max(64,x(r.t)))}" y="${y(r.soc_percent)+(r.soc_percent>85?17:-9)}" text-anchor="middle" style="fill:${col(r.soc_percent)};font-weight:800">${soc(r.soc_percent)}</text>`).join('');
const legend=[['charge','Charge'],['hold','Hold'],['export','Export'],['freeze','Freeze'],['demand','Demand'],['powerdown','Power Down']].map(([c,l])=>`<span><i class="${c}"></i>${l}</span>`).join('');
const groupDetails=g=>`${g.label}${g.event?' · '+eventName(g.event):''} | ${date(g.start)} ${window(g)} | ${soc(g.rows[0].soc_percent)} → ${soc(g.finish)} | Import ${rateRange(g,'import_rate')}/kWh | Export ${rateRange(g,'export_rate')}/kWh`;
const timeline=groups.map((g,i)=>{const width=(g.end-g.start)/span*100;const price=g.cls==='charge'||g.cls==='hold'?rateRange(g,'import_rate')+'/kWh':g.cls==='export'?rateRange(g,'export_rate')+'/kWh':'';return `<div class="pb-block ${blockClass(g)}" style="flex:${g.end-g.start};" title="${esc(groupDetails(g))}">${icon(g.icon)}${width>6?`<span>${esc(g.label)}${price?`<small>${price}</small>`:''}</span>`:''}</div>`;}).join('');
const bar=groups.map(g=>`<div class="${blockClass(g)}" style="flex:${g.end-g.start}" title="${esc(groupDetails(g))}"></div>`).join('');
const dateRange=date(start)===date(end)?date(start):date(start)+' – '+date(end);
const axis=`<div class="pb-axis"><span style="left:0">Now</span>${ticks.map(t=>`<span style="left:${(t-start)/span*100}%">${time(t)}</span>`).join('')}<span class="end" style="left:100%">${time(end)}</span></div><div class="pb-axis-dates">${esc(dateRange)}</div>`;
const actions=groups.filter(g=>g.cls!=='demand'||g.event).filter(g=>g.end>start && g!==current).map(g=>{
  const r=g.rows[0], reason=(Array.isArray(r.reasons)?r.reasons:[]).find(a=>a?.params?.rate_kw)?.params, power=num(reason?.rate_kw), target=num(g.target);
  const change=g.rows.reduce((sum,r)=>sum+(num(r.soc_change)??0),0);
  const price=rateRange(g,g.cls==='charge'||g.cls==='hold'?'import_rate':'export_rate');
  const title=g.label+(target!==null&&['charge','export'].includes(g.cls)?' to '+target+'%':'');
  return `<div class="pb-action"><div class="pb-action-icon ${blockClass(g)}">${icon(g.icon)}</div><div class="pb-action-main"><b>${esc(title)}${g.event?' · '+esc(eventName(g.event)):''}</b><small>${esc(date(g.start))} ${window(g)} · ${duration(g.end-g.start)}</small></div><div class="pb-action-data"><b>${power!==null?fmt(power)+' kW · ':''}${price}/kWh</b><small>${Math.abs(change)>.05?`${change>0?'+':'−'}${fmt(Math.abs(change),1)} kWh · `:''}ends ${soc(g.finish)}</small></div></div>`;
}).join('');
const table=rows.map(r=>`<tr><td>${esc(date(r.t))} ${time(r.t)}</td><td>${esc(info(r)[0])}${r.rate_event_type?' · '+esc(eventName(r.rate_event_type)):''}</td><td>${fmt(r.import_rate)}${num(r.import_rate)===null?'':minor}</td><td>${fmt(r.export_rate)}${num(r.export_rate)===null?'':minor}</td><td>${soc(r.soc_percent)}</td></tr>`).join('');
return `<div class="pb"><div class="pb-header"><div class="pb-brand">${icon('mdi:bat')}</div><div class="pb-title"><h2>Predbat Plan</h2><small>Battery strategy, tariffs and forecast</small></div><span class="pb-status">${icon(current.icon)} ${esc(current.label)}</span>${current.event?`<span class="pb-event">${esc(eventName(current.event))}</span>`:''}</div>
<div class="pb-tiles">${tile('BATTERY',soc(battery),capacity!==null&&battery!==null?fmt(capacity*battery/100,1)+' kWh stored':'State of charge','mdi:battery')}${tile('COST TODAY',money(num(first.total_cost)),'Predbat plan cost so far','mdi:cash-multiple')}${tile(savingsTitle,money(savings),savingsSubtitle,'mdi:leaf')}${tile('NEXT CHARGE',window(nextCharge),nextCharge?rateRange(nextCharge,'import_rate')+'/kWh':'','mdi:ev-plug-type2')}${tile('NEXT EXPORT',window(nextExport),nextExport?'Target '+soc(nextExport.target):'','mdi:transmission-tower-export')}</div>
<section class="pb-panel"><div class="pb-section-head"><h3>Plan Timeline</h3><div class="pb-legend">${legend}</div></div>${axis}<div class="pb-timeline">${timeline}</div><div class="pb-chart-title">Predicted SoC</div><svg viewBox="0 0 1200 140" class="pb-chart" role="img" aria-label="Predicted battery state of charge">${lines}${vertical}${segments}${markers}</svg><div class="pb-current"><div><small>Current period</small><b>${window(current)}</b></div><div><small>Import</small><b>${rateRange(current,'import_rate')}/kWh</b></div><div><small>Export</small><b>${rateRange(current,'export_rate')}/kWh</b></div><div><small>Duration</small><b>${duration(current.end-current.start)}</b></div><div><small>Predicted SoC</small><b>${soc(first.soc_percent)} → ${soc(current.finish)}</b></div></div><div class="pb-note">${icon('mdi:information-outline')} ${esc(current.event?eventName(current.event)+' · ':'')}${current.cls==='demand'?'Demand — battery expected to cover household load; no scheduled charge or forced export.':esc(current.label)+' — see plan details.'} Rates shown are Predbat planning rates, which may include incentives.</div></section>
<section class="pb-panel"><h3>Plan</h3><div class="pb-bar">${bar}</div>${axis}<div class="pb-legend pb-bottom-legend">${legend}</div><h3 class="pb-upcoming">Upcoming actions</h3>${actions||'<div class="pb-note">No further scheduled actions in this forecast.</div>'}<details class="pb-details"><summary>Show full plan</summary><div class="pb-table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Import</th><th>Export</th><th>SoC</th></tr></thead><tbody>${table}</tbody></table></div></details></section><div class="pb-footer">Live Predbat forecast · ${rows.length} time slots · Updated ${esc(time(start))} · ${esc(timeZone)} · Display only</div></div>`;
  }
}
if(!customElements.get('predbat-visual-timeline')) customElements.define('predbat-visual-timeline',PredbatVisualTimeline);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='predbat-visual-timeline')) window.customCards.push({type:'predbat-visual-timeline',name:'Predbat Visual Timeline',description:'Live Predbat battery forecast and plan',preview:false});

class PredbatVisualTimelineEditor extends HTMLElement {
  constructor(){
    super();
    this.attachShadow({mode:'open'});
    this._config={};
    this.shadowRoot.innerHTML='<style>:host{display:block}.fields{display:grid;gap:16px}p{color:var(--secondary-text-color);margin:0 0 16px;line-height:1.5}label{display:grid;gap:5px}select{font:inherit;padding:10px;width:100%;background:var(--card-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:6px}small{color:var(--secondary-text-color)}</style><p>All sensors are optional. The card uses Home Assistant time and Predbat savings yesterday by default. Set currency to match your Predbat configuration; no exchange-rate conversion is performed.</p><div class="fields"></div>';
  }
  setConfig(config){this._config={...config};this._draw();}
  set hass(hass){this._hass=hass;this._draw();}
  _draw(){
    if(!this._hass)return;
    const fields=[['battery_soc_entity','Battery state of charge','%'],['battery_capacity_entity','Battery capacity','kWh'],['savings_entity','Savings sensor override','Matching major or minor currency unit']];
    const states=this._hass.states;
    const units=[['%'],['kWh'],['GBP','EUR','USD','AUD','CAD','NZD','£','€','$','A$','C$','NZ$','p','pence','¢','c','ct','cent','cents']];
    const signature=JSON.stringify([this._config.time_zone,this._config.currency,this._config.savings_mode,this._hass.config?.time_zone,fields.map(([key],i)=>[this._config[key]||'',Object.keys(states).filter(id=>(id.startsWith('sensor.')||key==='savings_entity'&&id.startsWith('predbat.'))&&units[i].includes(states[id].attributes?.unit_of_measurement)).sort()])]);
    if(signature===this._signature)return;
    this._signature=signature;
    const root=this.shadowRoot.querySelector('.fields');
    root.replaceChildren();
    const optionField=(key,title,options,selected)=>{
      const label=document.createElement('label'), heading=document.createElement('span'), select=document.createElement('select');
      heading.textContent=title;select.setAttribute('aria-label',title);
      for(const [value,name] of options){const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);}
      select.value=selected||'';
      select.addEventListener('change',()=>{const next={...this._config};if(select.value)next[key]=select.value;else delete next[key];this._config=next;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));});
      label.append(heading,select);root.append(label);
    };
    const zones=new Set([this._hass.config?.time_zone,this._config.time_zone,'UTC','Europe/London','Europe/Paris','Europe/Berlin','Europe/Amsterdam','America/New_York','America/Los_Angeles','Australia/Sydney','Pacific/Auckland',...(Intl.supportedValuesOf?.('timeZone')||[])].filter(z=>z&&z!=='auto'));
    optionField('time_zone','Display time zone',[['','Automatic (Home Assistant)'],...[...zones].sort().map(z=>[z,z])],this._config.time_zone==='auto'?'':this._config.time_zone);
    optionField('currency','Currency',[['','Automatic (Predbat / GBP fallback)'],...Object.entries(PB_CURRENCIES).map(([code,[symbol]])=>[code,code+' ('+symbol+')'])],this._config.currency==='auto'?'':this._config.currency);
    optionField('savings_mode','Default savings',[['','Automatic (Predbat yesterday)'],['disabled','Disabled unless sensor override selected']],this._config.savings_mode);
    fields.forEach(([key,title,unit],i)=>{
      const label=document.createElement('label');
      const heading=document.createElement('span');heading.textContent=title;
      const select=document.createElement('select');select.setAttribute('aria-label',title);
      const empty=document.createElement('option');empty.value='';empty.textContent=key==='savings_entity'?'Use default savings setting':'Automatic (Predbat)';select.append(empty);
      const ids=Object.keys(states).filter(id=>(id.startsWith('sensor.')||key==='savings_entity'&&id.startsWith('predbat.'))&&units[i].includes(states[id].attributes?.unit_of_measurement)).sort();
      const selected=this._config[key]||'';
      if(selected&&!ids.includes(selected))ids.unshift(selected);
      for(const id of ids){const opt=document.createElement('option');opt.value=id;opt.textContent=id;select.append(opt);}
      select.value=selected;
      select.addEventListener('change',()=>{const next={...this._config};if(select.value)next[key]=select.value;else delete next[key];this._config=next;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));});
      const hint=document.createElement('small');hint.textContent='Expected unit: '+unit;
      label.append(heading,select,hint);root.append(label);
    });
  }
}
if(!customElements.get('predbat-visual-timeline-editor'))customElements.define('predbat-visual-timeline-editor',PredbatVisualTimelineEditor);

