/* Diário — etapa 4: notas da turma. Lançar por nota (uma coluna por parte), recuperação em cada nota (R1, R2, R3),
   média do período e tabela de 6 colunas para o Lançador de Notas.
   Lançamentos à mão: {v:{idAluno:{chave:numero}}, sim:{"nota.avaliacao":"nome do simulado"}}. Chaves: "k" (valor direto),
   "k.q" (parte critério/extra), "k.i" (avaliação à mão), "rk" (recuperação da nota k). */
const LC={per:1,cf:null,alunos:[],d:{v:{},sim:{}},vis:{},foto:{},modo:'L',nt:0,tm:null,sujo:false,st:'',env:''};
const lcF=x=>(Math.round(x*10)/10).toLocaleString('pt-BR');
const lcZ=x=>x==null||isNaN(x)?0:+x;
function lcCss(){if(document.getElementById('lccss'))return;const s=document.createElement('style');s.id='lccss';s.textContent=`
.lcg{display:grid;align-items:center;column-gap:4px;border-bottom:1px solid var(--bd);min-height:46px}
.lcg.h{min-height:0;padding:2px 0 6px;align-items:end;border-bottom:1px solid var(--bd)}
.lcg:last-child{border-bottom:0}
.lcg .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-s);padding-left:4px}
.lcg.h span{font-size:var(--fs-m);color:var(--mu);text-align:center;line-height:1.2}
.lcg.h span b{display:block;font-weight:600;color:var(--tx)}
.lcg input{width:100%;min-width:0;padding:6px 0;text-align:center;font-size:var(--fs-b);margin:0}
.lcg input.bad{border-color:#e06c6c;color:#e06c6c}
.lcg .ro{text-align:center;font-size:var(--fs-s);color:var(--mu)}
.lcg .nt{text-align:center;font-weight:600;font-size:var(--fs-b)}
.lcs{overflow-x:auto;border:1px solid var(--bd);border-radius:10px;padding:6px 4px;margin:0 0 8px;background:var(--ca)}
.lct{width:100%;border-collapse:collapse;table-layout:fixed;font-size:var(--fs-m)}
.lct th{color:var(--mu);font-weight:400;padding:4px 1px;text-align:center;border-bottom:1px solid var(--bd)}
.lct td{text-align:center;border-bottom:1px solid var(--bd);height:40px;padding:0}
.lct th.n,.lct td.n{text-align:left;width:25%;padding-left:4px}
.lct td.n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-s)}
.lct .up{color:var(--pr)}.lcr{color:#e06c6c}`;document.head.appendChild(s)}
const lcV=(a,k)=>{const x=(LC.d.v[a.id]||{})[k];return x==null?null:x};
function lcSet(a,k,x){(LC.d.v[a.id]=LC.d.v[a.id]||{})[k]=x;if(x==null)delete LC.d.v[a.id][k]}
const lcVis=(a,k,q)=>{const d=LC.vis[k+'.'+q];if(!d||!d.a.length)return 0;const p=LC.cf.notas[k].partes[q],s=(d.m[a.id]||'').split('').filter(c=>c=='1').length;return s/d.a.length*(+p.p||0)};
const lcFoto=(a,k,i)=>{const nm=LC.d.sim[k+'.'+i],f=nm&&LC.foto[nm],n=LC.cf.notas[k];if(!f||f[a.id]==null)return null;return f[a.id]*n.max/(n.n-n.d)};
function lcCalc(a){const C=LC.cf,rec=C.rec&&C.rec.ativo,N=[],R=[],F=[];
  C.notas.forEach((n,k)=>{let v=0;
    if(n.tipo=='dir')v=lcZ(lcV(a,String(k)));
    else if(n.tipo=='som')v=n.partes.reduce((s,p,q)=>s+(p.t=='vistos'?lcVis(a,k,q):lcZ(lcV(a,k+'.'+q))),0);
    else{const am=n.max/(n.n-n.d),vals=Array.from({length:n.n},(_,i)=>Math.min(am,lcZ(n.fontes[i]=='mao'?lcV(a,k+'.'+i):lcFoto(a,k,i))));
      const r=lcV(a,'r'+k);if(rec&&C.rec.dentro&&r!=null){const mi=vals.indexOf(Math.min(...vals));if(Math.min(am,r)>vals[mi])vals[mi]=Math.min(am,r)}
      v=vals.sort((x,y)=>y-x).slice(0,n.n-n.d).reduce((s,x)=>s+x,0)}
    v=Math.min(n.max,v);N.push(v);
    const r=rec?lcV(a,'r'+k):null;R.push(r);
    F.push(rec&&r!=null&&!(n.tipo=='ava'&&C.rec.dentro)&&Math.min(n.max,r)>v?Math.min(n.max,r):v)});
  let m;if(C.regra=='soma')m=F.reduce((s,x)=>s+x,0);else if(C.regra=='pond'){const sp=C.notas.reduce((s,n)=>s+(+n.peso||1),0);m=F.reduce((s,x,k)=>s+x*(+C.notas[k].peso||1),0)/sp}else m=F.reduce((s,x)=>s+x,0)/F.length;
  return{N,R,F,m}}
