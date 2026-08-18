let ctx=null;
let playToken=0;
let documentData=null;
let events=[];
let transport={tempo:108,clickRate:1,dingRate:1,noBellRate:1};

const $=s=>document.querySelector(s);

async function ensureAudio(){
  if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==="suspended") await ctx.resume();
}

function tone(freq,t,dur=.5,gain=.1){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=freq;
  g.gain.setValueAtTime(gain,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);o.stop(t+dur);
}
function click(t){tone(950,t,.04,.05)}
function ding(t){tone(440,t,.7,.10);tone(660,t,.6,.08)}
function nobell(t){tone(92,t,.18,.07)}

function duration(e){
  const beat=60/(transport.tempo||108);
  const rate=e==="click"?transport.clickRate:e==="ding"?transport.dingRate:transport.noBellRate;
  return beat/Math.max(.01,rate||1);
}

async function play(){
  if(!events.length)return;
  await ensureAudio();
  const token=++playToken;
  $("#stop").disabled=false;
  let t=ctx.currentTime+.05;
  for(const e of events){
    if(token!==playToken)return;
    (e==="click"?click:e==="ding"?ding:nobell)(t);
    const d=duration(e);
    t+=d;
    await new Promise(r=>setTimeout(r,d*1000));
  }
  if(token===playToken)$("#stop").disabled=true;
}
function stop(){
  playToken++;
  $("#stop").disabled=true;
}

function loadDocument(d,fileName){
  if(d.format==="MLD"){
    events=Array.isArray(d.eventTrain)?d.eventTrain:[];
    transport=d.transport||transport;
  }else if(d.format==="PMS"){
    events=(d.mercs||[]).flatMap(m=>m.events||[]);
  }else{
    throw new Error("Unsupported file format.");
  }
  documentData=d;
  $("#title").textContent=d.title||fileName;
  $("#meta").textContent=`${d.format} v${d.version} · ${events.length} events`;
  $("#eventList").textContent=events.length?events.join(" · "):"— empty —";
  $("#play").disabled=!events.length;
  $("#wav").disabled=!events.length;
  $("#stop").disabled=true;
}

$("#file").addEventListener("change",async ev=>{
  const f=ev.target.files?.[0];if(!f)return;
  try{
    const d=JSON.parse(await f.text());
    loadDocument(d,f.name);
  }catch(err){
    alert("Could not open file: "+err.message);
  }
  ev.target.value="";
});

$("#play").onclick=play;
$("#stop").onclick=stop;

function wavBlob(){
  const sr=44100;
  const total=Math.max(.8,events.reduce((s,e)=>s+duration(e),0)+.5);
  const n=Math.ceil(total*sr),a=new Float32Array(n);
  let cursor=0;
  function add(start,freq,dur,gain){
    const i0=Math.floor(start*sr),i1=Math.min(n,i0+Math.floor(dur*sr));
    for(let i=i0;i<i1;i++){
      const x=(i-i0)/sr;
      a[i]+=Math.sin(2*Math.PI*freq*x)*gain*Math.exp(-4*x/dur);
    }
  }
  for(const e of events){
    if(e==="click")add(cursor,950,.04,.05);
    else if(e==="ding"){add(cursor,440,.7,.10);add(cursor,660,.6,.08)}
    else add(cursor,92,.18,.07);
    cursor+=duration(e);
  }
  const b=new ArrayBuffer(44+n*2),v=new DataView(b);
  const str=(o,s)=>[...s].forEach((q,i)=>v.setUint8(o+i,q.charCodeAt(0)));
  str(0,"RIFF");v.setUint32(4,36+n*2,true);str(8,"WAVE");
  str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
  str(36,"data");v.setUint32(40,n*2,true);
  let o=44;
  for(const x of a){v.setInt16(o,Math.max(-1,Math.min(1,x))*32767,true);o+=2}
  return new Blob([b],{type:"audio/wav"});
}
$("#wav").onclick=()=>{
  if(!events.length)return;
  const u=URL.createObjectURL(wavBlob()),a=document.createElement("a");
  a.href=u;a.download="rainbow-harmonium-render.wav";a.click();
  setTimeout(()=>URL.revokeObjectURL(u),500);
};
