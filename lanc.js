/* Diário — notas da turma. Aba "Notas" do bimestre (indicadores, tabela N/R/média, resumo), painel do aluno,
   "Lançar por nota" (lista por coluna), recuperação R1..Rn sempre disponível, envio ao Lançador e cópia das notas.
   Lançamentos: {v:{idAluno:{chave:numero}}, sim:{chave:"nome do simulado"}}. Chaves: "k" (valor direto), "k.q" (parte),
   "k.i" (avaliação), "rk" (recuperação da nota k). Os dados vêm do Diário (DG), que os carrega uma vez. */
const LC={per:1,cf:null,alunos:[],d:{v:{},sim:{}},vis:{},foto:{},sel:'geral',tm:null,sujo:false,st:'',env:'',busca:'',pn:null};
/* valor digitado: 7 vira 7,0; quebrados ficam como digitados (7,5 e 7,25) */
const nfIn=v=>{const x=Math.round(v*100)/100,c=Math.abs(x*10-Math.round(x*10))<1e-9?1:2;return x.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c})};
function lcFmt(el){const t=el.value.replace(',','.').trim();if(t==='')return;const v=parseFloat(t);if(isNaN(v)||v<0){el.value='';return}el.value=nfIn(v)}
const lcIv=x=>x==null?'':nfIn(x);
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
.lcseg{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}.lcseg button{flex:none;width:auto;margin:0;padding:7px 14px;background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400;font-size:var(--fs-b)}.lcseg button.on{background:var(--pr);color:var(--pt);border-color:var(--pr)}
.lcsrc{display:flex;align-items:center;gap:8px;background:var(--ca);border:1px solid var(--bd);border-radius:10px;padding:6px 8px 6px 10px;margin:0 0 8px;min-height:44px}.lcsrc span{flex:1;min-width:0;font-size:var(--fs-s);line-height:1.3}.lcsrc button{flex:none;width:auto;margin:0;padding:5px 12px;font-size:var(--fs-s);background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}
.lcp .tg{display:flex;gap:6px;margin:6px 0}.lcp .tg button{flex:1;width:auto;margin:0;padding:6px 8px;font-size:var(--fs-s);background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}.lcp .tg button.on{background:var(--pr);color:var(--pt);border-color:var(--pr)}
.lcp .rw2{border-top:1px solid var(--bd);padding:10px 0}
.lcp .hd{display:flex;align-items:center;gap:8px;margin:0 0 10px}.lcp .hd b{flex:1;font-weight:600;font-size:var(--fs-b)}.lcp .hd button{flex:none;width:auto;margin:0;padding:4px 12px;background:var(--ca);color:var(--tx);border:1px solid var(--bd)}
.lcp button.lcit{display:flex;align-items:center;gap:8px;width:100%;text-align:left;margin:0 0 8px;padding:10px 12px;background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}.lcp .lcit>span:first-child{flex:1;min-width:0}.lcp .lcit .a{display:block;font-size:var(--fs-b)}.lcp .lcit .b{display:block;font-size:var(--fs-s);color:var(--mu);margin-top:2px}
.lcp .tg.gg button{padding:12px 8px;font-size:var(--fs-b)}.lcpb{flex:none;width:auto;margin:0;padding:5px 12px;font-size:var(--fs-s);background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400}
.lcp .cl{width:100%;border-collapse:collapse;font-size:var(--fs-s)}.lcp .cl th,.lcp .cl td{padding:5px 4px;border-bottom:1px solid var(--bd);text-align:left;font-weight:400}.lcp .cl th{color:var(--mu);font-size:var(--fs-m)}.lcp .cl .r{text-align:right}.lcp .cl select{width:100%;max-width:190px;margin:0;font-size:var(--fs-m)}
.lcp .s2{font-size:var(--fs-m);padding:1px 6px;border-radius:6px;white-space:nowrap;border:1px solid var(--bd)}.lcp .s2.o{color:var(--pr)}.lcp .s2.w{color:var(--lo)}.lcp .s2.e{color:#e5848a}
.lcp textarea.cta{width:100%;min-height:88px;box-sizing:border-box;margin:6px 0;padding:8px;font:inherit;font-family:ui-monospace,Consolas,monospace;font-size:var(--fs-s);background:var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:8px}.lcp .lb2{display:block;font-size:var(--fs-s);color:var(--mu);margin:10px 0 2px}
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
const lcRv=(a,k)=>{const n=LC.cf.notas[k];return n.tipo=='dir'?lcVal(a,'r'+k,n.max,n.rf=='foto'):lcV(a,'r'+k)};
const pcF=x=>(Math.round(x*10)/10).toLocaleString('pt-BR',{maximumFractionDigits:1});
const lcDv=(a,c)=>{const v=lcV(a,c.key);return v==null?'':c.un=='pc'?pcF(v/c.mx*100):lcIv(v)};
function lcFmtP(el){const t=el.value.replace('%','').replace(',','.').trim();if(t==='')return;const v=parseFloat(t);if(isNaN(v)||v<0){el.value='';return}el.value=pcF(v)}
const lcVal=(a,chave,mx,foto)=>{const t=lcV(a,chave);if(t!=null)return t;return foto?lcImp(a,chave,mx):null};
const lcAm=n=>n.max/(n.n-n.d);
const lcArr=x=>Math.round(Math.round(x*100)/100);
function lcCalc(a){const C=LC.cf,N=[],R=[],F=[],S=[];
  C.notas.forEach((n,k)=>{let v=0;
    if(n.tipo=='dir')v=lcZ(lcVal(a,String(k),n.max,n.fonte=='foto'));
    else if(n.tipo=='som')v=n.partes.reduce((s,p,q)=>s+(p.t=='vistos'?lcVis(a,k,q):lcZ(lcVal(a,k+'.'+q,+p.p,p.t=='foto'))),0);
    else{const am=lcAm(n),vals=Array.from({length:n.n},(_,i)=>Math.min(am,lcZ(lcVal(a,k+'.'+i,am,n.fontes[i]=='foto'))));
      const r=lcV(a,'r'+k);if(C.rec&&C.rec.dentro&&r!=null){const mi=vals.indexOf(Math.min(...vals));if(Math.min(am,r)>vals[mi])vals[mi]=Math.min(am,r)}
      v=vals.sort((x,y)=>y-x).slice(0,n.n-n.d).reduce((s,x)=>s+x,0)}
    v=Math.min(n.max,v);S.push(v);if(n.arr)v=Math.min(n.max,lcArr(v));N.push(v);
    const r=lcRv(a,k);R.push(r);const rq=r!=null&&n.arr?lcArr(r):r;
    F.push(!(n.tipo=='ava'&&C.rec&&C.rec.dentro)&&rq!=null&&Math.min(n.max,rq)>v?Math.min(n.max,rq):v)});
  let m;if(C.regra=='soma')m=F.reduce((s,x)=>s+x,0);else if(C.regra=='pond'){const sp=C.notas.reduce((s,n)=>s+(+n.peso||1),0);m=F.reduce((s,x,k)=>s+x*(+C.notas[k].peso||1),0)/sp}else m=F.reduce((s,x)=>s+x,0)/F.length;
  return{N,R,F,m,S}}
const lcSo=(r,k)=>{const n=LC.cf.notas[k],t=n.arr&&Math.abs(r.S[k]-r.N[k])>1e-9?'Soma '+nf(r.S[k])+' → arredondada para '+nf(r.N[k]):'';return `<small id=lcpa class=f11 style="display:block;color:var(--mu);margin:-4px 0 6px">${t}</small>`};
/* a nota k do aluno já foi lançada? (conta no "X de Y") */
function lcTem(a,k){const n=LC.cf.notas[k];
  if(n.tipo=='dir')return lcVal(a,String(k),n.max,n.fonte=='foto')!=null;
  if(n.tipo=='som')return n.partes.some((p,q)=>p.t=='vistos'?lcVis(a,k,q)>0:lcVal(a,k+'.'+q,+p.p,p.t=='foto')!=null);
  const am=lcAm(n);return Array.from({length:n.n},(_,i)=>lcVal(a,k+'.'+i,am,n.fontes[i]=='foto')).filter(x=>x!=null).length>=n.n-n.d}
/* preparar o estado a partir do Diário */
function lcPrep(per){lcCss();const x=dgDadosDe(per);Object.assign(LC,{per,cf:dgCfgDe(per,DG.turma),alunos:DG.alunos,d:x.d,vis:x.vis,foto:DG.foto});if(!LC.d.sim)LC.d.sim={};if(!LC.d.v)LC.d.v={};if(LC.sel!=='geral'&&LC.sel>=LC.cf.notas.length)LC.sel='geral'}
/* colunas de uma nota (usadas no painel e no "Lançar por nota") */
function lcCols(k){const n=LC.cf.notas[k],c=[],ab=t=>t.length>9?t.slice(0,8)+'.':t;
  const add=d=>{c.push(d);if(d.un=='pc')c.push({l:'=',s:'pontos',full:d.full+' (pontos)',xid:1,ro:a=>{const v=lcV(a,d.key);return v==null?'—':nf(v)}})};
  if(n.tipo=='dir'){const f=n.fonte=='foto',p=!f&&n.un=='pc';add({l:'Nota',s:f?'foto':p?'em %':'até '+nf(n.max),sp:f?'foto':'até '+nf(n.max),full:n.nome,key:String(k),mx:n.max,foto:f,un:p?'pc':''})}
  else if(n.tipo=='som')n.partes.forEach((p,q)=>c.push(p.t=='vistos'?{l:ab(p.nome),s:'auto',full:p.nome,ro:a=>nf(lcVis(a,k,q))}:{l:ab(p.nome),s:p.t=='foto'?'foto':'até '+nf(p.p),full:p.nome,key:k+'.'+q,mx:+p.p,foto:p.t=='foto'}));
  else{const am=lcAm(n);for(let i=0;i<n.n;i++){const f=n.fontes[i]=='foto',p=!f&&(n.uns||[])[i]=='pc';add({l:'Aval. '+(i+1),s:f?'foto':p?'em %':'à mão',sp:f?'foto':'à mão',full:'Avaliação '+(i+1),key:k+'.'+i,mx:am,foto:f,un:p?'pc':''})}}
  if(n.tipo!='dir')c.push({l:'Nota '+(k+1),s:'até '+nf(n.max),full:'Nota '+(k+1),calc:1});
  const rm=n.tipo=='ava'&&LC.cf.rec&&LC.cf.rec.dentro?lcAm(n):n.max,rf=n.tipo=='dir'&&n.rf=='foto',rp=n.tipo=='dir'&&!rf&&n.ru=='pc';
  add({l:'Rec. '+(k+1),s:rf?'foto':rp?'em %':'até '+nf(rm),sp:rf?'foto':'até '+nf(rm),full:'Recuperação',key:'r'+k,mx:rm,rec:1,foto:rf,un:rp?'pc':''});return c}
const lcPh=(a,c)=>{const v=c.foto?lcImp(a,c.key,c.mx):null;return v==null?'—':nf(v)};
const lcMed=()=>{const t=LC.alunos.map(a=>lcCalc(a).m);return t.length?t.reduce((s,x)=>s+x,0)/t.length:0};
const lcR=m=>m>=LC.cf.min?'':'lcr';
function lcDonut(p,sz){const r=sz/2-5,L=2*Math.PI*r;return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" style="flex:none"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--bd)" stroke-width="5"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--pr)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L*p} ${L}" transform="rotate(-90 ${sz/2} ${sz/2})"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="${sz/4}" font-weight="600" fill="var(--tx)">${Math.round(p*100)}%</text></svg>`}
/* ---------- aba Notas: seletor no topo (Visão geral | Nota 1..n) ---------- */
function lcAbaNotas(){const C=LC.cf,A=DG.ativo,p=A.per[LC.per-1],c=DG.cont[LC.per]||{tot:0,l:0},pct=c.tot?c.l/c.tot:0,fal=c.tot-c.l,fim=p.f&&dgHoje()>p.f;
  const kpi=`<div class=lckpi><div><span><b>${LC.alunos.length}</b><span class=l>Alunos da turma</span></span></div><div><span><b style="font-size:16px">${p.i?dgFd(p.i)+' – '+dgFd(p.f):'—'}</b><span class=l>Período</span></span></div><div>${lcDonut(pct,46)}<span><span class=l>Lançamento</span><span class=l style="display:block;${fal>0&&fim?'color:var(--lo)':''}">${fal>0?(fim?'Faltam '+fal+' notas':c.l+' de '+c.tot):'Concluído'}</span></span></div><div><span><b>${nf(lcMed())}</b><span class=l>Média da turma</span></span></div></div>`;
  const seg=`<div class=lcseg>${[['geral','Visão geral']].concat(C.notas.map((n,k)=>[k,'Nota '+(k+1)])).map(x=>`<button type=button class="${LC.sel===x[0]?'on':''}" onclick="LC.sel=${x[0]==='geral'?"'geral'":x[0]};lcRe()">${x[1]}</button>`).join('')}</div>`;
  return kpi+seg+(LC.sel==='geral'?lcGeral():lcLista(LC.sel))}
