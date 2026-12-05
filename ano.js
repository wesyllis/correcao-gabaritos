/* Ano letivo (Ajustes): anos, divisão em períodos (bimestres, trimestres, semestres), datas, dias letivos e calendário anexado.
   Guarda tudo na chave "anos" da aba Escola (JSON). O ano ativo também grava b1i..b4f, que as telas atuais usam. */
const ANO={L:[],e:null,img:{}};
const ANO_TIPOS=[[4,'Bimestres','bimestre'],[3,'Trimestres','trimestre'],[2,'Semestres','semestre']];
const anoNomeT=n=>(ANO_TIPOS.find(t=>t[0]==n)||[0,'Períodos','período']);
const anoPerNome=(n,j)=>`${j+1}º ${anoNomeT(n)[2]}`;
const anoFD=(v,y)=>v?(y&&v.slice(0,4)==y?v.slice(5).split('-').reverse().join('/'):v.split('-').reverse().join('/')):'Escolher data';
function anoLer(){let a=[];try{a=JSON.parse((S.esc||{}).anos||'[]')}catch{}return Array.isArray(a)?a:[]}
async function anoTela(){if(!cfg.url)return conf();h('<p>Carregando…</p>','ajustes');
  if(!await escCarrega())return ajustes();
  ANO.L=anoLer();anoLista()}
function anoLista(){const L=ANO.L.slice().sort((a,b)=>b.ano-a.ano);
  h(`${cabec('Ano letivo','Períodos, datas e calendário','ajustes()')}
  ${L.map(a=>`<button class="g al" data-a="${esc(a.ano)}" onclick="anoEd(this.dataset.a)"><span>${esc(a.ano)} · ${anoNomeT(a.tipo)[1].toLowerCase()}</span><span>${a.ativo?'ativo ›':'›'}</span></button>`).join('')||'<p>Nenhum ano letivo cadastrado.</p>'}
  <button onclick="anoNovo()">Novo ano letivo</button><small class=f11>O ano ativo define as datas usadas em Aulas, Diário e nos impressos.</small>`,'ajustes')}
function anoNovo(){const ult=Math.max(0,...ANO.L.map(a=>+a.ano||0)),sug=ult?ult+1:new Date().getFullYear();
  const v=(prompt('Ano letivo (ex.: '+sug+'):',String(sug))||'').trim();if(!v)return;
  if(!/^\d{4}$/.test(v))return msg('Digite o ano com 4 números.');
  if(ANO.L.some(a=>a.ano==v))return anoEd(v);
  ANO.L.push({ano:v,tipo:4,per:[1,2,3,4].map(()=>({i:'',f:'',d:''})),cal:'',ativo:!ANO.L.some(a=>a.ativo)});anoEd(v)}
function anoEd(ano){const a=ANO.L.find(x=>x.ano==ano);if(!a)return anoLista();ANO.e=JSON.parse(JSON.stringify(a));anoDes()}
function anoAvisos(e){const av=[];let prev=null;e.per.forEach((p,j)=>{const n=anoPerNome(e.tipo,j);
  if(p.i&&p.f&&p.f<p.i)av.push(`${n}: o fim vem antes do início.`);
  if(prev&&p.i&&prev.f&&p.i<=prev.f)av.push(`${n} começa antes do fim do período anterior.`);
  if(p.i&&String(p.i).slice(0,4)!=e.ano&&String(p.f||p.i).slice(0,4)!=e.ano)av.push(`${n}: as datas estão fora de ${e.ano}.`);
  prev=p});return av}
