/* Diário — etapa 3: vistos. Duas visões da mesma marcação: A (por atividade) e B (grade alunos × atividades).
   Dados de uma parte "vistos": {a:[{n,d}], m:{idAluno:"1011"}} (um caractere por atividade; 1 = fez). Aba Vistos, por ano+período+turma+parte. */
const VS={per:1,parte:'0.0',pts:0,nome:'',alunos:[],d:{a:[],m:{}},modo:'A',at:0,st:'',tm:null,sujo:false};
const vsF=x=>nf(x);
const vsHoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const vsFd=v=>v?v.slice(5).split('-').reverse().join('/'):'';
function vsCss(){if(document.getElementById('vscss'))return;const s=document.createElement('style');s.id='vscss';s.textContent=`
.vsr{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:46px;padding:0 12px;margin:0 0 6px;text-align:left;background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}
.vsr.f{background:color-mix(in srgb,var(--pr) 16%,var(--ca));border-color:var(--pr);color:var(--tx)}
.vsr .bx{width:26px;height:26px;border-radius:6px;border:1.5px solid var(--mu);display:flex;align-items:center;justify-content:center;flex:none;font-size:16px;line-height:1}
.vsr.f .bx{background:var(--pr);border-color:var(--pr);color:var(--pt)}
.vsr .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.vsc{overflow-x:auto;border:1px solid var(--bd);border-radius:10px;margin:0 0 8px}
.vsc table{border-collapse:separate;border-spacing:0;font-size:var(--fs-s);width:max-content;min-width:100%}
.vsc th,.vsc td{padding:0;border-bottom:1px solid var(--bd);text-align:center;font-weight:400;background:var(--ca)}
.vsc th{color:var(--mu);padding:8px 4px;font-size:var(--fs-m);cursor:pointer}
.vsc td.n,.vsc th.n{position:sticky;left:0;text-align:left;padding:0 8px;min-width:104px;max-width:104px;border-right:1px solid var(--bd);z-index:1;cursor:default}
.vsc td.n div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:96px}
.vsc button.c{width:100%;min-width:44px;height:44px;padding:0;margin:0;border:0;border-radius:0;background:transparent;color:var(--mu);font-size:16px}
.vsc button.c.f{background:color-mix(in srgb,var(--pr) 16%,var(--ca));color:var(--pr)}
.vsc td.t{min-width:56px;padding:0 6px}`;document.head.appendChild(s)}
async function vistosTela(per,parte){vsCss();const A=DG.ativo,cf=dgCfgDe(per,DG.turma);if(!cf){DG.aba='Notas';return dgBim()}
  const [k,p]=parte.split('.').map(Number),pt=cf.notas[k]&&cf.notas[k].partes[p];if(!pt){DG.aba='Notas';return dgBim()}
  h('<p>Carregando…</p>','diario');
  let al,vi;try{[al,vi]=await Promise.all([api('alunosSit',{turma:DG.turma}),api('vistos',{ano:A.ano,periodo:per,turma:DG.turma})])}catch{DG.aba='Notas';return dgBim()}
  VS.per=per;VS.parte=parte;VS.pts=+pt.p||0;VS.nome=pt.nome;VS.nota=cf.notas[k].nome;
  VS.alunos=al.alunos.filter(a=>!a.arq).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  const r=vi.vistos.find(x=>x.parte==parte);VS.d=r?r.dados:{a:[],m:{}};if(!VS.d.a)VS.d.a=[];if(!VS.d.m)VS.d.m={};
  VS.alunos.forEach(a=>{VS.d.m[a.id]=(VS.d.m[a.id]||'').padEnd(VS.d.a.length,'0').slice(0,VS.d.a.length)});
  VS.modo=LS.vsModo||(matchMedia('(pointer:coarse)').matches?'A':'B');VS.at=Math.max(0,VS.d.a.length-1);VS.st='';VS.sujo=false;vsDes()}
