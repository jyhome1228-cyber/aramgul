// S05/S06: experimental staged integration; a spacing provider must be supplied explicitly.
(()=>{"use strict";
const overlaps=(a,b)=>a.start<b.end&&b.start<a.end;
function mapped(text,edits){
 let output="",pos=0;const segments=[];
 for(const e of edits.slice().sort((a,b)=>a.start-b.start)){
 if(!Number.isInteger(e.start)||!Number.isInteger(e.end)||e.start<pos||e.end<=e.start||e.end>text.length||e.original!==text.slice(e.start,e.end)||typeof e.replacement!=="string")throw Error("Invalid stage edit");
 if(pos<e.start){segments.push({from:pos,to:e.start,start:output.length,end:output.length+e.start-pos,changed:false});output+=text.slice(pos,e.start)}
 segments.push({from:e.start,to:e.end,start:output.length,end:output.length+e.replacement.length,changed:true});output+=e.replacement;pos=e.end;
 }
 if(pos<text.length){segments.push({from:pos,to:text.length,start:output.length,end:output.length+text.length-pos,changed:false});output+=text.slice(pos)}
 return {output,segments};
}
function project(map,start,end){
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>map.output.length)return null;
 const hits=map.segments.filter(s=>s.start<end&&s.end>start);
 if(!hits.length||hits.some(s=>s.changed))return null;
 const first=hits[0],last=hits.at(-1);
 return {start:first.from+start-first.start,end:last.from+end-last.start};
}
async function check(text,options={},providers={}){
 const core=globalThis.AramV2Core,adapter=globalThis.AramKiwiSpacing,local=providers.local||globalThis.AramV2Checker?.checkText;
 if(!core||!local)throw Error("Local checker unavailable");
 const ctx=core.prepare(text,options);
 const base=local(text,options);
 if(typeof providers.space!=="function"||!adapter)return {...base,hybrid_status:"local-only"};
 let proposed;try{proposed=await adapter.inspect(text,providers.space,options)}catch{return {...base,hybrid_status:"provider-failed"}}
 // Model results are review-only; existing rule corrections have priority.
 const spacing=proposed.edits.filter(e=>!ctx.protectedAt(e.start,e.end)&&!base.edits.some(x=>overlaps(e,x)));
 const intermediate=mapped(text,spacing);
 const stage=local(intermediate.output,options);
 const suggestions=[];
 for(const e of spacing)suggestions.push({start:e.start,end:e.end,text:e.original,alternative:e.replacement,category:"형태소 띄어쓰기 검토",reason:e.reason,confidence:"review",confidence_tier:"contextual",sourceId:e.sourceId});
 const review=[...stage.edits.map(e=>({...e,text:e.original,alternative:e.replacement,category:"후속 맞춤법 검토"})),...(stage.criterion_review?.items||[]),...(globalThis.AramColloquial?.collect(core.prepare(intermediate.output,options),[])||[])];
 for(const e of review){const span=project(intermediate,e.start,e.end);if(!span||ctx.protectedAt(span.start,span.end)||base.edits.some(x=>overlaps(x,span)))continue;const original=text.slice(span.start,span.end);if(original!==intermediate.output.slice(e.start,e.end))continue;suggestions.push({...e,...span,text:original,confidence:"review",confidence_tier:"contextual"});}
 const seen=new Set(),items=[];for(const e of [...(base.criterion_review?.items||[]),...suggestions]){const key=[e.start,e.end,e.alternative||"",e.category].join("|");if(seen.has(key))continue;seen.add(key);items.push(e)}
 items.sort((a,b)=>a.start-b.start||a.end-b.end);
 return {...base,criterion_review:{items},hybrid_status:"experimental-review",spacing_preview:intermediate.output,spacing_rejected:proposed.rejected.length,confidence_summary:{rule:base.edits.length,contextual:items.filter(x=>x.confidence_tier!=="style").length,style:items.filter(x=>x.confidence_tier==="style").length}};
}
globalThis.AramHybridChecker={check,mapped,project};
})();