function lcGeral(){const C=LC.cf,A=DG.ativo,p=A.per[LC.per-1],c=DG.cont[LC.per]||{tot:0,l:0},fal=c.tot-c.l,fim=p.f&&dgHoje()>p.f,cs=LC.alunos.map(lcCalc),ac=cs.filter(x=>x.m>=C.min).length,ab=cs.length-ac;
  const resumo=`<div class=lcs style="padding:10px"><b style="font-weight:600">Resumo do bimestre</b><div style="display:flex;justify-content:center;margin:8px 0">${lcDonut(cs.length?ac/cs.length:0,100)}</div><div class=lb style="text-align:center;font-size:var(--fs-m);color:var(--mu)">dos alunos acima da média</div>
    <div style="display:flex;justify-content:space-between;font-size:var(--fs-s);margin-top:8px"><span>Acima da média</span><b>${ac}</b></div><div style="display:flex;justify-content:space-between;font-size:var(--fs-s)"><span>Abaixo da média</span><b>${ab}</b></div>${fal>0&&fim?`<small class=f11 style="color:var(--lo)">O bimestre terminou em ${dgFd(p.f)}. Faltam ${fal} notas.</small>`:''}</div>`;
  return `<div class=lcmain><div><input id=lcb placeholder="Pesquisar aluno…" value="${esc(LC.busca)}" oninput="LC.busca=this.value.toLowerCase();lcRows()" style="margin:0 0 8px"><div class=lcs id=lcrows>${lcTabela()}</div>
    <div class=lcbr><button class=ob type=button onclick="lcEnvia()">Enviar ao Lançador</button><button class=ob type=button onclick="lcCopia()">Copiar notas</button></div>
    <small class=f11 id=lcs>${esc(LC.st)}</small><small class=f11>${esc(LC.env)}</small><small class=f11>Para lançar, escolha a Nota 1, 2 ou 3 acima. Toque numa nota para abrir o painel do aluno. N = nota · R = recuperação · em branco não interfere.</small></div>${resumo}</div>`}
