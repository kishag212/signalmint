const FALLBACK = [
  {id:"solana",name:"Solana",symbol:"sol",current_price:239.42,market_cap:116500000000,total_volume:6380000000,price_change_percentage_24h:3.8,image:"https://assets.coingecko.com/coins/images/4128/large/solana.png",sparkline_in_7d:{price:[221,225,219,228,231,229,236,234,239]}},
  {id:"jupiter-exchange-solana",name:"Jupiter",symbol:"jup",current_price:1.14,market_cap:3080000000,total_volume:184000000,price_change_percentage_24h:6.4,image:"https://assets.coingecko.com/coins/images/34188/large/jup.png",sparkline_in_7d:{price:[.96,1.01,.99,1.04,1.03,1.09,1.07,1.14]}},
  {id:"bonk",name:"Bonk",symbol:"bonk",current_price:.000031,market_cap:2400000000,total_volume:495000000,price_change_percentage_24h:-2.7,image:"https://assets.coingecko.com/coins/images/28600/large/bonk.jpg",sparkline_in_7d:{price:[.000027,.000029,.000028,.000034,.000032,.000033,.000031]}},
  {id:"jito-staked-sol",name:"Jito Staked SOL",symbol:"jitosol",current_price:278.2,market_cap:3900000000,total_volume:29800000,price_change_percentage_24h:3.4,image:"https://assets.coingecko.com/coins/images/28046/large/JitoSOL-200.png",sparkline_in_7d:{price:[257,262,259,266,271,269,275,278]}}
];
let tokens = FALLBACK, selected = FALLBACK[1], wallet = null;
const $ = id => document.getElementById(id);
const money = n => n == null ? "—" : n >= 1e9 ? `${(n/1e9).toFixed(2)}B` : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n < .01 ? `${n.toPrecision(3)}` : `${n.toLocaleString(undefined,{maximumFractionDigits:2})}`;
const compact = n => n >= 1e9 ? `${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n.toLocaleString();

async function loadMarket(){
  try{
    const res = await fetch("/api/market",{headers:{accept:"application/json"}});
    if(!res.ok) throw new Error("rate limited");
    tokens = await res.json();
    $("dataStatus").textContent = "Live CoinGecko data · server secured";
  }catch(e){
    tokens = FALLBACK;
    $("dataStatus").textContent = "Demo snapshot · live API unavailable";
  }
  const cap = tokens.reduce((a,t)=>a+(t.market_cap||0),0), volume = tokens.reduce((a,t)=>a+(t.total_volume||0),0);
  const avg = tokens.reduce((a,t)=>a+(t.price_change_percentage_24h||0),0)/tokens.length;
  $("marketCap").textContent = money(cap); $("marketVolume").textContent = money(volume);
  $("marketTrend").textContent = `${avg>=0?"+":""}${avg.toFixed(2)}%`; $("marketTrend").className = avg>=0?"positive":"negative";
  renderPicks();
  const jup = tokens.find(t=>t.id.includes("jupiter")); selected = jup || tokens[0]; renderToken(selected);
}
function renderPicks(){
  $("quickPicks").innerHTML = tokens.slice(0,6).map(t=>`<button data-id="${t.id}">${t.symbol.toUpperCase()}</button>`).join("");
  $("quickPicks").querySelectorAll("button").forEach(b=>b.onclick=()=>{selected=tokens.find(t=>t.id===b.dataset.id);renderToken(selected)});
}
function assess(t){
  const ratio = t.market_cap && t.total_volume ? t.total_volume/t.market_cap : 0;
  const change = t.price_change_percentage_24h || 0;
  const capScore = Math.min(30,Math.max(4,Math.log10(Math.max(t.market_cap||1,1))-5)*7.5);
  const volumeScore = Math.min(35,ratio*150);
  const momentumScore = Math.min(20,Math.max(3,10+change/2));
  const historyScore = t.sparkline_in_7d?.price?.length ? 15 : 5;
  const baseScore = Math.min(96,capScore+volumeScore+momentumScore+historyScore);
  const gtScore = Number(t.onchain?.gt_score);
  const score = Math.round(Number.isFinite(gtScore) ? baseScore*.7+gtScore*.3 : baseScore);
  const label = score>=75?"STRONG STRUCTURE":score>=55?"MIXED — VERIFY": "ELEVATED RISK";
  const summary = score>=75?"Liquidity and market depth support further research.":score>=55?"Some healthy signals, but conviction needs more evidence.":"Thin activity or adverse momentum warrants caution.";
  const signals = [
    {title:"Market depth",detail:`${money(t.market_cap)} capitalization`,value:t.market_cap>1e9?"ESTABLISHED":t.market_cap>1e8?"MID-CAP":"THIN",tone:t.market_cap>1e8?"good":"warn"},
    {title:"Turnover",detail:`${(ratio*100).toFixed(1)}% of market cap traded in 24h`,value:ratio>.08?"ACTIVE":ratio>.025?"MODERATE":"LOW",tone:ratio>.025?"good":"warn"},
    {title:"Momentum",detail:`${change>=0?"+":""}${change.toFixed(2)}% price change over 24h`,value:Math.abs(change)>18?"VOLATILE":change>=0?"POSITIVE":"COOLING",tone:Math.abs(change)>18?"bad":change>=0?"good":"warn"}
  ];
  if(Number.isFinite(gtScore)) signals.unshift({title:"GT security score",detail:"CoinGecko onchain health signal",value:`${Math.round(gtScore)}/100`,tone:gtScore>=70?"good":gtScore>=45?"warn":"bad"});
  if(t.onchain?.holder_count) signals.push({title:"Holder coverage",detail:`${Number(t.onchain.holder_count).toLocaleString()} observed holders`,value:t.onchain.top_10!=null?`TOP 10: ${Number(t.onchain.top_10).toFixed(1)}%`:"ONCHAIN",tone:"good"});
  return {score,label,summary,ratio,signals};
}
function renderToken(t){
  selected=t; const a=assess(t); const change=t.price_change_percentage_24h||0;
  $("tokenImage").src=t.image||""; $("tokenImage").alt=`${t.name} logo`; $("tokenName").textContent=t.name; $("tokenSymbol").textContent=`${t.symbol.toUpperCase()} · SOLANA`;
  $("tokenPrice").textContent=money(t.current_price); $("tokenChange").textContent=`${change>=0?"+":""}${change.toFixed(2)}% · 24H`; $("tokenChange").className=change>=0?"positive":"negative";
  $("metricCap").textContent=money(t.market_cap); $("metricVolume").textContent=money(t.total_volume); $("metricLiquidity").textContent=a.ratio>.08?"Active":a.ratio>.025?"Moderate":"Thin"; $("metricRatio").textContent=`${(a.ratio*100).toFixed(1)}%`;
  $("score").innerHTML=`<strong>${a.score}</strong><span>/100</span>`; $("verdict").innerHTML=`<span>${a.label}</span><p>${a.summary}</p>`;
  $("signals").innerHTML=a.signals.map(s=>`<div class="signal"><i style="background:${s.tone==='good'?'#b6ff4a':s.tone==='bad'?'#ff715b':'#f2c94c'}"></i><div><strong>${s.title}</strong><p>${s.detail}</p></div><b>${s.value}</b></div>`).join("");
  $("refreshedAt").textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}); drawSpark(t.sparkline_in_7d?.price||[t.current_price]);
  $("workspace").scrollIntoView({behavior:"smooth",block:"start"});
}
function drawSpark(values){
  const nums=values.filter(Number.isFinite); if(nums.length<2)return; const min=Math.min(...nums),max=Math.max(...nums),range=max-min||1;
  const pts=nums.map((n,i)=>[i/(nums.length-1)*600,115-(n-min)/range*95]); const line=pts.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  $("sparkPath").setAttribute("d",line); $("sparkArea").setAttribute("d",`${line} L600,130 L0,130 Z`);
}
async function search(){
  const q=$("tokenSearch").value.trim().toLowerCase(); const hit=tokens.find(t=>t.name.toLowerCase().includes(q)||t.symbol.toLowerCase()===q||t.id===q);
  if(hit){renderToken(hit);return}
  if(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q)){
    $("analyzeButton").disabled=true;$("analyzeButton").textContent="Reading onchain…";
    try{const res=await fetch(`/api/token-brief?address=${encodeURIComponent(q)}`);const body=await res.json();if(!res.ok)throw new Error(body.error||"Token unavailable");renderToken(body);$("dataStatus").textContent="CoinGecko Analyst onchain data"}
    catch(e){toast(e.message||"Unable to analyze this address")}
    finally{$("analyzeButton").disabled=false;$("analyzeButton").textContent="Analyze token"}
    return;
  }
  toast("Enter a listed token name, symbol, or Solana contract address");
}
async function connect(){
  const provider=window.phantom?.solana||window.solana;
  if(!provider?.isPhantom){toast("Install Phantom to connect a Solana wallet");window.open("https://phantom.app/","_blank","noopener");return}
  try{const res=await provider.connect();wallet=res.publicKey.toString();$("walletButton").textContent=`${wallet.slice(0,4)}…${wallet.slice(-4)}`;$("watchCopy").textContent="Sign a message to create a verifiable local research receipt.";toast("Wallet connected")}catch(e){toast("Wallet connection cancelled")}
}
async function addWatch(){
  if(!wallet){await connect();if(!wallet)return}
  const provider=window.phantom?.solana||window.solana, a=assess(selected), stamp=new Date().toISOString();
  const message=`SignalMint research receipt\nToken: ${selected.name} (${selected.symbol.toUpperCase()})\nScore: ${a.score}/100\nObserved: ${stamp}\nNo transaction requested.`;
  let signature="wallet-connected";
  try{const signed=await provider.signMessage(new TextEncoder().encode(message),"utf8");signature=Array.from(signed.signature).map(b=>b.toString(16).padStart(2,"0")).join("")}catch(e){toast("Signature cancelled");return}
  const log=JSON.parse(localStorage.getItem("signalmint-watchlist")||"[]");log.unshift({name:selected.name,symbol:selected.symbol,score:a.score,stamp,signature,wallet});localStorage.setItem("signalmint-watchlist",JSON.stringify(log.slice(0,12)));renderWatchlist();toast("Signed decision saved locally")
}
function renderWatchlist(){
  const log=JSON.parse(localStorage.getItem("signalmint-watchlist")||"[]");
  $("watchlist").innerHTML=log.length?log.map(x=>`<article class="watch-item"><header><h3>${x.name} · ${x.symbol.toUpperCase()}</h3><span class="mini-score">${x.score}/100</span></header><p>${new Date(x.stamp).toLocaleString()}<br>${x.wallet.slice(0,5)}…${x.wallet.slice(-5)}</p><code title="Wallet signature">sig ${x.signature.slice(0,24)}…</code></article>`).join(""):`<p class="empty-state">No signed decisions yet. Analyze a token, then add it to your research log.</p>`;
}
const MONITOR_KEY="signalmint-monitor-v1", MONITOR_INTERVAL=60000;
let monitorTimer=null;
function readMonitor(){
  try{
    const saved=JSON.parse(localStorage.getItem(MONITOR_KEY)||"null");
    if(saved&&Array.isArray(saved.items)&&Array.isArray(saved.events))return saved;
  }catch(e){}
  return {running:false,items:[],events:[]};
}
let monitorState=readMonitor();
function saveMonitor(){localStorage.setItem(MONITOR_KEY,JSON.stringify(monitorState))}
function formatDelta(value,suffix=""){
  if(value==null||!Number.isFinite(value))return "Baseline";
  return `${value>0?"+":""}${value.toFixed(1)}${suffix}`;
}
function renderMonitor(){
  const grid=$("monitorGrid"),ledger=$("monitorLedger");
  grid.innerHTML=monitorState.items.length?monitorState.items.map(item=>`<article class="monitor-card" data-alert="${item.alert?"true":"false"}"><header><h3>${item.name} · ${item.symbol.toUpperCase()}</h3><span>${item.alert?"REVIEW":"STABLE"}</span></header><div class="monitor-delta"><div><small>RISK SCORE</small><strong>${item.lastScore??item.baselineScore}/100 · ${formatDelta(item.scoreDelta)}</strong></div><div><small>PRICE SINCE RUN</small><strong>${formatDelta(item.priceDelta,"%")}</strong></div></div><p class="monitor-reason">${item.reason||"Waiting for the first agent run."}</p><div class="monitor-meta"><span>${item.lastRun?new Date(item.lastRun).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Not checked yet"}</span><button class="monitor-remove" data-monitor-id="${item.id}">Remove</button></div></article>`).join(""):`<p class="empty-state">No monitored tokens yet. Analyze a token, then choose “Monitor current token.”</p>`;
  grid.querySelectorAll("[data-monitor-id]").forEach(button=>button.onclick=()=>removeMonitor(button.dataset.monitorId));
  ledger.innerHTML=monitorState.events.length?monitorState.events.map(event=>`<div class="monitor-event" data-alert="${event.alert?"true":"false"}"><time>${new Date(event.stamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</time><b>${event.alert?"REVIEW":"CLEAR"}</b><span>${event.message}</span></div>`).join(""):`<p class="empty-ledger">No autonomous runs recorded yet.</p>`;
  $("toggleMonitorButton").textContent=monitorState.running?"Pause auto-monitor":"Start auto-monitor";
  $("toggleMonitorButton").setAttribute("aria-pressed",String(monitorState.running));
  $("agentStatus").dataset.state=monitorState.running?"running":"idle";
  $("agentStatusText").textContent=monitorState.running?`Agent active · ${monitorState.items.length} token${monitorState.items.length===1?"":"s"} tracked`:monitorState.items.length?"Agent paused · manual runs available":"Agent idle · add a token to begin";
  $("nextRunText").textContent=monitorState.running?"Refreshes every 60s":"Browser-local";
}
function addMonitor(){
  if(!selected)return;
  if(monitorState.items.some(item=>item.id===selected.id)){toast(`${selected.name} is already monitored`);$("monitor").scrollIntoView({behavior:"smooth"});return}
  if(monitorState.items.length>=6){toast("Monitor supports up to six tokens");return}
  const analysis=assess(selected);
  monitorState.items.push({id:selected.id,name:selected.name,symbol:selected.symbol,address:selected.address||null,baselineScore:analysis.score,lastScore:analysis.score,lastPrice:selected.current_price||null,lastRun:null,scoreDelta:null,priceDelta:null,alert:false,reason:"Baseline captured. Run the agent to compare fresh evidence."});
  monitorState.events.unshift({stamp:new Date().toISOString(),alert:false,message:`${selected.name} added with a ${analysis.score}/100 baseline.`});
  monitorState.events=monitorState.events.slice(0,20);saveMonitor();renderMonitor();$("monitor").scrollIntoView({behavior:"smooth",block:"start"});toast(`${selected.name} added to Monitor mode`)
}
function removeMonitor(id){
  const item=monitorState.items.find(entry=>entry.id===id);monitorState.items=monitorState.items.filter(entry=>entry.id!==id);
  monitorState.events.unshift({stamp:new Date().toISOString(),alert:false,message:`${item?.name||"Token"} removed from monitoring.`});
  if(!monitorState.items.length)setAutoMonitor(false);saveMonitor();renderMonitor();
}
async function freshToken(item,market){
  if(item.address){
    const response=await fetch(`/api/token-brief?address=${encodeURIComponent(item.address)}`);const body=await response.json();if(!response.ok)throw new Error(body.error||"Onchain refresh failed");return body;
  }
  return market.find(token=>token.id===item.id)||tokens.find(token=>token.id===item.id)||null;
}
async function runMonitor(silent=false){
  if(!monitorState.items.length){if(!silent)toast("Add a token before running the agent");return}
  const runButton=$("runMonitorButton");runButton.disabled=true;runButton.textContent="Agent running…";$("agentStatus").dataset.state="working";$("agentStatusText").textContent="Agent refreshing CoinGecko evidence…";
  let market=tokens;
  try{const response=await fetch("/api/market",{headers:{accept:"application/json"}});if(response.ok)market=await response.json()}catch(e){}
  let alertCount=0;const changed=[];
  for(const item of monitorState.items){
    try{
      const fresh=await freshToken(item,market);if(!fresh)throw new Error("Fresh token evidence unavailable");
      const analysis=assess(fresh),previousScore=item.lastScore,previousPrice=item.lastPrice;
      const scoreDelta=Number.isFinite(previousScore)?analysis.score-previousScore:null;
      const priceDelta=previousPrice&&fresh.current_price?(fresh.current_price-previousPrice)/previousPrice*100:null;
      const reasons=[];
      if(analysis.score<55)reasons.push(`risk score ${analysis.score}/100`);
      if(Math.abs(fresh.price_change_percentage_24h||0)>=18)reasons.push(`${Math.abs(fresh.price_change_percentage_24h).toFixed(1)}% 24h volatility`);
      if(scoreDelta!=null&&scoreDelta<=-8)reasons.push(`score fell ${Math.abs(scoreDelta)} points`);
      if(analysis.ratio<.025)reasons.push(`turnover is ${(analysis.ratio*100).toFixed(1)}% of market cap`);
      item.alert=reasons.length>0;item.reason=item.alert?`Review: ${reasons.join("; ")}.`:`No threshold crossed. Score ${analysis.score}/100 with ${(analysis.ratio*100).toFixed(1)}% turnover.`;
      item.scoreDelta=scoreDelta;item.priceDelta=priceDelta;item.lastScore=analysis.score;item.lastPrice=fresh.current_price||previousPrice;item.lastRun=new Date().toISOString();
      if(item.alert){alertCount++;changed.push(item.name)}
    }catch(error){item.alert=true;item.reason=`Refresh issue: ${error.message}`;item.lastRun=new Date().toISOString();alertCount++;changed.push(item.name)}
  }
  const stamp=new Date().toISOString(),message=alertCount?`${changed.join(", ")} ${alertCount===1?"needs":"need"} review; reasons recorded on each card.`:`Checked ${monitorState.items.length} token${monitorState.items.length===1?"":"s"}; no risk threshold crossed.`;
  monitorState.events.unshift({stamp,alert:alertCount>0,message});monitorState.events=monitorState.events.slice(0,20);saveMonitor();renderMonitor();runButton.disabled=false;runButton.textContent="Run agent now";if(!silent)toast(alertCount?`${alertCount} monitor alert${alertCount===1?"":"s"} recorded`:"Agent run complete · no alerts")
}
function setAutoMonitor(force){
  const next=typeof force==="boolean"?force:!monitorState.running;
  if(next&&!monitorState.items.length){toast("Add a token before starting auto-monitor");return}
  monitorState.running=next;clearInterval(monitorTimer);monitorTimer=next?setInterval(()=>runMonitor(true),MONITOR_INTERVAL):null;saveMonitor();renderMonitor();
  if(next){runMonitor(true);toast("Auto-monitor active while this tab is open")}else toast("Auto-monitor paused")
}
let toastTimer;function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
$("analyzeButton").onclick=search;$("tokenSearch").onkeydown=e=>{if(e.key==="Enter")search()};$("walletButton").onclick=connect;$("watchButton").onclick=addWatch;$("clearWatchlist").onclick=()=>{localStorage.removeItem("signalmint-watchlist");renderWatchlist();toast("Local research log cleared")};
$("addMonitorButton").onclick=addMonitor;$("runMonitorButton").onclick=()=>runMonitor();$("toggleMonitorButton").onclick=()=>setAutoMonitor();$("clearMonitorButton").onclick=()=>{monitorState={running:false,items:[],events:[]};clearInterval(monitorTimer);monitorTimer=null;saveMonitor();renderMonitor();toast("Monitor cleared")};
renderWatchlist();renderMonitor();loadMarket().then(()=>{if(monitorState.running&&monitorState.items.length)setAutoMonitor(true)});
