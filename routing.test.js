'use strict';
const assert=require('node:assert/strict');const {test}=require('node:test');
const {nodes,network,route}=require('./routing');
const use=(scenario,p={})=>route({...p,edges:network(scenario)});
test('default uses the checked lift with no stairs',()=>{const x=use('normal');assert.equal(x.mins,8);assert.equal(x.unknowns,0);assert.deepEqual(x.places,['entry','desk','lobby','lift','hall']);});
test('lift outage keeps unknown east bridge distinct from a verified route',()=>{assert.equal(use('outage'),null);const x=use('outage',{allowUnknown:true});assert.equal(x.mins,10);assert.equal(x.unknowns,1);assert.deepEqual(x.steps.filter(e=>e.state==='unknown').map(e=>e.label),['East bridge door']);});
test('a checked bridge changes the answer; a width restriction can still make it infeasible',()=>{assert.equal(use('verified').mins,10);assert.equal(use('verified',{minWidth:125}),null);assert.equal(use('normal',{minWidth:110}),null);});
test('stairs only become eligible when explicitly permitted',()=>{const x=use('outage',{stepFree:false});assert.equal(x.mins,6);assert.ok(x.steps.some(e=>e.kind==='stairs'));});
test('checked route wins even when an unknown alternative is faster',()=>{const x=use('normal',{allowUnknown:true,stepFree:false});assert.equal(x.unknowns,0);const edges=network('normal').map(e=>e.id==='bridge-hall'?{...e,min:.1}:e.id==='courtyard-bridge'?{...e,min:.1}:e);assert.equal(route({edges,allowUnknown:true}).unknowns,0);});
test('algorithm matches independent exhaustive simple-path enumeration across scenarios',()=>{
  for(const s of ['normal','outage','verified']) for(const from of Object.keys(nodes)) for(const to of Object.keys(nodes)) for(const stepFree of [true,false]) for(const minWidth of [90,110,125]) for(const allowUnknown of [true,false]){
    const edges=network(s);let best;
    function walk(id,seen,unknowns,mins){
      if(id===to){if(!best||unknowns<best[0]||(unknowns===best[0]&&mins<best[1]))best=[unknowns,mins];return;}
      for(const x of edges){
        const n=x.a===id?x.b:x.b===id?x.a:null;
        if(!n||seen.includes(n)||x.state==='closed'||x.width<minWidth||(!allowUnknown&&x.state==='unknown')||(stepFree&&x.kind==='stairs'))continue;
        walk(n,[...seen,n],unknowns+Number(x.state==='unknown'),mins+x.min);
      }
    }
    walk(from,[from],0,0);const got=route({edges,from,to,stepFree,minWidth,allowUnknown});
    assert.deepEqual(got?[got.unknowns,got.mins]:undefined,best);
  }
});
test('invalid input cannot produce a route',()=>{assert.throws(()=>route({from:'unknown'}));assert.throws(()=>route({minWidth:-1}));assert.throws(()=>route({edges:[{...network()[0],min:0}]}));});
test('same endpoints take no links, reverse preserves total and uncertainty',()=>{
  const edges=network('outage');
  assert.deepEqual(route({edges,from:'hall',to:'hall'}),{mins:0,unknowns:0,steps:[],places:['hall']});
  const ahead=route({edges,from:'entry',to:'hall',allowUnknown:true});
  const back=route({edges,from:'hall',to:'entry',allowUnknown:true});
  assert.equal(back.mins,ahead.mins); assert.equal(back.unknowns,1);
  assert.deepEqual(back.places,[...ahead.places].reverse());
  assert.equal(route({edges,from:'hall',to:'entry'}),null);
  assert.equal(route({edges,from:'hall',to:'entry',minWidth:125,allowUnknown:true}),null);
});