/* ---------- abrir ---------- */
async function lancTela(per){lcCss();const A=DG.ativo,cf=dgCfgDe(per,DG.turma);if(!cf)return dgHub();h('<p>Carregando…</p>','diario');
  let al,la,vi,sims;try{[al,la,vi,sims]=await Promise.all([api('alunosSit',{turma:DG.turma}),api('lancamentos',{ano:A.ano,periodo:per,turma:DG.turma}),api('vistos',{ano:A.ano,periodo:per,turma:DG.turma}),api('simulados')])}catch{return dgHub()}
  LC.per=per;LC.cf=cf;LC.sims=sims.simulados||[];LC.alunos=al.alunos.filter(a=>!a.arq).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  LC.d=la.dados&&la.dados.v?la.dados:{v:{},sim:{}};if(!LC.d.sim)LC.d.sim={};
  LC.vis={};vi.vistos.forEach(x=>{LC.vis[x.parte]=x.dados});
  LC.modo='L';LC.nt=0;LC.sujo=false;LC.st='';LC.env='';await lcFotos();lcDes()}
async function lcFotos(){LC.foto={};const nomes=[...new Set(Object.values(LC.d.sim).filter(Boolean))];
  for(const nm of nomes){try{const r=await api('notas',{simulado:nm,turma:DG.turma},false,true),sm=LC.sims.find(x=>x.simulado==nm),mx=+(sm&&sm.notaMax)||10,f={};
    (r.notas||[]).forEach(x=>{if(x.nota!=='')f[x.id]=+x.nota/mx});LC.foto[nm]=f}catch{LC.foto[nm]={}}}}
/* colunas da tela "por nota" */
function lcCols(k){const n=LC.cf.notas[k],rec=LC.cf.rec&&LC.cf.rec.ativo,c=[];const ab=t=>t.length>9?t.slice(0,8)+'.':t;
  if(n.tipo=='dir')c.push({l:'Nota',s:'até '+lcF(n.max),key:String(k),mx:n.max});
  else if(n.tipo=='som')n.partes.forEach((p,q)=>c.push(p.t=='vistos'?{l:ab(p.nome),s:'auto',ro:a=>lcF(lcVis(a,k,q))}:{l:ab(p.nome),s:'até '+lcF(p.p),key:k+'.'+q,mx:+p.p}));
  else{const am=n.max/(n.n-n.d);for(let i=0;i<n.n;i++)c.push(n.fontes[i]=='mao'?{l:'Aval. '+(i+1),s:'à mão · '+lcF(am),key:k+'.'+i,mx:am}:{l:'Aval. '+(i+1),s:'foto',ro:a=>{const x=lcFoto(a,k,i);return x==null?'—':lcF(Math.min(am,x))}})}
  if(n.tipo!='dir')c.push({l:'Nota '+(k+1),s:'até '+lcF(n.max),calc:1});
  if(rec)c.push({l:'Rec. '+(k+1),s:'até '+lcF(n.tipo=='ava'&&LC.cf.rec.dentro?n.max/(n.n-n.d):n.max),key:'r'+k,mx:n.tipo=='ava'&&LC.cf.rec.dentro?n.max/(n.n-n.d):n.max});
  return c}
