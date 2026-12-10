/* Diário. Tela inicial (cards dos bimestres) e tela do bimestre com abas (Notas, Vistos, Avaliações, Resultados, Fechamento);
   Preferências (guia para montar o bimestre) na engrenagem.
   Config de um período: {notas:[{nome,max,tipo:'dir'|'ava'|'som',fonte,n,d,fontes:['foto'|'mao'],partes:[{nome,t,p}],peso}],
   regra:'media'|'soma'|'pond', min, rec:{ativo:true,dentro}}. Guardada por ano + período + turma (aba Bimestres). */
const DG={ano:null,ativo:null,B:[],per:1,aba:'Notas',cfg:null,p:0,sel:0,turmas:[],turma:'',alunos:[],dados:{},foto:{},sims:[],cont:{}};
const DG_TIPOS=[['dir','Valor direto'],['ava','Várias avaliações'],['som','Soma de partes']];
const DG_PT=[['vistos','Vistos'],['criterio','Critério'],['extra','Extras'],['foto','Avaliação']];
const DG_PTD={vistos:'Você cadastra as atividades e marca quem fez. A nota sai da proporção de vistos.',criterio:'Você dá uma nota ou nível a cada aluno (participação, comportamento).',extra:'Pontos dados a alunos específicos, com o motivo.',foto:'Nota de um simulado corrigido por foto, convertida para os pontos da parte. O simulado é escolhido em Lançar por nota.'};
const dgF=x=>nf(x);
const dgNovaNota=i=>({nome:'Nota '+(i+1),max:10,tipo:'dir',fonte:'mao',n:2,d:0,fontes:['foto','foto'],partes:[],peso:1});
const dgCfgPadrao=()=>({notas:[0,1,2].map(dgNovaNota),regra:'media',min:6,rec:{ativo:true,dentro:false}});
function dgAtivo(){let a=[];try{a=JSON.parse((S.esc||{}).anos||'[]')}catch{}return (Array.isArray(a)?a:[]).find(x=>x.ativo)||null}
const dgNomeP=(a,j)=>`${j+1}º ${a.tipo==3?'trimestre':a.tipo==2?'semestre':'bimestre'}`;
const dgCap=s=>s.replace(/^./,c=>c.toUpperCase());
const dgFd=v=>v?v.slice(5).split('-').reverse().join('/'):'';
const dgHoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dgCfgDe=(per,turma)=>{const b=DG.B.find(x=>x.periodo==per&&x.turma==turma);return b?b.config:null};
function dgCss(){if(document.getElementById('dgcss'))return;const s=document.createElement('style');s.id='dgcss';s.textContent=`
.dgh{display:flex;align-items:center;gap:12px;margin:0 0 12px}.dgh svg{flex:none;color:var(--pr)}
.dgg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin:0 0 12px}
.dgc{display:flex;flex-direction:column;justify-content:flex-start;gap:8px;text-align:left;width:100%;height:auto;min-height:0;padding:10px 12px;margin:0;min-width:0;background:var(--ca);color:var(--tx);border:1px solid var(--bd);border-radius:10px;font-weight:400}
.dgc .tp{display:flex;align-items:center;gap:10px}
.dgic{flex:none;width:36px;height:36px;border-radius:10px;background:var(--hi);color:var(--pr);display:flex;align-items:center;justify-content:center}
.dgc .tt{flex:1;min-width:0}.dgc .tt b{display:block;font-size:var(--fs-b);font-weight:600}.dgc .tt span{font-size:var(--fs-m);color:var(--mu)}
.dgc .dgch{flex:none;color:var(--mu)}
.dgc .ft{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--bd);padding-top:8px}
.dgc .ct{display:flex;align-items:center;gap:6px;font-size:var(--fs-s)}.dgc .ct svg{flex:none;color:var(--mu)}
.dgbar{height:4px;border-radius:2px;background:var(--bd);overflow:hidden}.dgbar i{display:block;height:100%;background:var(--pr)}
.dgs{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;font-size:var(--fs-m);padding:3px 9px;border-radius:12px;border:1px solid;white-space:nowrap}
.dgs.and{background:var(--hi);color:var(--pr);border-color:var(--pr)}.dgs.fin{color:var(--pr);border-color:var(--pr)}
.dgs.pen{color:var(--lo);border-color:var(--lo)}.dgs.agu,.dgs.mon{color:var(--mu);border-color:var(--bd)}
.dgfal{color:var(--lo)}
.dgtabs{display:flex;gap:2px;border-bottom:1px solid var(--bd);margin:0 0 12px;overflow-x:auto}
.dgtabs button{flex:none;width:auto;margin:0;padding:8px 12px;background:transparent;color:var(--mu);border:0;border-bottom:2px solid transparent;border-radius:0;font-weight:400;font-size:var(--fs-b);white-space:nowrap}
.dgtabs button.on{color:var(--pr);border-bottom-color:var(--pr)}
.dgwrap{position:relative}.dggear{position:absolute;right:0;top:0;width:38px;height:38px;padding:0;margin:0;display:flex;align-items:center;justify-content:center;background:var(--ca);color:var(--tx);border:1px solid var(--bd)}
.dgi{display:flex;align-items:center;gap:12px;text-align:left;width:100%;height:auto;padding:10px 12px;margin:0 0 8px;background:var(--ca);color:var(--tx);border:1px solid var(--bd);border-radius:10px;font-weight:400}
.dgi .tx{flex:1;min-width:0}.dgi .tx b{display:block;font-size:var(--fs-b);font-weight:600}.dgi .tx span{font-size:var(--fs-m);color:var(--mu)}
@media(max-width:559px){.dgc .tp{flex-direction:column;align-items:flex-start;gap:8px;position:relative}.dgc .tp .dgch{position:absolute;top:0;right:0}.dgc .tt{width:100%}.dgic{width:34px;height:34px}.dgc{padding:10px}}
@media(min-width:560px){.dgc .ft{flex-direction:row;align-items:center;justify-content:space-between}.dgc .dgs{align-self:auto}}`;document.head.appendChild(s)}
const dgSvg=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const DI={cal:dgSvg('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M16 3v4M8 3v4M4 11h16"/>'),
  ch:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  bars:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-6M12 20V6M19 20v-10"/></svg>',
  book:'<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5C5 4.5 8 4.5 12 6.5c4-2 7-2 9-1v13c-2-1-5-1-9 1-4-2-7-2-9-1z"/><path d="M12 6.5v13"/></svg>',
  ok:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  al:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/></svg>',
  rl:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  pl:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  pg:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>',
  pre:dgSvg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')};
/* ---------- carregar tudo da turma (uma vez) ---------- */
async function diarioTela(){dgCss();if(!cfg.url)return conf();h('<p>Carregando…</p>','diario');
  try{await Promise.all([escCarrega(),S.turmas&&S.turmas.length?0:api('turmas').then(j=>{S.turmas=j.turmas}),carrega('lanc')])}catch{}
  DG.ativo=dgAtivo();DG.turma=turmaAtiva();
  if(!DG.ativo)return dgHub();
  try{const[b,al,rs,sm]=await Promise.all([api('bimestres',{ano:DG.ativo.ano},false,true),api('alunosSit',{turma:DG.turma}),api('resumoDiario',{ano:DG.ativo.ano,turma:DG.turma},false,true),api('simulados',{},false,true)]);
    DG.B=b.bimestres;DG.alunos=al.alunos.filter(a=>!a.arq).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));DG.sims=sm.simulados||[];
    DG.dados={};rs.lanc.forEach(x=>{dgDadosDe(x.periodo).d=x.dados&&x.dados.v?x.dados:{v:{},sim:{}}});rs.vistos.forEach(x=>{dgDadosDe(x.periodo).vis[x.parte]=x.dados})}
  catch{DG.B=[];DG.alunos=[];DG.dados={}}
  DG.foto={};const nomes=new Set();Object.values(DG.dados).forEach(x=>Object.values(x.d.sim||{}).forEach(n=>n&&nomes.add(n)));for(const nm of nomes)await dgFoto(nm);
  dgRecalc();dgHub()}
