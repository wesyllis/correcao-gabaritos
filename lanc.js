/* Diário — notas da turma. Aba "Notas" do bimestre (indicadores, tabela N/R/média, resumo), painel do aluno,
   "Lançar por nota" (lista por coluna), recuperação R1..Rn sempre disponível, envio ao Lançador e cópia das notas.
   Lançamentos: {v:{idAluno:{chave:numero}}, sim:{chave:"nome do simulado"}}. Chaves: "k" (valor direto), "k.q" (parte),
   "k.i" (avaliação), "rk" (recuperação da nota k). Os dados vêm do Diário (DG), que os carrega uma vez. */
const LC={per:1,cf:null,alunos:[],d:{v:{},sim:{}},vis:{},foto:{},nt:0,tm:null,sujo:false,st:'',env:'',busca:'',pn:null};
const lcF=x=>nf(x);
const lcZ=x=>x==null||isNaN(x)?0:+x;
function lcCss(){if(document.getElementById('lccss'))return;const s=document.createElement('style');s.id='lccss';s.textContent=`
.lcg{display:grid;align-items:center;column-gap:4px;border-bottom:1px solid var(--bd);min-height:46px}
.lcg.h{min-height:0;padding:2px 0 6px;align-items:end}
.lcg:last-child{border-bottom:0}
.lcg .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-s);padding-left:4px}
.lcg.h span{font-size:var(--fs-m);color:var(--mu);text-align:center;line-height:1.2}
.lcg.h span b{display:block;font-weight:600;color:var(--tx)}
.lcg input{width:100%;min-width:0;padding:6px 0;text-align:center;font-size:var(--fs-b);margin:0}
.lcg input.bad,.lcp input.bad{border-color:#e06c6c;color:#e06c6c}
.lcg .ro{text-align:center;font-size:var(--fs-s);color:var(--mu)}
.lcg .nt{text-align:center;font-weight:600;font-size:var(--fs-b)}
.lcs{overflow-x:auto;border:1px solid var(--bd);border-radius:10px;padding:6px 4px;margin:0 0 8px;background:var(--ca)}
.lckpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}
.lckpi>div{background:var(--ca);border:1px solid var(--bd);border-radius:10px;padding:8px 10px;display:flex;align-items:center;gap:10px}
.lckpi b{display:block;font-size:20px;font-weight:600;line-height:1.1}.lckpi span.l{font-size:var(--fs-m);color:var(--mu)}
.lcmain{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}.lcmain>div{min-width:0}
.lcbr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}.lcbr button{flex:1 1 auto;width:auto;margin:0;background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}
.lcmb .lct{table-layout:fixed}.lcmb .lct th.n{width:34%}.lcmb .lct td.n{max-width:none}.lcmb button.cel{width:100%;max-width:54px}
.lct{width:100%;border-collapse:collapse;table-layout:auto;font-size:var(--fs-s)}
.lct th{color:var(--mu);font-weight:400;font-size:var(--fs-m);padding:6px 3px;text-align:center;border-bottom:1px solid var(--bd)}
.lct td{text-align:center;border-bottom:1px solid var(--bd);height:42px;padding:0 3px}
.lct th.n,.lct td.n{text-align:left}.lct td.n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}
.lct button.cel{width:54px;padding:4px 0;margin:0;font-size:var(--fs-b);font-weight:600;background:var(--hi);color:var(--pr);border:1px solid var(--bd)}
.lct input{width:46px;padding:4px 0;text-align:center;margin:0;font-size:var(--fs-s)}
.lct .up{color:var(--pr)}.lcr{color:#e06c6c}.lcok{color:var(--pr)}
.lcsit{display:inline-flex;align-items:center;gap:4px;font-size:var(--fs-m);padding:2px 8px;border-radius:10px;border:1px solid}
.lcsit.ok{color:var(--pr);border-color:var(--pr)}.lcsit.no{color:#e06c6c;border-color:#e06c6c}
.lcdk{display:none}.lcmb{display:block}
@media(min-width:700px){.lckpi{grid-template-columns:repeat(4,1fr)}}
@media(min-width:1000px){.lcdk{display:block}.lcmb{display:none}.lcmain{grid-template-columns:minmax(0,1fr) 240px}}
.lcov{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.lcp{background:var(--bg);border:1px solid var(--bd);border-radius:14px 14px 0 0;width:100%;max-width:520px;max-height:88vh;overflow:auto;padding:14px}
.lcp .row{display:flex;align-items:center;gap:8px;margin:0 0 8px}.lcp .row .t{flex:1;font-size:var(--fs-b)}
.lcp .row input{width:76px;text-align:center;margin:0}.lcp .row .rv{width:76px;text-align:center;color:var(--mu)}
.lcp .tot{display:flex;justify-content:space-between;border-top:1px solid var(--bd);padding-top:8px;margin:2px 0 8px;font-size:var(--fs-b)}
@media(min-width:700px){.lcov{align-items:center}.lcp{border-radius:14px}}`;document.head.appendChild(s)}
const lcV=(a,k)=>{const x=(LC.d.v[a.id]||{})[k];return x==null?null:x};
function lcSet(a,k,x){(LC.d.v[a.id]=LC.d.v[a.id]||{})[k]=x;if(x==null)delete LC.d.v[a.id][k]}
const lcVis=(a,k,q)=>{const d=LC.vis[k+'.'+q];if(!d||!d.a||!d.a.length)return 0;const p=LC.cf.notas[k].partes[q],s=((d.m||{})[a.id]||'').split('').filter(c=>c=='1').length;return s/d.a.length*(+p.p||0)};
const lcImp=(a,chave,mx)=>{const nm=LC.d.sim[chave],f=nm&&LC.foto[nm];return f&&f[a.id]!=null?f[a.id]*mx:null};
const lcVal=(a,chave,mx,foto)=>{const t=lcV(a,chave);if(t!=null)return t;return foto?lcImp(a,chave,mx):null};
const lcAm=n=>n.max/(n.n-n.d);
function lcCalc(a){const C=LC.cf,N=[],R=[],F=[];
  C.notas.forEach((n,k)=>{let v=0;
    if(n.tipo=='dir')v=lcZ(lcVal(a,String(k),n.max,n.fonte=='foto'));
    else if(n.tipo=='som')v=n.partes.reduce((s,p,q)=>s+(p.t=='vistos'?lcVis(a,k,q):lcZ(lcVal(a,k+'.'+q,+p.p,p.t=='foto'))),0);
    else{const am=lcAm(n),vals=Array.from({length:n.n},(_,i)=>Math.min(am,lcZ(lcVal(a,k+'.'+i,am,n.fontes[i]=='foto'))));
      const r=lcV(a,'r'+k);if(C.rec&&C.rec.dentro&&r!=null){const mi=vals.indexOf(Math.min(...vals));if(Math.min(am,r)>vals[mi])vals[mi]=Math.min(am,r)}
      v=vals.sort((x,y)=>y-x).slice(0,n.n-n.d).reduce((s,x)=>s+x,0)}
    v=Math.min(n.max,v);N.push(v);
    const r=lcV(a,'r'+k);R.push(r);
    F.push(!(n.tipo=='ava'&&C.rec&&C.rec.dentro)&&r!=null&&Math.min(n.max,r)>v?Math.min(n.max,r):v)});
  let m;if(C.regra=='soma')m=F.reduce((s,x)=>s+x,0);else if(C.regra=='pond'){const sp=C.notas.reduce((s,n)=>s+(+n.peso||1),0);m=F.reduce((s,x,k)=>s+x*(+C.notas[k].peso||1),0)/sp}else m=F.reduce((s,x)=>s+x,0)/F.length;
  return{N,R,F,m}}
