(function(g){
'use strict';
const nodes={entry:{x:72,y:188,name:'Main entry',floor:0},desk:{x:228,y:188,name:'Welcome desk',floor:0},lobby:{x:395,y:188,name:'Lift lobby',floor:0},lift:{x:395,y:47,name:'Lift landing',floor:1},hall:{x:624,y:47,name:'Main hall',floor:1},stairs:{x:626,y:188,name:'Central stair',floor:0},courtyard:{x:228,y:326,name:'Courtyard',floor:0},bridge:{x:626,y:326,name:'East bridge',floor:1}};
const core=[
{id:'entry-desk',a:'entry',b:'desk',min:2,width:155,kind:'hall',label:'Entry passage'},
{id:'desk-lobby',a:'desk',b:'lobby',min:2,width:135,kind:'hall',label:'West corridor'},
{id:'lobby-lift',a:'lobby',b:'lift',min:3,width:105,kind:'lift',label:'Platform lift'},
{id:'lift-hall',a:'lift',b:'hall',min:1,width:140,kind:'hall',label:'Upper corridor'},
{id:'lobby-stairs',a:'lobby',b:'stairs',min:1,width:130,kind:'hall',label:'Central corridor'},
{id:'stairs-hall',a:'stairs',b:'hall',min:1,width:120,kind:'stairs',label:'Central stairs'},
{id:'desk-courtyard',a:'desk',b:'courtyard',min:2,width:122,kind:'hall',label:'Courtyard entrance'},
{id:'courtyard-bridge',a:'courtyard',b:'bridge',min:4,width:110,kind:'ramp',label:'East ramp'},
{id:'bridge-hall',a:'bridge',b:'hall',min:2,width:120,kind:'door',label:'East bridge door'},
];
const presets={normal:{'bridge-hall':'unknown'},outage:{'bridge-hall':'unknown','lobby-lift':'closed'},verified:{'lobby-lift':'closed'}};
function network(id='normal'){
  if(!Object.hasOwn(presets,id))throw Error('Unknown scenario');
  return core.map(e=>({...e,state:presets[id][e.id]||'open'}));
}
function route({from='entry',to='hall',edges=network(),stepFree=true,minWidth=90,allowUnknown=false}={}){
  if(!Object.hasOwn(nodes,from)||!Object.hasOwn(nodes,to)||!Number.isFinite(minWidth)||minWidth<0)throw Error('Invalid route options');
  if(!Array.isArray(edges)||new Set(edges.map(e=>e.id)).size!==edges.length||edges.some(e=>!Object.hasOwn(nodes,e.a)||!Object.hasOwn(nodes,e.b)||e.a===e.b||!Number.isFinite(e.min)||e.min<=0||!Number.isFinite(e.width)||e.width<=0||!['open','unknown','closed'].includes(e.state)))throw Error('Invalid route data');
  const adj=Object.fromEntries(Object.keys(nodes).map(id=>[id,[]]));
  for(const e of edges){
    if(e.state==='closed'||(!allowUnknown&&e.state==='unknown')||e.width<minWidth||(stepFree&&e.kind==='stairs'))continue;
    adj[e.a].push({e,next:e.b}); adj[e.b].push({e,next:e.a});
  }
  const best=new Map([[from,{mins:0,unknowns:0,steps:[],places:[from]}]]);
  const queue=[from],seen=new Set();
  const order=(a,b)=>a.unknowns-b.unknowns||a.mins-b.mins;
  while(queue.length){
    queue.sort((a,b)=>order(best.get(a),best.get(b))||a.localeCompare(b));
    const id=queue.shift();
    if(seen.has(id))continue;
    seen.add(id);
    const p=best.get(id);
    if(id===to)return p;
    for(const {e,next} of adj[id]){
      const q={mins:p.mins+e.min,unknowns:p.unknowns+(e.state==='unknown'?1:0),steps:[...p.steps,{...e,from:id,to:next}],places:[...p.places,next]};
      if(!best.has(next)||order(q,best.get(next))<0){best.set(next,q);queue.push(next);}
    }
  }
  return null;
}
const api={nodes,network,route};if(typeof module==='object'&&module.exports)module.exports=api;else g.AccessRelay=api;
})(globalThis);
