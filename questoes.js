/* Questões: editor (objetiva e discursiva), figuras geométricas e prévia "como fica na prova" */
/* ---------- Editor da questão ---------- */
const QK=[['x²','$x^{2}$','2'],['a/b','$\\frac{a}{b}$','a'],['√','$\\sqrt{x}$','x'],['π','$\\pi$',''],['°','°',''],['≤','$\\leq$',''],['≥','$\\geq$',''],['≠','$\\neq$',''],['Fórmula','','']];
async function qEd(id){await carrega('figuras');const q=id&&Q.L.find(x=>x.id==id);if(q&&q.figura)await figImgCarrega([q.figura]);
  Q.e=q?{...q,alts:[...q.alts],itens:[...(q.itens||[])],figura:q.figura||'',tipo:q.tipo||'objetiva'}:{id:'',tipo:'objetiva',serie:Q.f.s||'8',bncc:'',saeb:'',nivel:'',assunto:'',enunciado:'',alts:['','','',''],correta:'',itens:[''],figura:'',obs:''};
  if(!Q.e.itens.length)Q.e.itens=[''];qEdDes()}
function qEdDes(){document.onpaste=null;const e=Q.e,d=e.tipo=='discursiva';
  h(`${cabec(e.id?'Editar '+esc(e.id):'Nova questão','Banco de questões','qTela()')}
  <div class=qx><div class=qf>
  <div class=fg><button class="tg ${d?'':'on'}" type=button onclick="qTipo('objetiva')">Objetiva</button><button class="tg ${d?'on':''}" type=button onclick="qTipo('discursiva')">Discursiva</button></div>
  <div class=fg id=qch></div>
  <label class=f1>Enunciado (fórmulas entre $ e $)</label><textarea id=qen rows=4 oninput="Q.e.enunciado=this.value;qPrev()">${esc(e.enunciado)}</textarea>
  <div class=fg>${QK.map(([t],i)=>`<button class=tg type=button onclick="qTecla(${i})">${t}</button>`).join('')}</div>
  <label class=f1>Figura</label><div id=qfig></div>
  <label class=f1 id=qlb></label><div id=qit></div>
  <label class=f1>Observações</label><input class=fi value="${esc(e.obs)}" oninput="Q.e.obs=this.value">
  </div><div class=qp><label class=f1>Como fica na prova</label><div class=prv id=qp></div></div></div>
  ${e.id?`<div class=fg><button class=tg type=button onclick=qDup()>Duplicar</button><button class=tg type=button onclick="qStatus('${e.id}','${(Q.L.find(x=>x.id==e.id)||{}).status=='arquivada'?'ativa':'arquivada'}')">${(Q.L.find(x=>x.id==e.id)||{}).status=='arquivada'?'Restaurar':'Arquivar'}</button></div>`:''}
  <div class="ebt qbt"><button type=button onclick=qSalva()>Salvar questão</button><button class=g type=button onclick=qTela()>Voltar</button></div>`,'gab');
  $('#app').classList.add('wide');qChips();qFig();qIt();qPrev(1)}
function qTipo(t){Q.e.tipo=t;if(t=='discursiva'&&!Q.e.itens.length)Q.e.itens=[''];qEdDes()}
function qChips(){const e=Q.e,p=$('#qch');if(!p)return;const nv={'1':'Fácil','2':'Média','3':'Difícil'},c=(t,k,on)=>`<button class="tg ${on?'on':''}" type=button onclick="qCh('${k}')">${esc(t)}</button>`;
  p.innerHTML=c(e.serie?e.serie+'º ano':'Série','serie',e.serie)+c(e.nivel?nv[e.nivel]:'Nível','nivel',e.nivel)+c(e.bncc||'BNCC','bncc',e.bncc)+c(e.saeb||'Saeb','saeb',e.saeb)+c(e.assunto||'Assunto','assunto',e.assunto)}
function qCh(k){const e=Q.e;
  if(k=='serie'||k=='nivel'){const s=document.createElement('select'),op=k=='serie'?[1,2,3,4,5,6,7,8,9].map(n=>[n,n+'º ano']):[['','Sem nível'],['1','Fácil'],['2','Média'],['3','Difícil']];
    op.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=e[k]==v;s.appendChild(o)});s.onchange=()=>{e[k]=s.value;qChips()};abreSel(s,()=>{})}
  else if(k=='assunto')abreTexto('Assunto',e.assunto,v=>{e.assunto=v;qChips()});
  else abreBusca(k=='bncc'?'Habilidade da BNCC':'Matriz do Saeb',Q.H.filter(x=>x.ref==(k=='bncc'?'BNCC':'SAEB9')).map(x=>({v:x.codigo,t:x.codigo+' – '+x.descricao})),e[k],v=>{e[k]=v;qChips()})}
function abreTexto(titulo,valor,cb){const ov=document.createElement('div'),sh=document.createElement('div');ov.className='ov';sh.className='sh';ov.onclick=x=>{if(x.target==ov)ov.remove()};
  sh.innerHTML=`<label class=f1>${esc(titulo)}</label><input class=fi value="${esc(valor)}" id=atx><div class=br2><button class=g type=button>Cancelar</button><button type=button>Salvar</button></div>`;
  const[b1,b2]=sh.querySelectorAll('button');b1.onclick=()=>ov.remove();b2.onclick=()=>{cb(sh.querySelector('input').value.trim());ov.remove()};
  sh.querySelector('input').onkeydown=x=>{if(x.key=='Enter')b2.click()};ov.appendChild(sh);document.body.appendChild(ov);sh.querySelector('input').focus()}
function abreBusca(titulo,itens,atual,cb){const ov=document.createElement('div'),sh=document.createElement('div');ov.className='ov';sh.className='sh';ov.onclick=x=>{if(x.target==ov)ov.remove()};
  sh.innerHTML=`<label class=f1>${esc(titulo)}</label><input class=fi placeholder="Buscar por código ou texto"><div></div>`;const L=sh.lastChild,I=sh.querySelector('input');
  const des=()=>{const b=nrmQ(I.value);const F=itens.filter(i=>!b||nrmQ(i.t).includes(b)).slice(0,60);L.innerHTML='';
    const lim=document.createElement('button');lim.type='button';lim.className='op';lim.textContent='Sem seleção';lim.onclick=()=>{cb('');ov.remove()};L.appendChild(lim);
    F.forEach(i=>{const b2=document.createElement('button');b2.type='button';b2.className='op'+(i.v==atual?' on':'');b2.textContent=i.t.length>150?i.t.slice(0,150)+'…':i.t;b2.onclick=()=>{cb(i.v);ov.remove()};L.appendChild(b2)});
    if(!itens.length)L.insertAdjacentHTML('beforeend','<small class=f11>Nenhuma habilidade cadastrada. Importe em Avaliações, Habilidades.</small>')};
  I.oninput=des;des();ov.appendChild(sh);document.body.appendChild(ov)}
const nrmQ=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function qTecla(i){let[,s,sel]=QK[i];const t=$('#qen');if(!t)return;const a=t.selectionStart,b=t.selectionEnd,v=t.value;if(!s){s='$'+v.slice(a,b)+'$';sel=''}t.value=v.slice(0,a)+s+v.slice(b);
  let ini=a+s.length,fim=ini;if(sel){const k=s.indexOf('{'+sel+'}');if(k>=0){ini=a+k+1;fim=ini+sel.length}}if(!QK[i][1]&&a==b){ini=fim=a+1}t.focus();t.setSelectionRange(ini,fim);Q.e.enunciado=t.value;qPrev()}
function qFig(){const p=$('#qfig'),e=Q.e;if(!p)return;const f=figHtml(e.figura,170);
  p.innerHTML=f?`<div class=fcard><div class=fth>${f}</div><div class=fbt><button class=tg type=button onclick=fgAbrir()>Editar figura</button><button class=tg type=button onclick=fgRem()>Remover</button></div></div>`:'<button class=tg type=button onclick=fgTipos()>+ Adicionar figura</button>'}
function fgRem(){if(!confirm('Remover a figura desta questão?'))return;Q.e.figura='';qFig();qPrev()}
function qIt(){const e=Q.e,d=e.tipo=='discursiva',p=$('#qit');if(!p)return;$('#qlb').textContent=d?'Itens':'Alternativas (toque na letra para marcar a correta)';
  p.innerHTML=d?e.itens.map((t,i)=>`<div class=qi><b>${'abcdefghijkl'[i]})</b><input class=fi value="${esc(t)}" oninput="Q.e.itens[${i}]=this.value;qPrev()">${e.itens.length>1?`<button class=sx type=button aria-label="Tirar item" onclick="qItRem(${i})">✕</button>`:''}</div>`).join('')+(e.itens.length<12?'<button class=tg type=button onclick=qItAdd()>+ Adicionar item</button>':'')
   :e.alts.map((t,i)=>`<div class=qi><button class="lt ${e.correta=='ABCD'[i]?'on':''}" type=button aria-label="Marcar ${'ABCD'[i]} como correta" onclick="Q.e.correta='${'ABCD'[i]}';qIt();qPrev()">${'ABCD'[i]}</button><input class=fi value="${esc(t)}" oninput="Q.e.alts[${i}]=this.value;qPrev()"></div>`).join('')}
function qItAdd(){Q.e.itens.push('');qIt();qPrev();const I=document.querySelectorAll('#qit .fi');if(I.length)I[I.length-1].focus()}
function qItRem(i){Q.e.itens.splice(i,1);qIt();qPrev()}
let qt=0;function qPrev(já){clearTimeout(qt);qt=setTimeout(()=>{const e=Q.e,p=$('#qp');if(!p)return;const f=figHtml(e.figura,230),d=e.tipo=='discursiva';
  p.innerHTML=`<div><b>Q.1.</b> ${tx(e.enunciado)||'<span class=mu>O enunciado aparece aqui.</span>'}</div>${f?`<div class=pf>${f}</div>`:''}`
    +(d?e.itens:e.alts).map((a,i)=>`<div class=pa><b>${'abcdefghijkl'[i]})</b> ${tx(a)}</div>`).join('');mat(p)},já?0:250)}
function qDup(){Q.e.id='';qEdDes();msg('Cópia criada. Salve para registrar a nova questão.')}
async function qSalva(){const e=Q.e;
  if(!e.enunciado.trim())return msg('Escreva o enunciado.');
  if(e.tipo=='objetiva'){if(e.alts.some(a=>!a.trim()))return msg('Preencha as quatro alternativas.');if(!e.correta)return msg('Marque a alternativa correta.')}
  else if(!e.itens.some(a=>a.trim()))return msg('Escreva pelo menos um item.');
  let j;try{j=await api('salvarQuestao',{id:e.id,tipo:e.tipo,serie:e.serie,bncc:e.bncc,saeb:e.saeb,nivel:e.nivel,assunto:e.assunto,enunciado:e.enunciado,alts:e.alts,correta:e.correta,itens:e.itens,figura:e.figura,obs:e.obs},true)}catch{return}
  msg(j.nova?'Questão '+j.id+' criada':'Questão salva');qBanco()}