/* a nota k do aluno já foi lançada? (conta no "X de Y") */
function lcTem(a,k){const n=LC.cf.notas[k];
  if(n.tipo=='dir')return lcVal(a,String(k),n.max,n.fonte=='foto')!=null;
  if(n.tipo=='som')return n.partes.some((p,q)=>p.t=='vistos'?lcVis(a,k,q)>0:lcVal(a,k+'.'+q,+p.p,p.t=='foto')!=null);
  const am=lcAm(n);return Array.from({length:n.n},(_,i)=>lcVal(a,k+'.'+i,am,n.fontes[i]=='foto')).filter(x=>x!=null).length>=n.n-n.d}
/* preparar o estado a partir do Diário */
function lcPrep(per){lcCss();const x=dgDadosDe(per);Object.assign(LC,{per,cf:dgCfgDe(per,DG.turma),alunos:DG.alunos,d:x.d,vis:x.vis,foto:DG.foto});if(!LC.d.sim)LC.d.sim={};if(!LC.d.v)LC.d.v={};if(LC.nt>=LC.cf.notas.length)LC.nt=0}
/* colunas de uma nota (usadas no painel e no "Lançar por nota") */
function lcCols(k){const n=LC.cf.notas[k],c=[],ab=t=>t.length>9?t.slice(0,8)+'.':t;
  if(n.tipo=='dir'){const f=n.fonte=='foto';c.push({l:'Nota',s:f?'foto':'até '+nf(n.max),full:n.nome,key:String(k),mx:n.max,foto:f})}
  else if(n.tipo=='som')n.partes.forEach((p,q)=>c.push(p.t=='vistos'?{l:ab(p.nome),s:'auto',full:p.nome,ro:a=>nf(lcVis(a,k,q))}:{l:ab(p.nome),s:p.t=='foto'?'foto':'até '+nf(p.p),full:p.nome,key:k+'.'+q,mx:+p.p,foto:p.t=='foto'}));
  else{const am=lcAm(n);for(let i=0;i<n.n;i++){const f=n.fontes[i]=='foto';c.push({l:'Aval. '+(i+1),s:f?'foto':'à mão',full:'Avaliação '+(i+1),key:k+'.'+i,mx:am,foto:f})}}
  if(n.tipo!='dir')c.push({l:'Nota '+(k+1),s:'até '+nf(n.max),full:'Nota '+(k+1),calc:1});
  const rm=n.tipo=='ava'&&LC.cf.rec&&LC.cf.rec.dentro?lcAm(n):n.max;c.push({l:'Rec. '+(k+1),s:'até '+nf(rm),full:'Recuperação',key:'r'+k,mx:rm,rec:1});return c}