async function dgFoto(nm){try{const r=await api('notas',{simulado:nm,turma:DG.turma},false,true),sm=DG.sims.find(x=>x.simulado==nm),mx=+(sm&&sm.notaMax)||10,f={};(r.notas||[]).forEach(x=>{if(x.nota!=='')f[x.id]=+x.nota/mx});DG.foto[nm]=f}catch{DG.foto[nm]={}}}
function dgDadosDe(per){return DG.dados[per]||(DG.dados[per]={d:{v:{},sim:{}},vis:{}})}
function dgRecalc(){DG.cont={};DG.ativo&&DG.ativo.per.forEach((_,j)=>{const per=j+1,cf=dgCfgDe(per,DG.turma);if(!cf)return;const x=dgDadosDe(per);
  Object.assign(LC,{cf,d:x.d,vis:x.vis,foto:DG.foto,alunos:DG.alunos});let l=0;DG.alunos.forEach(a=>cf.notas.forEach((_,k)=>{if(lcTem(a,k))l++}));DG.cont[per]={tot:DG.alunos.length*cf.notas.length,l}})}
function dgAtualiza(){dgRecalc();const e=document.getElementById('lcnotas');if(e&&DG.aba=='Notas'){lcPrep(DG.per);e.innerHTML=lcAbaNotas()}}
function dgStatus(j){const a=DG.ativo,p=a.per[j],per=j+1,cf=dgCfgDe(per,DG.turma),c=DG.cont[per],hoje=dgHoje();
  if(!cf)return{k:'mon',t:'Montar',ic:DI.pl,c:'Defina as notas deste bimestre'};
  const fal=c.tot-c.l,bar=c.tot?c.l/c.tot:0;
  if(p.i&&hoje<p.i)return{k:'agu',t:'Aguardando',ic:DI.rl,c:`Notas lançadas: ${c.l} de ${c.tot}`,bar};
  if(!p.f||hoje<=p.f)return{k:'and',t:'Em andamento',ic:DI.pg,c:`Notas lançadas: ${c.l} de ${c.tot}`,bar};
  return fal>0?{k:'pen',t:'Pendente',ic:DI.al,c:`<span class=dgfal>Faltam ${fal} nota${fal>1?'s':''}</span>`,fal}:{k:'fin',t:'Finalizado',ic:DI.ok,c:'Todas as notas lançadas'}}