/* ---------- Figuras: escolha do tipo e editores ---------- */
let FG={f:null,aba:'lados',grade:true,fundo:null};
const FG_TIT={poly:'Polígono',circ:'Circunferência',cart:'Plano cartesiano',graf:'Gráfico',tab:'Tabela',img:'Imagem',sol:'Sólido',ret:'Retas',fra:'Fração',rnum:'Reta numérica',mal:'Malha quadriculada'};
const FG_ABAS={fra:[['forma','Figura'],['rot','Rótulo']],rnum:[['forma','Reta'],['pts','Pontos']],mal:[['fig','Figura'],['rot','Rótulos']],sol:[['forma','Medidas'],['rot','Rótulos'],['asp','Aspecto']],ret:[['forma','Forma'],['nomes','Nomes'],['segs','Segmentos'],['angs','Ângulos']],retp:[['forma','Forma'],['nomes','Nomes'],['segs','Segmentos']],poly:[['forma','Forma'],['lados','Lados'],['angs','Ângulos'],['linhas','Linhas'],['marcas','Marcas']],circ:[['pts','Pontos'],['segs','Segmentos'],['angs','Ângulos'],['forma','Forma']],cart:[['plano','Plano'],['pontos','Pontos'],['ligar','Ligar'],['funcoes','Funções']],graf:[['tipo','Tipo'],['dados','Dados'],['aspecto','Aspecto']],tab:[['dados','Tabela'],['aspecto','Aspecto']]};
function fgTipos(){const T=[['polygon','Polígono','Triângulos e quadriláteros','poly'],['circle','Circunferência','Raio, cordas, ângulos','circ'],['cart','Plano cartesiano','Pontos, retas, funções','cart'],['chart-bar','Gráfico','Colunas, linhas, setores','graf'],['table','Tabela','Dados e frequência','tab'],['photo','Imagem','Arquivo, foto ou colar','img'],['cube','Sólido','Prismas, pirâmides, cilindro','sol'],['ruler','Retas','Paralelas, transversais, pontos','ret'],['frac','Fração','Barras, círculos e grades','fra'],['nline','Reta numérica','Inteiros, frações e raízes','rnum'],['grid','Malha','Área e perímetro','mal']];
  h(`${cabec('Figura','Escolha o tipo','qEdDes()')}<div class=ig2>${T.map(([i,n,l,k])=>`<button class="tl ${k?'':'off'}" type=button ${k?`onclick="fgNovo('${k}')"`:'disabled'}>${TI2(i,20)}<b>${n}</b><span>${k?l:'Em breve'}</span></button>`).join('')}</div><small class=f11>Use "Imagem" para uma figura pronta (arquivo, foto da tela ou da prova). O editor de figuras desenha no padrão do Syntese.</small>`,'gab')}