const lcPh=(a,c)=>{const v=c.foto?lcImp(a,c.key,c.mx):null;return v==null?'—':nf(v)};
const lcMed=()=>{const t=LC.alunos.map(a=>lcCalc(a).m);return t.length?t.reduce((s,x)=>s+x,0)/t.length:0};
const lcR=m=>m>=LC.cf.min?'':'lcr';
function lcDonut(p,sz){const r=sz/2-5,L=2*Math.PI*r;return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" style="flex:none"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--bd)" stroke-width="5"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--pr)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L*p} ${L}" transform="rotate(-90 ${sz/2} ${sz/2})"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="${sz/4}" font-weight="600" fill="var(--tx)">${Math.round(p*100)}%</text></svg>`}
/* ---------- aba Notas ---------- */
function lcAbaNotas(){const C=LC.cf,A=DG.ativo,p=A.per[LC.per-1],c=DG.cont[LC.per]||{tot:0,l:0},cs=LC.alunos.map(lcCalc),ac=cs.filter(x=>x.m>=C.min).length,ab=cs.length-ac,pct=c.tot?c.l/c.tot:0,fal=c.tot-c.l,fim=p.f&&dgHoje()>p.f;
  const kpi=`<div class=lckpi><div><span><b>${LC.alunos.length}</b><span class=l>Alunos da turma</span></span></div><div><span><b style="font-size:16px">${p.i?dgFd(p.i)+' – '+dgFd(p.f):'—'}</b><span class=l>Período</span></span></div><div>${lcDonut(pct,46)}<span><span class=l>Lançamento</span><span class=l style="display:block;${fal>0&&fim?'color:var(--lo)':''}">${fal>0?(fim?'Faltam '+fal+' notas':c.l+' de '+c.tot):'Concluído'}</span></span></div><div><span><b>${nf(lcMed())}</b><span class=l>Média da turma</span></span></div></div>`;
  const resumo=`<div class=lcs style="padding:10px"><b style="font-weight:600">Resumo do bimestre</b><div style="display:flex;justify-content:center;margin:8px 0">${lcDonut(cs.length?ac/cs.length:0,100)}</div><div class=lb style="text-align:center;font-size:var(--fs-m);color:var(--mu)">dos alunos acima da média</div>
    <div style="display:flex;justify-content:space-between;font-size:var(--fs-s);margin-top:8px"><span>Acima da média</span><b>${ac}</b></div><div style="display:flex;justify-content:space-between;font-size:var(--fs-s)"><span>Abaixo da média</span><b>${ab}</b></div>${fal>0&&fim?`<small class=f11 style="color:var(--lo)">O bimestre terminou em ${dgFd(p.f)}. Faltam ${fal} notas.</small>`:''}</div>`;
  return `${kpi}<div class=lcmain><div><input id=lcb placeholder="Pesquisar aluno…" value="${esc(LC.busca)}" oninput="LC.busca=this.value.toLowerCase();lcRows()" style="margin:0 0 8px"><div class=lcs id=lcrows>${lcTabela()}</div>
    <div class=lcbr><button class=ob type=button onclick="lancTela(${LC.per})">Lançar por nota</button><button class=ob type=button onclick="lcEnvia()">Enviar ao Lançador</button><button class=ob type=button onclick="lcCopia()">Copiar notas</button></div>
    <small class=f11 id=lcs>${esc(LC.st)}</small><small class=f11>${esc(LC.env)}</small><small class=f11>N = nota (toque para abrir o painel do aluno) · R = recuperação · em branco não interfere.</small></div>${resumo}</div>`}
