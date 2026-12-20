const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto;
const mock=()=>({innerHTML:"",textContent:"",style:{},classList:{toggle(){},remove(){},add(){}},setAttribute(){},addEventListener(){},querySelectorAll(){return[]}});let els={};let context=vm.createContext({console,Math,Date,crypto,structuredClone,setTimeout,clearTimeout,document:{querySelector:s=>els[s]??=mock(),body:mock()},window:{scrollTo(){}},navigator:{},indexedDB:{open(){return {}}},confirm:()=>true});
vm.runInContext(fs.readFileSync('games.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),context);
const run=code=>vm.runInContext(code,context);
run('state=defaultState();drawBoard=()=>{};render=()=>{};sound=()=>{};save=()=>Promise.resolve();');
let result=run(`(()=>{let types=new Set();for(let g of GAMES){for(let level=1;level<=5;level++){p().levels[g.area]=level;p().auto[g.area]=false;start(g);let q=round.q;types.add(q.type);if(q.type==='choice'){let wrongIndex=q.options.findIndex(x=>x!==q.correct);handleGame('choice',wrongIndex);if(round.errors!==1)throw Error(g.name+' wrong');handleGame('choice',q.options.indexOf(q.correct))}
else if(q.type==='search')q.targets.forEach(i=>handleGame('search',i));
else if(q.type==='pair'){}else if(q.type==='pairs'){for(let x of new Set(q.items))q.items.flatMap((s,i)=>s===x?[i]:[]).forEach(i=>handleGame('pair',i))}
else if(q.type==='recall'){round.recallStage='answer';recallTarget(q).forEach(x=>handleGame('recall',q.options.indexOf(x)))}
else if(q.type==='order')q.answer.forEach(id=>handleGame('order',q.items.findIndex(x=>x.id===id)));
else if(q.type==='trace'){if(!q.pts.length)throw Error('trace');continue}
if(!round.done)throw Error('not completed '+g.name+' '+level);}}
return {types:[...types],history:p().history.length}})()`);
assert.equal(result.history,520);assert.equal(result.types.length,6);
run('state=defaultState();let g=GAMES[0];for(let i=0;i<3;i++){start(g);round.q.targets.forEach(j=>handleGame("search",j))}');
assert.equal(run('p().levels[0]'),2);assert.equal(run('p().levels[1]'),1);
run('for(let i=0;i<3;i++){start(g);round.errors=3;complete()}');assert.equal(run('p().levels[0]'),1);
assert.equal(run('validBackup(JSON.parse(JSON.stringify(state)))'),true);assert.equal(run('validBackup({})'),false);
console.log('OK: 520 partidas solucionadas (5 mecanismos), 80 traçados/níveis validados estruturalmente, adaptação ascendente/descendente independente e validação de backup.');
