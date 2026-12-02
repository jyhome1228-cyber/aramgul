import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const scope=vm.createContext({});
const modules=['local-rules.js','v2/core.js','v2/orthography.js','v2/spacing.js','v2/review.js','v2/lexicon.js','v2/hangul.js','v2/inflection.js','v2/compound.js','v2/morphology.js','v2/segmentation.js','v2/typo.js','v2/split-word.js','v2/dependent.js','v2/auxiliary.js','v2/particle.js','v2/context.js','v2/safety.js','v2/boundary.js','v2/sentence-spacing.js','v2/pipeline.js'];
for(const p of modules)vm.runInContext(read('lib/rules/'+p),scope,{filename:p});
for(const p of ['seed-01.json','seed-02.json'])scope.AramV2Lexicon.load(JSON.parse(read('data/lexicon/'+p)));
const cases=JSON.parse(read('data/qa/v19-cases.json')).cases;
const groups={}, failures=[];
for(const c of cases){const g=groups[c.group]??={total:0,passed:0};g.total++;try{const r=scope.AramV2Checker.checkText(c.text,c.options);const review=r.criterion_review.items;const pass=r.revised===c.expected&&(!c.alternative||review.some(x=>x.alternative===c.alternative));if(pass)g.passed++;else failures.push({id:c.id,group:c.group,text:c.text,expected:c.expected,actual:r.revised,expectedAlternative:c.alternative,alternatives:review.map(e=>e.alternative)})}catch(e){failures.push({id:c.id,group:c.group,text:c.text,error:String(e.message||e)})}}
const report={engine:scope.AramV2Checker.version,total:cases.length,passed:cases.length-failures.length,groups,failures};
console.log(JSON.stringify(report,null,2));if(failures.length)process.exitCode=1;