function lcRows(){const e=document.getElementById('lcrows');if(e)e.innerHTML=lcTabela()}
function lcTabela(){const C=LC.cf,L=LC.alunos.map((a,i)=>[a,i]).filter(x=>x[0].nome.toLowerCase().includes(LC.busca||''));
  const dk=`<div class=lcdk><table class=lct><tr><th class=n>Aluno(a)</th>${C.notas.map((_,k)=>`<th>N${k+1}</th><th>R${k+1}</th>`).join('')}<th>Média</th><th>Situação</th></tr>`+L.map(([a,i])=>{const r=lcCalc(a);return `<tr><td class=n>${i+1} · ${esc(a.nome)}</td>${C.notas.map((_,k)=>`<td><button class=cel type=button onclick="lcPainel(${i},${k})">${nf(r.N[k])}</button></td><td><input type=text inputmode=decimal placeholder="—" value="${r.R[k]==null?'':String(r.R[k]).replace('.',',')}" onchange="lcEntR(${i},${k},this)"></td>`).join('')}<td><b class="${lcR(r.m)}">${nf(r.m)}</b></td><td>${r.m>=C.min?'<span class="lcsit ok">✓ Acima da média</span>':'<span class="lcsit no">! Abaixo da média</span>'}</td></tr>`}).join('')+'</table></div>';
  const mb=`<div class=lcmb><table class=lct><tr><th class=n>Aluno(a)</th>${C.notas.map((_,k)=>`<th>N${k+1}</th>`).join('')}<th>Média</th></tr>`+L.map(([a,i])=>{const r=lcCalc(a);return `<tr><td class=n>${esc(a.nome)}</td>${C.notas.map((_,k)=>`<td><button class=cel type=button onclick="lcPainel(${i},${k})"><span class="${r.R[k]!=null&&r.F[k]>r.N[k]?'up':''}">${nf(r.F[k])}</span></button></td>`).join('')}<td><b class="${lcR(r.m)}">${nf(r.m)}</b></td></tr>`}).join('')+'</table></div>';
  return LC.alunos.length?dk+mb:'<p>Esta turma não tem alunos ativos.</p>'}