const TI2=(n,z)=>{const X={photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',polygon:'<path d="M12 3l8 6-3 11H7L4 9z"/>',circle:'<circle cx="12" cy="12" r="8"/><path d="M12 12h8"/>',cart:'<path d="M12 3v18M3 12h18"/><path d="M15 9l3-3"/>',cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',ruler:'<path d="M4 8h16M4 16h16M9 4L7 20M17 4l-2 16"/>',frac:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 12h8"/>',nline:'<path d="M3 12h18M6 9v6M12 9v6M18 9v6"/>',grid:'<rect x="4" y="4" width="16" height="16"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>'};
  return X[n]?`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">${X[n]}</svg>`:TI(n,z)};
function fgNovo(t){if(t=='img')return imgNovo();FG={f:t=='circ'?figNovaCirc():t=='cart'?figNovaCart():t=='graf'?figNovaGraf():t=='tab'?figNovaTab():t=='sol'?figNovaSol('Paralelepípedo'):t=='ret'?figNovaRet('par'):t=='fra'?figNovaFra():t=='rnum'?figNovaRnum():t=='mal'?figNovaMal():figNova('Triângulo'),aba:'',grade:true,fundo:null};FG.aba=fgAbas(FG.f)[0][0];fgDes()}
function fgAbrir(){let f=null;try{f=JSON.parse(Q.e.figura)}catch(x){}if(!f||!FG_TIT[f.t])return msg('Não consegui abrir esta figura.');if(f.t=='img')return imgAbrir(f);FG={f,aba:f.t=='poly'?'lados':fgAbas(f)[0][0],grade:true,fundo:null};fgDes()}
const fgNomes=f=>f.p.map((p,i)=>(f.n[i]||'?')+(f.n[(i+1)%f.p.length]||'?'));
function fgDes(){const f=FG.f,t=f.t;
  h(`${cabec('Figura',FG_TIT[t],'qEdDes()')}
  <div class=fgx><div class=fgc><div class=fr>${t=='poly'?`<span class=f1i>Modelo</span><button class="tg on" type=button onclick=fgModelo()>${esc(f.m)}</button>`:''}${t=='sol'?`<span class=f1i>Sólido</span><button class="tg on" type=button onclick=fgModeloSol()>${esc(f.m)}</button>`:t=='ret'?`<span class=f1i>Tipo</span><button class="tg on" type=button onclick=fgTipoRet()>${f.k=='pts'?'Pontos sobre uma reta':'Paralelas e transversais'}</button>`:''}${['graf','tab','sol','ret','fra','rnum','mal'].includes(t)?'':`<label class=tg style="margin-left:auto"><input type=file accept="image/*" hidden onchange="fgFundo(this)">${FG.fundo?'Trocar decalque':'Decalcar imagem'}</label>${FG.fundo?'<button class=tg type=button onclick="FG.fundo=null;fgCanvas()">Tirar decalque</button>':''}`}</div>
  <div class=fgcv>${t=='graf'||t=='tab'?'<div id=fgv></div>':'<svg id=fgs viewBox="-12 -8 354 186"></svg>'}</div><small class=f11>${t=='graf'||t=='tab'?'A figura é atualizada conforme você edita.':t=='sol'||t=='ret'?'Digite as medidas: a figura se desenha sozinha.':t=='fra'||t=='rnum'||t=='mal'?'A figura é atualizada conforme você edita.':t=='cart'?'Arraste os pontos verdes: eles encaixam nas posições inteiras.':t=='circ'?'Arraste os pontos verdes ao longo da circunferência.':f.g?'Digite as medidas na aba Forma; a figura se desenha sozinha.':'Arraste os pontos verdes para moldar a figura.'}</small></div>
  <div class=fgp><div class=fg id=fgtabs>${fgAbas(f).map(([k,x])=>`<button class="tg ${FG.aba==k?'on':''}" type=button onclick="FG.aba='${k}';fgPainel()">${x}</button>`).join('')}</div><div id=fgpn></div></div></div>
  <div class=ebt><button type=button onclick=fgUsar()>Usar figura</button><button class=g type=button onclick=qEdDes()>Cancelar</button></div>`,'gab');
  $('#app').classList.add('wide');fgCanvas();fgPainel();fgBind()}
/* geometria do plano na área de edição */
const fgCartEsc=f=>figCartEsc(f);
function fgCanvas(){const f=FG.f;if(f.t=='graf'||f.t=='tab'){const v=$('#fgv');if(v)v.innerHTML=figSvg(f,420);return}const s=$('#fgs');if(!s)return;let o,h='';
  const fundo=FG.fundo?`<image href="${FG.fundo}" x="0" y="0" width="330" height="170" opacity=".35" preserveAspectRatio="xMidYMid meet"/>`:'';
  if(f.t=='cart'){const g=fgCartEsc(f);o=figInnerCart(f).o;s.setAttribute('viewBox','-16 -18 362 296');h=f.pts.map((p,i)=>`<circle class=fgh data-i="${i}" cx="${(g.ox+(p.x-f.x[0])*g.sx).toFixed(1)}" cy="${(g.oy+(f.y[1]-p.y)*g.sy).toFixed(1)}" r="10" fill="rgba(93,205,176,.28)" stroke="#2a9d84" stroke-width="1.5"/>`).join('')}
  else if(['sol','ret','fra','rnum','mal'].includes(f.t)){const rr=figInner(f),big=f.t=='sol'||f.t=='ret';o=rr.o;s.onclick=f.t=='fra'?fgTapFra:f.t=='mal'?fgTapMal:null;const x0=Math.min(0,rr.bb[0]-6),y0=Math.min(0,rr.bb[1]-6),x1=Math.max(big?480:360,rr.bb[2]+6),y1=Math.max(big?320:180,rr.bb[3]+6);s.setAttribute('viewBox',`${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1-x0).toFixed(0)} ${(y1-y0).toFixed(0)}`)}
  else if(f.t=='circ'){o=figInnerCirc(f).o;h=f.pts.map((p,i)=>{const q=figPc(f,i);return `<circle class=fgh data-i="${i}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="10" fill="rgba(93,205,176,.28)" stroke="#2a9d84" stroke-width="1.5"/>`}).join('')}
  else{const rp=figInnerPoly(f);o=rp.o;s.setAttribute('viewBox',`${Math.min(-12,rp.bb[0]-6).toFixed(0)} ${Math.min(-8,rp.bb[1]-6).toFixed(0)} ${(Math.max(342,rp.bb[2]+6)-Math.min(-12,rp.bb[0]-6)).toFixed(0)} ${(Math.max(178,rp.bb[3]+6)-Math.min(-8,rp.bb[1]-6)).toFixed(0)}`);h=f.g?'':f.p.map((p,i)=>`<circle class=fgh data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="10" fill="rgba(93,205,176,.28)" stroke="#2a9d84" stroke-width="1.5"/>`).join('')}
  s.innerHTML=fundo+o+h}
function fgBind(){const s=$('#fgs');if(!s)return;let dr=-1;
  const pos=e=>{const pt=s.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(s.getScreenCTM().inverse());return[q.x,q.y]};
  s.onpointerdown=e=>{const t=e.target.closest&&e.target.closest('.fgh');if(!t)return;dr=+t.dataset.i;try{s.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()};
  s.onpointermove=e=>{if(dr<0)return;let[x,y]=pos(e);const f=FG.f;
    if(f.t=='circ'){const a=Math.atan2(-(y-FG_C0[1]),x-FG_C0[0])*180/Math.PI,st=FG.grade?5:1;f.pts[dr].a=((Math.round(a/st)*st)%360+360)%360;fgCanvas();if(FG.aba=='pts')fgPainel(1);return}
    if(f.t=='cart'){const g=fgCartEsc(f),cx=Math.round((x-g.ox)/g.sx+f.x[0]),cy=Math.round(f.y[1]-(y-g.oy)/g.sy);f.pts[dr].x=Math.min(f.x[1],Math.max(f.x[0],cx));f.pts[dr].y=Math.min(f.y[1],Math.max(f.y[0],cy));fgCanvas();if(FG.aba=='pontos')fgPainel(1);return}
    const g=FG.grade?5:1;x=Math.min(322,Math.max(8,Math.round(x/g)*g));y=Math.min(160,Math.max(14,Math.round(y/g)*g));f.p[dr]=[x,y];fgCanvas()};
  s.onpointerup=s.onpointercancel=()=>{dr=-1}}
function fgModelo(){const f=FG.f,s=document.createElement('select');Object.keys(FG_MOD).forEach(m=>{const o=document.createElement('option');o.textContent=m;o.selected=m==f.m;s.appendChild(o)});
  s.onchange=()=>{const v=figNova(s.value);v.nm=f.nm;v.l=v.p.map((_,i)=>f.l[i]||'');v.a=v.p.map((_,i)=>f.a[i]||{txt:''});v.c=v.p.map((_,i)=>f.c[i]||0);v.n=v.p.map((_,i)=>f.n[i]||'ABCD'[i]);
    if(v.g){v.lv=v.p.map((_,i)=>!!v.l[i]);v.a.forEach(a=>{if(a.txt)a.ver=true});v.w=f.w||v.w;if(f.g){v.g.un=f.g.un;v.g.th=f.g.th||0}figGeoP(v)}
    if(v.p.length==f.p.length){if(f.dg)v.dg=f.dg.slice();else if(f.d)v.dg=[1,1];v.dgl=f.dgl;v.mn=f.mn;v.mv=f.mv}
    FG.f=v;fgDes()};abreSel(s,()=>{})}
function fgFundo(i){const fl=i.files[0];i.value='';if(!fl)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);FG.fundo=c.toDataURL('image/jpeg',.7);fgDes()};im.onerror=()=>msg('Não consegui abrir esta imagem.');im.src=r.result};r.readAsDataURL(fl)}
function fgUsar(){Q.e.figura=JSON.stringify(FG.f);qEdDes()}
/* painéis */
const fgSel=(v,op,fn)=>`<select onchange="${fn}this.value)">${op.map(([k,t])=>`<option value="${k}" ${String(k)==String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
const fgRem2=(lista,i)=>`<button class=sx type=button aria-label="Tirar" onclick="FG.f.${lista}.splice(${i},1);fgCanvas();fgPainel()">✕</button>`;
const fgNum=(v,fn,ex)=>`<input class="fi fgnum" type=number inputmode=decimal step=any value="${v}" oninput="${fn}"${ex||''}>`;
function fgPainel(manter){const f=FG.f,p=$('#fgpn');if(!p)return;
  document.querySelectorAll('#fgtabs .tg').forEach((b,i)=>b.classList.toggle('on',fgAbas(f)[i]&&fgAbas(f)[i][0]==FG.aba));
  if(manter&&document.activeElement&&p.contains(document.activeElement))return;
  p.innerHTML=f.t=='fra'?fgPFra(f):f.t=='rnum'?fgPRnum(f):f.t=='mal'?fgPMal(f):f.t=='sol'?fgPSol(f):f.t=='ret'?fgPRet(f):f.t=='circ'?fgPCirc(f):f.t=='cart'?fgPCart(f):f.t=='graf'?fgPGraf(f):f.t=='tab'?fgPTab(f):fgPPoly(f);melhoraSel()}
function fgPPolyOld(f){const N=f.p.length,nm=fgNomes(f);
  if(FG.aba=='forma')return `<label class=f1>Nomes dos vértices</label><div class=fr>${f.n.map((n,i)=>`<input class="fi fgn" maxlength=2 value="${esc(n)}" oninput="FG.f.n[${i}]=this.value;fgCanvas()">`).join('')}</div>
    <div class=fg><button class="tg ${f.nm?'on':''}" type=button onclick="FG.f.nm=!FG.f.nm;fgCanvas();fgPainel()">Mostrar nomes</button><button class="tg ${FG.grade?'on':''}" type=button onclick="FG.grade=!FG.grade;fgPainel()">Alinhar à grade</button></div>
    <div class=fg><button class=tg type=button onclick="FG.f.p=figNova(FG.f.m).p;fgCanvas()">Restaurar a forma do modelo</button></div>`;
  if(FG.aba=='lados')return nm.map((n,i)=>`<div class=fr2><b class=fgl>${esc(n)}</b><input class=fi placeholder="sem rótulo" value="${esc(f.l[i]||'')}" oninput="FG.f.l[${i}]=this.value;fgCanvas()"></div>`).join('')+'<small class=f11>Exemplos: x + 9, 8 cm, 2x + 3.</small>';
  if(FG.aba=='angs')return f.p.map((_,i)=>{const a=f.a[i]=f.a[i]||{txt:''},arc=!!a.reto?false:(a.arco===true||(a.arco!==false&&!!a.txt));
    return `<div class=fr2><b class=fgl>${esc(f.n[i]||'?')}</b><input class=fi placeholder="sem rótulo" value="${esc(a.txt||'')}" oninput="FG.f.a[${i}].txt=this.value;fgCanvas()"><button class="tg ${arc?'on':''}" type=button onclick="fgAng(${i},'arc')">Arco</button><button class="tg ${a.reto?'on':''}" type=button onclick="fgAng(${i},'reto')">Reto</button><button class="tg ${a.fora?'on':''}" type=button onclick="fgAng(${i},'fora')">Fora</button></div>`}).join('')+'<small class=f11>Exemplo: (3x + 10)°. O arco aparece sozinho quando há rótulo. "Fora" põe o rótulo fora do ângulo.</small>';
  return `<label class=f1>Lados congruentes (toque para trocar 0, 1, 2 ou 3 traços)</label><div class=fr>${nm.map((n,i)=>`<button class="tg ${f.c[i]?'on':''}" type=button onclick="fgCong(${i})">${esc(n)}${f.c[i]?' · '+f.c[i]:''}</button>`).join('')}</div><small class=f11>Ângulo reto: aba Ângulos, botão Reto.</small>`}
const FG_ORD={'Triângulo':['ab','bc','ca'],'Triângulo retângulo':['ab','ac'],'Paralelogramo':['ab','ad','al'],'Retângulo':['ab','ad'],'Quadrado':['ab'],'Losango':['ab','al'],'Trapézio':['ab','cd','h','dx']};
function fgCampo(f,k){const n=i=>f.n[i]||'?',par={ab:n(0)+n(1),bc:n(1)+n(2),ca:n(2)+n(0),ac:n(0)+n(2),ad:n(0)+n(3),cd:n(2)+n(3)};
  if(k=='h')return'Altura';if(k=='al')return'Ângulo em '+n(0)+' (°)';if(k=='dx')return'Deslocamento de '+n(3);
  return(f.m=='Trapézio'?(k=='ab'?'Base maior ':'Base menor '):f.m=='Triângulo retângulo'?'Cateto ':'Lado ')+par[k]}
function fgPPoly(f){const N=f.p.length,nm=fgNomes(f),leg=!f.g;
  if(FG.aba=='linhas')return fgLinhas(f);
  if(leg)return fgPPolyOld(f);
  const au=figAuto(f);
  if(FG.aba=='forma'){const g=f.g;
    return `<label class=f1>Medidas para desenhar</label>${(FG_ORD[f.m]||[]).map(k=>`<div class=fr2><span class=f1i style="width:150px;flex:none">${esc(fgCampo(f,k))}</span>${fgNum(g.v[k]===undefined?'':g.v[k],`fgPar('${k}',this.value)`,k=='dx'?' placeholder="isósceles"':'')}</div>`).join('')}
    <small class=f11 id=fgw style="color:var(--lo)"></small>
    <label class=f1>Nomes dos vértices</label><div class=fr>${f.n.map((n,i)=>`<input class="fi fgn" maxlength=2 value="${esc(n)}" oninput="FG.f.n[${i}]=this.value;fgCanvas()">`).join('')}</div>
    <div class=fr2><span class=f1i style="width:150px;flex:none">Unidade das medidas</span><input class="fi fgnum" maxlength=4 value="${esc(g.un===undefined?'cm':g.un)}" oninput="FG.f.g.un=this.value;fgCanvas()"></div>
    <label class=f1>Girar a figura</label><div class=fr><button class=tg type=button onclick="fgGira(-15)">−15°</button>${fgNum(g.th||0,'fgTh(this.value)')}<button class=tg type=button onclick="fgGira(15)">+15°</button></div>
    <label class=f1 id=fgwl>Largura na prova: ${f.w||90}% da coluna</label><input type=range class=rg style="--p:${((f.w||90)-25)/75}" min=25 max=100 step=5 value="${f.w||90}" oninput="this.style.setProperty('--p',(this.value-25)/75);FG.f.w=+this.value;$('#fgwl').textContent='Largura na prova: '+this.value+'% da coluna'">
    <div class=fg><button class="tg ${f.nm?'on':''}" type=button onclick="FG.f.nm=!FG.f.nm;fgCanvas();fgPainel()">Mostrar nomes</button></div>
    <small class=f11>Os rótulos são só texto: podem ser letras ou polinômios e não precisam coincidir com as medidas. Rótulo vazio com "Ver" ligado mostra a medida automática.</small>`}
  if(FG.aba=='lados')return nm.map((n,i)=>`<div class=fr2><b class=fgl>${esc(n)}</b><input class=fi placeholder="${esc(au.len(f.p[i],f.p[(i+1)%N]))}" value="${esc(f.l[i]||'')}" oninput="fgLbl(${i},this.value,this)"><button class="tg ${f.lv[i]?'on':''}" type=button onclick="fgVer(${i})">Ver</button></div>`).join('')+'<small class=f11>Digite um texto (x + 9, 8 cm, y) ou deixe vazio para a medida automática.</small>';
  if(FG.aba=='angs')return f.p.map((p,i)=>{const a=f.a[i]=f.a[i]||{txt:''},arc=!a.reto&&(a.arco===true||(a.arco!==false&&!!a.ver));
    return `<div class=fr2><b class=fgl>${esc(f.n[i]||'?')}</b><input class=fi placeholder="${esc(au.ang(p,f.p[(i+1)%N],f.p[(i+N-1)%N]))}" value="${esc(a.txt||'')}" oninput="fgAngT(${i},this.value,this)"><button class="tg ${a.ver?'on':''}" type=button onclick="fgAng(${i},'ver')">Ver</button><button class="tg ${arc?'on':''}" type=button onclick="fgAng(${i},'arc')">Arco</button><button class="tg ${a.reto?'on':''}" type=button onclick="fgAng(${i},'reto')">Reto</button><button class="tg ${a.fora?'on':''}" type=button onclick="fgAng(${i},'fora')">Fora</button></div>`}).join('')+'<small class=f11>Exemplo: (3x + 10)°. Vazio com "Ver" ligado mostra o valor da figura.</small>';
  return `<label class=f1>Lados congruentes (toque para trocar 0, 1, 2 ou 3 traços)</label><div class=fr>${nm.map((n,i)=>`<button class="tg ${f.c[i]?'on':''}" type=button onclick="fgCong(${i})">${esc(n)}${f.c[i]?' · '+f.c[i]:''}</button>`).join('')}</div>`}
function fgPar(k,v){const f=FG.f,g=f.g,w=$('#fgw'),old=g.v[k],n=parseFloat(String(v).replace(',','.'));
  if(k=='dx'&&String(v).trim()==='')g.v.dx=undefined;else if(isFinite(n))g.v[k]=n;else return;
  if(!figGeoP(f)){g.v[k]=old;if(w)w.textContent=f.m=='Triângulo'?'Estes lados não formam um triângulo: cada lado precisa ser menor que a soma dos outros dois.':'Confira os valores: medidas maiores que zero e ângulo entre 1° e 179°.';return}
  const al=g.v.al,r=Math.max(...(FG_ORD[f.m]||[]).filter(x=>x!='al'&&x!='dx').map(x=>g.v[x]||0))/Math.max(1e-9,Math.min(...(FG_ORD[f.m]||[]).filter(x=>x!='al'&&x!='dx').map(x=>g.v[x]||1e9)));
  if(w)w.textContent=al!==undefined&&(al<20||al>160)?'Ângulo muito agudo: a figura fica achatada.':r>6?'Medidas muito diferentes: a figura fica fina.':'';fgCanvas()}
function fgTh(v){const n=parseFloat(String(v).replace(',','.'));if(!isFinite(n))return;FG.f.g.th=n;figGeoP(FG.f);fgCanvas()}
function fgGira(d){const g=FG.f.g;g.th=Math.round((((g.th||0)+d+180)%360+360)%360-180);figGeoP(FG.f);fgCanvas();fgPainel()}
function fgVer(i){FG.f.lv[i]=!FG.f.lv[i];fgCanvas();fgPainel()}
function fgLbl(i,v,el){const f=FG.f;f.l[i]=v;if(v&&!f.lv[i]){f.lv[i]=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgAngT(i,v,el){const a=FG.f.a[i];a.txt=v;if(v&&!a.ver){a.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgAng(i,k){const f=FG.f,a=f.a[i];
  if(k=='reto')a.reto=!a.reto;else if(k=='fora')a.fora=!a.fora;else if(k=='ver')a.ver=!a.ver;
  else{const arc=!a.reto&&(a.arco===true||(a.arco!==false&&(f.g?!!a.ver:!!a.txt)));a.arco=!arc;if(a.reto)a.reto=false}
  fgCanvas();fgPainel()}
/* linhas auxiliares, cevianas e ângulos extras */
const fgAxLimpa=(f,alvo)=>{f.ax=(f.ax||[]).filter(q=>figAngSpec(f,q.id)&&!(alvo&&String(q.id).split('.').some(x=>+x>=200&&+x<300)))};
function fgDiag(k){const f=FG.f,dg=(f.dg||(f.d?[1,1]:[0,0])).slice();dg[k]=dg[k]?0:1;f.dg=dg;f.d=false;fgAxLimpa(f);fgCanvas();fgPainel()}
function fgLd(k,v,el){const f=FG.f;f.dgl=f.dgl||[{},{}];const q=f.dgl[k]=f.dgl[k]||{};q.txt=v;if(v&&!q.ver){q.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgLdV(k){const f=FG.f;f.dgl=f.dgl||[{},{}];const q=f.dgl[k]=f.dgl[k]||{};q.ver=!q.ver;fgCanvas();fgPainel()}
function fgCvAdd(k,v){const f=FG.f;f.cv=f.cv||[];f.cv.push({k,v,ver:false});fgCanvas();fgPainel()}
function fgCvDel(j){const f=FG.f;f.cv.splice(j,1);fgAxLimpa(f,1);fgCanvas();fgPainel()}
function fgCvT(j,v,el){const c=FG.f.cv[j];c.txt=v;if(v&&!c.ver){c.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgCvV(j){const c=FG.f.cv[j];c.ver=!c.ver;fgCanvas();fgPainel()}
function fgAxMenu(){const f=FG.f,usados=new Set((f.ax||[]).map(q=>q.id)),lista=figAngCat(f).filter(c=>!usados.has(c.id));
  if(!lista.length)return msg('Não há mais ângulos para acrescentar.');
  const s=document.createElement('select');const o0=document.createElement('option');o0.textContent='Escolha o ângulo';o0.value='';s.appendChild(o0);
  lista.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.lab+' ('+figFm(c.v)+'°)';s.appendChild(o)});
  s.onchange=()=>{if(!s.value)return;f.ax=f.ax||[];f.ax.push({id:s.value,ver:true,arc:true,txt:''});fgCanvas();fgPainel()};abreSel(s,()=>{})}
function fgAxT(i,v,el){const q=FG.f.ax[i];q.txt=v;if(v&&!q.ver){q.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgAxK(i,k){const q=FG.f.ax[i];q[k]=!q[k];fgCanvas();fgPainel()}
function fgAxDel(i){FG.f.ax.splice(i,1);fgCanvas();fgPainel()}
function fgLinhas(f){const N=f.p.length,S=figPts(f),dg=f.dg||(f.d?[1,1]:[0,0]),n=i=>f.n[i]||'?',au=figAuto(f);let h='';
  if(N==4){h+=`<label class=f1>Diagonais</label><div class=fg><button class="tg ${dg[0]?'on':''}" type=button onclick="fgDiag(0)">${esc(n(0)+n(2))}</button><button class="tg ${dg[1]?'on':''}" type=button onclick="fgDiag(1)">${esc(n(1)+n(3))}</button></div>`;
    if(dg[0]&&dg[1])h+=`<div class=fr2><span class=f1i>Ponto de encontro</span><input class="fi fgn" maxlength=2 value="${esc(f.mn||'M')}" oninput="FG.f.mn=this.value;fgCanvas()"><button class="tg ${f.mv!==false?'on':''}" type=button onclick="FG.f.mv=FG.f.mv===false;fgCanvas();fgPainel()">Ver ponto</button></div>`;
    [0,1].forEach(k=>{if(!dg[k])return;const q=(f.dgl&&f.dgl[k])||{},a=k,b=k+2;h+=`<div class=fr2><b class=fgl>${esc(n(a)+n(b))}</b><input class=fi placeholder="${f.g?esc(au.len(f.p[a],f.p[b])):'sem rótulo'}" value="${esc(q.txt||'')}" oninput="fgLd(${k},this.value,this)"><button class="tg ${q.ver?'on':''}" type=button onclick="fgLdV(${k})">Ver</button></div>`})}
  if(N==3){h+=`<label class=f1>Cevianas (toque no vértice de origem)</label>`+[['alt','Altura'],['med','Mediana'],['bis','Bissetriz']].map(([k,t])=>`<div class=fr><span class=f1i style="width:84px;flex:none">${t}</span>${[0,1,2].map(v=>`<button class=tg type=button onclick="fgCvAdd('${k}',${v})">${esc(n(v))}</button>`).join('')}</div>`).join('');
    (f.cv||[]).forEach((c,j)=>{const e=S.X[200+j];if(!e)return;h+=`<div class=rowc><div class=fr2><b style="font-size:var(--fs-s);flex:1">${({alt:'Altura',med:'Mediana',bis:'Bissetriz'})[c.k]} de ${esc(n(c.v))}</b><span class=f1i>ponto</span><input class="fi fgn" maxlength=2 value="${esc(c.n||e.n)}" oninput="FG.f.cv[${j}].n=this.value;fgCanvas()"><button class=sx type=button aria-label="Tirar" onclick="fgCvDel(${j})">✕</button></div><div class=fr2><input class=fi placeholder="${f.g?esc(au.len(f.p[c.v],e.p)):'sem rótulo'}" value="${esc(c.txt||'')}" oninput="fgCvT(${j},this.value,this)"><button class="tg ${c.ver?'on':''}" type=button onclick="fgCvV(${j})">Ver medida</button></div></div>`})}
  h+=`<label class=f1>Ângulos acrescentados</label>`;
  (f.ax||[]).forEach((q,i)=>{const s=figAngSpec(f,q.id,S);if(!s)return;h+=`<div class=rowc><div class=fr2><b style="font-size:var(--fs-s);flex:1">${esc(s.lab)}</b><button class=sx type=button aria-label="Tirar" onclick="fgAxDel(${i})">✕</button></div><div class=fr2><input class=fi placeholder="${esc(figFm(s.v))}°" value="${esc(q.txt||'')}" oninput="fgAxT(${i},this.value,this)"><button class="tg ${q.ver?'on':''}" type=button onclick="fgAxK(${i},'ver')">Ver</button><button class="tg ${q.arc?'on':''}" type=button onclick="fgAxK(${i},'arc')">Arco</button></div></div>`});
  h+=`<div class=fg><button class=tg type=button onclick=fgAxMenu()>+ Ângulo</button></div><small class=f11>Inclui os ângulos formados pelas linhas desenhadas e os ângulos externos (prolongando um lado). Vazio com "Ver" mostra o valor da figura.</small>`;
  return h}
function fgCong(i){FG.f.c[i]=((FG.f.c[i]||0)+1)%4;fgCanvas();fgPainel()}
/* circunferência */
const fgCop=f=>[[-1,f.c||'O'],...f.pts.map((p,i)=>[i,p.n||'?'])];
function fgPCirc(f){const op=fgCop(f);
  if(FG.aba=='pts')return f.pts.map((q,i)=>`<div class=fr2><input class="fi fgn" maxlength=2 value="${esc(q.n)}" oninput="FG.f.pts[${i}].n=this.value;fgCanvas()"><span class=f1i>ângulo</span>${fgNum(Math.round(q.a),`FG.f.pts[${i}].a=((+this.value%360)+360)%360;fgCanvas()`)}<span class=f1i>°</span>${f.pts.length>1?fgRem2('pts',i):''}</div>`).join('')+(f.pts.length<8?'<button class=tg type=button onclick="fgCircAdd()">+ Ponto</button>':'')+'<small class=f11>O ângulo é medido a partir da direita, no sentido anti-horário.</small>';
  if(FG.aba=='segs')return f.seg.map((s,i)=>`<div class=rowc><div class=fr3>${fgSel(s.i,op,`fgSegSet(${i},'i',+`)}<span class=f1i>até</span>${fgSel(s.j,op,`fgSegSet(${i},'j',+`)}</div><div class=fr2><input class=fi placeholder="rótulo (ex.: r = 5 cm)" value="${esc(s.txt||'')}" oninput="FG.f.seg[${i}].txt=this.value;fgCanvas()"><button class="tg ${s.d?'on':''}" type=button onclick="FG.f.seg[${i}].d=FG.f.seg[${i}].d?0:1;fgCanvas();fgPainel()">Tracejado</button>${fgRem2('seg',i)}</div></div>`).join('')+'<button class=tg type=button onclick="FG.f.seg.push({i:-1,j:0,txt:\'\',d:0});fgCanvas();fgPainel()">+ Segmento</button><small class=f11>Raio: do centro a um ponto. Diâmetro: passa pelo centro. Corda: entre dois pontos.</small>';
  if(FG.aba=='angs')return f.ang.map((g,i)=>{const arc=!g.reto&&(g.arco===true||(g.arco!==false&&g.arco!==0&&!!g.txt));
    return `<div class=rowc><div class=fr3>${fgSel(g.v,op,`fgAngSet(${i},'v',+`)}<span class=f1i>de</span>${fgSel(g.a,op,`fgAngSet(${i},'a',+`)}<span class=f1i>a</span>${fgSel(g.b,op,`fgAngSet(${i},'b',+`)}</div><div class=fr2><input class=fi placeholder="rótulo (ex.: 60°)" value="${esc(g.txt||'')}" oninput="FG.f.ang[${i}].txt=this.value;fgCanvas()">${fgRem2('ang',i)}</div>
    <div class=fg><button class="tg ${arc?'on':''}" type=button onclick="fgCAng(${i},'arc')">Arco</button><button class="tg ${g.reto?'on':''}" type=button onclick="fgCAng(${i},'reto')">Reto</button>${g.v===-1?`<button class="tg ${g.sombra?'on':''}" type=button onclick="fgCAng(${i},'sombra')">Sombrear setor</button>`:''}<button class="tg ${g.inv?'on':''}" type=button onclick="fgCAng(${i},'inv')">Lado maior</button><button class="tg ${g.fora?'on':''}" type=button onclick="fgCAng(${i},'fora')">Rótulo fora</button></div></div>`}).join('')+'<button class=tg type=button onclick="FG.f.ang.push({v:-1,a:0,b:Math.min(1,FG.f.pts.length-1),txt:\'\',arco:null,sombra:0,fora:0,inv:0,reto:0});fgCanvas();fgPainel()">+ Ângulo</button><small class=f11>Central: vértice no centro. Inscrito: vértice em um ponto da circunferência.</small>';
  return `<label class=f1>Nome do centro</label><input class=fi maxlength=2 value="${esc(f.c||'')}" oninput="FG.f.c=this.value;fgCanvas()"><div class=fg><button class="tg ${f.nm?'on':''}" type=button onclick="FG.f.nm=!FG.f.nm;fgCanvas();fgPainel()">Mostrar nomes</button><button class="tg ${f.cn!==false?'on':''}" type=button onclick="FG.f.cn=f.cn===false;fgCanvas();fgPainel()">Mostrar centro</button><button class="tg ${FG.grade?'on':''}" type=button onclick="FG.grade=!FG.grade;fgPainel()">Alinhar de 5° em 5°</button></div>`.replace('FG.f.cn=f.cn===false','FG.f.cn=FG.f.cn===false')}
function fgCircAdd(){const f=FG.f,a=f.pts.length?(f.pts[f.pts.length-1].a+50)%360:0;f.pts.push({n:'ABCDEFGH'[f.pts.length]||'P',a});fgCanvas();fgPainel()}
function fgSegSet(i,k,v){FG.f.seg[i][k]=v;fgCanvas()}
function fgAngSet(i,k,v){FG.f.ang[i][k]=v;fgCanvas()}
function fgCAng(i,k){const g=FG.f.ang[i];if(k=='arc'){const arc=!g.reto&&(g.arco===true||(g.arco!==false&&g.arco!==0&&!!g.txt));g.arco=!arc;if(g.reto)g.reto=0}else g[k]=g[k]?0:1;fgCanvas();fgPainel()}
/* plano cartesiano */
function fgPCart(f){
  if(FG.aba=='plano')return `<label class=f1>Intervalo visível dos eixos</label><div class=fr2><span class=f1i style="width:46px">x de</span>${fgNum(f.x[0],'fgLim(0,0,this.value)')}<span class=f1i>a</span>${fgNum(f.x[1],'fgLim(0,1,this.value)')}</div><div class=fr2><span class=f1i style="width:46px">y de</span>${fgNum(f.y[0],'fgLim(1,0,this.value)')}<span class=f1i>a</span>${fgNum(f.y[1],'fgLim(1,1,this.value)')}</div>
    <div class=fr2><span class=f1i style="width:46px">passo</span>${fgSel(f.passo,[[1,'1'],[2,'2'],[5,'5'],[10,'10'],[0.5,'0,5']],'fgPasso(+')}</div>
    <div class=fg><button class="tg ${f.grade?'on':''}" type=button onclick="FG.f.grade=!FG.f.grade;fgCanvas();fgPainel()">Grade</button><button class="tg ${f.nums!==false?'on':''}" type=button onclick="FG.f.nums=FG.f.nums===false;fgCanvas();fgPainel()">Números nos eixos</button><button class="tg ${f.iso!==false?'on':''}" type=button onclick="FG.f.iso=FG.f.iso===false;fgCanvas();fgPainel()">Mesma escala nos eixos</button></div>
    <label class=f1 id=fgwl>Largura na prova: ${f.w||90}% da coluna</label><input type=range class=rg style="--p:${((f.w||90)-25)/75}" min=25 max=100 step=5 value="${f.w||90}" oninput="this.style.setProperty('--p',(this.value-25)/75);FG.f.w=+this.value;$('#fgwl').textContent='Largura na prova: '+this.value+'% da coluna'">
    <small class=f11>Cada eixo pode ir de −40 a 40. Desligue "Mesma escala" para esticar o gráfico de uma função (ex.: x de −5 a 5 e y de −2 a 20).</small>`;
  if(FG.aba=='pontos')return f.pts.map((p,i)=>`<div class=fr2><input class="fi fgn" maxlength=2 value="${esc(p.n)}" oninput="FG.f.pts[${i}].n=this.value;fgCanvas()"><span class=f1i>x</span>${fgNum(p.x,`FG.f.pts[${i}].x=fgV(this.value);fgCanvas()`)}<span class=f1i>y</span>${fgNum(p.y,`FG.f.pts[${i}].y=fgV(this.value);fgCanvas()`)}<button class="tg ${p.co?'on':''}" type=button onclick="FG.f.pts[${i}].co=!FG.f.pts[${i}].co;fgCanvas();fgPainel()">(x, y)</button>${fgRem2('pts',i)}</div>`).join('')+(f.pts.length<12?'<button class=tg type=button onclick="fgPtAdd()">+ Ponto</button>':'')+'<small class=f11>"(x, y)" mostra as coordenadas ao lado do nome.</small>';
  if(FG.aba=='ligar')return `<label class=f1>Ordem dos pontos (ex.: A B C D)</label><input class=fi value="${esc(f.liga||'')}" oninput="FG.f.liga=this.value;fgCanvas()"><div class=fg><button class="tg ${f.fecha?'on':''}" type=button onclick="FG.f.fecha=!FG.f.fecha;fgCanvas();fgPainel()">Fechar a figura</button></div><small class=f11>Liga os pontos na ordem escrita. Para um segmento, escreva só dois pontos.</small>`;
  return f.fn.map((g,i)=>{const ok=!g.e||figExpr(g.e);return `<div class=rowc><div class=fr2><span class=f1i>y =</span><input class=fi placeholder="2x + 1" value="${esc(g.e||'')}" oninput="FG.f.fn[${i}].e=this.value;fgCanvas();fgFnOk(${i},this)">${fgRem2('fn',i)}</div><div class=fr2><input class=fi placeholder="rótulo (ex.: y = 2x + 1)" value="${esc(g.txt||'')}" oninput="FG.f.fn[${i}].txt=this.value;fgCanvas()"></div><small class=f11 id=fnok${i}>${ok?'':'Expressão inválida.'}</small></div>`}).join('')+(f.fn.length<4?'<button class=tg type=button onclick="FG.f.fn.push({e:\'\',txt:\'\'});fgPainel()">+ Função</button>':'')+'<small class=f11>Use x, + − * / ^ e parênteses. Exemplos: 2x + 1, x^2 − 4, (x − 1)(x + 2).</small>'}
const fgV=v=>{const n=parseFloat(v);return isNaN(n)?0:n};
function fgLim(eixo,lado,v){const a=eixo?FG.f.y:FG.f.x,n=parseFloat(v);if(isNaN(n))return;const novo=a.slice();novo[lado]=Math.max(-40,Math.min(40,n));if(novo[1]-novo[0]<1)return;a[lado]=novo[lado];fgCanvas()}
function fgPasso(v){FG.f.passo=v;fgCanvas()}
function fgPtAdd(){const f=FG.f,n='ABCDEFGHIJKL'[f.pts.length]||'P';f.pts.push({n,x:Math.min(f.x[1],Math.max(f.x[0],0)),y:Math.min(f.y[1],Math.max(f.y[0],0)),co:true});fgCanvas();fgPainel()}
function fgFnOk(i,el){const g=FG.f.fn[i],s=$('#fnok'+i);if(s)s.textContent=!g.e||figExpr(g.e)?'':'Expressão inválida.'}

/* gráficos */
const GK=[['col','Colunas'],['bar','Barras'],['lin','Linhas'],['pizza','Setores'],['pict','Pictograma'],['hist','Histograma']];
const fgN2=(f,fn)=>`<input class="fi fgnum" type=number inputmode=decimal step=any value="${f}" oninput="${fn}">`;
function fgGSer(f,ns){while(f.ser.length<ns)f.ser.push('Série '+(f.ser.length+1));f.ser.length=ns;f.cats.forEach(c=>{c.v=c.v||[];while(c.v.length<ns)c.v.push(0);c.v.length=ns})}
function fgPGraf(f){const k=f.k,multi=['col','bar','lin'].includes(k),ns=multi?f.ser.length:1;
  if(FG.aba=='tipo')return `<label class=f1>Tipo de gráfico</label><div class=fg>${GK.map(([c,t])=>`<button class="tg ${k==c?'on':''}" type=button onclick="fgGTipo('${c}')">${t}</button>`).join('')}</div><small class=f11>Os dados são mantidos ao trocar de tipo.</small>`;
  if(FG.aba=='dados'){
    if(k=='hist')return `<div class=fr2><span class=f1i style="flex:none">começa em</span>${fgN2(f.ini,'FG.f.ini=fgV(this.value);fgCanvas();fgHistRot()')}<span class=f1i>amplitude</span>${fgN2(f.amp,'FG.f.amp=fgV(this.value)||1;fgCanvas();fgHistRot()')}</div>
      ${f.cats.map((c,i)=>`<div class=fr2><b class=fgl id=hr${i} style="width:84px">${figFmt((+f.ini||0)+i*(+f.amp||1),2)} ⊢ ${figFmt((+f.ini||0)+(i+1)*(+f.amp||1),2)}</b>${fgN2(c.v[0]||0,`FG.f.cats[${i}].v[0]=fgV(this.value);fgCanvas()`)}${f.cats.length>1?`<button class=sx type=button aria-label="Tirar" onclick="FG.f.cats.splice(${i},1);fgCanvas();fgPainel()">✕</button>`:''}</div>`).join('')}
      ${f.cats.length<12?'<button class=tg type=button onclick="FG.f.cats.push({n:\'\',v:[0]});fgCanvas();fgPainel()">+ Classe</button>':''}<small class=f11>Cada linha é uma classe e o número é a frequência.</small>`;
    let h='';if(multi)h+=`<div class=fr2><span class=f1i style="width:84px;flex:none">séries</span>${f.ser.map((s,j)=>`<input class="fi" style="min-width:0" value="${esc(s)}" oninput="FG.f.ser[${j}]=this.value;fgCanvas()">`).join('')}${ns<3?'<button class=tg type=button onclick="fgGSer(FG.f,FG.f.ser.length+1);fgCanvas();fgPainel()">+</button>':''}${ns>1?'<button class=sx type=button aria-label="Tirar série" onclick="fgGSer(FG.f,FG.f.ser.length-1);fgCanvas();fgPainel()">✕</button>':''}</div>`;
    h+=f.cats.map((c,i)=>`<div class=fr2><input class="fi" style="max-width:84px;flex:none" placeholder="nome" value="${esc(c.n||'')}" oninput="FG.f.cats[${i}].n=this.value;fgCanvas()">${Array.from({length:ns},(_,j)=>fgN2(c.v[j]||0,`FG.f.cats[${i}].v[${j}]=fgV(this.value);fgCanvas()`)).join('')}${f.cats.length>1?`<button class=sx type=button aria-label="Tirar" onclick="FG.f.cats.splice(${i},1);fgCanvas();fgPainel()">✕</button>`:''}</div>`).join('');
    h+=(f.cats.length<12?'<button class=tg type=button onclick="FG.f.cats.push({n:\'\',v:Array(Math.max(1,FG.f.ser.length)).fill(0)});fgCanvas();fgPainel()">+ Categoria</button>':'');
    if(k=='pict')h+=`<div class=fr2 style="margin-top:8px"><span class=f1i>cada símbolo vale</span>${fgN2(f.u,'FG.f.u=fgV(this.value)||1;fgCanvas()')}<input class=fi placeholder="unidade (ex.: livros)" value="${esc(f.un||'')}" oninput="FG.f.un=this.value;fgCanvas()"></div><div class=fg>${[['circ','Círculo'],['quad','Quadrado'],['est','Estrela'],['pess','Pessoa']].map(([c,t])=>`<button class="tg ${f.sim==c?'on':''}" type=button onclick="FG.f.sim='${c}';fgCanvas();fgPainel()">${t}</button>`).join('')}</div>`;
    return h}
  const cart=['col','bar','lin','hist'].includes(k);
  return `<label class=f1>Título</label><input class=fi value="${esc(f.tit||'')}" oninput="FG.f.tit=this.value;fgCanvas()">${cart?`<label class=f1>Título do eixo horizontal</label><input class=fi value="${esc(f.ex||'')}" oninput="FG.f.ex=this.value;fgCanvas()"><label class=f1>Título do eixo vertical</label><input class=fi value="${esc(f.ey||'')}" oninput="FG.f.ey=this.value;fgCanvas()">`:''}
    <div class=fg>${k=='pizza'?[['pc','Porcentagem'],['v','Valor'],['ambos','Valor e %'],['nenhum','Só o nome']].map(([c,t])=>`<button class="tg ${f.pc==c?'on':''}" type=button onclick="FG.f.pc='${c}';fgCanvas();fgPainel()">${t}</button>`).join(''):''}${['col','bar','lin','hist'].includes(k)?`<button class="tg ${f.val!==false?'on':''}" type=button onclick="FG.f.val=FG.f.val===false;fgCanvas();fgPainel()">Valores nas barras</button><button class="tg ${f.grade!==false?'on':''}" type=button onclick="FG.f.grade=FG.f.grade===false;fgCanvas();fgPainel()">Grade</button>`:''}<button class="tg ${f.cor?'on':''}" type=button onclick="FG.f.cor=!FG.f.cor;fgCanvas();fgPainel()">Colorido</button></div>
    ${['col','bar','lin','hist'].includes(k)?`<div class=fr2><span class=f1i>valor máximo</span>${fgN2(f.ymax||0,'FG.f.ymax=Math.max(0,fgV(this.value));fgCanvas()')}<span class=f1i>0 = automático</span></div>`:''}`}
function fgGTipo(k){const f=FG.f;f.k=k;if(['pizza','pict','hist'].includes(k))fgGSer(f,1);fgCanvas();fgPainel()}
function fgHistRot(){const f=FG.f;f.cats.forEach((c,i)=>{const e=$('#hr'+i);if(e)e.textContent=figFmt((+f.ini||0)+i*(+f.amp||1),2)+' ⊢ '+figFmt((+f.ini||0)+(i+1)*(+f.amp||1),2)})}
/* tabelas */
function fgPTab(f){
  if(FG.aba=='aspecto')return `<label class=f1>Título (opcional)</label><input class=fi value="${esc(f.tit||'')}" oninput="FG.f.tit=this.value;fgCanvas()"><div class=fg><button class="tg ${f.dest!==false?'on':''}" type=button onclick="FG.f.dest=FG.f.dest===false;fgCanvas();fgPainel()">Cabeçalho destacado</button><button class="tg ${f.neg1?'on':''}" type=button onclick="FG.f.neg1=!FG.f.neg1;fgCanvas();fgPainel()">1ª coluna em negrito</button></div>`;
  const modo=`<div class=fg><button class="tg ${f.modo!='freq'?'on':''}" type=button onclick="fgTabModo('dados')">Dados</button><button class="tg ${f.modo=='freq'?'on':''}" type=button onclick="fgTabModo('freq')">Frequência</button></div>`;
  if(f.modo=='freq')return modo+`<div class=fr2><span class=f1i style="flex:none">1ª coluna</span><input class=fi value="${esc(f.rot||'')}" oninput="FG.f.rot=this.value;fgCanvas()"></div>`
    +f.fl.map((r,i)=>`<div class=fr2><input class=fi placeholder="valor ou classe" value="${esc(r.x||'')}" oninput="FG.f.fl[${i}].x=this.value;fgCanvas()">${fgN2(r.f||0,`FG.f.fl[${i}].f=fgV(this.value);fgCanvas()`)}${f.fl.length>1?`<button class=sx type=button aria-label="Tirar" onclick="FG.f.fl.splice(${i},1);fgCanvas();fgPainel()">✕</button>`:''}</div>`).join('')
    +(f.fl.length<15?'<button class=tg type=button onclick="FG.f.fl.push({x:\'\',f:0});fgCanvas();fgPainel()">+ Linha</button>':'')
    +`<div class=fg style="margin-top:6px">${[['fr','Freq. relativa'],['pc','Freq. (%)'],['fac','Acumulada'],['total','Linha de total']].map(([c,t])=>`<button class="tg ${(c=='total'?f.total!==false:f[c])?'on':''}" type=button onclick="FG.f.${c}=${c=='total'?'FG.f.total===false':'!FG.f.'+c};fgCanvas();fgPainel()">${t}</button>`).join('')}</div><small class=f11>A frequência relativa, a porcentagem, a acumulada e o total são calculados sozinhos.</small>`;
  const nc=Math.max(f.cab.length,1);
  return modo+`<div class=tbg><table class=tbe><tr>${f.cab.map((c,j)=>`<th><input class=fi value="${esc(c)}" placeholder="título" oninput="FG.f.cab[${j}]=this.value;fgCanvas()">${nc>1?`<button class=sx type=button aria-label="Tirar coluna" onclick="fgTabCol(${j},-1)">✕</button>`:''}</th>`).join('')}</tr>
    ${f.lin.map((r,i)=>`<tr>${Array.from({length:nc},(_,j)=>`<td><input class=fi value="${esc(r[j]||'')}" oninput="FG.f.lin[${i}][${j}]=this.value;fgCanvas()"></td>`).join('')}<td><button class=sx type=button aria-label="Tirar linha" onclick="FG.f.lin.splice(${i},1);fgCanvas();fgPainel()">✕</button></td></tr>`).join('')}</table></div>
    <div class=fg>${f.lin.length<15?'<button class=tg type=button onclick="FG.f.lin.push(Array(FG.f.cab.length).fill(\'\'));fgCanvas();fgPainel()">+ Linha</button>':''}${nc<6?'<button class=tg type=button onclick="fgTabCol(-1,1)">+ Coluna</button>':''}</div><small class=f11>Role para o lado se houver muitas colunas.</small>`}
function fgTabModo(m){const f=FG.f,n=figNovaTab(m);if(m=='freq'&&f.modo!='freq'){f.modo='freq';f.fl=f.fl||n.fl;f.rot=f.rot||n.rot;f.fr=f.fr===undefined?true:f.fr;f.pc=f.pc===undefined?true:f.pc;f.total=f.total===undefined?true:f.total}else f.modo='dados';fgCanvas();fgPainel()}
function fgTabCol(j,d){const f=FG.f;if(d>0){f.cab.push('');f.lin.forEach(r=>r.push(''))}else{f.cab.splice(j,1);f.lin.forEach(r=>r.splice(j,1))}fgCanvas();fgPainel()}

/* ---------- Imagem externa (arquivo, foto ou colar) ---------- */
let IM={orig:null,dataUrl:'',id:'',w:70,op:{trim:true,bw:false,rot:0},kb:0};
function imgNovo(){IM={orig:null,dataUrl:'',id:'',w:70,op:{trim:true,bw:false,rot:0},kb:0};imgDes()}
function imgAbrir(f){IM={orig:null,dataUrl:FIMG[f.id]||'',id:f.id,w:f.w||70,op:{trim:true,bw:false,rot:0},kb:Math.round((FIMG[f.id]||'').length*.75/1024)};imgDes()}
function imgDes(){document.onpaste=imgColou;
  h(`${cabec('Imagem','Arquivo, foto ou colar','qEdDes()')}
  <div class=fgx><div class=fgc><div class=fr><label class="tg on"><input type=file accept="image/*" hidden onchange="imgArquivo(this)">Escolher arquivo ou foto</label><button class=tg type=button onclick=imgCola()>Colar</button></div>
  <div class=fgcv id=imv></div><small class=f11>No computador, copie a imagem e use Ctrl+V (ou o botão Colar).</small></div>
  <div class=fgp><div class=fg id=imo></div><label class=f1 id=iml></label><input type=range class=rg style="--p:${((IM.w)-25)/75}" min=25 max=100 step=5 value="${IM.w}" oninput="this.style.setProperty('--p',(this.value-25)/75);IM.w=+this.value;imgInfo()"><small class=f11 id=imi></small></div></div>
  <div class=ebt><button type=button onclick=imgUsar()>Usar imagem</button><button class=g type=button onclick=qEdDes()>Cancelar</button></div>`,'gab');
  $('#app').classList.add('wide');imgMostra()}
function imgMostra(){const v=$('#imv');if(!v)return;v.innerHTML=IM.dataUrl?`<img src="${IM.dataUrl}" alt="Imagem" style="display:block;max-width:100%;max-height:300px;margin:0 auto">`:'<div style="padding:30px 10px;text-align:center;color:#777;font-size:13px">Escolha um arquivo, tire uma foto ou cole uma imagem.</div>';
  const o=IM.op,ed=!!IM.orig;$('#imo').innerHTML=ed?`<button class="tg ${o.trim?'on':''}" type=button onclick="IM.op.trim=!IM.op.trim;imgProc()">Cortar margens brancas</button><button class="tg ${o.bw?'on':''}" type=button onclick="IM.op.bw=!IM.op.bw;imgProc()">Preto e branco</button><button class=tg type=button onclick="IM.op.rot=(IM.op.rot+90)%360;imgProc()">Girar 90°</button>`:(IM.id?'<small class=f11>Esta imagem já está guardada. Você pode mudar o tamanho na prova ou escolher outra imagem.</small>':'');
  imgInfo()}
function imgInfo(){const l=$('#iml'),i=$('#imi');if(l)l.textContent='Largura na prova: '+IM.w+'% da coluna';if(i)i.textContent=IM.dataUrl?'Tamanho guardado: '+IM.kb+' KB':''}
function imgCarregaBlob(b){const u=URL.createObjectURL(b),im=new Image();im.onload=()=>{IM.orig=im;IM.id='';IM.op={trim:true,bw:false,rot:0};imgProc();imgMostra()};im.onerror=()=>msg('Não consegui abrir esta imagem.');im.src=u}
function imgArquivo(i){const f=i.files[0];i.value='';if(f)imgCarregaBlob(f)}
function imgColou(e){const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(x=>x.type&&x.type.indexOf('image/')==0);if(it){e.preventDefault();imgCarregaBlob(it.getAsFile())}}
async function imgCola(){try{const L=await navigator.clipboard.read();for(const it of L){const t=it.types.find(x=>x.indexOf('image/')==0);if(t){imgCarregaBlob(await it.getType(t));return}}msg('Não há imagem na área de transferência.')}catch(e){msg('Use Ctrl+V para colar a imagem.')}}
/* gira, corta as margens brancas, reduz (até 1100 px) e escolhe o menor formato; precisa caber na planilha */
function imgProc(){const o=IM.orig;if(!o)return;const op=IM.op;let w=o.naturalWidth||o.width,h=o.naturalHeight||o.height;const rot=op.rot%360,sw=rot%180?h:w,sh=rot%180?w:h;
  let c=document.createElement('canvas');c.width=sw;c.height=sh;let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,sw,sh);x.save();x.translate(sw/2,sh/2);x.rotate(rot*Math.PI/180);x.drawImage(o,-w/2,-h/2);x.restore();
  if(op.trim){const d=x.getImageData(0,0,sw,sh).data;let x0=sw,y0=sh,x1=0,y1=0;
    for(let yy=0;yy<sh;yy++)for(let xx=0;xx<sw;xx++){const i=(yy*sw+xx)*4;if(d[i]<240||d[i+1]<240||d[i+2]<240){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
    if(x1>x0&&y1>y0){const m=Math.round(Math.max(sw,sh)*.01)+4;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(sw-1,x1+m);y1=Math.min(sh-1,y1+m);const c2=document.createElement('canvas');c2.width=x1-x0+1;c2.height=y1-y0+1;c2.getContext('2d').drawImage(c,x0,y0,c2.width,c2.height,0,0,c2.width,c2.height);c=c2}}
  let k=Math.min(1,1100/Math.max(c.width,c.height)),melhor='';
  for(let t=0;t<10;t++){const cw=Math.max(1,Math.round(c.width*k)),ch=Math.max(1,Math.round(c.height*k)),c3=document.createElement('canvas');c3.width=cw;c3.height=ch;const x3=c3.getContext('2d');x3.fillStyle='#fff';x3.fillRect(0,0,cw,ch);x3.drawImage(c,0,0,cw,ch);
    if(op.bw){const d=x3.getImageData(0,0,cw,ch),p=d.data;for(let i=0;i<p.length;i+=4){let g=.299*p[i]+.587*p[i+1]+.114*p[i+2];g=Math.max(0,Math.min(255,(g-60)*255/155));p[i]=p[i+1]=p[i+2]=g}x3.putImageData(d,0,0)}
    melhor='';for(const[tp,q]of[['image/png'],['image/jpeg',.88],['image/jpeg',.72],['image/webp',.82]]){const u=c3.toDataURL(tp,q);if(u.indexOf('data:'+tp)==0&&(!melhor||u.length<melhor.length))melhor=u}
    if(melhor.length<=250000)break;k*=.8}
  IM.dataUrl=melhor;IM.kb=Math.round(melhor.length*.75/1024)}
async function imgUsar(){if(!IM.dataUrl)return msg('Escolha uma imagem primeiro.');let id=IM.id;
  if(!id){if(IM.dataUrl.length>270000)return msg('Imagem grande demais. Use "Preto e branco" ou uma imagem menor.');
    try{const j=await api('salvarImagem',{dados:IM.dataUrl},true);id=j.id}catch{return}FIMG[id]=IM.dataUrl}
  Q.e.figura=JSON.stringify({t:'img',id,w:IM.w});qEdDes()}

/* ---------- Sólidos e retas: painéis do editor ---------- */
const fgAbas=f=>f.t=='ret'&&f.k=='pts'?FG_ABAS.retp:FG_ABAS[f.t];
function fgModeloSol(){const f=FG.f,s=document.createElement('select');Object.keys(FG_SOL).forEach(m=>{const o=document.createElement('option');o.textContent=m;o.selected=m==f.m;s.appendChild(o)});
  s.onchange=()=>{const v=figNovaSol(s.value);v.un=f.un;v.oc=f.oc;v.w=f.w;FG.f=v;FG.aba='forma';fgDes()};abreSel(s,()=>{})}
function fgTipoRet(){const f=FG.f,s=document.createElement('select');[['par','Paralelas e transversais'],['pts','Pontos sobre uma reta']].forEach(([k,t])=>{const o=document.createElement('option');o.value=k;o.textContent=t;o.selected=k==f.k;s.appendChild(o)});
  s.onchange=()=>{if(s.value==f.k)return;const v=figNovaRet(s.value);v.un=f.un;v.w=f.w;FG.f=v;FG.aba='forma';fgDes()};abreSel(s,()=>{})}
const fgLarg=f=>`<label class=f1 id=fgwl>Largura na prova: ${f.w||80}% da coluna</label><input type=range class=rg style="--p:${((f.w||80)-25)/75}" min=25 max=100 step=5 value="${f.w||80}" oninput="this.style.setProperty('--p',(this.value-25)/75);FG.f.w=+this.value;$('#fgwl').textContent='Largura na prova: '+this.value+'% da coluna'">`;
const fgUnid=f=>`<div class=fr2><span class=f1i style="width:170px;flex:none">Unidade das medidas</span><input class="fi fgnum" maxlength=4 value="${esc(f.un===undefined?'cm':f.un)}" oninput="FG.f.un=this.value;fgCanvas()"></div>`;
const fgLinha=(txt,v)=>`<span class=f1i style="width:170px;flex:none">${txt}</span>${v}`;
/* sólidos */
function fgPSol(f){const au=figSolAuto(f);
  if(FG.aba=='forma')return `<label class=f1>Medidas para desenhar</label>${FG_SOL[f.m].map(([k,t])=>`<div class=fr2>${fgLinha(esc(t),fgNum(f.v[k],`fgSolPar('${k}',this.value)`))}</div>`).join('')}${fgUnid(f)}<small class=f11>A figura se desenha sozinha, em perspectiva simples e sempre no mesmo ângulo.</small>`;
  if(FG.aba=='rot')return FG_SOLL[f.m].map(([k,t])=>{const l=f.lb[k]=f.lb[k]||{ver:false,txt:''};return `<div class=fr2><b class=fgl style="width:104px;flex:none">${esc(t)}</b><input class=fi placeholder="${esc(au[k]||'')}" value="${esc(l.txt||'')}" oninput="fgSolLb('${k}',this.value,this)"><button class="tg ${l.ver?'on':''}" type=button onclick="fgSolVer('${k}')">Ver</button></div>`}).join('')+'<small class=f11>Digite um texto (x, 6 cm, 2x + 1) ou deixe vazio para a medida automática. Raio e altura também desenham o segmento tracejado.</small>';
  return `<div class=fg><button class="tg ${f.oc!==false?'on':''}" type=button onclick="FG.f.oc=FG.f.oc===false;fgCanvas();fgPainel()">Arestas ocultas tracejadas</button></div>${fgLarg(f)}`}
function fgSolPar(k,v){const n=parseFloat(String(v).replace(',','.'));if(isFinite(n)&&n>0){FG.f.v[k]=n;fgCanvas()}}
function fgSolLb(k,v,el){const l=FG.f.lb[k]=FG.f.lb[k]||{ver:false,txt:''};l.txt=v;if(v&&!l.ver){l.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgSolVer(k){const l=FG.f.lb[k]=FG.f.lb[k]||{ver:false,txt:''};l.ver=!l.ver;fgCanvas();fgPainel()}
/* retas */
function fgPRet(f){const par=f.k!='pts',n=par?f.np:f.n,au=figRetAuto(f),nm=i=>figRetNm(f,i);
  const btn=(k,vs,cur)=>`<div class=fg>${vs.map(v=>`<button class="tg ${cur==v?'on':''}" type=button onclick="fgRetN('${k}',${v})">${v}</button>`).join('')}</div>`;
  if(FG.aba=='forma'){let h='';
    if(par)h+=`<label class=f1>Paralelas</label>${btn('np',[2,3,4],f.np)}<label class=f1>Transversais</label>${btn('nt',[1,2],f.nt)}<div class=fr2>${fgLinha('Inclinação das paralelas (°)',fgNum(f.th||0,"fgRetV('th',this.value)"))}</div><div class=fr2>${fgLinha('Ângulo da transversal 1 (°)',fgNum(f.fa[0],"fgRetFa(0,this.value)"))}</div>${f.nt>1?`<div class=fr2>${fgLinha('Ângulo da transversal 2 (°)',fgNum(f.fa[1],"fgRetFa(1,this.value)"))}</div>`:''}<label class=f1>Distâncias entre as paralelas</label><div class=fr>${Array.from({length:f.np-1},(_,i)=>fgNum(f.ds[i]||2,`fgRetDs(${i},this.value)`)).join('')}</div>`;
    else h+=`<label class=f1>Quantidade de pontos</label>${btn('n',[3,4,5],f.n)}<label class=f1>Distâncias entre pontos consecutivos</label><div class=fr>${Array.from({length:f.n-1},(_,i)=>fgNum(f.ds[i]||2,`fgRetDs(${i},this.value)`)).join('')}</div><div class=fr2>${fgLinha('Inclinação da reta (°)',fgNum(f.th||0,"fgRetV('th',this.value)"))}</div>`;
    return h+fgUnid(f)+fgLarg(f)+'<small class=f11>Os valores só desenham a figura. Os rótulos são texto livre e não precisam coincidir.</small>'}
  if(FG.aba=='nomes'){const ins=(a,b,pre)=>Array.from({length:b-a},(_,k)=>`<input class="fi fgn" maxlength=2 value="${esc(nm(a+k))}" oninput="fgRetNm(${a+k},this.value)">`).join('');
    if(!par)return `<label class=f1>Nomes dos pontos</label><div class=fr>${ins(0,n)}</div><label class=f1>Nome da reta</label><div class=fr><input class="fi fgn" maxlength=3 value="${esc(f.rn===undefined?'r':f.rn)}" oninput="FG.f.rn=this.value;fgCanvas()"></div>`;
    let h='';for(let j=0;j<f.nt;j++)h+=`<label class=f1>Pontos da transversal ${j+1}</label><div class=fr>${ins(j*n,j*n+n)}</div>`;
    h+=`<label class=f1>Nomes das paralelas</label><div class=fr>${Array.from({length:n},(_,i)=>`<input class="fi fgn" maxlength=2 value="${esc(f.rn[i]!==undefined?f.rn[i]:'rstu'[i])}" oninput="FG.f.rn[${i}]=this.value;fgCanvas()">`).join('')}</div><label class=f1>Nomes das transversais</label><div class=fr>${Array.from({length:f.nt},(_,j)=>`<input class="fi fgn" maxlength=2 value="${esc(f.rt[j]!==undefined?f.rt[j]:'mn'[j])}" oninput="FG.f.rt[${j}]=this.value;fgCanvas()">`).join('')}</div>`;return h}
  if(FG.aba=='segs'){let h='';const row=(k,rot,def)=>{const q=f.sg[k]||{},ver=q.ver===undefined?def:q.ver;return `<div class=fr2><b class=fgl style="width:44px;flex:none">${esc(rot)}</b><input class=fi placeholder="${esc(au[k])}" value="${esc(q.txt||'')}" oninput="fgRetSg('${k}',this.value,this,${def})"><button class="tg ${ver?'on':''}" type=button onclick="fgRetSgV('${k}',${def})">Ver</button></div>`};
    if(par){for(let j=0;j<f.nt;j++)for(let i=0;i<n-1;i++)h+=row(j+'.'+i,nm(j*n+i)+nm(j*n+i+1),j==0)}
    else{for(let i=0;i<n-1;i++)h+=row(String(i),nm(i)+nm(i+1),true);h+=`<div class=fr2><button class="tg ${f.tot?'on':''}" type=button onclick="FG.f.tot=!FG.f.tot;fgCanvas();fgPainel()">Medida total</button><input class=fi placeholder="${esc(au.tot)}" value="${esc(f.tt||'')}" oninput="FG.f.tt=this.value;FG.f.tot=true;fgCanvas()"></div>`}
    return h+'<small class=f11>Digite um texto (x, 6 cm, x + 2) ou deixe vazio para a medida automática.</small>'}
  /* ângulos (transversal 1) */
  let h=`<label class=f1>Toque no quadrante do ângulo (1º ao 4º, contados a partir da paralela, para a direita)</label>`;
  for(let i=0;i<n;i++)h+=`<div class=fr><span class=f1i style="width:60px;flex:none">em ${esc(nm(i))}</span>${[1,2,3,4].map(q=>`<button class="tg ${f.an.some(a=>a.i==i&&a.q==q)?'on':''}" type=button onclick="fgRetAn(${i},${q})">${q}º</button>`).join('')}</div>`;
  f.an.forEach((a,k)=>{if(a.i>=n)return;h+=`<div class=fr2><b class=fgl style="width:60px;flex:none">${esc(nm(a.i))} · ${a.q}º</b><input class=fi placeholder="automático" value="${esc(a.txt||'')}" oninput="FG.f.an[${k}].txt=this.value;fgCanvas()"></div>`});
  return h+'<small class=f11>Vazio mostra o valor da figura; digite x ou 3x + 10 para um texto livre.</small>'}
function fgRetN(k,v){const f=FG.f;f[k]=v;if(k=='np'||k=='n'){const m=(k=='np'?f.np:f.n)-1;while(f.ds.length<m)f.ds.push(2)}f.an=(f.an||[]).filter(a=>a.i<(f.np||0));fgCanvas();fgPainel()}
function fgRetV(k,v){const n=parseFloat(String(v).replace(',','.'));if(isFinite(n)){FG.f[k]=n;fgCanvas()}}
function fgRetFa(j,v){const n=parseFloat(String(v).replace(',','.'));if(isFinite(n)&&n>=10&&n<=170){FG.f.fa[j]=n;fgCanvas()}}
function fgRetDs(i,v){const n=parseFloat(String(v).replace(',','.'));if(isFinite(n)&&n>0){FG.f.ds[i]=n;fgCanvas()}}
function fgRetNm(i,v){FG.f.nm[i]=v;fgCanvas()}
function fgRetSg(k,v,el,def){const f=FG.f,q=f.sg[k]=f.sg[k]||{};q.txt=v;if(v&&q.ver!==true){q.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgRetSgV(k,def){const f=FG.f,q=f.sg[k]=f.sg[k]||{},cur=q.ver===undefined?!!def:q.ver;q.ver=!cur;fgCanvas();fgPainel()}
function fgRetAn(i,q){const f=FG.f,k=f.an.findIndex(a=>a.i==i&&a.q==q);if(k>=0)f.an.splice(k,1);else f.an.push({i,q,txt:''});fgCanvas();fgPainel()}

/* ---------- Frações, reta numérica e malha quadriculada: editor ---------- */
const fgChip=(on,fn,t)=>`<button class="tg ${on?'on':''}" type=button onclick="${fn}">${t}</button>`;
const fgNInt=(f,k,lo,hi,v)=>Math.max(lo,Math.min(hi,parseInt(v)||lo));
/* fração */
function fgPFra(f){const cnt=figFraCount(f);
  if(FG.aba=='forma')return `<label class=f1>Forma</label><div class=fg>${[['bar','Barra'],['cir','Círculo'],['gra','Grade'],['bol','Bolinhas']].map(([k,t])=>fgChip(f.f==k,`fgFraF('${k}')`,t)).join('')}</div>
    <div class=fr2>${fgLinha('Partes (total)',fgNum(f.n,"fgFraN('n',this.value)"))}</div><div class=fr2>${fgLinha('Partes sombreadas',fgNum(f.k,"fgFraN('k',this.value)"))}</div>
    <label class=f1>Sombreado</label><div class=fg>${[['g','Cinza'],['h','Hachurado'],['p','Preto']].map(([k,t])=>fgChip(f.st==k,`fgFraS('${k}')`,t)).join('')}</div>
    <small class=f11 id=fgfi>Sombreadas na figura: ${cnt}. Toque numa parte do desenho para sombrear ou limpar só ela.</small>`;
  return `<label class=f1>Rótulo</label><div class=fg>${[['frac','Fração'],['mix','Número misto'],['no','Nenhum']].map(([k,t])=>fgChip(f.lab==k,`fgFraL('${k}')`,t)).join('')}</div>
    <div class=fr2>${fgLinha('Texto livre',`<input class=fi placeholder="automático (x/4, 1 3/4)" value="${esc(f.txt||'')}" oninput="FG.f.txt=this.value;fgCanvas()">`)}</div>${fgLarg(f)}
    <small class=f11>O rótulo automático conta as partes realmente sombreadas na figura. Em bolinhas, as sombreadas não passam do total.</small>`}
function fgFraF(k){const f=FG.f;f.f=k;f.man={};if(k=='bol')f.k=Math.min(f.k,f.n);fgCanvas();fgPainel()}
function fgFraS(k){FG.f.st=k;fgCanvas();fgPainel()}
function fgFraL(k){FG.f.lab=k;fgCanvas();fgPainel()}
function fgFraN(k,v){const f=FG.f;f[k]=k=='n'?fgNInt(f,k,1,12,v):fgNInt(f,k,0,48,v);if(k=='n'&&f.f=='bol')f.k=Math.min(f.k,f.n);if(f.f=='bol')f.k=Math.min(f.k,f.n);f.man={};fgCanvas();const el=$('#fgfi');if(el)el.textContent='Sombreadas na figura: '+figFraCount(f)+'. Toque numa parte do desenho para sombrear ou limpar só ela.'}
function fgTapFra(e){const f=FG.f,el=e.target.closest&&e.target.closest('[data-f]');if(!el)return;const a=+el.getAttribute('data-f'),i=+el.getAttribute('data-i');f.man=f.man||{};f.man[a+'.'+i]=!figFraOn(f,a,i);fgCanvas();const t=$('#fgfi');if(t)t.textContent='Sombreadas na figura: '+figFraCount(f)+'. Toque numa parte do desenho para sombrear ou limpar só ela.'}
/* reta numérica */
function fgPRnum(f){
  if(FG.aba=='forma'){const bad=!(f.b>f.a)?'O fim precisa ser maior que o início.':f.b-f.a>20?'Use no máximo 20 unidades.':'';
    return `<div class=fr2>${fgLinha('Início',fgNum(f.a,"fgRn('a',this.value)"))}</div><div class=fr2>${fgLinha('Fim',fgNum(f.b,"fgRn('b',this.value)"))}</div><div class=fr2>${fgLinha('Divisões por inteiro',fgNum(f.d,"fgRn('d',this.value)"))}</div><small class=f11 id=fgw style="color:var(--lo)">${bad}</small>
    <label class=f1>Rótulos dos tracinhos</label><div class=fg>${[['int','Só inteiros'],['fr','Frações'],['dc','Decimais'],['no','Nenhum']].map(([k,t])=>fgChip(f.m==k,`fgRnM('${k}')`,t)).join('')}</div>
    <div class=fg>${fgChip(f.sp,"FG.f.sp=!FG.f.sp;fgCanvas();fgPainel()",'Simplificar frações')}${fgChip(f.sa,"FG.f.sa=!FG.f.sa;fgCanvas();fgPainel()",'Setas nas pontas')}</div>${fgLarg(f)}`}
  const er=figRnumErros(f);
  return `<label class=f1>Pontos (nome, valor, ver valor)</label>`+(f.pts||[]).map((p,i)=>`<div class=fr2><input class="fi fgn" maxlength=2 value="${esc(p.n)}" oninput="FG.f.pts[${i}].n=this.value;fgCanvas()"><input class=fi value="${esc(p.v)}" oninput="fgRnV(${i},this.value)"><button class="tg ${p.s?'on':''}" type=button onclick="fgRnS(${i})">Ver</button><button class=sx type=button aria-label="Tirar" onclick="fgRnDel(${i})">✕</button></div>`).join('')
    +`<div class=fg><button class=tg type=button onclick=fgRnAdd()>+ Ponto</button></div><small class=f11 id=fgw style="color:var(--lo)">${er.length?'Fora do intervalo ou valor inválido (não aparece): '+esc(er.join(', ')):''}</small><small class=f11>Valores aceitos: 2, −1,5, 3/4, 1 1/2, √2, π, 2π, π/2. A posição é calculada; o texto do valor é o que você digitar.</small>`}
function fgRn(k,v){const f=FG.f,n=parseFloat(String(v).replace(',','.'));if(!isFinite(n))return;f[k]=k=='d'?Math.max(1,Math.min(12,Math.round(n))):n;const w=$('#fgw');if(w)w.textContent=!(f.b>f.a)?'O fim precisa ser maior que o início.':f.b-f.a>20?'Use no máximo 20 unidades.':'';if(f.b>f.a&&f.b-f.a<=20)fgCanvas()}
function fgRnM(k){FG.f.m=k;fgCanvas();fgPainel()}
function fgRnV(i,v){FG.f.pts[i].v=v;fgCanvas();const w=$('#fgw'),er=figRnumErros(FG.f);if(w)w.textContent=er.length?'Fora do intervalo ou valor inválido (não aparece): '+er.join(', '):''}
function fgRnS(i){const p=FG.f.pts[i];p.s=p.s?0:1;fgCanvas();fgPainel()}
function fgRnDel(i){FG.f.pts.splice(i,1);fgCanvas();fgPainel()}
function fgRnAdd(){const f=FG.f,used=f.pts.map(p=>p.n),n='ABCDEFGH'.split('').find(c=>!used.includes(c))||'P';f.pts.push({n,v:String(f.a),s:1});fgCanvas();fgPainel()}
/* malha quadriculada */
const FG_MAL_PRE={ret:[[2,2],[8,2],[8,5],[2,5]],l:[[2,1],[5,1],[5,4],[9,4],[9,7],[2,7]],tri:[[2,6],[8,6],[5,1]],tra:[[1,6],[9,6],[7,2],[3,2]],par:[[1,6],[7,6],[10,2],[4,2]]};
function fgPMal(f){const mm=FG.mm||'v',sb=FG.msb||'i',n=(f.V||[]).length,u=f.u===undefined?'u':f.u;
  if(FG.aba=='fig')return `<div class=fr2>${fgLinha('Colunas',fgNum(f.C,"fgMalG('C',this.value)"))}</div><div class=fr2>${fgLinha('Linhas',fgNum(f.R,"fgMalG('R',this.value)"))}</div>
    <label class=f1>Ao tocar na malha</label><div class=fg>${fgChip(mm=='v',"FG.mm='v';fgPainel()",'Traçar figura')}${fgChip(mm=='c',"FG.mm='c';fgPainel()",'Pintar quadradinhos')}</div>
    ${mm=='c'?`<label class=f1>Pintar</label><div class=fg>${[['i','Inteiro'],['s','Metade /'],['b','Metade \\']].map(([k,t])=>fgChip(sb==k,`FG.msb='${k}';fgPainel()`,t)).join('')}</div>`:''}
    <div class=fg><button class=tg type=button onclick=fgMalUndo()>Desfazer vértice</button><button class=tg type=button onclick=fgMalLimpa(1)>Limpar figura</button><button class=tg type=button onclick=fgMalLimpa(0)>Limpar pintura</button></div>
    <label class=f1>Modelos</label><div class=fg>${[['ret','Retângulo'],['l','Figura em L'],['tri','Triângulo'],['tra','Trapézio'],['par','Paralelogramo']].map(([k,t])=>`<button class=tg type=button onclick="fgMalPre('${k}')">${t}</button>`).join('')}</div>
    <small class=f11>No modo "Traçar", toque nos cruzamentos da malha; tocar no primeiro ponto fecha a figura. Em "Metade", o toque escolhe qual das duas metades do quadradinho pintar; tocar de novo limpa.</small><small class=f11 id=fgcf>${esc(figMalConf(f))}</small>`;
  return `<div class=fg>${fgChip(f.nv,"FG.f.nv=!FG.f.nv;fgCanvas();fgPainel()",'Nomes dos vértices')}${fgChip(f.ms,"FG.f.ms=!FG.f.ms;fgCanvas();fgPainel()",'Medidas dos lados')}${fgChip(f.lg,"FG.f.lg=!FG.f.lg;fgCanvas();fgPainel()",'Legenda da unidade')}</div>
    <div class=fr2>${fgLinha('Unidade de comprimento',`<input class="fi fgnum" maxlength=3 value="${esc(u)}" oninput="FG.f.u=this.value;fgCanvas()">`)}</div>
    ${f.cl&&f.ms?`<label class=f1>Rótulos dos lados (vazio = automático)</label>`+f.V.map((p,i)=>{const s=(f.sl||[])[i]||{},ver=s.ver===undefined?true:s.ver;return `<div class=fr2><b class=fgl style="width:44px;flex:none">${'ABCDEFGHIJ'[i]}${'ABCDEFGHIJ'[(i+1)%n]}</b><input class=fi placeholder="${esc(figMalSide(p,f.V[(i+1)%n],u))}" value="${esc(s.txt||'')}" oninput="fgMalSl(${i},this.value,this)"><button class="tg ${ver?'on':''}" type=button onclick="fgMalSv(${i})">Ver</button></div>`}).join(''):''}
    ${fgLarg(f)}<small class=f11>A conferência de área e perímetro aparece só no editor, não na prova.</small>`}
function fgMalG(k,v){const f=FG.f;f[k]=fgNInt(f,k,3,k=='C'?20:14,v);f.V=f.V.filter(p=>p[0]<=f.C&&p[1]<=f.R);if(f.V.length<3)f.cl=false;fgCanvas()}
function fgMalPre(k){const f=FG.f;f.V=FG_MAL_PRE[k].map(p=>p.slice());f.cl=true;f.sl=[];f.C=Math.max(f.C,12);f.R=Math.max(f.R,8);fgCanvas();fgPainel()}
function fgMalUndo(){const f=FG.f;if(f.cl)f.cl=false;else f.V.pop();fgCanvas();fgPainel()}
function fgMalLimpa(fig){const f=FG.f;if(fig){f.V=[];f.cl=false;f.sl=[]}else f.shd={};fgCanvas();fgPainel()}
function fgMalSl(i,v,el){const f=FG.f;f.sl=f.sl||[];const s=f.sl[i]=f.sl[i]||{};s.txt=v;if(v&&s.ver!==true){s.ver=true;el.nextElementSibling.classList.add('on')}fgCanvas()}
function fgMalSv(i){const f=FG.f;f.sl=f.sl||[];const s=f.sl[i]=f.sl[i]||{};s.ver=s.ver===undefined?false:!s.ver;fgCanvas();fgPainel()}
function fgTapMal(e){const f=FG.f,s=$('#fgs'),g=figMalG(f),pt=s.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(s.getScreenCTM().inverse()),x=(p.x-g.ox)/g.cs,y=(p.y-g.oy)/g.cs;
  if((FG.mm||'v')=='c'){const c=Math.floor(x),r=Math.floor(y);if(c<0||r<0||c>=g.C||r>=g.R)return;const k=c+','+r,sb=FG.msb||'i';f.shd=f.shd||{};let cel=f.shd[k]||{};
    if(sb=='i')f.shd[k]=cel.f?{}:{f:1};else{const pair=sb=='s'?['a','b']:['c','d'],other=sb=='s'?['c','d']:['a','b'],h=sb=='s'?(x-c+y-r<1?'a':'b'):(y-r<x-c?'c':'d');if(cel.f){cel={};pair.forEach(t=>cel[t]=1)}other.forEach(t=>delete cel[t]);if(cel[h])delete cel[h];else cel[h]=1;f.shd[k]=cel}
    fgCanvas();const cf=$('#fgcf');if(cf)cf.textContent=figMalConf(f);return}
  const c2=Math.round(x),r2=Math.round(y);if(c2<0||r2<0||c2>g.C||r2>g.R||Math.hypot(x-c2,y-r2)>.45||f.cl)return;
  if(f.V.length>=3&&c2==f.V[0][0]&&r2==f.V[0][1]){f.cl=true;fgCanvas();fgPainel();return}
  const l=f.V[f.V.length-1];if(l&&l[0]==c2&&l[1]==r2)return;f.V.push([c2,r2]);fgCanvas();const cf=$('#fgcf');if(cf)cf.textContent=figMalConf(f)}

/* barra de largura: o preenchimento vai até o fim em 100 % (o controle nativo do Chrome para no centro da bolinha) */
(function(){if(document.getElementById('rgcss'))return;const s=document.createElement('style');s.id='rgcss';s.textContent='input[type=range].rg{-webkit-appearance:none;appearance:none;width:100%;height:24px;background:transparent;margin:4px 0;padding:0;border:0;cursor:pointer}input[type=range].rg::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to right,var(--pr) calc(var(--p,1)*(100% - 20px) + 10px),var(--bd) 0)}input[type=range].rg::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:var(--pr);border:2px solid var(--bg);margin-top:-7px}input[type=range].rg::-moz-range-track{height:6px;border-radius:3px;background:var(--bd)}input[type=range].rg::-moz-range-progress{height:6px;border-radius:3px;background:var(--pr)}input[type=range].rg::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:var(--pr);border:2px solid var(--bg)}';document.head.appendChild(s)})();