/* ---------- tela inicial ---------- */
function dgHub(){const a=DG.ativo,T=S.turmas||[];
  if(!a)return h(`${cabec('Diário','','irInicio()')}<p>Cadastre o ano letivo para montar os bimestres.</p><button onclick="anoTela()">Ano letivo</button><button class=g onclick="irNotas()">Notas por simulado</button>`,'diario');
  h(`<div class=dgh>${DI.book}<div><h1 style="margin:0">Diário</h1><small class=f11>${esc((S.esc||{}).disciplina||'')}${(S.esc||{}).disciplina?' · ':''}ano letivo ${esc(a.ano)}</small></div></div>
  <label class=f1>Turma</label><select onchange="setTurma(this.value);diarioTela()">${T.map(t=>`<option ${t==DG.turma?'selected':''}>${esc(t)}</option>`).join('')}</select>
  <div class=dgg>${a.per.map((p,j)=>{const s=dgStatus(j);return `<button class=dgc type=button onclick="dgBim(${j+1},'Notas')"><span class=tp><span class=dgic>${DI.cal}</span><span class=tt><b>${dgCap(dgNomeP(a,j))}</b><span>${p.i?dgFd(p.i)+' a '+dgFd(p.f):'Sem datas'}</span></span><span class=dgch>${DI.ch}</span></span>
    <span class=ft><span class=ct>${s.k=='mon'||s.k=='pen'||s.k=='fin'?'':DI.bars}<span>${s.c}</span></span><span class="dgs ${s.k}">${s.ic}${s.t}</span></span>${s.bar!=null?`<span class=dgbar><i style="width:${Math.round(s.bar*100)}%"></i></span>`:''}</button>`}).join('')}</div>
  <button class=g type=button onclick="msg('O resultado do ano (Final) vem em uma próxima etapa.')">Final · resultado do ano</button>
  <button class=g type=button onclick="irNotas()">Notas por simulado</button>`,'diario');$('#app').classList.add('wide')}