function lcDes(){const C=LC.cf,A=DG.ativo;let b=`<div class=fg><button class="tg ${LC.modo=='L'?'on':''}" type=button onclick="LC.modo='L';lcDes()">Lançar por nota</button><button class="tg ${LC.modo=='T'?'on':''}" type=button onclick="LC.modo='T';lcDes()">Tabela da turma</button></div>`;
  if(!LC.alunos.length)b+='<p>Esta turma não tem alunos ativos.</p>';
  else if(LC.modo=='L'){const k=LC.nt,n=C.notas[k],cols=lcCols(k),tpl='minmax(48px,1fr) repeat('+cols.length+',46px)';
    b+=`<div class=fg>${C.notas.map((x,j)=>`<button class="tg ${j==k?'on':''}" type=button onclick="LC.nt=${j};lcDes()">Nota ${j+1}</button>`).join('')}</div><small class=f11>${esc(n.nome)} · até ${lcF(n.max)}${n.tipo=='ava'?' · contam as '+(n.n-n.d)+' melhores':''}</small>`;
    if(n.tipo=='ava'&&n.fontes.some(f=>f=='foto'))b+=n.fontes.map((f,i)=>f=='foto'?`<label class=f1>Avaliação ${i+1}: simulado corrigido por foto</label><select onchange="lcSim('${k}.${i}',this.value)"><option value="">Escolha o simulado</option>${LC.sims.map(s=>`<option ${LC.d.sim[k+'.'+i]==s.simulado?'selected':''}>${esc(s.simulado)}</option>`).join('')}</select>`:'').join('');
    b+=`<div class=lcs><div style="min-width:${48+cols.length*50}px"><div class="lcg h" style="grid-template-columns:${tpl}"><span></span>${cols.map(c=>`<span><b>${esc(c.l)}</b>${esc(c.s)}</span>`).join('')}</div>`
      +LC.alunos.map((a,i)=>{const r=lcCalc(a);return `<div class=lcg style="grid-template-columns:${tpl}"><span class=nm>${esc(a.nome)}</span>${cols.map((c,ci)=>c.ro?`<span class=ro>${c.ro(a)}</span>`:c.calc?`<span class=nt id="lcn${i}">${lcF(r.N[k])}</span>`:`<input id="lc${ci}_${i}" type=text inputmode=decimal placeholder="—" value="${lcV(a,c.key)==null?'':String(lcV(a,c.key)).replace('.',',')}" oninput="lcEnt(${i},${ci},this)" onkeydown="lcKey(event,${ci},${i})">`).join('')}</div>`}).join('')+`</div></div>
      <small class=f11>Enter vai para o aluno de baixo, na mesma coluna.${C.rec&&C.rec.ativo?' Recuperação em branco não interfere; preenchida, só vale se for maior.':''}</small>
      <label class=f1>Média do período (conferência)</label>${LC.alunos.map((a,i)=>`<div class=lcg style="grid-template-columns:1fr 60px;min-height:34px"><span class=nm>${esc(a.nome)}</span><span class="nt ${lcR(lcCalc(a).m)}" id="lcm${i}">${lcF(lcCalc(a).m)}</span></div>`).join('')}`}
  else{const n=C.notas.length,rec=C.rec&&C.rec.ativo;
    b+=`<div class=lcs><table class=lct><tr><th class=n>Aluno</th>${C.notas.map((x,k)=>`<th>N${k+1}</th>${rec?`<th>R${k+1}</th>`:''}`).join('')}<th>Média</th></tr>`
      +LC.alunos.map(a=>{const r=lcCalc(a);return `<tr><td class=n>${esc(a.nome)}</td>${C.notas.map((x,k)=>`<td>${lcF(r.N[k])}</td>${rec?`<td class="${r.R[k]!=null&&r.F[k]>r.N[k]?'up':''}">${r.R[k]==null?'—':lcF(r.R[k])+(r.F[k]>r.N[k]?' ↑':'')}</td>`:''}`).join('')}<td class="${lcR(r.m)}"><b>${lcF(r.m)}</b></td></tr>`}).join('')+`</table></div>
      <small class=f11>N = nota, R = recuperação (— = não usada). ↑ recuperação maior que a nota; a média usa a maior das duas. Vermelho: abaixo de ${lcF(C.min)}.</small>
      <button type=button style="margin-top:10px" onclick="lcEnvia()">Enviar ao Lançador de Notas</button>${n>3?'<small class="f11 w">A plataforma tem 3 avaliações: só as 3 primeiras notas são enviadas.</small>':''}
      ${LC.env?`<small class=f11>${esc(LC.env)}</small>`:''}`}
  b+=`<small class=f11 id=lcs>${esc(LC.st)}</small>`;
  h(`${cabec('Notas da turma',esc(DG.turma)+' · '+dgNomeP(A,LC.per-1),'lcSai()')}${b}`,'diario')}
