(()=>{"use strict";
// Baseline spacing rules. No dictionary download or inspection-mode dependency.
const subjects=["내가","네가","제가","누가"];
const pronouns=["너를","나를","저를","우리를","너희를","저희를","그를","그녀를","당신을","이것을","그것을","저것을","누구를","무엇을","너에게","나에게","저에게","우리에게","당신에게","그에게","너한테","나한테","저한테"];
const adverbs=["왜","언제","어떻게","어디서","지금","정말","아까","방금"];
const terminal="왜|언제|어떻게|어디서|지금|뭐|무엇을|누구를|가야|해야|봤어|봤어요|했어|했어요|먹어|먹었어|좋아해|좋아해요|알아|몰라|가니|가냐|하는데|하는지|말해|말했어|만나|만났어";
const split="내[ \\t]+가|네[ \\t]+가|제[ \\t]+가|누[ \\t]+가";
const objects=pronouns.sort((a,b)=>b.length-a.length).join("|");
function collect(ctx){const edits=[];function scan(re,make,reason){for(const m of ctx.text.matchAll(re)){const start=m.index,end=start+m[0].length;if(ctx.wordChar(ctx.text[start-1])||ctx.wordChar(ctx.text[end])||ctx.protectedAt(start,end))continue;const replacement=make(m);if(replacement===m[0]||replacement.replace(/[ \t]/g,"")!==m[0].replace(/[ \t]/g,""))continue;edits.push({start,end,original:m[0],replacement,category:"spacing",reason,sourceId:"basic-spacing"})}}
// Explicit object + contracted subject; both attached and displaced whitespace.
scan(new RegExp("("+objects+")([ \\t]*)("+subjects.join("|")+"|"+split+")(?=[ \\t]+(?:"+terminal+")(?![가-힣])|[?!.,;:]|$)","gu"),m=>m[1]+" "+m[3].replace(/[ \t]/g,""),"목적어와 주어는 서로 띄어 쓰고, 대명사와 주격 조사는 붙여 씁니다.");
// Standalone subject fragments only when followed by a recognized grammatical continuation.
scan(new RegExp("("+split+")(?=[ \\t]+(?:"+terminal+")(?![가-힣])|[?!.,;:]|$)","gu"),m=>m[1].replace(/[ \t]/g,""),"대명사와 주격 조사는 붙여 씁니다.");
scan(new RegExp("("+adverbs.join("|")+")([ \\t]*)("+subjects.join("|")+"|"+split+")(?=[ \\t]+(?:"+terminal+")(?![가-힣])|[?!.,;:]|$)","gu"),m=>m[1]+" "+m[3].replace(/[ \t]/g,""),"부사와 주어는 띄어 쓰고, 대명사와 조사는 붙여 씁니다.");
return edits}
globalThis.AramBasicSpacing={collect};})();