'use strict';
const $=s=>document.getElementById(s);
const m=window.AccessRelay;
let lastText='', revision=0, copying=false;
for (const [key,node] of Object.entries(m.nodes)) for (const id of ['from','to']) $(id).add(new Option(node.name,key));
$('from').value='entry'; $('to').value='hall';
function map(edges,path){
  const chosen=new Set(path?.steps.map(e=>e.id)||[]);
  const nodeNames={entry:[12,-19],desk:[0,30],lobby:[2,30],lift:[0,-13],hall:[0,31],stairs:[0,30],courtyard:[0,29],bridge:[0,29]};
  const links=edges.map(e=>{
    const a=m.nodes[e.a],b=m.nodes[e.b],on=chosen.has(e.id);
    const color=e.state==='closed'?'#9b3a29':e.state==='unknown'?'#b9682d':on?'#136a62':'#aebfc2';
    const dash=e.state==='closed'?'4 7':e.state==='unknown'?'10 7':'';
    if(e.id==='bridge-hall'){
      return `<path d="M${a.x} ${a.y} H708 V${b.y} H${b.x}" fill="none" stroke-linecap="round" stroke="${color}" stroke-width="${on?8:4}" stroke-dasharray="${dash}"/>`;
    }
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke-linecap="round" stroke="${color}" stroke-width="${on?8:4}" stroke-dasharray="${dash}"/>`;
  }).join('');
  const names=Object.entries(m.nodes).map(([id,n])=>{const [dx,dy]=nodeNames[id];return `<circle cx="${n.x}" cy="${n.y}" r="8" fill="${path?.places.includes(id)?'#136a62':'#fffefa'}" stroke="#42626b" stroke-width="2"/><text x="${n.x+dx}" y="${n.y+dy}" text-anchor="middle">${n.name}</text>`;}).join('');
  $('map').innerHTML=`<svg viewBox="0 0 742 377" role="img" aria-label="Schematic of the two floors and alternative connections. See route status and steps for details."><path d="M16 111 H726" fill="none" stroke="#c5d6d6" stroke-dasharray="7 6"/><text x="22" y="33" class="zone">UPPER LEVEL</text><text x="22" y="141" class="zone">GROUND LEVEL</text>${links}${names}</svg>`;
}
function paint(){
  const edges=m.network($('case').value), stepFree=$('mode').value==='free', minWidth=Number($('width').value);
  revision++;
  const from=$('from').value, to=$('to').value;
  $('endpoints').textContent=`02 / ${m.nodes[from].name} → ${m.nodes[to].name}`;
  const args={edges,stepFree,minWidth,from,to};
  const verified=m.route(args), fallback=verified?null:m.route({...args,allowUnknown:true});
  const path=verified||fallback;
  map(edges,path);
  let title,desc,kind;
  if(verified&&!verified.steps.length){title='Same origin and destination';desc='No links need to be checked for this selection.';kind='ok';}
  else if(verified){title='Verified route in this scenario';desc=`${verified.mins} min in the model. All links on this route are marked open.`;kind='ok';}
  else if(fallback){const missing=fallback.steps.filter(e=>e.state==='unknown').map(e=>e.label).join(', ');title='No verified route';desc=`Possible alternative: ${fallback.mins} min if confirmed. Ask staff to check: ${missing}.`;kind='warning';}
  else {title='No route fits these settings';desc='Ask venue staff for another route that meets your needs. Do not assume an unlisted connection works.';kind='none';}
  $('summary').dataset.kind=kind;
  $('summary').innerHTML=`<strong>${title}</strong>${desc}`;
  $('steps').innerHTML=path?path.steps.map(e=>`<li><b>${e.label}</b><span>${m.nodes[e.from].name} → ${m.nodes[e.to].name} · ${e.width} cm · ${e.min} min${e.state==='unknown'?' · REQUIRES CHECK':''}</span></li>`).join(''):'';
  lastText=`Access Relay / Fictional venue, not real navigation guidance.\n${m.nodes[from].name} to ${m.nodes[to].name}\nScenario: ${$('case').selectedOptions[0].text}\n${title}\n${desc}\nSettings: ${stepFree?'step-free':'steps permitted'}, ${minWidth} cm minimum.\n${path?path.steps.map(e=>`${m.nodes[e.from].name} to ${m.nodes[e.to].name} via ${e.label}${e.state==='unknown'?' (unverified)':''}`).join('\n'):''}`;
  $('copied').textContent=copying?'Settings changed. Copy again after the previous copy finishes.':'';
}
for(const id of ['case','mode','width','from','to'])$(id).addEventListener('change',paint);
$('swap').addEventListener('click',()=>{
  const start=$('from').value; $('from').value=$('to').value; $('to').value=start; paint();
});
$('copy').addEventListener('click',async()=>{
  if(copying) return;
  copying=true;
  const text=lastText, view=revision;
  $('copied').replaceChildren();
  try {
    await navigator.clipboard.writeText(text);
    if(view===revision) $('copied').textContent='Route brief copied.';
  } catch {
    if(view!==revision) return;
    const t=document.createElement('textarea'); t.className='fallback'; t.setAttribute('aria-label','Route brief text');
    t.value=text; t.readOnly=true; $('copied').replaceChildren(t);
    if(document.activeElement===$('copy')){t.focus();t.select();}
  } finally {
    copying=false;
    if(view!==revision) $('copied').textContent='Settings changed. Copy again for this route.';
  }
});
paint();