function lcEntR(i,k,el){const t=el.value.replace(',','.').trim(),n=LC.cf.notas[k],rm=lcCols(k).find(c=>c.rec).mx;let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;if(v!=null&&v>rm){msg('A recuperação vai até '+nf(rm)+'.');v=rm}
  lcSet(LC.alunos[i],'r'+k,v==null?null:Math.round(v*100)/100);lcMudou();lcRe()}
/* ---------- painel do aluno ---------- */
function lcPainel(i,k){LC.pn={i,k};lcPnDes()}
function lcPnFecha(){const o=document.getElementById('lcpn');if(o)o.remove();LC.pn=null;if(typeof dgAtualiza=='function')dgAtualiza()}
function lcPnNav(d){const n=LC.alunos.length;LC.pn.i=(LC.pn.i+d+n)%n;lcPnDes()}
function lcPnDes(){const {i,k}=LC.pn,a=LC.alunos[i],n=LC.cf.notas[k],cols=lcCols(k);let o=document.getElementById('lcpn');if(!o){o=document.createElement('div');o.id='lcpn';o.className='lcov';o.onclick=e=>{if(e.target===o)lcPnFecha()};document.body.appendChild(o)}
  const r=lcCalc(a);
  o.innerHTML=`<div class=lcp><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin:0 0 10px"><div><b style="font-weight:600">${esc(a.nome)}</b><div class=f11 style="color:var(--mu);font-size:var(--fs-m)">Nota ${k+1} · ${esc(n.nome)} · até ${nf(n.max)}</div></div><button type=button style="width:auto;padding:4px 12px;margin:0;background:var(--ca);color:var(--tx);border:1px solid var(--bd)" onclick="lcPnFecha()" aria-label="Fechar">×</button></div>
  ${cols.filter(c=>!c.rec).map((c,ci)=>c.calc?`<div class=tot><span>${esc(c.l)}</span><b id=lcpt>${nf(r.N[k])}</b></div>`:`<div class=row><span class=t>${esc(c.full)} <small class=f11 style="color:var(--mu)">${esc(c.s)}</small></span>${c.ro?`<span class=rv>${c.ro(a)}</span>`:`<input id=lcpi${ci} type=text inputmode=decimal placeholder="${lcPh(a,c)}" value="${lcV(a,c.key)==null?'':String(lcV(a,c.key)).replace('.',',')}" oninput="lcPnEnt(${ci},this)">`}</div>`).join('')}
  ${n.tipo=='dir'?`<div class=tot><span>Nota ${k+1}</span><b id=lcpt>${nf(r.N[k])}</b></div>`:''}
  <div class=row style="margin-top:8px"><span class=t>Recuperação <small class=f11 style="color:var(--mu)">até ${nf(cols.find(c=>c.rec).mx)} · em branco não interfere</small></span><input id=lcpr type=text inputmode=decimal placeholder="—" value="${lcV(a,'r'+k)==null?'':String(lcV(a,'r'+k)).replace('.',',')}" oninput="lcPnEnt(-1,this)"></div>
  <div class=tot><span>Nota usada</span><b id=lcpf>${nf(r.F[k])}${r.F[k]>r.N[k]?' (recuperação)':''}</b></div>
  <div class=br><button class=ob type=button onclick="lcPnNav(-1)">‹ Anterior</button><button class=ob type=button onclick="lcPnNav(1)">Próximo ›</button></div></div>`}