function lcRows(){const e=document.getElementById('lcrows');if(e)e.innerHTML=lcTabela()}
function lcTabela(){const C=LC.cf,L=LC.alunos.map((a,i)=>[a,i]).filter(x=>x[0].nome.toLowerCase().includes(LC.busca||''));
  const dk=`<div class=lcdk><table class=lct><tr><th class=n>Aluno(a)</th>${C.notas.map((_,k)=>`<th>N${k+1}</th><th>R${k+1}</th>`).join('')}<th>Média</th><th>Situação</th></tr>`+L.map(([a,i])=>{const r=lcCalc(a);return `<tr><td class=n>${i+1} · ${esc(a.nome)}</td>${C.notas.map((_,k)=>`<td><button class=cel type=button onclick="lcPainel(${i},${k})">${nf(r.N[k])}</button></td><td><input type=text inputmode=decimal placeholder="—" value="${lcIv(r.R[k])}" onchange="lcEntR(${i},${k},this)"></td>`).join('')}<td><b class="${lcR(r.m)}">${nf(r.m)}</b></td><td>${r.m>=C.min?'<span class="lcsit ok">✓ Acima da média</span>':'<span class="lcsit no">! Abaixo da média</span>'}</td></tr>`}).join('')+'</table></div>';
  const mb=`<div class=lcmb><table class=lct><tr><th class=n>Aluno(a)</th>${C.notas.map((_,k)=>`<th>N${k+1}</th>`).join('')}<th>Média</th></tr>`+L.map(([a,i])=>{const r=lcCalc(a);return `<tr><td class=n>${esc(a.nome)}</td>${C.notas.map((_,k)=>`<td><button class=cel type=button onclick="lcPainel(${i},${k})"><span class="${r.R[k]!=null&&r.F[k]>r.N[k]?'up':''}">${nf(r.F[k])}</span></button></td>`).join('')}<td><b class="${lcR(r.m)}">${nf(r.m)}</b></td></tr>`}).join('')+'</table></div>';
  return LC.alunos.length?dk+mb:'<p>Esta turma não tem alunos ativos.</p>'}