function anoDes(){const e=ANO.e,tot=e.per.reduce((s,p)=>s+(+p.d||0),0),av=anoAvisos(e),dupla=e.per[0].i&&e.per[e.per.length-1].f;
  h(`${cabec('Ano letivo '+esc(e.ano),'','anoLista()')}
  <label class=f1>Como o ano é dividido?</label>
  <div class=fg>${ANO_TIPOS.map(t=>`<button class="tg ${e.tipo==t[0]?'on':''}" type=button onclick="anoTipo(${t[0]})">${t[1]}</button>`).join('')}</div>
  <label class=f1>Datas de cada período (início, fim, dias letivos)</label>
  ${e.per.map((p,j)=>`<div class=bq><span>${anoPerNome(e.tipo,j)}</span><button class=dtb type=button onclick="anoData(${j},'i')">${anoFD(p.i,e.ano)}</button><button class=dtb type=button onclick="anoData(${j},'f')">${anoFD(p.f,e.ano)}</button><input type=text inputmode=numeric style="max-width:52px;text-align:center" placeholder="dias" value="${esc(p.d)}" oninput="ANO.e.per[${j}].d=this.value.replace(/\\D/g,'').slice(0,3);anoTot()"></div>`).join('')}
  <small class=f11 id=ant>${tot?'Total de dias letivos: '+tot+'.':'Dias letivos são opcionais.'}</small>
  ${av.length?`<small class="f11 w">${av.map(esc).join('<br>')}</small>`:''}
  ${dupla&&e.per.length>1?'<div class=br><button class=ob type=button onclick="anoIgual()">Distribuir as datas por igual</button></div>':''}
  <label class=f1>Calendário da rede (opcional)</label>
  <div class=lgr><div class=lgb id=anc>${e.cal?(ANO.img[e.cal]?`<img src="${ANO.img[e.cal]}" alt="Calendário">`:'<small class=f11>Salvo</small>'):TI('upload',22)}</div><div><b class=f12>${e.cal?'Calendário anexado':'Anexar imagem ou PDF'}</b><small class=f11>Fica guardado como consulta. Se for PDF, usamos a 1ª página.</small>
  <div class=br><button class=ob type=button onclick="$('#acf').click()">${e.cal?'Trocar':'Anexar'}</button>${e.cal?'<button class=ob type=button onclick="anoVerCal()">Ver</button><button class=ob type=button onclick="ANO.e.cal=\'\';anoDes()">Remover</button>':''}</div></div></div>
  <input id=acf type=file accept="image/*,application/pdf" hidden onchange="anoArquivo(this)">
  <div class=fg><button class="tg ${e.ativo?'on':''}" type=button onclick="ANO.e.ativo=!ANO.e.ativo;anoDes()">Ano letivo ativo</button></div>
  <button onclick="anoSalva()">Salvar</button>${e.ativo?'':'<button class=g onclick="anoExclui()">Excluir este ano</button>'}
  <small class=f11>Aulas, vistos e notas já lançados não se perdem ao editar as datas.</small>`,'ajustes')}
function anoTot(){const t=ANO.e.per.reduce((s,p)=>s+(+p.d||0),0),el=$('#ant');if(el)el.textContent=t?'Total de dias letivos: '+t+'.':'Dias letivos são opcionais.'}
function anoData(j,k){pickData(ANO.e.per[j][k]||'',v=>{ANO.e.per[j][k]=v;anoDes()},true)}
function anoTipo(n){const e=ANO.e;if(e.tipo==n)return;const ini=e.per[0].i,fim=e.per[e.per.length-1].f;e.tipo=n;e.per=Array.from({length:n},()=>({i:'',f:'',d:''}));
  if(ini&&fim)anoRepartir(ini,fim);anoDes()}
function anoRepartir(ini,fim){const e=ANO.e,n=e.per.length,a=new Date(ini+'T12:00:00'),b=new Date(fim+'T12:00:00'),tot=b-a,iso=d=>d.toISOString().slice(0,10);
  e.per=e.per.map((p,k)=>({i:iso(new Date(a.getTime()+tot*k/n+(k?86400000:0))),f:iso(k==n-1?b:new Date(a.getTime()+tot*(k+1)/n)),d:''}))}