/* ---------- bimestre com abas ---------- */
function dgCab(per,aba){const a=DG.ativo,j=per-1,p=a.per[j],T=['Notas','Vistos','Avaliações','Resultados','Fechamento'],ir={Notas:`dgBim(${per},'Notas')`,Vistos:`dgBim(${per},'Vistos')`,'Avaliações':'dgAvals()',Resultados:'dgResult()',Fechamento:`dgBim(${per},'Fechamento')`};
  return `<div class=dgwrap>${cabec(dgCap(dgNomeP(a,j)),esc((S.esc||{}).disciplina||'')+' · '+esc(DG.turma)+(p.i?' · '+dgFd(p.i)+' a '+dgFd(p.f):''),'dgHub()')}<button class="dggear" type=button aria-label="Preferências" title="Preferências" onclick="dgGuia(${per})">${DI.pre}</button></div><div class=dgtabs>${T.map(t=>`<button type=button class="${aba==t?'on':''}" onclick="${ir[t]}">${t}</button>`).join('')}</div>`}
const dgPartesVistos=(cf)=>cf.notas.flatMap((n,k)=>(n.partes||[]).map((q,i)=>({k,i,q,n})).filter(y=>y.n.tipo=='som'&&y.q.t=='vistos'));
function dgBim(per,aba){dgCss();if(per)DG.per=per;if(aba)DG.aba=aba;per=DG.per;const a=DG.ativo,j=per-1,p=a.per[j],cf=dgCfgDe(per,DG.turma);FIL=null;
  if(!cf){const cab=`<div class=dgwrap>${cabec(dgCap(dgNomeP(a,j)),esc(DG.turma)+(p.i?' · '+dgFd(p.i)+' a '+dgFd(p.f):''),'dgHub()')}</div>`;
    return h(`${cab}<div style="background:var(--ca);border:1px solid var(--bd);border-radius:10px;padding:12px;margin:0 0 12px"><b>Este bimestre ainda não foi montado.</b><small class=f11 style="display:block">Defina as notas, a média e a recuperação para liberar as abas.</small></div><button type=button onclick="dgGuia(${per})">Montar bimestre</button>`,'diario')}
  dgRecalc();
  if(DG.aba=='Vistos'){const L=dgPartesVistos(cf);if(L.length==1)return vistosTela(per,L[0].k+'.'+L[0].i)}
  let corpo='';if(DG.aba=='Vistos')corpo=dgVistosHtml();else if(DG.aba=='Fechamento')corpo=dgFechaHtml();else{DG.aba='Notas';lcPrep(per);corpo=`<div id=lcnotas>${lcAbaNotas()}</div>`}
  h(`${dgCab(per,DG.aba)}${corpo}`,'diario');$('#app').classList.add('wide')}
