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
const candidates=[];for(const r of data.rules)occurrences(r.from,(start,end)=>candidates.push({start,end,original:text.slice(start,end),replacement:r.to,reason:r.reason,category:r.category}),nounRules.has(r.from));
candidates.sort((a,b)=>a.start-b.start||b.end-a.end);const edits=[];let pos=0,revised="";for(const e of candidates){if(e.start<pos)continue;revised+=text.slice(pos,e.start)+e.replacement;pos=e.end;edits.push(e)}revised+=text.slice(pos);
const items=[];if(criterion==="academic")for(const [word,category,reason] of reviewRules)occurrences(word,(start,end)=>items.push({text:word,category,reason,start,end}));if(criterion==="document")for(const [word,alt] of documentRules)occurrences(word,(start,end)=>items.push({text:word,category:"문서 표현",reason:"문맥에 따라 ‘"+alt+"’로 쉽게 쓸 수 있습니다. 오류는 아닙니다.",start,end}));
return {revised,edits,criterion_review:{items},engine:"aram-local",engine_version:data.version,rule_count:data.rules.length,engine_warning:"아람글 자체 등록 규칙 기반 검사입니다. 형태소 분석 및 문맥 전체 검사는 포함되지 않으며 미검출 오류가 있을 수 있습니다."}}
globalThis.AramLocalChecker={checkText,ruleCount:data.rules.length,version:data.version};})();