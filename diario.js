/* Diário — etapa 2: hub dos períodos e guia para montar o bimestre.
   Config de um período: {notas:[{nome,max,tipo:'dir'|'ava'|'som',n,d,fontes:['foto'|'mao'],partes:[{nome,t,p}],peso}],
   regra:'media'|'soma'|'pond', min, rec:{ativo,dentro}}. Guardada por ano + período + turma (aba Bimestres). */
const DG={ano:null,ativo:null,B:[],per:1,cfg:null,p:0,sel:0,turmas:[]};
const DG_TIPOS=[['dir','Valor direto'],['ava','Várias avaliações'],['som','Soma de partes']];
const DG_PT=[['vistos','Vistos'],['criterio','Critério'],['extra','Extras']];
const DG_PTD={vistos:'Você cadastra as atividades e marca quem fez. A nota sai da proporção de vistos.',criterio:'Você dá uma nota ou nível a cada aluno (participação, comportamento).',extra:'Pontos dados a alunos específicos, com o motivo.'};
const dgF=x=>(Math.round(x*10)/10).toLocaleString('pt-BR');
const dgNovaNota=i=>({nome:'Nota '+(i+1),max:10,tipo:'dir',n:2,d:0,fontes:['foto','foto'],partes:[],peso:1});
const dgCfgPadrao=()=>({notas:[0,1,2].map(dgNovaNota),regra:'media',min:6,rec:{ativo:false,dentro:false}});
function dgAtivo(){let a=[];try{a=JSON.parse((S.esc||{}).anos||'[]')}catch{}return (Array.isArray(a)?a:[]).find(x=>x.ativo)||null}
const dgNomeP=(a,j)=>`${j+1}º ${a.tipo==3?'trimestre':a.tipo==2?'semestre':'bimestre'}`;
const dgFd=v=>v?v.slice(5).split('-').reverse().join('/'):'';
async function diarioTela(){if(!cfg.url)return conf();h('<p>Carregando…</p>','diario');
  try{await Promise.all([escCarrega(),S.turmas&&S.turmas.length?0:api('turmas').then(j=>{S.turmas=j.turmas})])}catch{}
  DG.ativo=dgAtivo();DG.turma=turmaAtiva();
  if(DG.ativo)try{DG.B=(await api('bimestres',{ano:DG.ativo.ano},false,true)).bimestres}catch{DG.B=[]}
  dgHub()}
const dgCfgDe=(per,turma)=>{const b=DG.B.find(x=>x.periodo==per&&x.turma==turma);return b?b.config:null};
function dgVistosHub(){const a=DG.ativo,L=[];
  a.per.forEach((_,j)=>{const c=dgCfgDe(j+1,DG.turma);if(!c)return;c.notas.forEach((n,k)=>(n.partes||[]).forEach((p,q)=>{if(n.tipo=='som'&&p.t=='vistos')L.push(`<button class="g al" type=button onclick="vistosTela(${j+1},'${k}.${q}')"><span>${dgNomeP(a,j)} · ${esc(p.nome)} <small class=f11>${esc(n.nome)}</small></span><span>›</span></button>`)}))});
  return L.length?`<label class=f1>Vistos</label>${L.join('')}`:''}
function dgNotasHub(){const a=DG.ativo,L=a.per.map((_,j)=>dgCfgDe(j+1,DG.turma)?`<button class="g al" type=button onclick="lancTela(${j+1})"><span>${dgNomeP(a,j)}</span><span>›</span></button>`:'').join('');
  return L?`<label class=f1>Notas da turma</label>${L}`:''}
function dgHub(){const a=DG.ativo,T=S.turmas||[];
  if(!a)return h(`${cabec('Diário','','irInicio()')}<p>Cadastre o ano letivo para montar os bimestres.</p><button onclick="anoTela()">Ano letivo</button>
    <button class=g onclick="irNotas()">Notas por simulado</button>`,'diario');
  h(`${cabec('Diário','Ano letivo '+esc(a.ano),'irInicio()')}
  <label class=f1>Turma</label><select onchange="setTurma(this.value);DG.turma=this.value;dgHub()">${T.map(t=>`<option ${t==DG.turma?'selected':''}>${esc(t)}</option>`).join('')}</select>
  <label class=f1>Períodos</label>
  ${a.per.map((p,j)=>{const c=dgCfgDe(j+1,DG.turma);return `<button class="g al" onclick="dgGuia(${j+1})"><span>${dgNomeP(a,j)}${p.i?` <small class=f11>${dgFd(p.i)} a ${dgFd(p.f)}</small>`:''}</span><span>${c?c.notas.length+' notas · editar ›':'montar ›'}</span></button>`}).join('')}
  ${dgVistosHub()}
  ${dgNotasHub()}
  <label class=f1>Outros</label><button class="g al" onclick="irNotas()"><span>Notas por simulado</span><span>›</span></button>
  <small class=f11>Montar o período define como você avalia: as notas, a média e a recuperação. O lançamento de notas vem na próxima etapa.</small>`,'diario')}