function lcEntR(i,k,el){const t=el.value.replace(',','.').trim(),rm=lcCols(k).find(c=>c.rec).mx;let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;if(v!=null&&v>rm){msg('A recuperação vai até '+nf(rm)+'.');v=rm}
  lcSet(LC.alunos[i],'r'+k,v==null?null:Math.round(v*100)/100);lcMudou();lcRe()}
/* ---------- lista de lançamento de uma nota (dentro da aba) ---------- */
const lcTemOrigem=n=>n.tipo=='dir'||n.tipo=='ava'||n.partes.some(p=>p.t=='foto');
function lcOrigemTxt(k){return 'Origem: '+lcItens(k).map(it=>(it.id=='n'?'Nota':it.id=='r'?'Rec.':it.id[0]=='a'?'Aval. '+(+it.id.slice(1)+1):it.nome)+' · '+lcItTxt(k,it,1)).join(' | ')}
function lcLista(k){const n=LC.cf.notas[k],cols=lcCols(k),tpl='minmax(48px,1fr) repeat('+cols.length+',46px)';
  let b=lcTemOrigem(n)?`<div class=lcsrc><span>${esc(lcOrigemTxt(k))}</span><button type=button onclick="lcOrigem()">Escolher</button></div>`:'';
  b+=`<div style="display:flex;align-items:center;gap:8px;margin:0 0 4px"><small class=f11 style="flex:1;margin:0">${esc(n.nome)} · até ${nf(n.max)}${n.tipo=='ava'?' · contam as '+(n.n-n.d)+' melhores':''}</small>${lcDig(k).length?'<button type=button class=lcpb onclick="lcColar()">Colar notas</button>':''}</div>
  <div class=lcs><div style="min-width:${48+cols.length*50}px"><div class="lcg h" style="grid-template-columns:${tpl}"><span></span>${cols.map(c=>`<span><b>${esc(c.l)}</b>${esc(c.s)}</span>`).join('')}</div>`
    +LC.alunos.map((a,i)=>{const r=lcCalc(a);return `<div class=lcg style="grid-template-columns:${tpl}"><span class=nm>${esc(a.nome)}</span>${cols.map((c,ci)=>c.ro?`<span class=ro id="lcx${ci}_${i}">${c.ro(a)}</span>`:c.calc?`<span class=nt id="lcn${i}">${nf(r.N[k])}</span>`:`<input id="lc${ci}_${i}" type=text inputmode=decimal placeholder="${c.foto?lcPh(a,c):'—'}" value="${lcDv(a,c)}" oninput="lcEnt(${i},${ci},this)" onchange="${c.un=='pc'?'lcFmtP':'lcFmt'}(this)" onkeydown="lcKey(event,${ci},${i})">`).join('')}</div>`}).join('')+`</div></div>
    <small class=f11>Enter vai para o aluno de baixo, na mesma coluna. Em colunas "foto", o número cinza é a nota importada; digite para trocar só a de um aluno. Recuperação em branco não interfere.</small>
    <label class=f1>Média do período (conferência)</label>${LC.alunos.map((a,i)=>`<div class=lcg style="grid-template-columns:1fr 60px;min-height:34px"><span class=nm>${esc(a.nome)}</span><span class="nt ${lcR(lcCalc(a).m)}" id="lcm${i}">${nf(lcCalc(a).m)}</span></div>`).join('')}<small class=f11 id=lcs>${esc(LC.st)}</small>`;
  return b}
function lancTela(per){DG.aba='Notas';LC.sel=0;dgBim(per,'Notas')}
function lcEnt(i,ci,el){const k=LC.sel,c=lcCols(k)[ci],t=el.value.replace('%','').replace(',','.').trim(),pc=c.un=='pc';let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;
  el.className=(v!=null&&(pc?v>100+1e-9:v>c.mx+1e-9))?'bad':'';const pts=v==null?null:pc?Math.round(v*c.mx)/100:Math.round(v*100)/100;lcSet(LC.alunos[i],c.key,pts);lcMudou();
  const x=document.getElementById('lcx'+(ci+1)+'_'+i);if(x&&pc)x.textContent=pts==null?'—':nf(pts);
  const r=lcCalc(LC.alunos[i]),a=document.getElementById('lcn'+i),m=document.getElementById('lcm'+i);if(a)a.textContent=nf(r.N[k]);if(m){m.textContent=nf(r.m);m.className='nt '+lcR(r.m)}}
function lcKey(e,ci,i){if(e.key=='Enter'){e.preventDefault();const n=document.getElementById('lc'+ci+'_'+(i+1));if(n)n.focus();else e.target.blur()}}
/* ---------- janela "Origem das notas" ---------- */
const lcNt=t=>String(t||'').toUpperCase().replace(/[-–—]/g,' ').replace(/\bANO\b/g,' ').replace(/\s+/g,' ').trim();
const lcCita=(nome,t)=>t!==''&&(' '+lcNt(nome)+' ').includes(' '+t+' ');
function lcSimsTurma(atual){const eu=lcNt(DG.turma),outras=(S.turmas||[]).map(lcNt).filter(x=>x&&x!==eu);
  return DG.sims.filter(x=>x.simulado==atual||lcCita(x.simulado,eu)||!outras.some(o=>lcCita(x.simulado,o)))}
