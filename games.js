/* Original, parameterized cognitive-play activities. No clinical scores. */
const AREAS=[
 ["Foco e Concentração","Floresta da Concentração","🎯","#deecd9","Atenção seletiva e sustentada"],
 ["Memória e Atenção","Ilha das Memórias","🦉","#e8e0f5","Memória visual, auditiva e de trabalho"],
 ["Raciocínio Lógico","Castelo da Lógica","🧩","#f8e7c9","Padrões e solução de problemas"],
 ["Funções Executivas","Cidade das Estratégias","🚦","#dce9f6","Planejamento, inibição e flexibilidade"],
 ["Orientação Espacial","Universo das Direções","🧭","#d9eeeb","Posição, direção e trajetos"],
 ["Percepção Visual","Jardim das Descobertas","🔎","#f2e0ed","Discriminação de detalhes e formas"],
 ["Coordenação Motora","Oficina dos Movimentos","🎨","#f8dfd2","Precisão e coordenação olho-mão"],
 ["Matemática e Números","Reino dos Números","🔢","#f4edc9","Número, quantidade e operações"]
];
const animals=["🐶","🐱","🐰","🐸","🐼","🦊","🐻","🐯","🐵","🐢","🐙","🦋"], fruits=["🍎","🍐","🍌","🍇","🍓","🍉","🍊","🍍"], shapes=["●","▲","■","◆","★","♥","⬟","✚"], colors=["🔴","🔵","🟡","🟢","🟣","🟠"], objects=["🚗","🚌","🚲","🚂","✈️","🚢","🚀","🚁"], signs=["↑","↓","←","→","↗","↘","↙","↖"], letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), nums=Array.from({length:30},(_,i)=>String(i));
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=rand(i+1);[b[i],b[j]]=[b[j],b[i]]}return b},sample=(a,n)=>shuffle(a).slice(0,n),unique=a=>[...new Set(a)],repeat=(x,n)=>Array(n).fill(x);
const C=(prompt,stim,correct,others,hint="Observe o exemplo e tente novamente.")=>({type:"choice",prompt,stim:String(stim),options:shuffle(unique([String(correct),...others.map(String)])),correct:String(correct),hint});
const S=(prompt,items,targets,stim="",hint="Procure um item por vez.")=>({type:"search",prompt,stim,items,targets,hint});
const O=(prompt,answer,stim="",hint="Pense no primeiro passo.")=>({type:"order",prompt,stim,items:shuffle(answer.map((v,i)=>({v:String(v),id:i}))),answer:answer.map((_,i)=>i),hint});
const R=(prompt,sequence,pool,style="sequence",hint="Observe com calma; depois reproduza.")=>({type:"recall",prompt,sequence:sequence.map(String),options:unique(pool.map(String)),style,hint});
const L=Array.from({length:8},()=>[]);
function add(a,name,desc,make){L[a].push({id:a+"-"+L[a].length,area:a,name,desc,make})}
function search(pool,l,verb="Encontre todos os",target=pick(pool)){let n=6+2*l, items=Array.from({length:n},()=>pick(pool.filter(x=>x!==target))),k=2+Math.floor(l/2);sample(Array.from({length:n},(_,i)=>i),k).forEach(i=>items[i]=target);return S(verb+" "+target,items,items.flatMap((v,i)=>v===target?[i]:[]),target)}
function odd(pool,l){let a=pick(pool),b=pick(pool.filter(x=>x!==a)),items=repeat(a,3+l),i=rand(items.length);items[i]=b;return S("Qual é diferente?",items,[i])}
function seq(pool,l,kind="alternate"){let p=sample(pool,kind==="triple"?3:2),pattern=kind==="double"?[p[0],p[0],p[1]]:p,n=3+l;return C("Qual vem depois?",Array.from({length:n},(_,i)=>pattern[i%pattern.length]).join("  ")+"  ?",pattern[n%pattern.length],sample(pool.filter(x=>x!==pattern[n%pattern.length]),3))}
function countChoice(n,l,prompt,stim){return C(prompt,stim,n,unique([Math.max(0,n-1),n+1,n+2,Math.max(0,n-2)]).filter(x=>x!==n).slice(0,Math.min(3,l+1)))}
function recall(pool,l,style="sequence"){let n=Math.min(pool.length,2+l),s=sample(pool,n);return R(style==="reverse"?"Memorize e repita de trás para frente.":style==="recognize"?"Observe as figuras. Depois reconheça as que viu.":"Observe e memorize a sequência.",s,sample(pool.filter(x=>!s.includes(x)),Math.min(3,l+1)).concat(s),style)}
function pair(pool,l){let p=sample(pool,Math.min(7,l+2));return{type:"pairs",prompt:"Encontre os pares!",items:shuffle([...p,...p]),hint:"Vire duas cartas e lembre onde cada figura está."}}
function orderNums(l,desc=false){let a=sample(nums.slice(1,8+l*3),3+l).sort((a,b)=>+a-+b);return O(desc?"Do maior para o menor.":"Do menor para o maior.",desc?a.reverse():a)}
function gridPosition(l,kind){let size=l<3?3:4,n=size*size,pos=rand(n),cells=Array.from({length:n},(_,i)=>i===pos?"⭐":"▫️");if(kind==="remember")return R("Memorize a posição da estrela.",cells.map((x,i)=>i===pos?String(i+1):"").filter(Boolean),Array.from({length:n},(_,i)=>String(i+1)),"position");let row=Math.floor(pos/size),col=pos%size;let dest=kind==="right"?row*size+Math.min(size-1,col+1):kind==="left"?row*size+Math.max(0,col-1):kind==="up"?Math.max(0,row-1)*size+col:kind==="down"?Math.min(size-1,row+1)*size+col:pos;let word={right:"à direita",left:"à esquerda",up:"acima",down:"abaixo",same:"na mesma posição"}[kind]; if(dest===pos&&kind!=="same")return gridPosition(l,kind);return {...S("Toque no quadrado "+word+" da estrela.",cells,[dest]),cols:size}}
function trace(kind,l){let pts; const n=3+l;
if(kind==="line")pts=[[.12,.5],[.88,.5]];
else if(kind==="vertical")pts=[[.5,.12],[.5,.88]];
else if(kind==="diagonal")pts=[[.12,.85],[.88,.15]];
else if(kind==="circle")pts=Array.from({length:25},(_,i)=>[.5+.32*Math.cos(i*Math.PI/12),.5+.35*Math.sin(i*Math.PI/12)]);
else if(kind==="square")pts=[[.2,.2],[.8,.2],[.8,.8],[.2,.8],[.2,.2]];
else if(kind==="triangle")pts=[[.5,.12],[.87,.85],[.13,.85],[.5,.12]];
else if(kind==="wave")pts=Array.from({length:25},(_,i)=>[.08+i*.84/24,.5+.22*Math.sin(i*Math.PI/6)]);
else if(kind==="spiral")pts=Array.from({length:36},(_,i)=>[.5+(i/35)*.37*Math.cos(i*.45),.5+(i/35)*.4*Math.sin(i*.45)]);
else if(kind==="stairs")pts=Array.from({length:9},(_,i)=>[.12+Math.ceil(i/2)*.18,.85-Math.floor(i/2)*.18]);
else if(kind==="arch")pts=Array.from({length:21},(_,i)=>[.12+.76*i/20,.8-.6*Math.sin(i*Math.PI/20)]);
else if(kind==="heart")pts=Array.from({length:41},(_,i)=>{let t=i*2*Math.PI/40;return[.5+.023*16*Math.sin(t)**3,.43-.026*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]});
else if(kind==="cross")pts=[[.15,.5],[.85,.5],[.5,.5],[.5,.13],[.5,.87]];
else if(kind==="dots")pts=Array.from({length:n},(_,i)=>[.12+i*.76/(n-1),i%2?.7:.3]);
else if(kind==="letter")pts=[[.15,.85],[.5,.13],[.85,.85],[.68,.5],[.32,.5]];
else pts=Array.from({length:n+1},(_,i)=>[.08+.84*i/n,i%2?.8:.2]);
return{type:"trace",prompt:kind==="dots"?"Ligue os pontos na ordem.":"Siga o caminho com o dedo.",pts,style:kind,tolerance:Math.max(18,36-l*3),hint:"Comece no ponto verde. Vá devagar; você também pode tocar nos pontos."}}
const configs=[
[
["Caça aos animais","Identificar um alvo entre distratores",l=>search(animals,l)],
["Caça às letras","Distinguir caracteres",l=>search(letters,l)],
["Caça aos números","Selecionar símbolos numéricos",l=>search(nums.slice(0,10+l),l)],
["Formas escondidas","Localizar formas",l=>search(shapes,l)],
["Qual está diferente?","Detectar um intruso",l=>odd(animals,l)],
["Apenas as frutas","Selecionar uma categoria",l=>{let t=sample(fruits,2+l),items=shuffle(t.concat(sample(animals,4+l)));return S("Toque em todas as frutas.",items,items.flatMap((x,i)=>fruits.includes(x)?[i]:[]))}],
["Duplo alvo","Alternar entre dois alvos",l=>{let t=sample(shapes,2),items=shuffle([...t,...t,...sample(shapes.filter(x=>!t.includes(x)),2+l)]);return S("Encontre "+t.join(" e "),items,items.flatMap((x,i)=>t.includes(x)?[i]:[]))}],
["Atenção aos sinais","Selecionar direção específica",l=>search(signs,l)],
["Letras parecidas","Discriminar letras próximas",l=>search(["b","d","p","q","a","o"],l)],
["Ignore a cor","Selecionar pela forma",l=>{let a=sample(shapes,3),items=shuffle([...repeat("🔴"+a[0],2),...repeat("🔵"+a[0],2),...a.slice(1).flatMap(x=>["🔴"+x,"🔵"+x])]);return S("Encontre a forma "+a[0]+", de qualquer cor.",items,items.flatMap((x,i)=>x.includes(a[0])?[i]:[]))}],
["Busque a combinação","Atentar a dois atributos",l=>{let p=sample(animals,3),items=shuffle(p.flatMap(a=>["⭐"+a,"🌙"+a]).concat("⭐"+p[0]));return S("Toque apenas em ⭐"+p[0],items,items.flatMap((x,i)=>x==="⭐"+p[0]?[i]:[]))}],
["Escuta atenta","Reconhecer palavra narrada",l=>{let p=sample(["gato","bola","casa","lua","sol","pato","flor"],3+Math.min(l,3)),a=pick(p);return {...C("Ouça a palavra e escolha.","🔊",a,p.filter(x=>x!==a)),audio:a}}],
["Contagem de alvos","Contar um estímulo específico",l=>{let n=2+l,arr=shuffle(repeat("🐝",n).concat(repeat("🦋",4+l)));return countChoice(n,l,"Quantas abelhas você vê?",arr.join(" "))}],
["Sem distração","Selecionar somente o alvo visual",l=>search(["☆","★","✩","✦","✧"],l)],
["Atenção à ordem","Encontrar o primeiro símbolo pedido",l=>{let p=sample(animals,3+l);return S("Toque no primeiro "+p[0]+" da fila.",[...p,...p],[0])}]
],
[
["Pares de animais","Memória espacial de cartas",l=>pair(animals,l)],
["Sequência de cores","Memória sequencial visual",l=>recall(colors,l)],
["Sequência de números","Memória de dígitos",l=>recall(nums.slice(0,10),l)],
["Sequência de sons","Memória auditiva de palavras",l=>({...recall(["sol","lua","flor","casa","bola","gato","pato"],l),audioSequence:true})],
["Encontre o que viu","Reconhecimento visual",l=>recall(animals,l,"recognize")],
["Ordem inversa","Manipulação da memória de trabalho",l=>recall(shapes,l,"reverse")],
["Qual desapareceu?","Memória por ausência",l=>{let s=sample(fruits,3+l),missing=pick(s);return {...R("Observe as frutas: uma vai desaparecer.",s,[missing,...sample(fruits.filter(x=>x!==missing),3)],"missing"),missing}}],
["O que mudou?","Memória de posição",l=>{let s=sample(animals,3+l),j=rand(s.length),a=pick(animals.filter(x=>!s.includes(x)));return {...R("Observe. Um animal será trocado.",s,[a,...sample(s,3)],"changed"),changed:a,after:s.map((x,i)=>i===j?a:x)}}],
["Local da estrela","Memória de posição em grade",l=>gridPosition(l,"remember")],
["Pares de figuras","Memória visual de formas",l=>pair(shapes,l)],
["Pares numéricos","Memória simbólica",l=>pair(nums.slice(0,12),l)],
["Último da fila","Retenção do último item",l=>({...recall(animals,l),style:"last",prompt:"Memorize o último animal da fila."})],
["Primeiro da fila","Retenção do primeiro item",l=>({...recall(fruits,l),style:"first",prompt:"Memorize a primeira fruta da fila."})],
["Instruções em etapas","Reter ações ordenadas",l=>recall(["👏","👋","👍","🙌","🤫","🤝","✌️"],l)],
["Memória de história","Reter conteúdo verbal",l=>{let p=sample(["pato","gato","sapo","urso","coelho","raposa"],2+l),a=p[0];return {...R("Ouça ou leia a pequena história.",["O "+a+" passeou com "+p.slice(1).join(", ")+"."],[a,...sample(p.filter(x=>x!==a),3)],"story"),missing:a,audioSequence:true}}]
],
[
["Padrão alternado","Identificar alternância",l=>seq(colors,l)],
["Padrão de três","Identificar ciclos",l=>seq(shapes,l,"triple")],
["Padrão duplo","Reconhecer repetição AAB",l=>seq(animals,l,"double")],
["Número que vem depois","Sequência aritmética",l=>{let k=1+rand(l+1),a=1+rand(5),n=3+l;return countChoice(a+k*n,l,"Continue a sequência.",Array.from({length:n},(_,i)=>a+i*k).join("  ")+"  ?")}],
["Qual não pertence?","Classificar categorias",l=>{let items=shuffle(sample(fruits,3+l).concat(pick(objects)));return S("Qual não é uma fruta?",items,items.flatMap((a,i)=>objects.includes(a)?[i]:[]))}],
["Antes e depois","Ordenar etapas de processo",l=>O("Organize: plantar uma semente.",["Preparar a terra","Plantar a semente","Regar","Ver brotar"])],
["Associação funcional","Relacionar objeto e uso",l=>{let x=pick([["Escova","Escovar os dentes"],["Chave","Abrir a porta"],["Lápis","Desenhar"],["Guarda-chuva","Proteger da chuva"]]);return C("Para que serve?",x[0],x[1],["Cozinhar","Dormir","Estacionar"])}],
["Causa e efeito","Inferir resultado",l=>{let x=pick([["Choveu muito.","Chão molhado"],["O gelo derreteu.","Água"],["A luz apagou.","Escuro"]]);return C("O que acontece?",x[0],x[1],["Nasce uma árvore","Começa um desenho","Surge uma bicicleta"])}],
["Do menor ao maior","Ordenação crescente",l=>orderNums(l)],
["Do maior ao menor","Ordenação decrescente",l=>orderNums(l,true)],
["Descubra a regra","Inferir regra numérica",l=>{let a=1+rand(4),k=2+rand(l+1);return countChoice(a+3*k,l,"Qual completa a regra?",[a,a+k,a+2*k,"?"].join(" → "))}],
["Matriz de padrões","Completar matriz",l=>{let p=sample(shapes,3);return C("Complete a segunda linha.",p.join(" ")+"\n"+p.slice(0,2).join(" ")+" ?",p[2],sample(shapes.filter(x=>x!==p[2]),3))}],
["Analogia","Relação entre conceitos",l=>{let x=pick([["🐦 : céu :: 🐟 : ?","água"],["👟 : pé :: 🧤 : ?","mão"],["☀️ : dia :: 🌙 : ?","noite"]]);return C("Qual completa a relação?",x[0],x[1],["árvore","mesa","rua"])}],
["Sudoku de figuras","Completar linha sem repetir",l=>{let p=sample(shapes,3+Math.min(l,2)),a=pick(p);return C("Falta uma forma. Não pode repetir.",shuffle(p.filter(x=>x!==a)).join(" ")+" ?",a,p.filter(x=>x!==a))}],
["Pares que combinam","Relacionar quantidades iguais",l=>{let n=2+rand(l+3),a="●".repeat(n);return C("Qual grupo tem a mesma quantidade?",a,"★".repeat(n),[n-1,n+1,n+2].map(x=>"★".repeat(x)))}]
],
[
["Semáforo","Inibir resposta no sinal vermelho",l=>{let s=shuffle([...repeat("🟢✓",3+l),...repeat("🔴✕",3+l)]);return S("Toque no sinal ✓ (siga). Ignore o sinal ✕ (pare).",s,s.flatMap((x,i)=>x==="🟢✓"?[i]:[]))}],
["Jogo do contrário","Responder com regra inversa",l=>{let a=pick(["↑","↓","←","→"]);return C("Escolha a direção contrária.",a,{"↑":"↓","↓":"↑","←":"→","→":"←"}[a],signs.slice(0,4))}],
["Troca de regra","Alternar critério",l=>{let p=sample(shapes,3),c=sample(colors,2),items=shuffle(p.flatMap(x=>c.map(y=>y+" "+x)));let is=rand(2),t=is?p[0]:c[0];return S("Agora escolha pela "+(is?"forma ":"cor ")+t,items,items.flatMap((x,i)=>x.includes(t)?[i]:[]))}],
["Organize a mochila","Selecionar itens para um objetivo",l=>{let a=["📚","✏️","📒","🖍️"],b=["🍳","🛋️","🚗","🧹"],items=shuffle([...a,...b]);return S("Escolha materiais escolares.",items,items.flatMap((x,i)=>a.includes(x)?[i]:[]))}],
["Hora de dormir","Planejamento de rotina",l=>O("Organize a rotina de dormir.",["Vestir pijama","Escovar dentes","Deitar na cama","Apagar a luz"])],
["Lavar as mãos","Ordenar ação cotidiana",l=>O("Organize a lavagem das mãos.",["Molhar as mãos","Passar sabão","Esfregar","Enxaguar","Secar"])],
["Prepare um lanche","Planejar etapas",l=>O("Como preparar um sanduíche?",["Separar o pão","Colocar recheio","Fechar o pão","Servir"])],
["Escolha segura","Decisão contextual",l=>C("Você quer atravessar a rua. O que fazer?","🚦","Esperar um adulto e atravessar com segurança",["Correr sozinho","Fechar os olhos","Olhar o celular"])],
["Pare e pense","Escolher estratégia para frustração",l=>C("Um quebra-cabeça está difícil. O que pode ajudar?","🧩","Pedir uma pista ou tentar de novo",["Rasgar as peças","Jogar longe","Desistir de tudo"])],
["Somente quando puder","Inibição de ação",l=>{let items=shuffle([...repeat("✅🐱",3+l),...repeat("⛔🐱",2+l),...repeat("✅🐶",2)]);return S("Toque só no gato com sinal de permitido.",items,items.flatMap((x,i)=>x==="✅🐱"?[i]:[]))}],
["Planeje o caminho","Escolher direção por objetivo",l=>gridPosition(l,pick(["right","left","up","down"]))],
["Organize a festa","Organizar etapas de uma missão",l=>O("Organize a preparação da festa.",["Escolher o dia","Convidar amigos","Preparar o espaço","Receber os convidados"])],
["Priorize o material","Selecionar o necessário",l=>C("Qual ajuda a desenhar um círculo?","🎨","Lápis",["Colher","Sapato","Escova de cabelo"])],
["Mude de estratégia","Encontrar alternativa",l=>C("A porta está fechada. Como entrar com educação?","🚪","Bater e pedir licença",["Empurrar com força","Gritar","Chutar a porta"])],
["Ação e exceção","Aplicar regra com exceção",l=>{let items=shuffle(["🍎","🍐","🍌","🍇","🍊","🍎","🐶","🐱"]);return S("Toque nas frutas, menos na maçã.",items,items.flatMap((x,i)=>fruits.includes(x)&&x!=="🍎"?[i]:[]))}]
],
[
["À direita","Identificar posição lateral",l=>gridPosition(l,"right")],["À esquerda","Identificar posição lateral",l=>gridPosition(l,"left")],["Acima","Relação vertical",l=>gridPosition(l,"up")],["Abaixo","Relação vertical",l=>gridPosition(l,"down")],["Mesmo lugar","Identificar posição",l=>gridPosition(l,"same")],
["Direção oposta","Inverter direção",l=>{let s=pick(signs.slice(0,4));return C("Qual seta aponta ao contrário?",s,{"↑":"↓","↓":"↑","←":"→","→":"←"}[s],signs.slice(0,4))}],
["Dentro e fora","Relação de inclusão",l=>{let p=pick(animals);return C("Onde o animal está dentro dos parênteses?",p,"( "+p+" )",["( ) "+p,p+" ( )"])}],
["Entre dois","Posição intermediária",l=>{let a=sample(animals,3);return C("Quem está no meio?",a.join("   "),a[1],[a[0],a[2]])}],
["Primeiro e último","Orientação em fila",l=>{let a=sample(objects,3+l);return C("Qual é o último da fila?",a.join(" "),a.at(-1),a.slice(0,3))}],
["Siga as setas","Reproduzir percurso",l=>recall(signs,l)],
["Mapa do tesouro","Localização em coordenadas",l=>{let n=3+l%2,idx=rand(n*n),cells=Array.from({length:n*n},(_,i)=>String(i+1));return {...S("Toque na linha "+(Math.floor(idx/n)+1)+", coluna "+(idx%n+1)+".",cells,[idx]),cols:n}}],
["Perto e longe","Comparar distância",l=>C("Quem está mais perto da estrela?","⭐🐶     🐱         🐸","🐶",["🐱","🐸"])],
["Simetria","Reconhecer reflexão",l=>{let a=sample(shapes,3);return C("Qual é a ordem espelhada?",a.join(" "),a.slice().reverse().join(" "),[a.join(" "),[a[1],a[0],a[2]].join(" ")])}],
["Rotação","Reconhecer giro de 90 graus",l=>{let a=pick(signs.slice(0,4));return C("Gire a seta um quarto de volta para a direita.",a,{"↑":"→","→":"↓","↓":"←","←":"↑"}[a],signs.slice(0,4))}],
["Caminho em zigue-zague","Seguir trajetória",l=>trace("zig",l)]
],
[
["Formas iguais","Discriminação geométrica",l=>search(shapes,l)],["Detalhe diferente","Identificar diferença",l=>odd(["◯","●","◉","◎","⊙"],l)],
["Maior objeto","Comparar tamanho representado",l=>C("Qual grupo tem mais círculos?","●","●●●●",["●","●●","●●●"])],
["Cores iguais","Identificar cor",l=>search(colors,l)],["Letras semelhantes","Distinguir orientação",l=>search(["M","W","N","V","U"],l)],
["Contornos","Associar preenchimento e contorno",l=>{let p=pick([["●","○"],["■","□"],["▲","△"],["◆","◇"]]);return C("Escolha o contorno da forma.",p[0],p[1],["○","□","△","◇"])}],
["Parte e todo","Reconhecer elemento integrante",l=>{let a=pick([["🚲","Roda"],["🐦","Asa"],["🌳","Folha"],["🚗","Pneu"]]);return C("Qual parte pertence à figura?",a[0],a[1],["Colher","Chapéu","Copo"])}],
["Figura incompleta","Completar padrão visual",l=>seq(shapes,l,"double")],
["Mosaico","Reproduzir sequência de formas",l=>recall(shapes,l)],
["Par de opostos","Diferenciar orientação",l=>{let a=pick(signs.slice(0,4));return C("Escolha exatamente a mesma seta.",a,a,signs.slice(0,4))}],
["Figura sobreposta","Localizar forma em combinação",l=>{let p=sample(shapes,3),items=shuffle(p.flatMap(a=>p.filter(b=>b!==a).map(b=>a+b)));return S("Marque as combinações que incluem "+p[0],items,items.flatMap((x,i)=>x.includes(p[0])?[i]:[]))}],
["Detalhes dos animais","Distinguir espécies",l=>search(["🐱","🐯","🦁","🐶","🦊","🐺"],l)],
["Símbolos espelhados","Distinguir reflexões",l=>search(["(",")","[","]","{","}"],l)],
["Forma e quantidade","Correspondência visual",l=>{let p=sample(shapes,2),n=2+l;return C("Qual grupo tem as mesmas formas e quantidade?",repeat(p[0],n).join(""),repeat(p[0],n).join(""),[repeat(p[0],n-1).join(""),repeat(p[1],n).join(""),repeat(p[0],n+1).join("")])}],
["Encontre o par visual","Comparar combinações",l=>{let p=sample(animals,3),a=p.join("");return C("Qual combinação é igual?",a,a,[p.slice().reverse().join(""),[p[1],p[0],p[2]].join(""),[p[0],p[0],p[2]].join("")])}]
],
[],
[
["Conte as frutas","Contagem um a um",l=>{let n=2+rand(3+l*2);return countChoice(n,l,"Quantas frutas?",repeat(pick(fruits),n).join(" "))}],
["Número e quantidade","Relacionar numeral e grupo",l=>{let n=2+rand(3+l);return C("Qual grupo representa o número?",n,"●".repeat(n),[n-1,n+1,n+2].map(x=>"●".repeat(x)))}],
["Dados","Reconhecer pontos do dado",l=>{let n=1+rand(6);return countChoice(n,l,"Quantos pontos no dado?","⚀⚁⚂⚃⚄⚅"[n-1])}],
["Dominó","Somar duas faces",l=>{let a=1+rand(6),b=1+rand(Math.min(6,l+1));return countChoice(a+b,l,"Quantos pontos ao todo?", "●".repeat(a)+" | "+"●".repeat(b))}],
["Número ausente","Completar sequência numérica",l=>{let a=1+rand(5+l);return countChoice(a+2,l,"Qual número falta?",[a,a+1,"?",a+3].join("  "))}],
["Maior que","Comparar numerais",l=>{let a=sample(nums.slice(1,8+l*3),3);return C("Qual é o maior número?","",Math.max(...a.map(Number)),a)}],
["Menor que","Comparar numerais",l=>{let a=sample(nums.slice(1,8+l*3),3);return C("Qual é o menor número?","",Math.min(...a.map(Number)),a)}],
["Igualdade","Comparar quantidades",l=>{let n=2+rand(l+4),a="★".repeat(n);return C("Qual grupo tem a mesma quantidade?",a,"●".repeat(n),[n-1,n+1,n+2].map(x=>"●".repeat(x)))}],
["Adição ilustrada","Juntar dois conjuntos",l=>{let a=1+rand(l+3),b=1+rand(l+2);return countChoice(a+b,l,"Quantos ao juntar?",repeat("🍎",a).join("")+" + "+repeat("🍎",b).join(""))}],
["Subtração ilustrada","Retirar elementos",l=>{let a=3+rand(l+4),b=1+rand(a-1);return countChoice(a-b,l,"Quantas sobram?",repeat("🍐",a).join("")+" − "+b)}],
["Decomposição","Encontrar parcela faltante",l=>{let a=2+rand(l+4),b=1+rand(l+3);return countChoice(b,l,"Complete a soma.",a+" + ? = "+(a+b))}],
["Agrupamento","Formar grupos iguais",l=>{let a=2+rand(l+1),b=2+rand(3);return countChoice(a*b,l,"Quantos objetos ao todo?",repeat("("+repeat("●",a).join("")+")",b).join(" "))}],
["Ordene os números","Ordenar quantidades",l=>orderNums(l)],
["Problema da feira","Resolver situação cotidiana",l=>{let a=1+rand(l+3),b=1+rand(l+3);return countChoice(a+b,l,"Tenho "+a+" maçãs e ganhei "+b+". Quantas tenho agora?","🍎")}],
["Pares e ímpares","Reconhecer possibilidade de formar pares",l=>{let a=2+rand(l+5);return C("Dá para formar duplas sem sobrar?",repeat("●",a).join(" "),a%2?"Não":"Sim",["Sim","Não"])}]
]];
const traces=[["Linha horizontal","line"],["Linha vertical","vertical"],["Linha diagonal","diagonal"],["Círculo","circle"],["Quadrado","square"],["Triângulo","triangle"],["Ondas","wave"],["Espiral","spiral"],["Escada","stairs"],["Arco","arch"],["Coração","heart"],["Cruz","cross"],["Ligue os pontos","dots"],["Trace a letra A","letter"],["Zigue-zague","zig"]];
configs[6]=traces.map(([name,k])=>[name,"Traçado e coordenação olho-mão",l=>trace(k,l)]);
configs.forEach((area,i)=>area.forEach(([name,desc,make])=>add(i,name,desc,make)));
const GAMES=L.flat();
if(typeof module!=="undefined")module.exports={AREAS,GAMES,L};
