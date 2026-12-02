(()=>{"use strict";
const data=globalThis.AramLocalRules;if(!data||!Array.isArray(data.rules))throw Error("교정 규칙을 불러오지 못했습니다.");
const wordChar=c=>/[\p{L}\p{N}\p{M}_]/u.test(c||"");
const nounRules=new Set(["역활","몇일","갯수","댓가","눈꼽","귀뜸","설레임","곱배기","뒤치닥거리","쌍동이","개구장이"]);
const reviewRules=[["놀랍게도","주관적 표현","평가의 근거를 확인해 주세요."],["안타깝게도","주관적 표현","평가의 근거를 확인해 주세요."],["개인적으로","주관적 표현","연구자의 견해와 결과를 구분해 주세요."],["당연히","단정적 표현","근거를 확인해 주세요."],["무조건","단정적 표현","적용 조건과 범위를 확인해 주세요."],["되어졌다","피동 표현","불필요한 피동인지 검토해 주세요."],["보여진다","피동 표현","문맥상 적절한지 확인해 주세요."],["인과관계가 확실하다","인과관계","연구 설계가 인과관계를 뒷받침하는지 검토해 주세요."],["모든 사람은","일반화 범위","표본과 모집단의 범위를 확인해 주세요."]];
const documentRules=[["금번","이번"],["금일","오늘"],["명일","내일"],["익일","다음 날"],["차주","다음 주"],["상기 내용","위 내용"],["하기 내용","아래 내용"],["유선상으로","전화로"],["소정의 양식","정해진 양식"]];
function checkText(text,{criterion="basic",protected_terms=[]}={}){
if(typeof text!=="string"||!text.trim()||text.length>5000||!/[가-힣]/u.test(text))throw Error("한글이 포함된 5,000자 이내 문장을 입력해 주세요.");
const ranges=[];const add=(s,e)=>ranges.push([s,e]);for(const m of text.matchAll(/https?:\/\/[^\s]+|www\.[^\s]+|[^\s@]+@[^\s@]+\.[^\s@]+|\x60[^\x60]*\x60|“[^”]*”|‘[^’]*’|"[^"\n]*"/gu))add(m.index,m.index+m[0].length);
for(const t of (Array.isArray(protected_terms)?protected_terms:[]).slice(0,50)){if(typeof t!=="string"||!t.trim()||t.length>100)continue;for(let i=text.indexOf(t);i>=0;i=text.indexOf(t,i+t.length))add(i,i+t.length)}
if(criterion==="academic"){const ref=text.match(/(?:^|\n)\s*(?:참고문헌|References)\s*(?:\n|$)/i);if(ref)add(ref.index,text.length);for(const m of text.matchAll(/\[\d+(?:[–,\-]\d+)*\]/gu))add(m.index,m.index+m[0].length)}
const protectedAt=(a,b)=>ranges.some(([s,e])=>a<e&&b>s);
function occurrences(s,fn,particles=false){for(let i=text.indexOf(s);i>=0;i=text.indexOf(s,i+s.length)){const e=i+s.length;if(wordChar(text[i-1])||protectedAt(i,e))continue;if(wordChar(text[e])){if(!particles||! /^(?:으로|에서|에게|까지|부터|처럼|보다|라도|만큼|은|는|이|가|을|를|에|의|도|만|과|와|로)(?![\p{L}\p{N}\p{M}_])/u.test(text.slice(e)))continue;}fn(i,e)}}
const candidates=[];for(const r of data.rules)occurrences(r.from,(start,end)=>candidates.push({start,end,original:text.slice(start,end),replacement:r.to,reason:r.reason,category:r.category,sourceId:r.sourceId||null}),nounRules.has(r.from));

// E03: restricted, explicit inflected stems; no arbitrary Korean token segmentation.
const stems="할|갈|올|볼|쓸|읽을|먹을|들을|만들|찾을|배울|설명할|확인할|선택할|비교할|수정할|이용할|참여할|기다릴|이해할|분석할|해결할|준비할|제출할|기록할|사용할|작성할|검토할|진행할|변경할|완료할|공유할|전달할|신청할|구매할|받을|보낼|알|살|낼|열|닫을|찍을|그릴|수영할|운전할|요리할";
const positive="있습니다|있습니까|있어요|있었다|있었어요|있었습니다|있겠어요|있겠다|있을까요|있을까|있으면|있어서|있지만|있으니|있어도|있고|있는|있다|있어|있을";
const negative="없습니다|없습니까|없어요|없었다|없었어요|없었습니다|없겠어요|없겠다|없을까요|없을까|없으면|없어서|없지만|없으니|없어도|없고|없는|없다|없어|없을";
const uncertain="같습니다|같아요|같았다|같았어요|같겠어요|같으면|같아서|같지만|같고|같다|같아|같은";
const future=stems+"|좋을|나쁠|쉬울|어려울|빠를|느릴|맞을|틀릴|필요할|가능할|충분할|부족할|비슷할|다를|편할|불편할|늦을|도착할|성공할|실패할|변경될|완료될|늘어날|줄어들|이어질";
const nominal="것|뿐|만큼|때|줄|리";
function pattern(re,make,reason){for(const m of text.matchAll(re)){const start=m.index,end=start+m[0].length;if(wordChar(text[start-1])||wordChar(text[end])||protectedAt(start,end))continue;const replacement=make(m);if(replacement===m[0])continue;candidates.push({start,end,original:m[0],replacement,reason,category:"spacing",sourceId:"E03-pattern"})}}
pattern(new RegExp("("+stems+")([ \\t]*)수([ \\t]*)("+positive+"|"+negative+")","gu"),m=>m[1]+" 수 "+m[4],"가능성의 의존 명사 ‘수’는 앞말과 띄어 쓰고 뒤 용언도 띄어 씁니다.");
pattern(new RegExp("("+future+")([ \\t]*)것([ \\t]*)("+uncertain+")","gu"),m=>m[1]+" 것 "+m[4],"추측을 나타내는 ‘것 같다’는 각 단어를 띄어 씁니다.");
pattern(new RegExp("("+stems+")([ \\t]*)뿐(이다|입니다|이었다|이지만|이고|이라는|이므로)","gu"),m=>m[1]+" 뿐"+m[3],"관형어 뒤 의존 명사 ‘뿐’은 띄어 씁니다.");
pattern(new RegExp("("+stems+")([ \\t]*)줄([ \\t]*)(안다|압니다|알아요|알았다|알고|모른다|모릅니다|몰라요|몰랐다|모르고)","gu"),m=>m[1]+" 줄 "+m[4],"능력이나 방법을 나타내는 의존 명사 ‘줄’은 띄어 씁니다.");
pattern(new RegExp("("+stems+")([ \\t]*)리([ \\t]*)(없다|없습니다|없어요|없었다|없겠지|없을|없는|없고)","gu"),m=>m[1]+" 리 "+m[4],"가능성을 나타내는 의존 명사 ‘리’는 띄어 씁니다.");
// Keep bare ambiguous forms (e.g. 할때 as a name, 할만큼, auxiliary verb variants) out of automatic patterns.

candidates.sort((a,b)=>a.start-b.start||b.end-a.end);const edits=[];let pos=0,revised="";for(const e of candidates){if(e.start<pos)continue;revised+=text.slice(pos,e.start)+e.replacement;pos=e.end;edits.push(e)}revised+=text.slice(pos);
const items=[];if(criterion==="academic")for(const [word,category,reason] of reviewRules)occurrences(word,(start,end)=>items.push({text:word,category,reason,start,end}));if(criterion==="document")for(const [word,alt] of documentRules)occurrences(word,(start,end)=>items.push({text:word,category:"문서 표현",reason:"문맥에 따라 ‘"+alt+"’로 쉽게 쓸 수 있습니다. 오류는 아닙니다.",start,end}));
return {revised,edits,criterion_review:{items},engine:"aram-local",engine_version:data.version,rule_count:data.rules.length,engine_warning:"아람글 자체 등록 규칙 기반 검사입니다. 형태소 분석 및 문맥 전체 검사는 포함되지 않으며 미검출 오류가 있을 수 있습니다."}}
globalThis.AramLocalChecker={checkText,ruleCount:data.rules.length,version:data.version};})();