const vsFez=(a,j)=>(VS.d.m[a.id]||'')[j]=='1';
const vsCnt=j=>VS.alunos.filter(a=>vsFez(a,j)).length;
const vsNota=a=>VS.d.a.length?(VS.d.m[a.id]||'').split('').filter(c=>c=='1').length/VS.d.a.length*VS.pts:0;
function vsDes(){const T=VS.d.a.length,n=VS.alunos.length;let b='';
  b=`<div class=fg><button class="tg ${VS.modo=='A'?'on':''}" type=button onclick="vsModo('A')">Por atividade</button><button class="tg ${VS.modo=='B'?'on':''}" type=button onclick="vsModo('B')">Grade</button></div>`;
  if(!T)b+=`<p>Nenhuma atividade ainda. Cada atividade que você pede vale um visto.</p><button type=button onclick="vsNova()">Nova atividade</button>`;
  else if(VS.modo=='A'){const j=VS.at;
    b+=`<div style="overflow-x:auto;white-space:nowrap;margin:0 0 4px">${VS.d.a.map((x,i)=>`<button class="tg ${i==j?'on':''}" type=button style="display:inline-block;width:auto" onclick="VS.at=${i};vsRe()">Ativ. ${i+1} · ${vsCnt(i)}/${n}</button>`).join(' ')} <button class=tg type=button style="display:inline-block;width:auto" onclick="vsNova()">+ Nova</button></div>
    <p style="margin:8px 0 4px;font-size:var(--fs-b)">${esc(VS.d.a[j].n)}${VS.d.a[j].d?' · '+vsFd(VS.d.a[j].d):''} · <b>${vsCnt(j)} de ${n}</b> fizeram</p>
    <div class=br style="margin:0 0 8px"><button class=ob type=button onclick="vsTodos(${j},${vsCnt(j)<n})">${vsCnt(j)<n?'Marcar todos':'Limpar'}</button><button class=ob type=button onclick="vsAtiv(${j})">Editar atividade</button></div>
    ${VS.alunos.map((a,i)=>`<button class="vsr ${vsFez(a,j)?'f':''}" type=button onclick="vsTg(${i},${j})"><span class=nm>${esc(a.nome)}</span><span class=bx>${vsFez(a,j)?'✓':''}</span></button>`).join('')}`}
  else{b+=`<div class=vsc><table><tr><th class=n>Aluno</th>${VS.d.a.map((x,j)=>`<th onclick="vsAtiv(${j})">Ativ. ${j+1}<br><small>${vsFd(x.d)}</small></th>`).join('')}<th style="cursor:default">Nota</th></tr>
    ${VS.alunos.map((a,i)=>`<tr><td class=n><div>${esc(a.nome)}</div></td>${VS.d.a.map((x,j)=>`<td><button class="c ${vsFez(a,j)?'f':''}" type=button aria-label="${esc(a.nome)}, atividade ${j+1}" onclick="vsTg(${i},${j})">${vsFez(a,j)?'✓':'·'}</button></td>`).join('')}<td class=t>${vsF(vsNota(a))}</td></tr>`).join('')}
    <tr><td class=n style="color:var(--mu)">Fizeram</td>${VS.d.a.map((x,j)=>`<td class=t style="height:36px">${vsCnt(j)}</td>`).join('')}<td></td></tr></table></div><div class=br><button class=ob type=button onclick="vsNova()">+ Nova atividade</button></div>`}
  b+=`<small class=f11 id=vss>${esc(VS.st)}</small><small class=f11>Nota dos vistos: vistos feitos ÷ atividades × ${vsF(VS.pts)} pontos${T?'. Total de atividades: '+T+'.':'.'}</small>`;
  h(`${dgCab(VS.per,'Vistos')}<small class=f11>${esc(VS.nome)} · ${esc(VS.nota)} · vale ${vsF(VS.pts)}</small>${b}`,'diario');$('#app').classList.add('wide')}
function vsRe(){const y=scrollY,sc=document.querySelector('.vsc'),x=sc?sc.scrollLeft:0;vsDes();scrollTo(0,y);const s2=document.querySelector('.vsc');if(s2)s2.scrollLeft=x}
function vsModo(m){VS.modo=m;LS.vsModo=m;vsRe()}
function vsTg(i,j){const a=VS.alunos[i],s=(VS.d.m[a.id]||'').split('');s[j]=s[j]=='1'?'0':'1';VS.d.m[a.id]=s.join('');vsMudou();vsRe()}
function vsTodos(j,v){VS.alunos.forEach(a=>{const s=(VS.d.m[a.id]||'').split('');s[j]=v?'1':'0';VS.d.m[a.id]=s.join('')});vsMudou();vsRe()}
function vsNova(){if(VS.d.a.length>=80)return msg('Limite de 80 atividades.');VS.d.a.push({n:'Atividade '+(VS.d.a.length+1),d:vsHoje()});VS.alunos.forEach(a=>{VS.d.m[a.id]=(VS.d.m[a.id]||'')+'0'});VS.at=VS.d.a.length-1;vsMudou();vsRe()}
/* editar uma atividade */
function vsAtiv(j){const x=VS.d.a[j];
  h(`${cabec('Atividade '+(j+1),'','vsDes()')}<label class=f1>Nome</label><input class=fi id=vsn value="${esc(x.n)}" oninput="VS.d.a[${j}].n=this.value;VS.sujo=true">
  <label class=f1>Data</label><button class=dtb type=button onclick="pickData(VS.d.a[${j}].d,v=>{VS.d.a[${j}].d=v;vsAtiv(${j})},true)">${x.d?vsFd(x.d)+'/'+x.d.slice(0,4):'Escolher data'}</button>
  <button type=button onclick="vsMudou();vsDes()">Concluir</button><button class=g type=button onclick="vsExclui(${j})">Excluir atividade</button>`,'diario')}
function vsExclui(j){if(!confirm('Excluir esta atividade? Os vistos marcados nela serão apagados.'))return;
  VS.d.a.splice(j,1);VS.alunos.forEach(a=>{const s=(VS.d.m[a.id]||'').split('');s.splice(j,1);VS.d.m[a.id]=s.join('')});VS.at=Math.max(0,Math.min(VS.at,VS.d.a.length-1));vsMudou();vsDes()}
/* salvar (com espera curta; mostra o estado) */
function vsMudou(){dgDadosDe(VS.per).vis[VS.parte]=VS.d;VS.sujo=true;VS.st='Salvando…';clearTimeout(VS.tm);VS.tm=setTimeout(vsSalva,1000)}
async function vsSalva(){if(!VS.sujo)return;clearTimeout(VS.tm);const dados=JSON.stringify(VS.d);VS.sujo=false;
  try{await api('salvarVistos',{ano:DG.ativo.ano,periodo:VS.per,turma:DG.turma,parte:VS.parte,dados},true,true);VS.st=VS.sujo?'Salvando…':'Salvo.'}
  catch{VS.sujo=true;VS.st='Não salvou. Toque em qualquer marcação para tentar de novo.'}
  const el=document.getElementById('vss');if(el)el.textContent=VS.st}
async function vsSai(){if(VS.sujo)await vsSalva();dgDadosDe(VS.per).vis[VS.parte]=VS.d;dgRecalc();dgBim(VS.per,'Vistos')}