function lcPnEnt(ci,el){const {i,k}=LC.pn,a=LC.alunos[i],cols=lcCols(k),c=ci<0?cols.find(x=>x.rec):cols.filter(x=>!x.rec)[ci],t=el.value.replace(',','.').trim();let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;
  el.className=(v!=null&&v>c.mx+1e-9)?'bad':'';lcSet(a,c.key,v==null?null:Math.round(v*100)/100);lcMudou();
  const r=lcCalc(a),t1=document.getElementById('lcpt'),f=document.getElementById('lcpf');if(t1)t1.textContent=nf(r.N[k]);if(f)f.textContent=nf(r.F[k])+(r.F[k]>r.N[k]?' (recuperação)':'')}
/* ---------- Lançar por nota (lista por coluna) ---------- */
function lancTela(per){lcPrep(per);LC.modo='L';lcDes()}
function lcDes(){const C=LC.cf,A=DG.ativo,k=LC.nt,n=C.notas[k],cols=lcCols(k),tpl='minmax(48px,1fr) repeat('+cols.length+',46px)',fontes=cols.filter(c=>c.foto);
  let b=`<div class=fg>${C.notas.map((x,j)=>`<button class="tg ${j==k?'on':''}" type=button onclick="LC.nt=${j};lcDes()">Nota ${j+1}</button>`).join('')}</div><small class=f11>${esc(n.nome)} · até ${nf(n.max)}${n.tipo=='ava'?' · contam as '+(n.n-n.d)+' melhores':''}</small>`;
  b+=fontes.map(c=>`<label class=f1>${esc(c.full)}: simulado corrigido por foto</label><select onchange="lcSim('${c.key}',this.value)"><option value="">Escolha o simulado</option>${DG.sims.map(s=>`<option ${LC.d.sim[c.key]==s.simulado?'selected':''}>${esc(s.simulado)}</option>`).join('')}</select>`).join('');
  b+=`<div class=lcs><div style="min-width:${48+cols.length*50}px"><div class="lcg h" style="grid-template-columns:${tpl}"><span></span>${cols.map(c=>`<span><b>${esc(c.l)}</b>${esc(c.s)}</span>`).join('')}</div>`
    +LC.alunos.map((a,i)=>{const r=lcCalc(a);return `<div class=lcg style="grid-template-columns:${tpl}"><span class=nm>${esc(a.nome)}</span>${cols.map((c,ci)=>c.ro?`<span class=ro>${c.ro(a)}</span>`:c.calc?`<span class=nt id="lcn${i}">${nf(r.N[k])}</span>`:`<input id="lc${ci}_${i}" type=text inputmode=decimal placeholder="${c.foto?lcPh(a,c):'—'}" value="${lcV(a,c.key)==null?'':String(lcV(a,c.key)).replace('.',',')}" oninput="lcEnt(${i},${ci},this)" onkeydown="lcKey(event,${ci},${i})">`).join('')}</div>`}).join('')+`</div></div>
    <small class=f11>Enter vai para o aluno de baixo, na mesma coluna. Em colunas "foto", o número cinza é a nota importada; digite para trocar só a de um aluno. Recuperação em branco não interfere.</small>
    <label class=f1>Média do período (conferência)</label>${LC.alunos.map((a,i)=>`<div class=lcg style="grid-template-columns:1fr 60px;min-height:34px"><span class=nm>${esc(a.nome)}</span><span class="nt ${lcR(lcCalc(a).m)}" id="lcm${i}">${nf(lcCalc(a).m)}</span></div>`).join('')}<small class=f11 id=lcs>${esc(LC.st)}</small>`;
  h(`${cabec('Lançar por nota',esc(DG.turma)+' · '+dgNomeP(A,LC.per-1),'lcSai()')}${b}`,'diario')}