const dgSimsPer=()=>[...new Set(Object.values(dgDadosDe(DG.per).d.sim||{}).filter(Boolean))];
function dgAvals(){FIL=dgSimsPer();notasTela()}
function dgResult(){FIL=dgSimsPer();relTela()}
function dgVistosHtml(){const per=DG.per,cf=dgCfgDe(per,DG.turma),x=dgDadosDe(per);
  const L=cf.notas.flatMap((n,k)=>(n.partes||[]).map((q,i)=>({k,i,q,n})).filter(y=>y.n.tipo=='som'&&y.q.t=='vistos'));
  return L.length?L.map(y=>{const d=x.vis[y.k+'.'+y.i]||{a:[]};return `<button class="g al" type=button onclick="vistosTela(${per},'${y.k}.${y.i}')"><span>${esc(y.q.nome)} <small class=f11>${esc(y.n.nome)} · vale ${dgF(y.q.p)}</small></span><span>${d.a.length} ativ. ›</span></button>`}).join(''):`<p>Este bimestre não tem uma parte do tipo "vistos". Adicione uma em Preferências, na nota que usa vistos.</p><button type=button onclick="dgGuia(${per})">Abrir Preferências</button>`}
function dgFechaHtml(){const per=DG.per,cf=dgCfgDe(per,DG.turma),c=DG.cont[per];lcPrep(per);
  const falta=cf.notas.map((n,k)=>({n,k,f:DG.alunos.filter(a=>!lcTem(a,k)).length})),rec=DG.alunos.reduce((t,a)=>t+cf.notas.filter((_,k)=>lcRv(a,k)!=null).length,0);
  const lin=(ok,t,d)=>`<div class=dgi style="cursor:default"><span class=dgic style="${ok?'':'color:var(--lo)'}">${ok?DI.ok:DI.al}</span><span class=tx><b>${t}</b><span>${d}</span></span></div>`;
  return falta.map(y=>lin(y.f==0,`Nota ${y.k+1} · ${esc(y.n.nome)}`,y.f==0?'Lançada para todos os alunos':`Faltam ${y.f} aluno${y.f>1?'s':''}`)).join('')
    +lin(true,'Recuperações',rec?rec+' lançada'+(rec>1?'s':''):'Nenhuma lançada (em branco não interfere)')
    +`<small class=f11>${c.tot-c.l>0?`Faltam ${c.tot-c.l} notas no total.`:'Tudo lançado.'}</small><div class=br style="margin-top:8px"><button type=button style="width:auto;flex:1" onclick="dgBim(${per},'Notas')">Ir para a tabela e enviar ou copiar</button></div>`}
/* ---------- Preferências: guia do bimestre ---------- */
function dgGuia(per){DG.per=per;DG.p=0;DG.sel=0;DG.turmas=[DG.turma];
  const c=dgCfgDe(per,DG.turma);DG.novo=!c;DG.cfg=c?JSON.parse(JSON.stringify(c)):dgCfgPadrao();
  DG.cfg.rec=Object.assign({dentro:false},DG.cfg.rec,{ativo:true});DG.cfg.notas.forEach(n=>{if(!n.fonte)n.fonte='mao'});dgDes()}