/* ---------- guia ---------- */
function dgGuia(per){const a=DG.ativo;DG.per=per;DG.p=0;DG.sel=0;DG.turmas=[DG.turma];
  const c=dgCfgDe(per,DG.turma);DG.novo=!c;DG.cfg=c?JSON.parse(JSON.stringify(c)):dgCfgPadrao();dgDes()}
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
    if(n.tipo=='dir')b+=`<small class=f11>Uma nota única por aluno, como uma prova global valendo ${dgF(n.max)}.</small>`;
    if(n.tipo=='ava')b+=`<label class=f1>Quantas avaliações: ${n.n}</label><div class=fg><button class=tg type=button onclick="dgAvN('n',-1,2,6)">−</button><button class=tg type=button onclick="dgAvN('n',1,2,6)">+</button></div>
      <label class=f1>Descartar as menores: ${n.d}</label><div class=fg><button class=tg type=button onclick="dgAvN('d',-1,0,5)">−</button><button class=tg type=button onclick="dgAvN('d',1,0,5)">+</button></div>
      <small class=f11>Cada avaliação vale ${dgF(n.max/(n.n-n.d))}. Contam as ${n.n-n.d} melhores de ${n.n}, somando ${dgF(n.max)}.</small>
      <label class=f1>De onde vem cada nota?</label>${n.fontes.map((f,i)=>`<small class=f11 style="display:block;margin:6px 0 2px">Avaliação ${i+1}</small><div class=fg><button class="tg ${f=='foto'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fontes[${i}]='foto';dgDes()">Correção por foto</button><button class="tg ${f=='mao'?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].fontes[${i}]='mao';dgDes()">Lançada à mão</button></div>`).join('')}`;
    if(n.tipo=='som'){b+=`<label class=f1>Partes da nota</label>`+n.partes.map((p,j)=>`<div class=bq><input class=fi value="${esc(p.nome)}" oninput="DG.cfg.notas[DG.sel].partes[${j}].nome=this.value"><input class=fi type=text inputmode=decimal style="max-width:60px;text-align:center" value="${esc(String(p.p).replace('.',','))}" onchange="DG.cfg.notas[DG.sel].partes[${j}].p=parseFloat(this.value.replace(',','.'))||0;dgDes()"><button class=sx type=button aria-label="Remover" onclick="DG.cfg.notas[DG.sel].partes.splice(${j},1);dgDes()">×</button></div>
      <div class=fg>${DG_PT.map(t=>`<button class="tg ${p.t==t[0]?'on':''}" type=button onclick="DG.cfg.notas[DG.sel].partes[${j}].t='${t[0]}';dgDes()">${t[1]}</button>`).join('')}</div><small class=f11>${DG_PTD[p.t]}</small>`).join('')
      +`<div class=br><button class=ob type=button onclick="DG.cfg.notas[DG.sel].partes.push({nome:'Nova parte',t:'criterio',p:1});dgDes()">+ Adicionar parte</button></div>
      <small class="f11 ${Math.abs(dgSoma(n)-n.max)<.001?'':'w'}">Soma das partes: ${dgF(dgSoma(n))} de ${dgF(n.max)}</small>`}}
  if(DG.p==2){const temAva=C.notas.some(x=>x.tipo=='ava');
    b=`<label class=f1>Como as notas formam a média?</label><div class=fg>${[['media','Média simples'],['soma','Soma dos pontos'],['pond','Média ponderada']].map(t=>`<button class="tg ${C.regra==t[0]?'on':''}" type=button onclick="DG.cfg.regra='${t[0]}';dgDes()">${t[1]}</button>`).join('')}</div>
    <small class=f11>${{media:'Soma as notas e divide pela quantidade.',soma:'Soma os pontos de todas as notas.',pond:'Cada nota tem um peso; as mais importantes puxam mais a média.'}[C.regra]}</small>
    ${C.regra=='pond'?C.notas.map((x,j)=>`<div class=bq><span>${esc(x.nome)}</span><input class=fi type=text inputmode=numeric style="max-width:60px;text-align:center" value="${x.peso}" onchange="DG.cfg.notas[${j}].peso=Math.max(1,parseInt(this.value)||1);dgDes()"></div>`).join(''):''}
    <label class=f1>Média mínima para passar</label><input class=fi type=text inputmode=decimal style="max-width:90px" value="${esc(String(C.min).replace('.',','))}" onchange="DG.cfg.min=parseFloat(this.value.replace(',','.'))||6;dgDes()">
    <label class=f1>Recuperação por nota</label><div class=fg><button class="tg ${C.rec.ativo?'on':''}" type=button onclick="DG.cfg.rec.ativo=!DG.cfg.rec.ativo;dgDes()">${C.rec.ativo?'Sim, usar R1, R2, R3':'Não usar'}</button></div>
    <small class=f11>${C.rec.ativo?'Cada nota ganha a sua coluna de recuperação, com o mesmo valor máximo dela. Só vale se for maior que a nota; em branco, não interfere em nada.':'As notas ficam como foram lançadas.'}</small>
    ${C.rec.ativo&&temAva?`<div class=fg><button class="tg ${C.rec.dentro?'on':''}" type=button onclick="DG.cfg.rec.dentro=!DG.cfg.rec.dentro;dgDes()">Nas notas com várias avaliações, trocar a pior avaliação</button></div>`:''}`}
  if(DG.p==3){const T=S.turmas||[];
    b=`<label class=f1>Resumo</label>${C.notas.map((x,j)=>`<small class=f11 style="display:block;margin:0 0 4px;font-size:var(--fs-b)">${j+1}. ${esc(x.nome)} · até ${dgF(x.max)} · ${x.tipo=='dir'?'valor direto':x.tipo=='ava'?x.n+' avaliações, contam '+(x.n-x.d)+' melhores':x.partes.length+' partes somadas'}</small>`).join('')}
    <small class=f11>Média ${C.regra=='media'?'simples':C.regra=='soma'?'por soma':'ponderada'} · mínimo ${dgF(C.min)} · recuperação ${C.rec.ativo?'por nota'+(C.rec.dentro?' e dentro das notas':''):'não usada'}</small>
    <label class=f1>Aplicar a quais turmas?</label><div class=fg>${T.map(t=>`<button class="tg ${DG.turmas.includes(t)?'on':''}" type=button data-t="${esc(t)}" onclick="dgTurma(this.dataset.t)">${esc(t)}</button>`).join('')}</div>`}
  h(`${cabec(dgNomeP(a,DG.per-1).replace(/^./,c=>c.toUpperCase()),'Passo '+(DG.p+1)+' de 4 · '+dgPassos[DG.p],'dgHub()')}${b}
  <div class=br style="margin-top:12px">${DG.p>0?'<button class=ob type=button onclick="dgIr(-1)">Voltar</button>':''}${DG.p<3?'<button type=button style="width:auto;flex:1" onclick="dgIr(1)">Avançar</button>':'<button type=button style="width:auto;flex:1" onclick="dgSalva()">'+(DG.novo?'Criar bimestre':'Salvar alterações')+'</button>'}</div>`,'diario')}
function dgTurma(t){const i=DG.turmas.indexOf(t);if(i>=0)DG.turmas.splice(i,1);else DG.turmas.push(t);dgDes()}
async function dgSalva(){const e=dgOk();if(e)return msg(e);if(!DG.turmas.length)return msg('Escolha ao menos uma turma.');
  const C=DG.cfg;C.notas.forEach(n=>{n.nome=n.nome.trim();if(n.tipo!='ava'){delete n.fontes}});
  const p={ano:DG.ativo.ano,periodo:DG.per,turmas:DG.turmas,config:JSON.stringify(C)};
  try{await api('salvarBimestre',p,true)}catch{return}
  DG.turmas.forEach(t=>{const i=DG.B.findIndex(x=>x.periodo==DG.per&&x.turma==t),r={ano:p.ano,periodo:DG.per,turma:t,config:JSON.parse(p.config)};if(i>=0)DG.B[i]=r;else DG.B.push(r)});
  msg('Bimestre salvo.');dgHub()}