function anoIgual(){const e=ANO.e,ini=e.per[0].i,fim=e.per[e.per.length-1].f;if(!ini||!fim)return;anoRepartir(ini,fim);anoDes()}
async function anoSalva(){const e=ANO.e,av=anoAvisos(e).filter(x=>/fim vem antes|começa antes/.test(x));if(av.length)return msg(av[0]);
  const i=ANO.L.findIndex(x=>x.ano==e.ano);if(i<0)ANO.L.push(e);else ANO.L[i]=e;
  if(e.ativo)ANO.L.forEach(x=>{if(x.ano!=e.ano)x.ativo=false});else if(!ANO.L.some(x=>x.ativo))e.ativo=true;
  const p={anos:JSON.stringify(ANO.L.slice().sort((a,b)=>a.ano-b.ano))},at=ANO.L.find(x=>x.ativo);
  if(at){p.ano=at.ano;for(let k=0;k<4;k++){p['b'+(k+1)+'i']=(at.per[k]&&at.per[k].i)||'';p['b'+(k+1)+'f']=(at.per[k]&&at.per[k].f)||''}}
  if(p.anos.length>44000)return msg('Anos demais cadastrados.');
  try{await api('salvarEscola',p,true)}catch{return}S.esc={...S.esc,...p};msg('Ano letivo salvo.');anoLista()}
async function anoExclui(){if(!confirm('Excluir o ano letivo '+ANO.e.ano+'?'))return;
  ANO.L=ANO.L.filter(x=>x.ano!=ANO.e.ano);const p={anos:JSON.stringify(ANO.L)};
  try{await api('salvarEscola',p,true)}catch{return}S.esc={...S.esc,...p};msg('Ano excluído.');anoLista()}
/* ---------- calendário anexado (imagem ou PDF → imagem reduzida na aba Imagens) ---------- */
const ANO_MAX=265000;
function anoComprime(src,w0,h0){let out='';for(const m of [1600,1400,1200,1000,800]){const k=Math.min(1,m/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*k)),hh=Math.max(1,Math.round(h0*k));
  for(const q of [.75,.6,.5]){const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(src,0,0,w,hh);out=c.toDataURL('image/jpeg',q);if(out.length<=ANO_MAX)return out}}return ''}
function anoCarregaPdfJs(){return new Promise((ok,no)=>{if(window.pdfjsLib)return ok(window.pdfjsLib);const s=document.createElement('script');
  s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=()=>no(new Error('pdfjs'));document.head.appendChild(s)})}
async function anoArquivo(inp){const f=inp.files[0];inp.value='';if(!f)return;msg('Preparando o calendário…');let fonte,w,hh;
  try{if(f.type=='application/pdf'||/\.pdf$/i.test(f.name)){const lib=await anoCarregaPdfJs(),doc=await lib.getDocument({data:await f.arrayBuffer()}).promise,pg=await doc.getPage(1),vp=pg.getViewport({scale:2}),c=document.createElement('canvas');
      c.width=Math.round(vp.width);c.height=Math.round(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;fonte=c;w=c.width;hh=c.height}
    else{const url=URL.createObjectURL(f),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});fonte=im;w=im.naturalWidth;hh=im.naturalHeight;setTimeout(()=>URL.revokeObjectURL(url),5000)}}
  catch{return msg('Não consegui abrir este arquivo. Se for PDF, precisa de internet na primeira vez; ou envie uma imagem.')}
  const d=anoComprime(fonte,w,hh);if(!d)return msg('Calendário muito detalhado para guardar. Envie uma imagem menor.');
  let id;try{id=(await api('salvarImagem',{dados:d},true)).id}catch{return}
  ANO.img[id]=d;ANO.e.cal=id;anoDes();msg('Calendário anexado. Toque em Salvar para guardar no ano letivo.')}
async function anoVerCal(){const id=ANO.e.cal;if(!id)return;let d=ANO.img[id];
  if(!d){try{d=(await api('imagem',{id})).dados}catch{return}ANO.img[id]=d}
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99;background:var(--bg);overflow:auto;padding:12px';
  ov.innerHTML=`<button type=button style="position:sticky;top:0;width:auto;margin:0 0 8px" onclick="this.parentNode.remove()">Fechar</button><img src="${d}" alt="Calendário" style="width:220%;max-width:none;display:block;background:#fff">`;document.body.appendChild(ov)}