const lcR=m=>m>=LC.cf.min?'':'lcr';
function lcEnt(i,ci,el){const k=LC.nt,c=lcCols(k)[ci],t=el.value.replace(',','.').trim(),x=t===''?null:parseFloat(t);let v=x;if(v!=null&&(isNaN(v)||v<0))v=null;
  el.className=(v!=null&&v>c.mx+1e-9)?'bad':'';lcSet(LC.alunos[i],c.key,v==null?null:Math.round(v*100)/100);lcMudou();
  const r=lcCalc(LC.alunos[i]),a=document.getElementById('lcn'+i),m=document.getElementById('lcm'+i);if(a)a.textContent=lcF(r.N[k]);if(m){m.textContent=lcF(r.m);m.className='nt '+lcR(r.m)}}
function lcKey(e,ci,i){if(e.key=='Enter'){e.preventDefault();const n=document.getElementById('lc'+ci+'_'+(i+1));if(n)n.focus();else e.target.blur()}}
async function lcSim(chave,nome){if(nome)LC.d.sim[chave]=nome;else delete LC.d.sim[chave];lcMudou();await lcFotos();lcDes()}
/* salvar */
function lcMudou(){LC.sujo=true;LC.st='Salvando…';const e=document.getElementById('lcs');if(e)e.textContent=LC.st;clearTimeout(LC.tm);LC.tm=setTimeout(lcSalva,1000)}
async function lcSalva(){if(!LC.sujo)return;clearTimeout(LC.tm);const dados=JSON.stringify(LC.d);LC.sujo=false;
  try{await api('salvarLanc',{ano:DG.ativo.ano,periodo:LC.per,turma:DG.turma,dados},true,true);LC.st=LC.sujo?'Salvando…':'Salvo.'}catch{LC.sujo=true;LC.st='Não salvou. Digite de novo para tentar outra vez.'}
  const e=document.getElementById('lcs');if(e)e.textContent=LC.st}
async function lcSai(){if(LC.sujo)await lcSalva();dgHub()}
/* envio ao Lançador de Notas (extensão v2.2): bimestre inteiro em uma ação */
function lcEnvia(){const C=LC.cf,rec=C.rec&&C.rec.ativo;
  const alunos=LC.alunos.map(a=>{const r=lcCalc(a);return{nome:a.nome,n:[0,1,2].map(k=>r.N[k]==null||k>=C.notas.length?null:Math.round(r.N[k]*100)/100),r:[0,1,2].map(k=>rec&&k<C.notas.length&&r.R[k]!=null?Math.round(r.R[k]*100)/100:null)}});
  LC.env='Enviando…';postMessage({tipo:'syntese-bimestre',versao:1,titulo:dgNomeP(DG.ativo,LC.per-1),turma:DG.turma,alunos},location.origin);lcDes();
  setTimeout(()=>{if(LC.env=='Enviando…'){LC.env='A extensão Lançador de Notas não respondeu. Instale a versão 2.2 no Chrome do computador e recarregue esta página.';if(document.getElementById('lcs'))lcDes()}},2500)}
function lcEnviado(m){LC.env=m.ok?m.recebidas+' nota(s) enviada(s). Abra a página de notas da plataforma, clique na extensão e em "Preencher bimestre".':'Erro no envio: '+m.erro;if(document.getElementById('lcs'))lcDes();msg(LC.env)}
