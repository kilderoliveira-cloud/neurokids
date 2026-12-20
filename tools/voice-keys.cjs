const fs=require('fs'),vm=require('vm'),{GAMES}=require('../games.js');
const app=fs.readFileSync('app.js','utf8'),ctx=vm.createContext({window:{}});vm.runInContext(app.slice(app.indexOf('const spokenSymbols'),app.indexOf('function voiceWav')),ctx);
const key=vm.runInContext('voiceKey',ctx),words=vm.runInContext('voiceWords',ctx),gameSpeech=vm.runInContext('gameSpeech',ctx);
const counts=new Map(),tokens=new Set();
function add(t,full=true){if(!t)return;let k=key(t);for(const w of words(k))tokens.add(w);if(full&&k.length<=125)counts.set(k,(counts.get(k)||0)+1)}
for(const g of GAMES)for(let l=1;l<=5;l++)for(let i=0;i<150;i++){const q=g.make(l);add(q.prompt);add(gameSpeech(q,'answer'));if(q.audio)add(q.audio);if(q.audioSequence){for(const word of q.sequence)add(word,false);add(gameSpeech(q,'show'),false)}}
for(const x of ['Olá, explorador!','Você conseguiu!','Veja mais uma vez. Você pode tentar de outro jeito!','Toque nos pontos na ordem numérica.','Ouça a sequência.']){add(x);counts.set(key(x),10000)}
for(let i=0;i<=100;i++)tokens.add(String(i));for(const c of 'abcdefghijklmnopqrstuvwxyz')tokens.add(c);
const phrases=[...counts].filter(([k,n])=>n>=18).sort((a,b)=>b[1]-a[1]).slice(0,160).map(([k])=>k);const all=[...new Set([...phrases,...tokens])].sort();console.log(JSON.stringify(all));