function dgCopia(per){const c=dgCfgDe(per,DG.turma);if(!c)return;DG.cfg=JSON.parse(JSON.stringify(c));msg('Copiado do '+dgNomeP(DG.ativo,per-1)+'.');dgDes()}
function dgSoma(n){return n.partes.reduce((s,p)=>s+(+p.p||0),0)}
function dgOk(){const C=DG.cfg;for(const n of C.notas){if(!n.nome.trim())return 'Dê um nome a cada nota.';if(n.tipo=='som'){if(!n.partes.length)return n.nome+': adicione ao menos uma parte.';if(Math.abs(dgSoma(n)-n.max)>.001)return n.nome+': a soma das partes ('+dgF(dgSoma(n))+') precisa ser '+dgF(n.max)+'.'}}return ''}
function dgIr(k){if(k>0&&DG.p==1){const e=dgOk();if(e)return msg(e)}DG.p=Math.max(0,Math.min(3,DG.p+k));dgDes()}
function dgN(k){const C=DG.cfg;if(k>0&&C.notas.length<6)C.notas.push(dgNovaNota(C.notas.length));if(k<0&&C.notas.length>1)C.notas.pop();if(DG.sel>=C.notas.length)DG.sel=C.notas.length-1;dgDes()}
function dgTipo(t){const n=DG.cfg.notas[DG.sel];n.tipo=t;if(t=='som'&&!n.partes.length)n.partes=[{nome:'Vistos',t:'vistos',p:n.max}];dgDes()}
function dgAvN(f,k,lo,hi){const n=DG.cfg.notas[DG.sel];n[f]=Math.max(lo,Math.min(hi,n[f]+k));if(n.d>n.n-1)n.d=n.n-1;n.fontes=Array.from({length:n.n},(_,i)=>n.fontes[i]||'foto');dgDes()}
const dgPassos=['Quantas notas','Monte cada nota','Média e recuperação','Resumo'];
function dgDes(){const a=DG.ativo,C=DG.cfg,n=C.notas[DG.sel];let b='';
  if(DG.p==0){const outros=a.per.map((_,j)=>j+1).filter(k=>k!=DG.per&&dgCfgDe(k,DG.turma));
    b=`<label class=f1>Quantas notas terá este ${dgNomeP(a,DG.per-1).slice(3)}?</label><div class=fg><button class=tg type=button onclick="dgN(-1)" aria-label="Menos">−</button><b style="min-width:28px;text-align:center;align-self:center">${C.notas.length}</b><button class=tg type=button onclick="dgN(1)" aria-label="Mais">+</button></div>
    <small class=f11>O padrão da maioria das escolas é 3. Você pode mudar depois.</small>
    ${outros.length?`<label class=f1>Ou copie a montagem de outro período</label><div class=fg>${outros.map(k=>`<button class=tg type=button onclick="dgCopia(${k})">${dgNomeP(a,k-1)}</button>`).join('')}</div>`:''}`}
  if(DG.p==1){b=`<div class=fg>${C.notas.map((x,j)=>`<button class="tg ${j==DG.sel?'on':''}" type=button onclick="DG.sel=${j};dgDes()">Nota ${j+1}</button>`).join('')}</div>
    <label class=f1>Nome</label><input class=fi value="${esc(n.nome)}" oninput="DG.cfg.notas[DG.sel].nome=this.value">
    <label class=f1>Vale até (pontos)</label><input class=fi type=text inputmode=decimal style="max-width:90px" value="${esc(String(n.max).replace('.',','))}" onchange="DG.cfg.notas[DG.sel].max=Math.max(1,parseFloat(this.value.replace(',','.'))||10);dgDes()">
    <label class=f1>Como esta nota é formada?</label><div class=fg>${DG_TIPOS.map(t=>`<button class="tg ${n.tipo==t[0]?'on':''}" type=button onclick="dgTipo('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
    if(n.tipo=='dir')b+=`<label class=f1>De onde vem a nota?</label><div class=fg><button class="tg ${n.fonte!='foto'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fonte='mao';dgDes()">Digitada</button><button class="tg ${n.fonte=='foto'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fonte='foto';dgDes()">Corrigida por foto</button></div>
      <small class=f11>${n.fonte=='foto'?'A nota vem de um simulado corrigido pelo app e é convertida para '+dgF(n.max)+' pontos. O simulado é escolhido em Lançar por nota, e você pode digitar a nota de um aluno específico.':'Uma nota única por aluno, como uma prova global valendo '+dgF(n.max)+'. Em Lançar por nota → Escolher você define se digita em pontos ou em %.'}</small>`;
    if(n.tipo=='ava')b+=`<label class=f1>Quantas avaliações: ${n.n}</label><div class=fg><button class=tg type=button onclick="dgAvN('n',-1,2,6)">−</button><button class=tg type=button onclick="dgAvN('n',1,2,6)">+</button></div>
      <label class=f1>Descartar as menores: ${n.d}</label><div class=fg><button class=tg type=button onclick="dgAvN('d',-1,0,5)">−</button><button class=tg type=button onclick="dgAvN('d',1,0,5)">+</button></div>
      <small class=f11>Cada avaliação vale ${dgF(n.max/(n.n-n.d))}. Contam as ${n.n-n.d} melhores de ${n.n}, somando ${dgF(n.max)}.</small>
      <label class=f1>De onde vem cada nota?</label>${n.fontes.map((f,i)=>`<small class=f11 style="display:block;margin:6px 0 2px">Avaliação ${i+1}</small><div class=fg><button class="tg ${f=='foto'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fontes[${i}]='foto';dgDes()">Correção por foto</button><button class="tg ${f=='mao'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fontes[${i}]='mao';dgDes()">Lançada à mão</button></div>`).join('')}
      <small class=f11>Mesmo nas avaliações por foto, você pode digitar a nota de um aluno específico em Lançar por nota.</small>`;
    if(n.tipo=='som'){b+=`<label class=f1>Partes da nota</label>`+n.partes.map((p,j)=>`<div class=bq><input class=fi value="${esc(p.nome)}" oninput="DG.cfg.notas[DG.sel].partes[${j}].nome=this.value"><input class=fi type=text inputmode=decimal style="max-width:60px;text-align:center" value="${esc(String(p.p).replace('.',','))}" onchange="DG.cfg.notas[DG.sel].partes[${j}].p=parseFloat(this.value.replace(',','.'))||0;dgDes()"><button class=sx type=button aria-label="Remover" onclick="DG.cfg.notas[DG.sel].partes.splice(${j},1);dgDes()">×</button></div>
      <div class=fg>${DG_PT.map(t=>`<button class="tg ${p.t==t[0]?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].partes[${j}].t='${t[0]}';dgDes()">${t[1]}</button>`).join('')}</div><small class=f11>${DG_PTD[p.t]}</small>`).join('')
      +`<div class=br><button class=ob type=button onclick="DG.cfg.notas[DG.sel].partes.push({nome:'Nova parte',t:'criterio',p:1});dgDes()">+ Adicionar parte</button></div>
      <small class="f11 ${Math.abs(dgSoma(n)-n.max)<.001?'':'w'}">Soma das partes: ${dgF(dgSoma(n))} de ${dgF(n.max)}</small>`}
    b+=`<label class=f1>Arredondar esta nota?</label><div class=fg><button class="tg ${!n.arr?'on':''}" type=button onclick="delete DG.cfg.notas[DG.sel].arr;dgDes()">Não</button><button class="tg ${n.arr?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].arr=1;dgDes()">Sim, para inteiro</button></div><small class=f11>${n.arr?'Soma tudo e arredonda só o resultado da nota: 8,8 vira 9,0 e 7,5 vira 8,0. A nota arredondada vai para a Visão geral e para a média.':'A nota fica com as casas decimais que a soma der.'}</small>`}
  if(DG.p==2){const temAva=C.notas.some(x=>x.tipo=='ava');
    b=`<label class=f1>Como as notas formam a média?</label><div class=fg>${[['media','Média simples'],['soma','Soma dos pontos'],['pond','Média ponderada']].map(t=>`<button class="tg ${C.regra==t[0]?'on':''}" type=button onclick="DG.cfg.regra='${t[0]}';dgDes()">${t[1]}</button>`).join('')}</div>
    <small class=f11>${{media:'Soma as notas e divide pela quantidade.',soma:'Soma os pontos de todas as notas.',pond:'Cada nota tem um peso; as mais importantes puxam mais a média.'}[C.regra]}</small>
    ${C.regra=='pond'?C.notas.map((x,j)=>`<div class=bq><span>${esc(x.nome)}</span><input class=fi type=text inputmode=numeric style="max-width:60px;text-align:center" value="${x.peso}" onchange="DG.cfg.notas[${j}].peso=Math.max(1,parseInt(this.value)||1);dgDes()"></div>`).join(''):''}
    <label class=f1>Média mínima para passar</label><input class=fi type=text inputmode=decimal style="max-width:90px" value="${esc(String(C.min).replace('.',','))}" onchange="DG.cfg.min=parseFloat(this.value.replace(',','.'))||6;dgDes()">
    <label class=f1>Recuperação</label><small class=f11>Cada nota tem a sua coluna de recuperação (R1, R2, R3), com o mesmo valor máximo dela. Em branco, não interfere em nada; preenchida, só vale se for maior que a nota.</small>
    ${temAva?`<div class=fg><button class="tg ${C.rec.dentro?'on':''}" type=button onclick="DG.cfg.rec.dentro=!DG.cfg.rec.dentro;dgDes()">Nas notas com várias avaliações, a recuperação troca a pior avaliação</button></div>`:''}`}
  if(DG.p==3){const T=S.turmas||[];
    b=`<label class=f1>Resumo</label>${C.notas.map((x,j)=>`<small class=f11 style="display:block;margin:0 0 4px;font-size:var(--fs-b)">${j+1}. ${esc(x.nome)} · até ${dgF(x.max)} · ${x.tipo=='dir'?(x.fonte=='foto'?'corrigida por foto':'valor direto'):x.tipo=='ava'?x.n+' avaliações, contam '+(x.n-x.d)+' melhores':x.partes.length+' partes somadas'}</small>`).join('')}
    <small class=f11>Média ${C.regra=='media'?'simples':C.regra=='soma'?'por soma':'ponderada'} · mínimo ${dgF(C.min)} · recuperação por nota${C.rec.dentro?', trocando a pior avaliação nas notas com várias':''}</small>
    <label class=f1>Aplicar a quais turmas?</label><div class=fg>${T.map(t=>`<button class="tg ${DG.turmas.includes(t)?'on':''}" type=button data-t="${esc(t)}" onclick="dgTurma(this.dataset.t)">${esc(t)}</button>`).join('')}</div>`}
  h(`${cabec('Preferências',dgCap(dgNomeP(a,DG.per-1))+' · passo '+(DG.p+1)+' de 4 · '+dgPassos[DG.p],'dgBim()')}${b}
  <div class=br style="margin-top:12px">${DG.p>0?'<button class=ob type=button onclick="dgIr(-1)">Voltar</button>':''}${DG.p<3?'<button type=button style="width:auto;flex:1" onclick="dgIr(1)">Avançar</button>':'<button type=button style="width:auto;flex:1" onclick="dgSalva()">'+(DG.novo?'Criar bimestre':'Salvar alterações')+'</button>'}</div>`,'diario')}
function dgTurma(t){const i=DG.turmas.indexOf(t);if(i>=0)DG.turmas.splice(i,1);else DG.turmas.push(t);dgDes()}
async function dgSalva(){const e=dgOk();if(e)return msg(e);if(!DG.turmas.length)return msg('Escolha ao menos uma turma.');
  const C=DG.cfg;C.rec={ativo:true,dentro:!!C.rec.dentro};C.notas.forEach(n=>{n.nome=n.nome.trim();if(!n.arr)delete n.arr;if(n.tipo!='ava'){delete n.fontes;delete n.uns}if(n.tipo!='dir'){delete n.fonte;delete n.un;delete n.rf;delete n.ru}});
  const p={ano:DG.ativo.ano,periodo:DG.per,turmas:DG.turmas,config:JSON.stringify(C)};
  try{await api('salvarBimestre',p,true)}catch{return}
  DG.turmas.forEach(t=>{const i=DG.B.findIndex(x=>x.periodo==DG.per&&x.turma==t),r={ano:p.ano,periodo:DG.per,turma:t,config:JSON.parse(p.config)};if(i>=0)DG.B[i]=r;else DG.B.push(r)});
  dgRecalc();msg('Bimestre salvo.');dgBim(DG.per,'Notas')}