const lcDig=k=>lcCols(k).map((c,ci)=>({c,ci})).filter(x=>x.c.key&&!x.c.foto&&!x.c.ro&&!x.c.calc);
const lcNn=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
function lcColar(){const k=LC.sel,d=lcDig(k);if(!d.length)return msg('Esta nota não tem colunas digitadas.');LC.cl={ci:d[0].ci,txt:'',lig:{},conf:false,ok:false};lcClDes()}
function lcClFecha(){const o=document.getElementById('lccl');if(o)o.remove();LC.cl=null}
function lcClLe(){const L=(LC.cl.txt||'').split(/\r?\n/).map(l=>l.replace(/"/g,'').trim()).filter(Boolean).map(l=>{let p=l.split(/\t|;/);if(p.length<2){const m=l.match(/^(.*\S)\s+(\S+)$/);p=m?[m[1],m[2]]:[l,'']}const t=p[p.length-1].trim(),nm=p.slice(0,-1).join(' ').trim(),x=t.replace('%','').replace(',','.').trim();return{nome:nm,chave:lcNn(nm),txt:t,v:x!==''&&!isNaN(+x)?+x:null}}).filter(l=>l.nome);if(L.length&&L[0].v==null&&/^(nome|aluno|estudante)/.test(L[0].chave))L.shift();return L}
function lcClCalc(){const L=lcClLe(),A=LC.alunos,c=lcCols(LC.sel)[LC.cl.ci],ach={},usada=new Set(),cont={};
  A.forEach(a=>{const k=lcNn(a.nome);cont[k]=(cont[k]||0)+1});
  A.forEach((a,i)=>{const k=lcNn(a.nome);if(cont[k]>1)return;const j=L.findIndex((l,j)=>l.chave===k&&!usada.has(j));if(j>=0){ach[i]=j;usada.add(j)}});
  Object.keys(LC.cl.lig).forEach(i=>{const j=LC.cl.lig[i];if(ach[i]==null&&!usada.has(j)&&L[j]){ach[i]=j;usada.add(j)}});
  const itens=[];A.forEach((a,i)=>{if(ach[i]==null)return;const l=L[ach[i]],pc=c.un=='pc',bom=l.v!=null&&l.v>=0&&(pc?l.v<=100:l.v<=c.mx+1e-9);const pts=bom?(pc?Math.round(l.v*c.mx)/100:Math.round(l.v*100)/100):null;itens.push({i,a,l,bom,pts,ant:lcV(a,c.key)})});
  return{L,c,ach,sobra:L.map((_,j)=>j).filter(j=>!usada.has(j)),itens}}
function lcClDes(){const k=LC.sel,n=LC.cf.notas[k],dg=lcDig(k);let o=document.getElementById('lccl');if(!o){o=document.createElement('div');o.id='lccl';o.className='lcov';o.onclick=e=>{if(e.target===o)lcClFecha()};document.body.appendChild(o)}
  const R=lcClCalc(),c=R.c,pc=c.un=='pc',sub=esc(n.nome)+' · '+(pc?'em %':'em pontos')+' · até '+nf(c.mx);let h;
  const bons=R.itens.filter(x=>x.bom),subs=bons.filter(x=>x.ant!=null&&Math.abs(x.ant-x.pts)>1e-9);
  if(LC.cl.conf)h=`<div class=hd><b>Substituir notas?</b></div><p style="margin:0 0 12px;font-size:var(--fs-b)">${subs.length} de ${bons.length} aluno${bons.length==1?'':'s'} já ${subs.length==1?'tem':'têm'} nota digitada nesta coluna. ${subs.length==1?'Ela será substituída':'Elas serão substituídas'} pelos valores colados.</p><div class=br><button type=button class=ob onclick="LC.cl.conf=false;lcClDes()">Voltar</button><button type=button onclick="lcClGrava(1)">Substituir e gravar</button></div>`;
  else{h=`<div class=hd><b>Colar notas · ${esc(c.full)}</b><button type=button onclick="lcClFecha()" aria-label="Fechar">×</button></div><small class=f11 style="display:block">${sub}</small>`;
    if(dg.length>1)h+=`<span class=lb2>Coluna</span><select style="width:100%;margin:0" onchange="LC.cl.ci=+this.value;LC.cl.lig={};LC.cl.ok=false;lcClDes()">${dg.map(x=>`<option value="${x.ci}" ${x.ci==LC.cl.ci?'selected':''}>${esc(x.c.full)}</option>`).join('')}</select>`;
    h+=`<small class=f11 style="display:block;margin:10px 0 2px">Um aluno por linha: nome e valor, copiados da planilha. Também aceita arquivo .csv ou .txt (nome;valor). A ordem não importa.</small><small class=f11 style="display:block;font-family:ui-monospace,Consolas,monospace">${esc(LC.alunos[0]?LC.alunos[0].nome.toUpperCase():'ANA SOUZA')}  ${pc?'85,5':nf(c.mx*0.8)}<br>${esc(LC.alunos[1]?LC.alunos[1].nome.toUpperCase():'BRUNO LIMA')}  ${pc?'30':nf(c.mx*0.3)}</small>
    <textarea class=cta id=lcclt placeholder="Cole aqui" oninput="LC.cl.txt=this.value;LC.cl.ok=false">${esc(LC.cl.txt)}</textarea>
    <div class=br><button type=button class=ob onclick="LC.cl.lig={};LC.cl.ok=true;lcClDes()">Conferir</button><button type=button class=ob onclick="document.getElementById('lcclf').click()">Importar arquivo</button></div><input type=file id=lcclf accept=".csv,.txt,text/plain,text/csv" style="display:none" onchange="lcClArq(this)">`;
    if(LC.cl.ok){const lin=R.itens.length,sem=LC.alunos.length-lin,inv=R.itens.filter(x=>!x.bom).length;
      h+=`<div style="font-size:var(--fs-s);margin:8px 0 4px"><b>${bons.length}</b> prontos · ${inv} inválido${inv==1?'':'s'} · ${sem} sem resultado · ${R.sobra.length} linha${R.sobra.length==1?'':'s'} de outras turmas ignorada${R.sobra.length==1?'':'s'}</div>
      <div style="max-height:34vh;overflow:auto"><table class=cl><thead><tr><th>Aluno</th><th>Lido</th><th class=r>Nota</th><th></th></tr></thead><tbody>${LC.alunos.map((a,i)=>{const x=R.itens.find(y=>y.i==i);
        if(!x)return `<tr><td>${esc(a.nome)}</td><td colspan=2><select onchange="if(this.value!=='')LC.cl.lig[${i}]=+this.value;lcClDes()"><option value="">Ligar a uma linha…</option>${R.sobra.map(j=>`<option value="${j}">${esc(R.L[j].nome)}</option>`).join('')}</select></td><td><span class="s2 w">sem resultado</span></td></tr>`;
        return x.bom?`<tr><td>${esc(a.nome)}</td><td>${esc(x.l.txt)}</td><td class=r>${nf(x.pts)}</td><td><span class="s2 o">${x.ant!=null&&Math.abs(x.ant-x.pts)>1e-9?'substitui':'ok'}</span></td></tr>`:`<tr><td>${esc(a.nome)}</td><td>${esc(x.l.txt)}</td><td class=r>—</td><td><span class="s2 e">inválido</span></td></tr>`}).join('')}</tbody></table></div>
      <button type=button style="margin-top:10px" ${bons.length?'':'disabled'} onclick="lcClGrava(0)">Gravar ${bons.length} nota${bons.length==1?'':'s'}</button>`}}
  o.innerHTML=`<div class=lcp>${h}</div>`}
async function lcClArq(el){const f=el.files&&el.files[0];if(!f)return;const buf=await f.arrayBuffer();let t=new TextDecoder('utf-8').decode(buf);if(t.includes('\uFFFD'))t=new TextDecoder('windows-1252').decode(buf);LC.cl.txt=t;LC.cl.lig={};LC.cl.ok=true;lcClDes()}
function lcClGrava(ja){const R=lcClCalc(),bons=R.itens.filter(x=>x.bom),subs=bons.filter(x=>x.ant!=null&&Math.abs(x.ant-x.pts)>1e-9);
  if(subs.length&&!ja){LC.cl.conf=true;return lcClDes()}
  bons.forEach(x=>lcSet(x.a,R.c.key,x.pts));lcMudou();const n=bons.length;lcClFecha();lcRe();msg(n+' nota'+(n==1?'':'s')+' gravada'+(n==1?'':'s')+'.')}
function lcItens(k){const n=LC.cf.notas[k],t=[];
  if(n.tipo=='dir')t.push({id:'n',nome:n.nome,valor:n.max,key:String(k)});
  else if(n.tipo=='ava'){const am=lcAm(n);for(let i=0;i<n.n;i++)t.push({id:'a'+i,nome:'Avaliação '+(i+1),valor:am,key:k+'.'+i})}
  else n.partes.forEach((p,q)=>{if(p.t=='foto')t.push({id:'p'+q,nome:p.nome,valor:+p.p,key:k+'.'+q,fixo:1})});
  if(n.tipo=='dir')t.push({id:'r',nome:'Recuperação '+(k+1),valor:n.max,key:'r'+k});return t}
function lcItO(n,it){if(it.fixo)return 'foto';if(it.id=='n')return n.fonte=='foto'?'foto':'mao';if(it.id=='r')return n.rf=='foto'?'foto':'mao';return n.fontes[+it.id.slice(1)]=='foto'?'foto':'mao'}
function lcItU(n,it){if(it.fixo)return 'pt';if(it.id=='n')return n.un=='pc'?'pc':'pt';if(it.id=='r')return n.ru=='pc'?'pc':'pt';return (n.uns||[])[+it.id.slice(1)]=='pc'?'pc':'pt'}
function lcItTxt(k,it,curto){const n=LC.cf.notas[k];if(lcItO(n,it)=='foto')return (curto?'':'Corrigida por foto · ')+(LC.d.sim[it.key]||'escolha o simulado');return curto?(lcItU(n,it)=='pc'?'em %':'digitada'):'Digitada · '+(lcItU(n,it)=='pc'?'em %':'em pontos')}
function lcItSet(id,campo,v){const k=LC.sel,n=LC.cf.notas[k];
  if(campo=='o'){if(id=='n')n.fonte=v;else if(id=='r')n.rf=v;else n.fontes[+id.slice(1)]=v}
  else{if(id=='n')n.un=v;else if(id=='r')n.ru=v;else{n.uns=n.uns||[];n.uns[+id.slice(1)]=v}}
  LC.orgSujo=true;lcOrigemDes()}
function lcOrigem(){LC.orgSujo=false;LC.orgIt=null;LC.simTodos=false;lcOrigemDes()}
function lcOrigemDes(){const k=LC.sel,n=LC.cf.notas[k],its=lcItens(k);let o=document.getElementById('lcor');if(!o){o=document.createElement('div');o.id='lcor';o.className='lcov';o.onclick=e=>{if(e.target===o)lcOrigemFecha()};document.body.appendChild(o)}
  const it=LC.orgIt!=null?its.find(x=>x.id==LC.orgIt):null;if(LC.orgIt!=null&&!it)LC.orgIt=null;
  const tg=(a,b,va,vb,atual,fa,fb)=>`<div class="tg gg"><button type=button class="${atual==va?'on':''}" onclick="${fa}">${a}</button><button type=button class="${atual==vb?'on':''}" onclick="${fb}">${b}</button></div>`;
  let h;
  if(!it)h=`<div class=hd><b>Origem das notas · ${esc(n.nome)}</b><button type=button onclick="lcOrigemFecha()" aria-label="Fechar">×</button></div>${its.map(x=>`<button type=button class=lcit onclick="LC.orgIt='${x.id}';lcOrigemDes()"><span><span class=a>${esc(x.nome)} · valor ${nf(x.valor)}</span><span class=b>${esc(lcItTxt(k,x))}</span></span><span>›</span></button>`).join('')}<small class=f11>Toque numa linha para mudar a origem. Notas já digitadas continuam valendo: o que você digita passa na frente da nota importada. A troca vale para esta turma.</small><button type=button style="margin-top:8px" onclick="lcOrigemFecha()">Concluir</button>`;
  else{const o2=lcItO(n,it),u=lcItU(n,it);
    const sel=`<span class=lb2>Simulado</span><select style="width:100%;margin:0" onchange="lcSimO('${it.key}',this.value)"><option value="">Escolha o simulado</option>${(LC.simTodos?DG.sims:lcSimsTurma(LC.d.sim[it.key])).map(s=>`<option ${LC.d.sim[it.key]==s.simulado?'selected':''}>${esc(s.simulado)}</option>`).join('')}</select><button type=button style="width:auto;margin:6px 0 0;padding:4px 10px;font-size:var(--fs-s);background:var(--ca);color:var(--tx);border:1px solid var(--bd);font-weight:400" onclick="LC.simTodos=!LC.simTodos;lcOrigemDes()">${LC.simTodos?'Mostrar só desta turma':'Mostrar simulados de outras turmas'}</button><small class=f11 style="display:block;margin-top:6px">A nota do simulado é convertida para ${nf(it.valor)} pontos. Quem acertou 70% fica com ${nf(it.valor*0.7)}. Você ainda pode digitar a nota de um aluno específico.</small>`;
    h=`<div class=hd><button type=button onclick="LC.orgIt=null;lcOrigemDes()" aria-label="Voltar">‹</button><b>${esc(it.nome)} · ${nf(it.valor)}</b></div>`
     +(it.fixo?sel:`<span class=lb2>De onde vem a nota</span>${tg('Corrigida por foto','Digitada','foto','mao',o2,`lcItSet('${it.id}','o','foto')`,`lcItSet('${it.id}','o','mao')`)}`
     +(o2=='foto'?sel:`<span class=lb2>Digitar em</span>${tg('Pontos','Percentual (%)','pt','pc',u,`lcItSet('${it.id}','u','pt')`,`lcItSet('${it.id}','u','pc')`)}<small class=f11>${u=='pc'?'Você digita o percentual de acertos (0 a 100). A nota em pontos é calculada: 40% de '+nf(it.valor)+' dá '+nf(it.valor*0.4)+'.':'Você digita a nota de 0 a '+nf(it.valor)+'.'}</small>`))
     +`<button type=button style="margin-top:10px" onclick="LC.orgIt=null;lcOrigemDes()">Concluir</button>`}
  o.innerHTML=`<div class=lcp>${h}</div>`}
async function lcSimO(chave,nome){if(nome)LC.d.sim[chave]=nome;else delete LC.d.sim[chave];lcMudou();if(nome&&!DG.foto[nome])await dgFoto(nome);LC.foto=DG.foto;lcOrigemDes()}
async function lcOrigemFecha(){const o=document.getElementById('lcor');if(o)o.remove();
  if(LC.orgSujo){LC.orgSujo=false;const p={ano:DG.ativo.ano,periodo:LC.per,turmas:[DG.turma],config:JSON.stringify(LC.cf)};try{await api('salvarBimestre',p,true)}catch{msg('Não consegui salvar a origem das notas.')}}
  dgRecalc();lcRe()}
/* ---------- painel do aluno ---------- */
function lcPainel(i,k){LC.pn={i,k};lcPnDes()}
function lcPnFecha(){const o=document.getElementById('lcpn');if(o)o.remove();LC.pn=null;dgAtualiza()}
function lcPnNav(d){const n=LC.alunos.length;LC.pn.i=(LC.pn.i+d+n)%n;lcPnDes()}
function lcPnDes(){const {i,k}=LC.pn,a=LC.alunos[i],n=LC.cf.notas[k],cols=lcCols(k);let o=document.getElementById('lcpn');if(!o){o=document.createElement('div');o.id='lcpn';o.className='lcov';o.onclick=e=>{if(e.target===o)lcPnFecha()};document.body.appendChild(o)}
  const r=lcCalc(a);
  o.innerHTML=`<div class=lcp><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin:0 0 10px"><div><b style="font-weight:600">${esc(a.nome)}</b><div class=f11 style="color:var(--mu);font-size:var(--fs-m)">Nota ${k+1} · ${esc(n.nome)} · até ${nf(n.max)}</div></div><button type=button style="width:auto;padding:4px 12px;margin:0;background:var(--ca);color:var(--tx);border:1px solid var(--bd)" onclick="lcPnFecha()" aria-label="Fechar">×</button></div>
  ${cols.filter(c=>!c.rec&&!c.xid).map((c,ci)=>c.calc?`<div class=tot><span>${esc(c.l)}</span><b id=lcpt>${nf(r.N[k])}</b></div>${lcSo(r,k)}`:`<div class=row><span class=t>${esc(c.full)} <small class=f11 style="color:var(--mu)">${esc(c.sp||c.s)}</small></span>${c.ro?`<span class=rv>${c.ro(a)}</span>`:`<input id=lcpi${ci} type=text inputmode=decimal placeholder="${lcPh(a,c)}" value="${lcIv(lcV(a,c.key))}" oninput="lcPnEnt(${ci},this)" onchange="lcFmt(this)">`}</div>`).join('')}
  ${n.tipo=='dir'?`<div class=tot><span>Nota ${k+1}</span><b id=lcpt>${nf(r.N[k])}</b></div>${lcSo(r,k)}`:''}
  <div class=row style="margin-top:8px"><span class=t>Recuperação <small class=f11 style="color:var(--mu)">até ${nf(cols.find(c=>c.rec).mx)} · em branco não interfere</small></span><input id=lcpr type=text inputmode=decimal placeholder="${lcPh(a,cols.find(c=>c.rec))}" value="${lcIv(lcV(a,'r'+k))}" oninput="lcPnEnt(-1,this)" onchange="lcFmt(this)"></div>
  <div class=tot><span>Nota usada</span><b id=lcpf>${nf(r.F[k])}${r.F[k]>r.N[k]?' (recuperação)':''}</b></div>
  <div class=br><button class=ob type=button onclick="lcPnNav(-1)">‹ Anterior</button><button class=ob type=button onclick="lcPnNav(1)">Próximo ›</button></div></div>`}
function lcPnEnt(ci,el){const {i,k}=LC.pn,a=LC.alunos[i],cols=lcCols(k),c=ci<0?cols.find(x=>x.rec):cols.filter(x=>!x.rec&&!x.xid)[ci],t=el.value.replace(',','.').trim();let v=t===''?null:parseFloat(t);if(v!=null&&(isNaN(v)||v<0))v=null;
  el.className=(v!=null&&v>c.mx+1e-9)?'bad':'';lcSet(a,c.key,v==null?null:Math.round(v*100)/100);lcMudou();
  const r=lcCalc(a),t1=document.getElementById('lcpt'),f=document.getElementById('lcpf');if(t1)t1.textContent=nf(r.N[k]);const sa=document.getElementById('lcpa');if(sa)sa.outerHTML=lcSo(r,k);if(f)f.textContent=nf(r.F[k])+(r.F[k]>r.N[k]?' (recuperação)':'')}
/* ---------- salvar ---------- */
function lcMudou(){LC.sujo=true;LC.st='Salvando…';const e=document.getElementById('lcs');if(e)e.textContent=LC.st;clearTimeout(LC.tm);LC.tm=setTimeout(lcSalva,1000)}
async function lcSalva(){if(!LC.sujo)return;clearTimeout(LC.tm);const dados=JSON.stringify(LC.d),per=LC.per;LC.sujo=false;
  try{await api('salvarLanc',{ano:DG.ativo.ano,periodo:per,turma:DG.turma,dados},true,true);LC.st=LC.sujo?'Salvando…':'Salvo.'}catch{LC.sujo=true;LC.st='Não salvou. Digite de novo para tentar outra vez.'}
  const e=document.getElementById('lcs');if(e)e.textContent=LC.st}
function lcRe(){const e=document.getElementById('lcnotas');if(e){dgRecalc();e.innerHTML=lcAbaNotas()}}
/* ---------- enviar ao Lançador de Notas (extensão v2.2) e copiar ---------- */
function lcLinhas(){const C=LC.cf;return LC.alunos.map(a=>{const r=lcCalc(a);return{nome:a.nome,n:[0,1,2].map(k=>k<C.notas.length?Math.round(r.N[k]*100)/100:null),r:[0,1,2].map(k=>k<C.notas.length&&r.R[k]!=null?Math.round(r.R[k]*100)/100:null)}})}
function lcEnvia(){LC.env='Enviando…';postMessage({tipo:'syntese-bimestre',versao:1,titulo:dgNomeP(DG.ativo,LC.per-1),turma:DG.turma,alunos:lcLinhas()},location.origin);lcRe();
  setTimeout(()=>{if(LC.env=='Enviando…'){LC.env='A extensão Lançador de Notas não respondeu. Ela funciona no Chrome do computador, na versão 2.2. Use "Copiar notas" em outros aparelhos.';lcRe()}},2500)}
function lcEnviado(m){LC.env=m.ok?m.recebidas+' nota(s) enviada(s). Abra a página de notas da plataforma, clique na extensão e em "Preencher bimestre".':'Erro no envio: '+m.erro;lcRe();msg(LC.env)}
async function lcCopia(){const C=LC.cf,fx=x=>x==null?'':String(x).replace('.',','),cab=['Aluno'];C.notas.slice(0,3).forEach((_,k)=>{cab.push('N'+(k+1),'R'+(k+1))});
  const tx=[cab.join('\t')].concat(lcLinhas().map(l=>[l.nome].concat(C.notas.slice(0,3).flatMap((_,k)=>[fx(l.n[k]),fx(l.r[k])])).join('\t'))).join('\n');
  try{await navigator.clipboard.writeText(tx);msg('Notas copiadas. Cole na plataforma ou em uma planilha.')}catch{const t=document.createElement('textarea');t.value=tx;document.body.appendChild(t);t.select();try{document.execCommand('copy');msg('Notas copiadas.')}catch{msg('Não consegui copiar.')}t.remove()}}