function lcEnt(i,ci,el){const k=LC.nt,c=lcCols(k)[ci],t=el.value.replace(',','.').trim();let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;
  el.className=(v!=null&&v>c.mx+1e-9)?'bad':'';lcSet(LC.alunos[i],c.key,v==null?null:Math.round(v*100)/100);lcMudou();
  const r=lcCalc(LC.alunos[i]),a=document.getElementById('lcn'+i),m=document.getElementById('lcm'+i);if(a)a.textContent=nf(r.N[k]);if(m){m.textContent=nf(r.m);m.className='nt '+lcR(r.m)}}
function lcKey(e,ci,i){if(e.key=='Enter'){e.preventDefault();const n=document.getElementById('lc'+ci+'_'+(i+1));if(n)n.focus();else e.target.blur()}}
async function lcSim(chave,nome){if(nome)LC.d.sim[chave]=nome;else delete LC.d.sim[chave];lcMudou();if(nome&&!DG.foto[nome])await dgFoto(nome);LC.foto=DG.foto;lcDes()}
/* ---------- salvar ---------- */
function lcMudou(){LC.sujo=true;LC.st='Salvando…';const e=document.getElementById('lcs');if(e)e.textContent=LC.st;clearTimeout(LC.tm);LC.tm=setTimeout(lcSalva,1000)}
async function lcSalva(){if(!LC.sujo)return;clearTimeout(LC.tm);const dados=JSON.stringify(LC.d),per=LC.per;LC.sujo=false;
  try{await api('salvarLanc',{ano:DG.ativo.ano,periodo:per,turma:DG.turma,dados},true,true);LC.st=LC.sujo?'Salvando…':'Salvo.'}catch{LC.sujo=true;LC.st='Não salvou. Digite de novo para tentar outra vez.'}
  const e=document.getElementById('lcs');if(e)e.textContent=LC.st}
async function lcSai(){if(LC.sujo)await lcSalva();dgAtualiza();dgBim(LC.per,'Notas')}
function lcRe(){const e=document.getElementById('lcnotas');if(e){dgRecalc();e.innerHTML=lcAbaNotas()}}
/* ---------- enviar ao Lançador de Notas (extensão v2.2) e copiar ---------- */
function lcLinhas(){const C=LC.cf;return LC.alunos.map(a=>{const r=lcCalc(a);return{nome:a.nome,n:[0,1,2].map(k=>k<C.notas.length?Math.round(r.N[k]*100)/100:null),r:[0,1,2].map(k=>k<C.notas.length&&r.R[k]!=null?Math.round(r.R[k]*100)/100:null)}})}
function lcEnvia(){LC.env='Enviando…';postMessage({tipo:'syntese-bimestre',versao:1,titulo:dgNomeP(DG.ativo,LC.per-1),turma:DG.turma,alunos:lcLinhas()},location.origin);lcRe();
  setTimeout(()=>{if(LC.env=='Enviando…'){LC.env='A extensão Lançador de Notas não respondeu. Ela funciona no Chrome do computador, na versão 2.2. Use "Copiar notas" em outros aparelhos.';lcRe()}},2500)}
function lcEnviado(m){LC.env=m.ok?m.recebidas+' nota(s) enviada(s). Abra a página de notas da plataforma, clique na extensão e em "Preencher bimestre".':'Erro no envio: '+m.erro;lcRe();msg(LC.env)}
async function lcCopia(){const C=LC.cf,fx=x=>x==null?'':String(x).replace('.',','),cab=['Aluno'];C.notas.slice(0,3).forEach((_,k)=>{cab.push('N'+(k+1),'R'+(k+1))});
  const tx=[cab.join('\t')].concat(lcLinhas().map(l=>[l.nome].concat(C.notas.slice(0,3).flatMap((_,k)=>[fx(l.n[k]),fx(l.r[k])])).join('\t'))).join('\n');
  try{await navigator.clipboard.writeText(tx);msg('Notas copiadas. Cole na plataforma ou em uma planilha.')}catch{const t=document.createElement('textarea');t.value=tx;document.body.appendChild(t);t.select();try{document.execCommand('copy');msg('Notas copiadas.')}catch{msg('Não consegui copiar.')}t.remove()}}
