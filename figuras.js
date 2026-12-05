/* Figuras geométricas: desenho no padrão do Syntese (polígonos, circunferência e plano cartesiano).
   Usado pelo editor de questões e, depois, pela prova e pelos slides. */
const FG_FONT='Poppins,system-ui,sans-serif';
const FG_MOD={'Triângulo':{p:[[40,140],[250,140],[130,25]]},'Triângulo retângulo':{p:[[60,140],[250,140],[60,30]]},
  'Paralelogramo':{p:[[30,140],[205,140],[285,30],[110,30]]},'Retângulo':{p:[[40,140],[260,140],[260,40],[40,40]]},
  'Quadrado':{p:[[90,145],[210,145],[210,25],[90,25]]},'Losango':{p:[[40,95],[165,150],[290,95],[165,40]]},
  'Trapézio':{p:[[30,140],[280,140],[215,35],[95,35]]},'Quadrilátero':{p:[[40,135],[250,150],[285,50],[90,25]]}};
const FG_PAR={'Triângulo':{ab:7,bc:5,ca:6},'Triângulo retângulo':{ab:6,ac:4},'Paralelogramo':{ab:8,ad:5,al:60},'Retângulo':{ab:8,ad:5},'Quadrado':{ab:6},'Losango':{ab:6,al:60},'Trapézio':{ab:9,cd:5,h:4}};
/* vértices em unidades reais (y para cima); devolve null se os dados não formam a figura */
function figLocal(m,v){const r=g=>g*Math.PI/180,A=[0,0],pos=(...k)=>k.every(x=>isFinite(x)&&x>0);
  if(m=='Triângulo'){const{ab,bc,ca}=v;if(!pos(ab,bc,ca)||ab>=bc+ca||bc>=ab+ca||ca>=ab+bc)return null;const x=(ab*ab+ca*ca-bc*bc)/(2*ab);return[A,[ab,0],[x,Math.sqrt(Math.max(0,ca*ca-x*x))]]}
  if(m=='Triângulo retângulo')return pos(v.ab,v.ac)?[A,[v.ab,0],[0,v.ac]]:null;
  if(m=='Retângulo')return pos(v.ab,v.ad)?[A,[v.ab,0],[v.ab,v.ad],[0,v.ad]]:null;
  if(m=='Quadrado')return pos(v.ab)?[A,[v.ab,0],[v.ab,v.ab],[0,v.ab]]:null;
  if(m=='Paralelogramo'||m=='Losango'){const l=m=='Losango'?v.ab:v.ad;if(!pos(v.ab,l,v.al)||v.al>=180)return null;const dx=l*Math.cos(r(v.al)),dy=l*Math.sin(r(v.al));return[A,[v.ab,0],[v.ab+dx,dy],[dx,dy]]}
  if(m=='Trapézio'){if(!pos(v.ab,v.cd,v.h))return null;const dx=v.dx===undefined||v.dx===null||v.dx===''?(v.ab-v.cd)/2:+v.dx;if(!isFinite(dx))return null;return[A,[v.ab,0],[dx+v.cd,v.h],[dx,v.h]]}
  return null}
/* calcula f.p (canvas 330×170) a partir dos dados, com giro; guarda f.g.u = pixels por unidade */
function figGeoP(f){const g=f.g;if(!g)return false;const L=figLocal(f.m,g.v);if(!L)return false;
  const t=(g.th||0)*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t),mm=a=>[Math.min(...a),Math.max(...a)];
  const[x0,x1]=mm(L.map(p=>p[0])),[y0,y1]=mm(L.map(p=>p[1])),cx=(x0+x1)/2,cy=(y0+y1)/2;
  const R=L.map(p=>{const x=p[0]-cx,y=p[1]-cy;return[x*cs-y*sn,-(x*sn+y*cs)]});
  const[a0,a1]=mm(R.map(p=>p[0])),[b0,b1]=mm(R.map(p=>p[1])),s=Math.min(280/((a1-a0)||1),130/((b1-b0)||1));
  f.p=R.map(p=>[+(165+(p[0]-(a0+a1)/2)*s).toFixed(2),+(85+(p[1]-(b0+b1)/2)*s).toFixed(2)]);g.u=s;return true}
function figNova(m){const md=FG_MOD[m]||FG_MOD['Triângulo'],n=md.p.length;m=m in FG_MOD?m:'Triângulo';
  const f={t:'poly',m,p:md.p.map(x=>x.slice()),n:'ABCD'.slice(0,n).split(''),nm:true,l:Array(n).fill(''),a:Array.from({length:n},()=>({txt:''})),c:Array(n).fill(0),d:false};
  if(FG_PAR[m]){f.g={v:{...FG_PAR[m]},th:0,un:'cm'};f.lv=Array(n).fill(false);f.w=90;figGeoP(f)}return f}
const figU=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy)||1;return[dx/n,dy/n]};
function figArco(p,a1,a2,r){let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  const f=n=>n.toFixed(1);return `M${f(p[0]+r*Math.cos(a1))} ${f(p[1]+r*Math.sin(a1))}A${r} ${r} 0 0 ${d>0?1:0} ${f(p[0]+r*Math.cos(a1+d))} ${f(p[1]+r*Math.sin(a1+d))}`}
const figFm=x=>{const r=Math.round(x);return String(Math.abs(x-r)<.01?r:Math.round(x*100)/100).replace('.',',')};
function figAng(V,A,B){const a=[A[0]-V[0],A[1]-V[1]],b=[B[0]-V[0],B[1]-V[1]],c=(a[0]*b[0]+a[1]*b[1])/((Math.hypot(a[0],a[1])*Math.hypot(b[0],b[1]))||1);return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI}
function figAuto(f){const u=(f.g&&f.g.u)||1,un=f.g&&f.g.un!==undefined?f.g.un:'cm';return{len:(p,q)=>figFm(Math.hypot(p[0]-q[0],p[1]-q[1])/u)+(un?' '+un:''),ang:(V,A,B)=>figFm(figAng(V,A,B))+'°'}}
const figCross=(a,b,c,d)=>{const x=b[0]-a[0],y=b[1]-a[1],p=d[0]-c[0],q=d[1]-c[1],k=x*q-y*p;if(Math.abs(k)<1e-9)return null;const t=((c[0]-a[0])*q-(c[1]-a[1])*p)/k;return[a[0]+x*t,a[1]+y*t]};
/* pontos (vértices, M, pés de ceviana, pontas de prolongamento) e quem é vizinho de quem */
function figPts(f){const P=f.p,N=P.length,X={},nb={},dg=f.dg||(f.d?[1,1]:[0,0]),lines=[],extra=[];
  P.forEach((p,i)=>{X[i]={p,n:f.n[i]||'?'}});
  const side=[];for(let i=0;i<N;i++)side.push([i,(i+1)%N]);
  if(N==4){if(dg[0]&&dg[1]){const m=figCross(P[0],P[2],P[1],P[3]);if(m){X[100]={p:m,n:f.mn||'M',ver:f.mv!==false};lines.push([0,100,2],[1,100,3]);extra.push([P[0],P[2]],[P[1],P[3]])}}
    else{if(dg[0]){lines.push([0,2]);extra.push([P[0],P[2]])}if(dg[1]){lines.push([1,3]);extra.push([P[1],P[3]])}}}
  if(N==3)(f.cv||[]).forEach((c,j)=>{const v=c.v,B=P[(v+1)%3],C=P[(v+2)%3],A=P[v],id=200+j,dx=C[0]-B[0],dy=C[1]-B[1],L2=dx*dx+dy*dy||1;let t;
    if(c.k=='alt')t=((A[0]-B[0])*dx+(A[1]-B[1])*dy)/L2;else if(c.k=='med')t=.5;else{const ab=Math.hypot(A[0]-B[0],A[1]-B[1]),ac=Math.hypot(A[0]-C[0],A[1]-C[1]);t=ab/(ab+ac)}
    const F=[B[0]+dx*t,B[1]+dy*t];X[id]={p:F,n:c.n||({alt:'H',med:'M',bis:'S'})[c.k],ver:c.pv!==false,cv:j,t};
    const s=(v+1)%3;side[s]=t<0?[id,s,(s+1)%3]:t>1?[s,(s+1)%3,id]:[s,id,(s+1)%3];
    lines.push([v,id]);extra.push([A,F]);if(t<0)extra.push([F,B]);if(t>1)extra.push([C,F])});
  const adj=l=>{for(let i=0;i+1<l.length;i++){(nb[l[i]]=nb[l[i]]||[]).push(l[i+1]);(nb[l[i+1]]=nb[l[i+1]]||[]).push(l[i])}};
  side.forEach(adj);lines.forEach(adj);
  let per=0;for(let i=0;i<N;i++)per+=Math.hypot(P[i][0]-P[(i+1)%N][0],P[i][1]-P[(i+1)%N][1]);const el=Math.max(24,per/N*.28);
  for(let i=0;i<N;i++)for(let t=1;t<=2;t++){const o=P[t==1?(i+N-1)%N:(i+1)%N],u=figU(o,P[i]);X[300+i*2+t-1]={p:[P[i][0]+u[0]*el,P[i][1]+u[1]*el],n:'',ext:1}}
  return{X,nb,extra,N}}
function figAngLab(f,S,V,A,B){const n=i=>S.X[i].n||'?';if(A>=300){const i=Math.floor((A-300)/2),t=(A-300)%2+1;return'externo em '+n(V)+' (prolonga '+(t==1?n((i+S.N-1)%S.N)+n(i):n((i+1)%S.N)+n(i))+')'}return n(A)+n(V)+'\u0302'+n(B)}
/* lista de ângulos que podem ser acrescentados (formados pelas linhas desenhadas e externos) */
function figAngCat(f){const S=figPts(f),P=f.p,N=P.length,out=[],same=(u,w)=>Math.hypot(u[0]-w[0],u[1]-w[1])<1e-3;
  Object.keys(S.nb).map(Number).sort((a,b)=>a-b).forEach(V=>{const a=[...new Set(S.nb[V])].sort((x,y)=>x-y);
    for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const v=figAng(S.X[V].p,S.X[a[i]].p,S.X[a[j]].p);if(v<1||v>179)continue;
      if(V<N){const d1=figU(P[V],P[(V+N-1)%N]),d2=figU(P[V],P[(V+1)%N]),e1=figU(S.X[V].p,S.X[a[i]].p),e2=figU(S.X[V].p,S.X[a[j]].p);if((same(e1,d1)&&same(e2,d2))||(same(e1,d2)&&same(e2,d1)))continue}
      out.push({id:V+'.'+a[i]+'.'+a[j],ext:0})}});
  for(let i=0;i<N;i++)for(let t=1;t<=2;t++)out.push({id:i+'.'+(300+i*2+t-1)+'.'+(t==1?(i+1)%N:(i+N-1)%N),ext:1});
  return out.map(o=>{const s=figAngSpec(f,o.id,S);return s?{...o,lab:s.lab,v:s.v}:null}).filter(Boolean)}
function figAngSpec(f,id,S){S=S||figPts(f);const[V,A,B]=String(id).split('.').map(Number);if(!S.X[V]||!S.X[A]||!S.X[B])return null;
  if(A<300&&!(S.nb[V]&&S.nb[V].includes(A)))return null;if(A<300&&B<300&&!(S.nb[V]&&S.nb[V].includes(B)))return null;
  return{V:S.X[V].p,A:S.X[A].p,B:S.X[B].p,ext:A>=300,vi:V,lab:figAngLab(f,S,V,A,B),v:figAng(S.X[V].p,S.X[A].p,S.X[B].p)}}
/* desenha a figura no padrão do Syntese: traço preto, vértices em negrito, rótulos sem caixa, arcos nos ângulos */
function figInnerPoly(f){const P=f.p,N=P.length,T=`font-family:${FG_FONT};fill:#111;stroke:#fff;stroke-width:3.2px;stroke-linejoin:round;paint-order:stroke`,bb=[1e9,1e9,-1e9,-1e9],
  ext=(x,y,w,h)=>{bb[0]=Math.min(bb[0],x-w);bb[1]=Math.min(bb[1],y-h);bb[2]=Math.max(bb[2],x+w);bb[3]=Math.max(bb[3],y+h)},
  c=[P.reduce((s,p)=>s+p[0],0)/N,P.reduce((s,p)=>s+p[1],0)/N],tw=(s,z)=>String(s).length*z*.56,n1=v=>(+v).toFixed(1),
  txt=(x,y,s,z,w)=>{ext(x,y,tw(s,z)/2,z*.6);return `<text x="${n1(x)}" y="${n1(y+z*.36)}" text-anchor="middle" font-size="${z}" font-weight="${w}" style="${T}">${esc(s)}</text>`},
  gg=!!f.g,AU=figAuto(f),S=figPts(f),ln=(a,b,w)=>`<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="#111" stroke-width="${w}"/>`;
  const Ls=P.map((p,i)=>{const s=f.l[i]||'';return gg?(f.lv&&f.lv[i]?(s||AU.len(p,P[(i+1)%N])):''):s});
  const As=P.map((p,i)=>{const a=f.a[i]||{};if(!gg)return a;return{...a,txt:a.ver?(a.txt||AU.ang(p,P[(i+1)%N],P[(i+N-1)%N])):'',arco:a.arco===true?true:a.arco===false?false:!!a.ver}});
  let o='';
  S.extra.forEach(([a,b])=>{o+=ln(a,b,1.3);ext(a[0],a[1],2,2);ext(b[0],b[1],2,2)});
  o+=`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/>`;
  const ax=(f.ax||[]).map(q=>({q,s:figAngSpec(f,q.id,S)})).filter(x=>x.s&&(x.q.ver||x.q.arc));
  ax.forEach(({s})=>{if(s.ext){const e=s.A;o+=ln(s.V,e,1.3);ext(e[0],e[1],2,2)}});
  P.forEach(p=>{o+=`<circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="#111"/>`;ext(p[0],p[1],3,3)});
  Object.keys(S.X).map(Number).filter(k=>k>=100&&k<300).forEach(k=>{const e=S.X[k];if(e.ver===false)return;o+=`<circle cx="${n1(e.p[0])}" cy="${n1(e.p[1])}" r="2.8" fill="#111"/>`;ext(e.p[0],e.p[1],3,3);
    if(f.nm){const dx=e.p[0]-c[0],dy=e.p[1]-c[1],d=Math.hypot(dx,dy);const ux=d>6?dx/d:.6,uy=d>6?dy/d:.8;o+=txt(e.p[0]+ux*14,e.p[1]+uy*14,e.n,15,600)}});
  if(f.nm)P.forEach((p,i)=>{const dx=p[0]-c[0],dy=p[1]-c[1],n=Math.hypot(dx,dy)||1;o+=txt(p[0]+dx/n*15,p[1]+dy/n*15,f.n[i]||'',15,600)});
  P.forEach((p,i)=>{const q=P[(i+1)%N],s=Ls[i]||'',mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L;
    let nx=dy,ny=-dx;if(nx*(mx-c[0])+ny*(my-c[1])<0){nx=-nx;ny=-ny}
    const k=f.c[i]||0;for(let j=0;j<k;j++){const t=(j-(k-1)/2)*4,ax2=mx+dx*t,ay=my+dy*t;o+=`<line x1="${n1(ax2-nx*4.5)}" y1="${n1(ay-ny*4.5)}" x2="${n1(ax2+nx*4.5)}" y2="${n1(ay+ny*4.5)}" stroke="#111" stroke-width="1.4"/>`}
    if(s){const z=12.5,w=tw(s,z),d=(k?13:8)+Math.abs(nx)*w/2+Math.abs(ny)*z*.55;o+=txt(mx+nx*d,my+ny*d,s,z,400)}});
  const lin=(a,b,s)=>{if(!s)return;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;let nx=dy,ny=-dx;if(ny>0||(ny==0&&nx<0)){nx=-nx;ny=-ny}
    const z=12.5,w=tw(s,z),d=7+Math.abs(nx)*w/2+Math.abs(ny)*z*.55;o+=txt(mx+nx*d,my+ny*d,s,z,400)};
  if(N==4){const dg=f.dg||(f.d?[1,1]:[0,0]),dl=f.dgl||[];[[0,2],[1,3]].forEach(([a,b],k)=>{if(!dg[k])return;const q=dl[k]||{};const s=gg?(q.ver?(q.txt||AU.len(P[a],P[b])):''):(q.ver!==false?q.txt||'':'');lin(P[a],P[b],s)})}
  if(N==3)(f.cv||[]).forEach((cv,j)=>{const e=S.X[200+j];if(!e)return;const s=cv.ver?(cv.txt||(gg?AU.len(P[cv.v],e.p):'')):'';lin(P[cv.v],e.p,s)});
  const cnt={};
  const arc=(V,A,B,ar,rt,r,tx,vi)=>{const u1=figU(V,A),u2=figU(V,B);
    if(rt){const s=11+(r-20)*.6;o+=`<polyline points="${n1(V[0]+u1[0]*s)},${n1(V[1]+u1[1]*s)} ${n1(V[0]+(u1[0]+u2[0])*s)},${n1(V[1]+(u1[1]+u2[1])*s)} ${n1(V[0]+u2[0]*s)},${n1(V[1]+u2[1]*s)}" fill="none" stroke="#111" stroke-width="1.4"/>`}
    else if(ar)o+=`<path d="${figArco(V,Math.atan2(u1[1],u1[0]),Math.atan2(u2[1],u2[0]),r)}" fill="none" stroke="#111" stroke-width="1.4"/>`;
    if(tx){const bx=u1[0]+u2[0],by=u1[1]+u2[1],bl=Math.hypot(bx,by)||1,X=bx/bl,Y=by/bl,z=12.5,w=tw(tx,z),vv=figAng(V,A,B),d=r+5+Math.abs(X)*w/2+Math.abs(Y)*z*.55+(vv<40?(40-vv)*.6:0);o+=txt(V[0]+X*d,V[1]+Y*d,tx,z,400)}};
  P.forEach((p,i)=>{const a=As[i]||{},A=P[(i+1)%N],B=P[(i+N-1)%N],desenha=a.arco===true||(a.arco!==false&&a.txt);
    if(a.reto||desenha)cnt[i]=1;
    let tx=a.txt,r=20;if(a.txt&&a.fora){const u1=figU(p,A),u2=figU(p,B),bx=u1[0]+u2[0],by=u1[1]+u2[1],bl=Math.hypot(bx,by)||1,X=bx/bl,Y=by/bl,z=12.5,w=tw(a.txt,z),d=r+5+Math.abs(X)*w/2+Math.abs(Y)*z*.55;
      arc(p,A,B,!a.reto&&desenha,!!a.reto,r,'');o+=txt(p[0]-X*d,p[1]-Y*d,a.txt,z,400);return}
    arc(p,A,B,!a.reto&&desenha,!!a.reto,r,tx||'')});
  ax.forEach(({q,s})=>{const k=cnt[s.vi]||0;cnt[s.vi]=k+1;const rt=q.arc!==false&&Math.abs(s.v-90)<.3&&q.arc;arc(s.V,s.A,s.B,!!q.arc&&!rt,!!rt,20+8*k,q.ver?(q.txt||figFm(s.v)+'°'):'')});
  return{o,bb}}


const figRad=g=>g*Math.PI/180;
let FGID=0;
const figN=v=>(+v).toFixed(1);
function figTxt(bb,x,y,s,z,w,rot){const T=`font-family:${FG_FONT};fill:#111;stroke:#fff;stroke-width:3.2px;stroke-linejoin:round;paint-order:stroke`;s=String(s);const k=s.length*z*.56;
  bb[0]=Math.min(bb[0],x-k/2);bb[1]=Math.min(bb[1],y-z*.6);bb[2]=Math.max(bb[2],x+k/2);bb[3]=Math.max(bb[3],y+z*.6);
  return `<text x="${figN(x)}" y="${figN(y+z*.36)}" text-anchor="middle" font-size="${z}" font-weight="${w}" style="${T}"${rot?` transform="rotate(${figN(rot)} ${figN(x)} ${figN(y)})"`:''}>${esc(s)}</text>`}
function figExt(bb,x,y,w,h){bb[0]=Math.min(bb[0],x-w);bb[1]=Math.min(bb[1],y-h);bb[2]=Math.max(bb[2],x+w);bb[3]=Math.max(bb[3],y+h)}

/* ---------- Circunferência ---------- */
const FG_C0=[165,85],FG_R=70;
function figNovaCirc(){return{t:'circ',c:'O',nm:true,cn:true,pts:[{n:'A',a:200},{n:'B',a:340},{n:'C',a:90}],seg:[{i:-1,j:0,txt:'',d:0},{i:-1,j:1,txt:'',d:0}],ang:[{v:-1,a:0,b:1,txt:'',arco:null,sombra:0,fora:0,inv:0,reto:0}]}}
const figPc=(f,i)=>i<0?FG_C0:[FG_C0[0]+FG_R*Math.cos(figRad(f.pts[i].a)),FG_C0[1]-FG_R*Math.sin(figRad(f.pts[i].a))];
function figArcoLado(p,a1,a2,r,inv){let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(inv)d=d>0?d-2*Math.PI:d+2*Math.PI;
  const x2=p[0]+r*Math.cos(a1+d),y2=p[1]+r*Math.sin(a1+d);return{d,path:`M${figN(p[0]+r*Math.cos(a1))} ${figN(p[1]+r*Math.sin(a1))}A${r} ${r} 0 ${Math.abs(d)>Math.PI?1:0} ${d>0?1:0} ${figN(x2)} ${figN(y2)}`}}
function figInnerCirc(f){const bb=[1e9,1e9,-1e9,-1e9],C=FG_C0,R=FG_R,P=i=>figPc(f,i),pts=f.pts||[];let o='';
  const ok=i=>i===-1||(i>=0&&i<pts.length);
  (f.ang||[]).forEach(g=>{if(g.sombra&&g.v===-1&&ok(g.a)&&ok(g.b)&&g.a>=0&&g.b>=0){const pa=P(g.a),pb=P(g.b),a1=Math.atan2(pa[1]-C[1],pa[0]-C[0]),a2=Math.atan2(pb[1]-C[1],pb[0]-C[0]),ar=figArcoLado(C,a1,a2,R,g.inv);
    o+=`<path d="M${C[0]} ${C[1]}L${figN(pa[0])} ${figN(pa[1])}${ar.path.replace(/^M[^A]*/,'')}Z" fill="#d6d6d6" stroke="none"/>`}});
  o+=`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="#111" stroke-width="1.6"/>`;figExt(bb,C[0],C[1],R,R);
  (f.seg||[]).forEach(s=>{if(!ok(s.i)||!ok(s.j)||s.i===s.j)return;const p=P(s.i),q=P(s.j);
    o+=`<line x1="${figN(p[0])}" y1="${figN(p[1])}" x2="${figN(q[0])}" y2="${figN(q[1])}" stroke="#111" stroke-width="1.6"${s.d?' stroke-dasharray="5 3"':''}/>`;
    if(s.txt){const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let th=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(th>90)th-=180;if(th<=-90)th+=180;
      const r=th*Math.PI/180,off=10;o+=figTxt(bb,mx+Math.sin(r)*off,my-Math.cos(r)*off,s.txt,12.5,400,th)}});
  if(f.cn!==false){o+=`<circle cx="${C[0]}" cy="${C[1]}" r="2.8" fill="#111"/>`;
    if(f.nm&&f.c){let sx=0,sy=0;const add=i=>{if(i>=0&&i<pts.length){const q=P(i),u=figU(C,q);sx+=u[0];sy+=u[1]}};
      (f.seg||[]).forEach(s=>{if(s.i===-1)add(s.j);else if(s.j===-1)add(s.i)});(f.ang||[]).forEach(g=>{if(g.v===-1){add(g.a);add(g.b)}});
      const L=Math.hypot(sx,sy);let lx=C[0]+10,ly=C[1]+13;if(L>.4){lx=C[0]-sx/L*14;ly=C[1]-sy/L*14}o+=figTxt(bb,lx,ly,f.c,15,600)}}
  pts.forEach((p,i)=>{const q=P(i);o+=`<circle cx="${figN(q[0])}" cy="${figN(q[1])}" r="2.8" fill="#111"/>`;figExt(bb,q[0],q[1],3,3);
    if(f.nm){const dx=q[0]-C[0],dy=q[1]-C[1],n=Math.hypot(dx,dy)||1;o+=figTxt(bb,q[0]+dx/n*15,q[1]+dy/n*15,p.n||'',15,600)}});
  (f.ang||[]).forEach(g=>{if(!ok(g.v)||!ok(g.a)||!ok(g.b)||g.v===g.a||g.v===g.b||g.a===g.b)return;const v=P(g.v),pa=P(g.a),pb=P(g.b),u1=figU(v,pa),u2=figU(v,pb),r=g.v===-1?24:18,a1=Math.atan2(u1[1],u1[0]),a2=Math.atan2(u2[1],u2[0]);
    if(g.reto){const s=11;o+=`<polyline points="${figN(v[0]+u1[0]*s)},${figN(v[1]+u1[1]*s)} ${figN(v[0]+(u1[0]+u2[0])*s)},${figN(v[1]+(u1[1]+u2[1])*s)} ${figN(v[0]+u2[0]*s)},${figN(v[1]+u2[1]*s)}" fill="none" stroke="#111" stroke-width="1.4"/>`}
    else if(g.arco===true||(g.arco!==false&&g.arco!==0&&g.txt)||(g.arco==null&&g.txt)){o+=`<path d="${figArcoLado(v,a1,a2,r,g.inv).path}" fill="none" stroke="#111" stroke-width="1.4"/>`}
    if(g.txt){let bx=u1[0]+u2[0],by=u1[1]+u2[1];if(g.inv){bx=-bx;by=-by}const bl=Math.hypot(bx,by)||1,X=bx/bl,Y=by/bl,z=12.5,w=String(g.txt).length*z*.56,sg=g.fora?-1:1,d=r+5+Math.abs(X)*w/2+Math.abs(Y)*z*.55;o+=figTxt(bb,v[0]+X*d*sg,v[1]+Y*d*sg,g.txt,z,400)}});
  return{o,bb}}

/* ---------- Expressões em x (para gráficos de funções) ---------- */
function figExpr(src){let s=String(src||'').toLowerCase().replace(/\s+/g,'').replace(/,/g,'.').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/^(y|f\(x\))=/,'');
  if(!s)return null;const T=[];let i=0;
  while(i<s.length){const c=s[i];if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;const n=parseFloat(s.slice(i,j));if(isNaN(n))return null;T.push({n});i=j}
    else if(c=='x'){T.push({v:1});i++}else if(s.startsWith('pi',i)){T.push({n:Math.PI});i+=2}
    else if(/[a-z]/.test(c)){let j=i;while(j<s.length&&/[a-z]/.test(s[j]))j++;const f=s.slice(i,j);if(!['sqrt','abs','sen','sin','cos','tan'].includes(f))return null;T.push({f});i=j}
    else if('+-*/^()'.includes(c)){T.push({o:c});i++}else return null}
  const V=[];T.forEach((t,k)=>{V.push(t);const a=T[k+1];if(!a)return;const fim=t.n!==undefined||t.v||t.o==')',ini=a.n!==undefined||a.v||a.f||a.o=='(';if(fim&&ini)V.push({o:'*'})});
  let p=0;const pk=()=>V[p],er=()=>{throw 0};
  const E=()=>{let a=Tm();while(pk()&&(pk().o=='+'||pk().o=='-')){const o=V[p++].o,b=Tm(),l=a;a=o=='+'?x=>l(x)+b(x):x=>l(x)-b(x)}return a};
  const Tm=()=>{let a=U();while(pk()&&(pk().o=='*'||pk().o=='/')){const o=V[p++].o,b=U(),l=a;a=o=='*'?x=>l(x)*b(x):x=>l(x)/b(x)}return a};
  const U=()=>{if(pk()&&pk().o=='-'){p++;const a=U();return x=>-a(x)}if(pk()&&pk().o=='+'){p++;return U()}return Pw()};
  const Pw=()=>{const a=At();if(pk()&&pk().o=='^'){p++;const b=U();return x=>Math.pow(a(x),b(x))}return a};
  const At=()=>{const t=V[p++];if(!t)er();if(t.n!==undefined)return()=>t.n;if(t.v)return x=>x;
    if(t.o=='('){const a=E();if(!pk()||pk().o!=')')er();p++;return a}
    if(t.f){if(!pk()||pk().o!='(')er();p++;const a=E();if(!pk()||pk().o!=')')er();p++;const F={sqrt:Math.sqrt,abs:Math.abs,sen:Math.sin,sin:Math.sin,cos:Math.cos,tan:Math.tan}[t.f];return x=>F(a(x))}er()};
  try{const f=E();if(p<V.length)return null;f(1);return f}catch(e){return null}}

/* ---------- Plano cartesiano ---------- */
function figNovaCart(){return{t:'cart',x:[-5,5],y:[-5,5],passo:1,grade:true,nums:true,pts:[{n:'A',x:2,y:3,co:true}],liga:'',fecha:false,fn:[],iso:true,w:90}}
/* quadro do plano: 330 × 260; mesma escala nos dois eixos (iso) ou cada eixo preenchendo o quadro */
function figCartEsc(f){const xr=f.x[1]-f.x[0],yr=f.y[1]-f.y[0],a=Math.min(300/xr,236/yr),sx=f.iso===false?300/xr:a,sy=f.iso===false?236/yr:a;return{sx,sy,s:sx,ox:(330-xr*sx)/2,oy:(260-yr*sy)/2+2}}
function figInnerCart(f){const G=figCartEsc(f),sx=G.sx,sy=G.sy,ox=G.ox,oy=G.oy,s=sx;const[x0,x1]=f.x,[y0,y1]=f.y,W=(x1-x0)*sx,H=(y1-y0)*sy,X=x=>ox+(x-x0)*sx,Y=y=>oy+(y1-y)*sy,bb=[ox,oy,ox+W,oy+H],pt=f.passo||1,id='cp'+(++FGID);let o='';
  o+=`<defs><clipPath id="${id}"><rect x="${ox}" y="${oy}" width="${W}" height="${H}"/></clipPath></defs>`;
  if(f.grade){for(let k=Math.ceil(x0/pt)*pt;k<=x1+1e-9;k+=pt)o+=`<line x1="${figN(X(k))}" y1="${oy}" x2="${figN(X(k))}" y2="${oy+H}" stroke="#d4d4d4" stroke-width=".8"/>`;
    for(let k=Math.ceil(y0/pt)*pt;k<=y1+1e-9;k+=pt)o+=`<line x1="${ox}" y1="${figN(Y(k))}" x2="${ox+W}" y2="${figN(Y(k))}" stroke="#d4d4d4" stroke-width=".8"/>`}
  const ax=Math.min(Math.max(0,x0),x1),ay=Math.min(Math.max(0,y0),y1),px=X(ax),py=Y(ay);
  o+=`<line x1="${ox-6}" y1="${figN(py)}" x2="${ox+W+8}" y2="${figN(py)}" stroke="#111" stroke-width="1.4"/><line x1="${figN(px)}" y1="${oy+H+6}" x2="${figN(px)}" y2="${oy-8}" stroke="#111" stroke-width="1.4"/>`;
  o+=`<path d="M${ox+W+9} ${figN(py)}l-6 -3v6z" fill="#111"/><path d="M${figN(px)} ${oy-9}l-3 6h6z" fill="#111"/>`;figExt(bb,ox+W+9,py,0,4);figExt(bb,px,oy-9,4,0);
  o+=figTxt(bb,ox+W+14,py+9,'x',12.5,400)+figTxt(bb,px+11,oy-8,'y',12.5,400);
  if(f.nums!==false){for(let k=Math.ceil(x0/pt)*pt;k<=x1+1e-9;k+=pt){if(Math.abs(k)<1e-9)continue;o+=`<line x1="${figN(X(k))}" y1="${figN(py-3)}" x2="${figN(X(k))}" y2="${figN(py+3)}" stroke="#111" stroke-width="1"/>`+figTxt(bb,X(k),py+12,String(+k.toFixed(2)),10.5,400)}
    for(let k=Math.ceil(y0/pt)*pt;k<=y1+1e-9;k+=pt){if(Math.abs(k)<1e-9)continue;o+=`<line x1="${figN(px-3)}" y1="${figN(Y(k))}" x2="${figN(px+3)}" y2="${figN(Y(k))}" stroke="#111" stroke-width="1"/>`+figTxt(bb,px-11,Y(k),String(+k.toFixed(2)),10.5,400)}
    if(x0<=0&&x1>=0&&y0<=0&&y1>=0)o+=figTxt(bb,sy>=16?px-8:px+8,py+11,'0',10.5,400)}
  (f.fn||[]).forEach(g=>{const F=figExpr(g.e);if(!F)return;let d='',pen=false,last=null;const n=320;
    for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=F(x);if(!isFinite(y)||Math.abs(y)>1e4||(last!==null&&Math.abs(y-last)>(y1-y0)*4)){pen=false;last=null;continue}
      d+=(pen?'L':'M')+figN(X(x))+' '+figN(Y(y));pen=true;last=y}
    if(d)o+=`<path d="${d}" fill="none" stroke="#111" stroke-width="1.7" clip-path="url(#${id})"/>`;
    if(g.txt){let bx=x1-(x1-x0)*.04,by=F(bx);if(!isFinite(by)||by>y1||by<y0){for(let k=n;k>=0;k--){const x=x0+(x1-x0)*k/n,y=F(x);if(isFinite(y)&&y<=y1&&y>=y0){bx=x;by=y;break}}}
      if(isFinite(by)&&by<=y1&&by>=y0)o+=figTxt(bb,Math.min(X(bx)+4,ox+W-String(g.txt).length*3.5),Math.max(oy+8,Y(by)-12),g.txt,12.5,400)}});
  const pm={};(f.pts||[]).forEach(p=>{pm[p.n]=p});
  const seq=String(f.liga||'').trim().split(/[\s,;-]+/).filter(n=>pm[n]);
  if(seq.length>1)o+=`<${f.fecha?'polygon':'polyline'} points="${seq.map(n=>figN(X(pm[n].x))+','+figN(Y(pm[n].y))).join(' ')}" fill="none" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/>`;
  (f.pts||[]).forEach(p=>{o+=`<circle cx="${figN(X(p.x))}" cy="${figN(Y(p.y))}" r="3" fill="#111"/>`;
    const t=(p.n||'')+(p.co?`(${String(p.x).replace('.',',')}, ${String(p.y).replace('.',',')})`:'');if(t)o+=figTxt(bb,X(p.x)+8+t.length*3.4,Y(p.y)-10,t,12.5,600)});
  return{o,bb,s,ox,oy}}

/* ---------- Tabelas (dados e frequência) ---------- */
const figFmt=(n,d)=>String(+(+n).toFixed(d)).replace('.',',');
function figNovaTab(m){return m=='freq'?{t:'tab',modo:'freq',tit:'',rot:'Valor',fl:[{x:'A',f:5},{x:'B',f:8},{x:'C',f:7}],fr:true,pc:true,fac:false,total:true,dest:true,neg1:false}
  :{t:'tab',modo:'dados',tit:'',cab:['Mês','Vendas'],lin:[['Janeiro','10'],['Fevereiro','15'],['Março','12']],dest:true,neg1:false}}
function figInnerTab(f){const z=12.5,pad=10,lh=15,tw=s=>String(s).length*z*.6;let cab,lin;const neg=[];
  if(f.modo=='freq'){const L=f.fl||[],tot=L.reduce((s,r)=>s+(+r.f||0),0);cab=[f.rot||'Valor','Frequência\nabsoluta'];if(f.fr)cab.push('Frequência\nrelativa');if(f.pc)cab.push('Frequência\n(%)');if(f.fac)cab.push('Frequência\nacumulada');
    let ac=0;lin=L.map(r=>{const v=+r.f||0;ac+=v;const row=[r.x||'',figFmt(v,0)];if(f.fr)row.push(tot?figFmt(v/tot,3):'0');if(f.pc)row.push(tot?figFmt(v/tot*100,1)+'%':'0%');if(f.fac)row.push(figFmt(ac,0));return row});
    if(f.total!==false){const row=['Total',figFmt(tot,0)];if(f.fr)row.push(tot?'1':'0');if(f.pc)row.push(tot?'100%':'0%');if(f.fac)row.push('—');lin.push(row);neg.push(lin.length-1)}}
  else{cab=(f.cab||[]).slice();lin=(f.lin||[]).map(r=>r.slice())}
  const nc=Math.max(cab.length,...lin.map(r=>r.length),1),L=s=>String(s==null?'':s).split('\n');
  const cw=Array.from({length:nc},(_,c)=>Math.max(46,Math.max(...[cab[c],...lin.map(r=>r[c])].map(s=>Math.max(...L(s).map(tw))))+2*pad)),W=cw.reduce((a,b)=>a+b,0);
  const hl=Math.max(1,...cab.map(s=>L(s).length)),hH=hl*lh+10,rH=lin.map(r=>Math.max(1,...r.map(s=>L(s).length))*lh+10),Ht=hH+rH.reduce((a,b)=>a+b,0);
  let o='',y=0;const dest=f.dest!==false,tt=f.tit?24:0;
  const cell=(c,yy,h,s,w)=>{const x=cw.slice(0,c).reduce((a,b)=>a+b,0)+cw[c]/2,ls=L(s),y0=yy+h/2-(ls.length-1)*lh/2;return ls.map((t,i)=>figTxt([1e9,1e9,-1e9,-1e9],x,y0+i*lh,t,z,w)).join('')};
  if(dest)o+=`<rect x="0" y="0" width="${W}" height="${hH}" fill="#e6e6e6"/>`;
  for(let c=0;c<nc;c++)o+=cell(c,0,hH,cab[c]||'',dest?600:400);
  y=hH;lin.forEach((r,i)=>{for(let c=0;c<nc;c++)o+=cell(c,y,rH[i],r[c]==null?'':r[c],(neg.includes(i)||(f.neg1&&c==0))?600:400);y+=rH[i]});
  let yy=hH;o+=`<line x1="0" y1="${hH}" x2="${W}" y2="${hH}" stroke="#111" stroke-width="1.4"/>`;rH.forEach((h,i)=>{yy+=h;if(i<rH.length-1)o+=`<line x1="0" y1="${yy}" x2="${W}" y2="${yy}" stroke="#111" stroke-width="1"/>`});
  let xx=0;cw.forEach((w,c)=>{xx+=w;if(c<nc-1)o+=`<line x1="${xx}" y1="0" x2="${xx}" y2="${Ht}" stroke="#111" stroke-width="1"/>`});
  o+=`<rect x="0" y="0" width="${W}" height="${Ht}" fill="none" stroke="#111" stroke-width="1.5"/>`;
  const bb=[-2,-2-tt,W+2,Ht+2];if(f.tit)o+=figTxt(bb,W/2,-14,f.tit,13,600);
  return{o,bb}}

/* ---------- Gráficos ---------- */
const FG_GR=['#cfcfcf','#7f7f7f','#f2f2f2'],FG_CO=['#4e79a7','#f28e2b','#59a14f','#e15759','#b07aa1','#76b7b2'],FG_PZ=['#e4e4e4','#8e8e8e','#cbcbcb','#5f5f5f','#f4f4f4','#a9a9a9'];
function figNice(max){if(!(max>0))return{m:1,s:.2};const raw=max/5,mag=Math.pow(10,Math.floor(Math.log10(raw))),n=raw/mag,st=(n<=1?1:n<=2?2:n<=5?5:10)*mag;return{s:st,m:Math.ceil(max/st-1e-9)*st}}
function figNovaGraf(){return{t:'graf',k:'col',tit:'',ex:'',ey:'',ser:['Série 1'],cats:[{n:'A',v:[10]},{n:'B',v:[15]},{n:'C',v:[8]}],val:true,grade:true,cor:false,ini:0,amp:10,pc:'pc',u:10,sim:'circ',un:'',ymax:0}}
const figWrap=(s,n)=>{s=String(s);if(s.length<=n)return[s];const p=s.split(' '),L=[''];p.forEach(w=>{const l=L[L.length-1];if(l&&(l+' '+w).length>n)L.push(w);else L[L.length-1]=l?l+' '+w:w});return L.slice(0,3)};
function figSimbolo(k,x,y,sz,fill,id,fr){let s='',r=sz/2;const cl=fr<1?` clip-path="url(#${id})"`:'';
  if(fr<1)s+=`<clipPath id="${id}"><rect x="${x-r}" y="${y-r}" width="${sz*fr}" height="${sz}"/></clipPath>`;
  if(k=='quad')s+=`<rect x="${x-r+1}" y="${y-r+1}" width="${sz-2}" height="${sz-2}" fill="${fill}" stroke="#111" stroke-width="1.2"${cl}/>`;
  else if(k=='est'){const P=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;P.push(figN(x+q*Math.cos(a))+','+figN(y+q*Math.sin(a)))}s+=`<polygon points="${P.join(' ')}" fill="${fill}" stroke="#111" stroke-width="1.1"${cl}/>`}
  else if(k=='pess')s+=`<g${cl}><circle cx="${x}" cy="${y-r+3}" r="2.8" fill="${fill}" stroke="#111" stroke-width="1.1"/><path d="M${x-r+2} ${y+r-1}v-5a${r-2} 3.5 0 0 1 ${2*r-4} 0v5z" fill="${fill}" stroke="#111" stroke-width="1.1"/></g>`;
  else s+=`<circle cx="${x}" cy="${y}" r="${r-1}" fill="${fill}" stroke="#111" stroke-width="1.2"${cl}/>`;return s}
function figInnerGraf(f){const k=f.k,ser=(f.ser&&f.ser.length?f.ser:['Série 1']).slice(0,3),ns=['pizza','pict','hist'].includes(k)?1:ser.length,cats=f.cats||[],n=cats.length,W=300;let H=210;
  const bb=[0,0,W,H],B=[1e9,1e9,-1e9,-1e9],T=(x,y,s,z,w,a,rot)=>{const st=`font-family:${FG_FONT};fill:#111;stroke:#fff;stroke-width:3px;stroke-linejoin:round;paint-order:stroke`;return `<text x="${figN(x)}" y="${figN(y+z*.36)}" text-anchor="${a||'middle'}" font-size="${z}" font-weight="${w||400}" style="${st}"${rot?` transform="rotate(${rot} ${figN(x)} ${figN(y)})"`:''}>${esc(s)}</text>`};
  const id='g'+(++FGID),cor=i=>f.cor?FG_CO[i%6]:FG_GR[i%3],fill=i=>(!f.cor&&i%3==2)?`url(#${id}h)`:cor(i),V=cats.map(c=>(c.v||[]).map(x=>+x||0));
  let o=`<defs><pattern id="${id}h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#111" stroke-width="1.2"/></pattern></defs>`;
  const top0=f.tit?28:12;if(f.tit)o+=T(W/2,13,f.tit,13,600);
  const leg=()=>{let s='',x=W-12;if(ns<2)return s;const items=ser.slice(0,ns).map((nm,i)=>({nm,w:String(nm).length*6.4+22}));let tx=W-12-items.reduce((a,b)=>a+b.w,0);if(tx<8)tx=8;
    items.forEach((it,i)=>{s+=`<rect x="${tx}" y="${top0+1}" width="10" height="10" fill="${fill(i)}" stroke="#111" stroke-width="1"/>`+T(tx+14,top0+6,it.nm,11,400,'start');tx+=it.w});return s};
  if(k=='pizza'){const tot=V.reduce((a,r)=>a+(r[0]||0),0),R=Math.min(60,(H-top0)/2-26),cx=W/2,cy=top0+(H-top0)/2+2;let a0=-Math.PI/2;
    if(!(tot>0))return{o:o+T(cx,cy,'Informe valores',12,400),bb};
    cats.forEach((c,i)=>{const v=V[i][0]||0;if(v<=0)return;const a=2*Math.PI*v/tot,a1=a0+a,pct=v/tot*100,fl=f.cor?FG_CO[i%6]:FG_PZ[i%6];
      if(v==tot)o+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fl}" stroke="#111" stroke-width="1.2"/>`;
      else o+=`<path d="M${cx} ${cy}L${figN(cx+R*Math.cos(a0))} ${figN(cy+R*Math.sin(a0))}A${R} ${R} 0 ${a>Math.PI?1:0} 1 ${figN(cx+R*Math.cos(a1))} ${figN(cy+R*Math.sin(a1))}Z" fill="${fl}" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/>`;
      const am=a0+a/2,lx=cx+(R+12)*Math.cos(am),ly=cy+(R+12)*Math.sin(am),an=Math.cos(am)>.25?'start':Math.cos(am)<-.25?'end':'middle',vt=f.pc=='v'?figFmt(v,2):f.pc=='ambos'?figFmt(v,2)+' ('+figFmt(pct,1)+'%)':f.pc=='nenhum'?'':figFmt(pct,1)+'%';
      const ls=[c.n||'',vt].filter(Boolean),dy=Math.sin(am)<-.5?-(ls.length-1)*13:Math.sin(am)>.5?0:-(ls.length-1)*6.5;ls.forEach((t,j)=>{o+=T(lx+(an=='start'?3:an=='end'?-3:0),ly+dy+j*13,t,11,j?400:600,an)});a0=a1});
    return{o,bb}}
  if(k=='pict'){const u=+f.u>0?+f.u:1,lw=Math.min(110,Math.max(40,Math.max(0,...cats.map(c=>String(c.n||'').length))*6.4+14)),sz=15,rh=22,x0=12+lw;
    H=top0+n*rh+34;bb[3]=H;let y=top0+8;cats.forEach((c,i)=>{const v=V[i][0]||0,cnt=v/u,full=Math.floor(cnt+1e-9),fr=cnt-full;o+=T(x0-8,y,c.n||'',11.5,400,'end');
      for(let j=0;j<full;j++)o+=figSimbolo(f.sim,x0+j*(sz+4)+sz/2,y,sz,f.cor?FG_CO[0]:'#cfcfcf',id+'s',1);
      if(fr>.05)o+=figSimbolo(f.sim,x0+full*(sz+4)+sz/2,y,sz,f.cor?FG_CO[0]:'#cfcfcf',id+'p'+i,fr);y+=rh});
    o+=figSimbolo(f.sim,x0+sz/2,H-14,sz,f.cor?FG_CO[0]:'#cfcfcf',id+'l',1)+T(x0+sz+6,H-14,'= '+figFmt(u,2)+(f.un?' '+f.un:''),11.5,400,'start');return{o,bb}}
  /* col, bar, lin, hist: eixos */
  const hor=k=='bar',vals=V.flat().concat(0),mx=Math.max(...vals,0),nz=f.ymax>0?{s:figNice(f.ymax).s,m:+f.ymax}:figNice(mx),tick=nz.s;let ym=nz.m;if(!(f.ymax>0)&&f.val!==false&&mx>=ym-1e-9)ym+=tick;
  const lw=hor?Math.min(110,Math.max(30,Math.max(0,...cats.map(c=>String(c.n||'').length))*6+14)):(f.ey?52:44),top=top0+(ns>1?22:0),right=16,bot=hor?(f.ex?40:28):(f.ex?50:36),pw=W-lw-right,ph=H-top-bot,L=lw;
  if(ns>1)o+=leg();
  const X=hor?(v=>L+v/ym*pw):(i=>L+i*pw/Math.max(n,1)),Y=hor?(i=>top+i*ph/Math.max(n,1)):(v=>top+ph-v/ym*ph);
  for(let t=0;t<=ym+1e-9;t+=tick){const p=hor?X(t):Y(t);if(f.grade!==false&&t>0)o+=hor?`<line x1="${figN(p)}" y1="${top}" x2="${figN(p)}" y2="${top+ph}" stroke="#d8d8d8" stroke-width=".8"/>`:`<line x1="${L}" y1="${figN(p)}" x2="${L+pw}" y2="${figN(p)}" stroke="#d8d8d8" stroke-width=".8"/>`;
    o+=hor?`<line x1="${figN(p)}" y1="${top+ph}" x2="${figN(p)}" y2="${top+ph+3}" stroke="#111"/>`+T(p,top+ph+12,figFmt(t,2),10.5):`<line x1="${L-3}" y1="${figN(p)}" x2="${L}" y2="${figN(p)}" stroke="#111"/>`+T(L-6,p,figFmt(t,2),10.5,400,'end')}
  o+=`<line x1="${L}" y1="${top}" x2="${L}" y2="${top+ph}" stroke="#111" stroke-width="1.4"/><line x1="${L}" y1="${top+ph}" x2="${L+pw}" y2="${top+ph}" stroke="#111" stroke-width="1.4"/>`;
  const cwid=(hor?ph:pw)/Math.max(n,1),labW=Math.max(6,Math.floor(cwid/6.2));
  cats.forEach((c,i)=>{const ctr=(hor?top+(i+.5)*cwid:L+(i+.5)*cwid);
    if(k!='hist'){if(hor)o+=T(L-6,ctr,String(c.n||'').slice(0,18),11,400,'end');else{const ls=figWrap(c.n||'',labW);ls.forEach((t,j)=>{o+=T(ctr,top+ph+13+j*12,t,11)})}}
    for(let s=0;s<ns;s++){const v=V[i][s]||0;let bx,by,bw,bh;
      if(k=='col'||k=='hist'){const g=k=='hist'?cwid:cwid*.72,w=g/ns;bw=w;bx=L+i*cwid+(cwid-g)/2+s*w;by=Y(v);bh=top+ph-by;o+=`<rect x="${figN(bx)}" y="${figN(by)}" width="${figN(bw)}" height="${figN(bh)}" fill="${fill(s)}" stroke="#111" stroke-width="1.1"/>`;if(f.val!==false&&v>0)o+=T(bx+bw/2,by-7,figFmt(v,2),10.5)}
      else if(hor){const g=cwid*.72,h=g/ns;by=top+i*cwid+(cwid-g)/2+s*h;bx=L;bw=X(v)-L;o+=`<rect x="${L}" y="${figN(by)}" width="${figN(bw)}" height="${figN(h)}" fill="${fill(s)}" stroke="#111" stroke-width="1.1"/>`;if(f.val!==false&&v>0)o+=T(X(v)+4,by+h/2,figFmt(v,2),10.5,400,'start')}}});
  if(k=='lin')for(let s=0;s<ns;s++){const P=cats.map((c,i)=>[L+(i+.5)*cwid,Y(V[i][s]||0),V[i][s]||0]),da=['','5 3','2 3'][s];
    o+=`<polyline points="${P.map(p=>figN(p[0])+','+figN(p[1])).join(' ')}" fill="none" stroke="${f.cor?FG_CO[s]:'#111'}" stroke-width="1.6"${da?` stroke-dasharray="${da}"`:''} stroke-linejoin="round"/>`;
    P.forEach(p=>{const c=f.cor?FG_CO[s]:'#111';o+=s==0?`<circle cx="${figN(p[0])}" cy="${figN(p[1])}" r="3" fill="${c}"/>`:s==1?`<rect x="${figN(p[0]-3)}" y="${figN(p[1]-3)}" width="6" height="6" fill="${c}"/>`:`<polygon points="${figN(p[0])},${figN(p[1]-3.6)} ${figN(p[0]-3.4)},${figN(p[1]+2.6)} ${figN(p[0]+3.4)},${figN(p[1]+2.6)}" fill="${c}"/>`;if(f.val!==false&&p[2]>0&&ns==1)o+=T(p[0],p[1]-9,figFmt(p[2],2),10.5)})}
  if(k=='hist'){for(let i=0;i<=n;i++)o+=T(L+i*cwid,top+ph+13,figFmt((+f.ini||0)+i*(+f.amp||1),2),10.5)}
  if(f.ex)o+=T(L+pw/2,H-9,f.ex,11.5,400);if(f.ey)o+=T(12,top+ph/2,f.ey,11.5,400,'middle',-90);
  return{o,bb}}
function figInner(f){return f.t=='fra'?figInnerFra(f):f.t=='rnum'?figInnerRnum(f):f.t=='mal'?figInnerMal(f):f.t=='sol'?figInnerSol(f):f.t=='ret'?figInnerRet(f):f.t=='circ'?figInnerCirc(f):f.t=='cart'?figInnerCart(f):f.t=='tab'?figInnerTab(f):f.t=='graf'?figInnerGraf(f):figInnerPoly(f)}
function figSvg(f,maxW){const{o,bb}=figInner(f),m=6,x=bb[0]-m,y=bb[1]-m,w=bb[2]-bb[0]+2*m,h=bb[3]-bb[1]+2*m;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${Math.round(w)}" height="${Math.round(h)}" style="max-width:${Math.min(maxW||1e9,Math.round(w))}px;width:100%;height:auto;display:block;background:#fff" role="img" aria-label="Figura">${o}</svg>`}
/* ---------- Imagens externas: guardadas na planilha e buscadas sob demanda ---------- */
const FIMG={};
async function figImgCarrega(lista){const ids=new Set();(lista||[]).forEach(x=>{try{const s=typeof x=='string'?JSON.parse(x||'null'):x;if(s&&s.t=='img'&&s.id&&!FIMG[s.id])ids.add(s.id)}catch(e){}});
  await Promise.all([...ids].map(async id=>{try{const j=await api('imagem',{id},0,1);if(j&&j.dados)FIMG[id]=j.dados}catch(e){}}))}
/* absoluto = true na prova (a largura é controlada por quem chama); no editor a imagem usa a largura escolhida */
function figHtml(f,maxW,absoluto){if(typeof f=='string'){try{f=JSON.parse(f)}catch(e){return ''}}
  if(f&&f.t=='img')return FIMG[f.id]?`<img src="${FIMG[f.id]}" alt="Imagem" style="display:block;width:${absoluto?100:(f.w||70)}%;height:auto;background:#fff">`:'<div style="height:60px;background:#eee;color:#888;font:11px sans-serif;display:flex;align-items:center;justify-content:center">imagem não carregada</div>';
  return f&&['poly','circ','cart','tab','graf','sol','ret','fra','rnum','mal'].includes(f.t)?figSvg(f,maxW):''}

/* ---------- Sólidos (perspectiva simples, medidas digitadas) ---------- */
const FG_SOL={'Paralelepípedo':[['a','Largura',6],['b','Profundidade',4],['c','Altura',3]],'Prisma triangular':[['a','Cateto da base',4],['c','Outro cateto',3],['b','Altura do prisma',6]],'Pirâmide quadrangular':[['a','Lado da base',5],['h','Altura',6]],'Cilindro':[['r','Raio',3],['h','Altura',6]],'Cone':[['r','Raio',3],['h','Altura',6]],'Esfera':[['r','Raio',4]]};
const FG_SOLL={'Paralelepípedo':[['a','Largura'],['b','Profundidade'],['c','Altura']],'Prisma triangular':[['a','Cateto da base'],['c','Outro cateto'],['b','Altura do prisma']],'Pirâmide quadrangular':[['a','Lado da base'],['h','Altura']],'Cilindro':[['r','Raio'],['h','Altura']],'Cone':[['r','Raio'],['h','Altura'],['g','Geratriz']],'Esfera':[['r','Raio']]};
function figNovaSol(m){m=FG_SOL[m]?m:'Paralelepípedo';const v={},lb={};FG_SOL[m].forEach(p=>v[p[0]]=p[2]);FG_SOLL[m].forEach(l=>lb[l[0]]={ver:true,txt:''});return{t:'sol',m,v,un:'cm',oc:true,w:80,lb}}
function figSolAuto(f){const un=f.un===undefined?'cm':f.un,o={};Object.keys(f.v).forEach(k=>o[k]=figFm(f.v[k])+(un?' '+un:''));if(f.m=='Cone')o.g=figFm(Math.hypot(f.v.r,f.v.h))+(un?' '+un:'');return o}
function figSolBuild(m,v){const P=[],A=[],L={};let bb,o;const ln=(a,b,h)=>P.push({a,b,h});
  if(m=='Paralelepípedo'||m=='Prisma triangular'){const a=v.a,b=v.b,c=v.c;o=[.45*b,.3*b];
    if(m=='Paralelepípedo'){const F=[[0,0],[a,0],[a,c],[0,c]],B=F.map(p=>[p[0]+o[0],p[1]+o[1]]);
      for(let i=0;i<4;i++)ln(F[i],F[(i+1)%4]);ln(F[1],B[1]);ln(F[2],B[2]);ln(F[3],B[3]);ln(B[2],B[3]);ln(B[1],B[2]);ln(F[0],B[0],1);ln(B[0],B[1],1);ln(B[0],B[3],1);bb=[0,0,a+o[0],c+o[1]]}
    else{const F=[[0,0],[a,0],[0,c]],B=F.map(p=>[p[0]+o[0],p[1]+o[1]]);
      for(let j=0;j<3;j++)ln(F[j],F[(j+1)%3]);ln(F[1],B[1]);ln(F[2],B[2]);ln(B[1],B[2]);ln(F[0],B[0],1);ln(B[0],B[1],1);ln(B[0],B[2],1);bb=[0,0,a+o[0],c+o[1]]}
    L.a={p:[a/2,0],d:[0,-1]};L.c={p:[0,c/2],d:[-1,0]};L.b={p:[a+o[0]/2,o[1]/2],d:[1,-.2]}}
  if(m=='Pirâmide quadrangular'){const a=v.a,h=v.h;o=[.45*a,.3*a];const F=[[0,0],[a,0]],B=[[o[0],o[1]],[a+o[0],o[1]]],ct=[a/2+o[0]/2,o[1]/2],ap=[ct[0],ct[1]+h];
    ln(F[0],F[1]);ln(F[1],B[1]);ln(F[0],B[0],1);ln(B[0],B[1],1);ln(ap,F[0]);ln(ap,F[1]);ln(ap,B[1]);ln(ap,B[0],1);
    L.a={p:[a/2,0],d:[0,-1]};L.h={p:[ct[0],ct[1]+h*.55],d:[-1,0],dash:[ct,ap]};bb=[0,0,a+o[0],ct[1]+h]}
  if(m=='Cilindro'||m=='Cone'){const r=v.r,h=v.h,ry=.3*r;A.push({c:[0,0],rx:r,ry,part:'f'});A.push({c:[0,0],rx:r,ry,part:'b',h:1});
    if(m=='Cilindro'){A.push({c:[0,h],rx:r,ry,part:'full'});ln([-r,0],[-r,h]);ln([r,0],[r,h]);L.r={p:[r/2,h],d:[0,.7],dash:[[0,h],[r,h]]};L.h={p:[0,h/2],d:[1,0],dash:[[0,0],[0,h]]};bb=[-r,-ry,r,h+ry]}
    else{ln([-r,0],[0,h]);ln([r,0],[0,h]);L.r={p:[r/2,0],d:[0,-1],dash:[[0,0],[r,0]]};L.h={p:[0,h/2],d:[-1,0],dash:[[0,0],[0,h]]};L.g={p:[r/2,h/2],d:[1,.35]};bb=[-r,-ry,r,h]}}
  if(m=='Esfera'){const r=v.r,ry=.3*r;A.push({c:[0,0],rx:r,ry:r,part:'full'});A.push({c:[0,0],rx:r,ry,part:'f'});A.push({c:[0,0],rx:r,ry,part:'b',h:1});L.r={p:[r/2,0],d:[0,1],dash:[[0,0],[r,0]]};bb=[-r,-r,r,r]}
  return{P,A,L,bb}}
function figInnerSol(f){const g=figSolBuild(f.m,f.v),b0=g.bb,w=(b0[2]-b0[0])||1,h=(b0[3]-b0[1])||1,s=Math.min(290/w,215/h),ox=240-(b0[0]+b0[2])/2*s,oy=160+(b0[1]+b0[3])/2*s,X=x=>ox+x*s,Y=y=>oy-y*s,oc=f.oc!==false,bb=[1e9,1e9,-1e9,-1e9];let o='';
  g.P.forEach(q=>{if(q.h&&!oc)return;o+=`<line x1="${figN(X(q.a[0]))}" y1="${figN(Y(q.a[1]))}" x2="${figN(X(q.b[0]))}" y2="${figN(Y(q.b[1]))}" stroke="#111" stroke-width="1.6"${q.h?' stroke-dasharray="5 4"':''}/>`;figExt(bb,X(q.a[0]),Y(q.a[1]),1,1);figExt(bb,X(q.b[0]),Y(q.b[1]),1,1)});
  g.A.forEach(e=>{if(e.h&&!oc)return;const rx=e.rx*s,ry=e.ry*s,x0=X(e.c[0])-rx,x1=X(e.c[0])+rx,yy=Y(e.c[1]);let d;
    if(e.part=='full')d=`M${figN(x0)} ${figN(yy)}A${figN(rx)} ${figN(ry)} 0 1 0 ${figN(x1)} ${figN(yy)}A${figN(rx)} ${figN(ry)} 0 1 0 ${figN(x0)} ${figN(yy)}`;
    else d=`M${figN(x0)} ${figN(yy)}A${figN(rx)} ${figN(ry)} 0 0 ${e.part=='f'?0:1} ${figN(x1)} ${figN(yy)}`;
    o+=`<path d="${d}" fill="none" stroke="#111" stroke-width="1.6"${e.h?' stroke-dasharray="5 4"':''}/>`;figExt(bb,X(e.c[0]),yy,rx,ry)});
  const au=figSolAuto(f);
  Object.keys(g.L).forEach(k=>{const lb=f.lb&&f.lb[k];if(!lb||!lb.ver)return;const l=g.L[k];
    if(l.dash){o+=`<line x1="${figN(X(l.dash[0][0]))}" y1="${figN(Y(l.dash[0][1]))}" x2="${figN(X(l.dash[1][0]))}" y2="${figN(Y(l.dash[1][1]))}" stroke="#111" stroke-width="1.2" stroke-dasharray="4 3"/>`}
    const t=lb.txt||au[k]||'';o+=figTxt(bb,X(l.p[0])+l.d[0]*(10+String(t).length*3.4),Y(l.p[1])-l.d[1]*13,t,12.5,400)});
  if(f.m=='Esfera'||f.m=='Cone'){o+=`<circle cx="${figN(X(0))}" cy="${figN(Y(0))}" r="2.8" fill="#111"/>`}
  return{o,bb}}

/* ---------- Retas: paralelas cortadas por transversais e pontos sobre uma reta ---------- */
const FG_LET='ABCDEFGHIJ';
function figNovaRet(k){return k=='pts'?{t:'ret',k:'pts',n:4,ds:[3,2,4,2],th:0,nm:[],sg:{},tot:true,tt:'',rn:'r',un:'cm',w:90}:{t:'ret',k:'par',np:3,nt:2,th:0,fa:[65,75],ds:[2,3,2],nm:[],rn:[],rt:[],sg:{},an:[{i:1,q:1,txt:''}],un:'cm',w:90}}
function figRetGeo(f){const n=f.np||3,m=f.nt||1,th=+f.th||0,fa=f.fa||[65,75],ds=f.ds||[2,3,2],y=[0];
  for(let i=1;i<n;i++)y.push(y[i-1]+Math.max(.3,+ds[i-1]||1));
  const tr=[];for(let j=0;j<m;j++){const x0=j*4.5,ang=Math.max(5,Math.min(175,+fa[j]||65)),t=Math.tan(ang*Math.PI/180);tr.push({f:ang,pts:y.map(yy=>[x0+yy/t,yy])})}
  const xs=[];tr.forEach(t=>t.pts.forEach(p=>xs.push(p[0])));const X0=Math.min(...xs)-1.6,X1=Math.max(...xs)+1.6,Y1=y[n-1],ext=.8,r=th*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),cx=(X0+X1)/2,cy=Y1/2,R=p=>{const x=p[0]-cx,yy=p[1]-cy;return[x*cs-yy*sn,x*sn+yy*cs]};
  const pr=y.map(yy=>[R([X0,yy]),R([X1,yy])]),trl=tr.map(t=>{const u=[Math.cos(t.f*Math.PI/180),Math.sin(t.f*Math.PI/180)],a=t.pts[0],b=t.pts[n-1];return{a:R([a[0]-u[0]*ext,a[1]-u[1]*ext]),b:R([b[0]+u[0]*ext,b[1]+u[1]*ext]),pts:t.pts.map(R),f:t.f}});
  const pool=[];pr.forEach(p=>pool.push(p[0],p[1]));trl.forEach(t=>pool.push(t.a,t.b));
  const bx=pool.map(p=>p[0]),by=pool.map(p=>p[1]),a0=Math.min(...bx),a1=Math.max(...bx),b0=Math.min(...by),b1=Math.max(...by),s=Math.min(330/((a1-a0)||1),215/((b1-b0)||1)),ox=240-(a0+a1)/2*s,oy=160+(b0+b1)/2*s,S=p=>[ox+p[0]*s,oy-p[1]*s];
  return{n,m,th,s,pr:pr.map(p=>[S(p[0]),S(p[1])]),tr:trl.map(t=>({a:S(t.a),b:S(t.b),pts:t.pts.map(S),f:t.f}))}}
const figRetNm=(f,i)=>f.nm&&f.nm[i]!==undefined?f.nm[i]:FG_LET[i];
/* medidas automáticas dos segmentos (chave 'j.i' nas paralelas, 'i' nos pontos) */
function figRetAuto(f){const un=f.un===undefined?'cm':f.un,o={},u=un?' '+un:'';
  if(f.k=='pts'){for(let i=0;i<f.n-1;i++)o[i]=figFm(f.ds[i]||1)+u;o.tot=figFm(f.ds.slice(0,f.n-1).reduce((s,x)=>s+(+x||0),0))+u;return o}
  const g=figRetGeo(f);g.tr.forEach((t,j)=>{for(let i=0;i<g.n-1;i++)o[j+'.'+i]=figFm(Math.hypot(t.pts[i][0]-t.pts[i+1][0],t.pts[i][1]-t.pts[i+1][1])/g.s)+u});return o}
function figInnerRet(f){const bb=[1e9,1e9,-1e9,-1e9];let o='';const un=f.un===undefined?'cm':f.un,au=figRetAuto(f);
  const ln=(a,b,w,da)=>{o+=`<line x1="${figN(a[0])}" y1="${figN(a[1])}" x2="${figN(b[0])}" y2="${figN(b[1])}" stroke="#111" stroke-width="${w||1.6}"${da?` stroke-dasharray="${da}"`:''}/>`;figExt(bb,a[0],a[1],1,1);figExt(bb,b[0],b[1],1,1)};
  const ar=(tip,from)=>{const dx=tip[0]-from[0],dy=tip[1]-from[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,s=7;o+=`<path d="M${figN(tip[0])} ${figN(tip[1])}L${figN(tip[0]-ux*s-uy*3.5)} ${figN(tip[1]-uy*s+ux*3.5)}L${figN(tip[0]-ux*s+uy*3.5)} ${figN(tip[1]-uy*s-ux*3.5)}Z" fill="#111"/>`};
  const dot=p=>{o+=`<circle cx="${figN(p[0])}" cy="${figN(p[1])}" r="3" fill="#111"/>`;figExt(bb,p[0],p[1],3,3)};
  const T=(x,y,t,z,w)=>{o+=figTxt(bb,x,y,t,z||12.5,w||400)},ang=a=>[Math.cos(a*Math.PI/180),-Math.sin(a*Math.PI/180)];
  if(f.k=='pts'){const n=f.n||4,ds=[],x=[0];for(let i=0;i<n-1;i++){ds.push(+f.ds[i]||1);x.push(x[i]+ds[i])}
    const th=(+f.th||0)*Math.PI/180,L=x[n-1],pad=1.2,s=Math.min(70,330/(L+2*pad)/Math.max(Math.cos(th),.2),215/Math.max(Math.abs(Math.sin(th))*(L+2*pad),1)),P=u=>{const xx=(u-L/2)*s;return[240+xx*Math.cos(th),160-xx*Math.sin(th)]};
    const a=P(-pad),b=P(L+pad),nx=-Math.sin(th),ny=-Math.cos(th);ln(a,b);ar(b,a);ar(a,b);T(b[0],b[1]-16,f.rn===undefined?'r':f.rn,13,600);
    for(let i=0;i<n;i++){const p=P(x[i]);dot(p);T(p[0],p[1]+16,figRetNm(f,i),14,600)}
    for(let i=0;i<n-1;i++){const q=(f.sg||{})[i]||{},ver=q.ver===undefined?true:q.ver;if(!ver)continue;const p=P(x[i]),r=P(x[i+1]);T((p[0]+r[0])/2+nx*18,(p[1]+r[1])/2+ny*18,q.txt||au[i],12.5,400)}
    if(f.tot){const p=P(0),q=P(L),off=34,tp=[p[0]-nx*off,p[1]-ny*off],tq=[q[0]-nx*off,q[1]-ny*off];ln(tp,tq,1.2);ln([tp[0]+nx*5,tp[1]+ny*5],[tp[0]-nx*5,tp[1]-ny*5],1.2);ln([tq[0]+nx*5,tq[1]+ny*5],[tq[0]-nx*5,tq[1]-ny*5],1.2);T((tp[0]+tq[0])/2-nx*14,(tp[1]+tq[1])/2-ny*14,f.tt||au.tot,12.5,400)}
    return{o,bb}}
  const g=figRetGeo(f),n=g.n;
  g.pr.forEach((p,i)=>{ln(p[0],p[1]);ar(p[1],p[0]);ar(p[0],p[1]);T(p[1][0],p[1][1]-14,f.rn&&f.rn[i]!==undefined?f.rn[i]:'rstu'[i],13,600)});
  g.tr.forEach((t,j)=>{ln(t.a,t.b);ar(t.b,t.a);ar(t.a,t.b);const dx=t.b[0]-t.a[0],dy=t.b[1]-t.a[1],l=Math.hypot(dx,dy)||1;T(t.b[0]+dx/l*12,t.b[1]+dy/l*12,f.rt&&f.rt[j]!==undefined?f.rt[j]:'mn'[j],13,600);
    t.pts.forEach((p,i)=>{dot(p);T(p[0]+(j==0?-15:15),p[1]+(j==0?-13:13),figRetNm(f,j*n+i),14,600)})});
  g.tr.forEach((t,j)=>{for(let i=0;i<n-1;i++){const k=j+'.'+i,q=(f.sg||{})[k]||{},ver=q.ver===undefined?j==0:q.ver;if(!ver)continue;const a=t.pts[i],b=t.pts[i+1],txt=q.txt||au[k],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;let nx=dy/l,ny=-dx/l;if(j==0){nx=-nx;ny=-ny}T(mx+nx*(14+String(txt).length*2.2),my+ny*14,txt,12.5,400)}});
  const t0=g.tr[0],fa=t0.f,bt=g.th;
  (f.an||[]).forEach(a=>{if(a.i>=n)return;const P=t0.pts[a.i];let a1,a2,v;
    if(a.q==1){a1=bt;a2=fa+bt;v=fa}else if(a.q==2){a1=fa+bt;a2=bt+180;v=180-fa}else if(a.q==3){a1=bt+180;a2=fa+bt+180;v=fa}else{a1=fa+bt+180;a2=bt+360;v=180-fa}
    const u1=ang(a1),u2=ang(a2),r=20;o+=`<path d="M${figN(P[0]+u1[0]*r)} ${figN(P[1]+u1[1]*r)}A${r} ${r} 0 0 ${(u1[0]*u2[1]-u1[1]*u2[0])>0?1:0} ${figN(P[0]+u2[0]*r)} ${figN(P[1]+u2[1]*r)}" fill="none" stroke="#111" stroke-width="1.3"/>`;
    const bx=u1[0]+u2[0],by=u1[1]+u2[1],bl=Math.hypot(bx,by)||1,d=r+10+(v<40?(40-v)*.6:0);T(P[0]+bx/bl*d,P[1]+by/bl*d,a.txt||figFm(v)+'°',12.5,400)});
  return{o,bb}}

/* ---------- Frações, reta numérica e malha quadriculada ---------- */
const figW=(s,z)=>String(s).length*z*.58,figPS=a=>a.map(p=>figN(p[0])+','+figN(p[1])).join(' ');
function figFracS(bb,x,y,nu,de,z){const w=Math.max(figW(nu,z),figW(de,z))+8;let o=figTxt(bb,x,y-z*.62,nu,z,400);o+=`<line x1="${figN(x-w/2)}" y1="${figN(y)}" x2="${figN(x+w/2)}" y2="${figN(y)}" stroke="#111" stroke-width="1.3"/>`;figExt(bb,x,y,w/2,1);o+=figTxt(bb,x,y+z*.7,de,z,400);return{o,w}}
/* raiz desenhada como traço único: sinal e barra ligados, com largura medida pelo radicando */
function figRadS(bb,x,y,k,m,z,suf){const tw=figW(m,z),kw=k>1?figW(k,z)+2:0,sw=suf?figW(suf,z)+4:0,all=kw+z*.78+tw+3+sw,xs=x-all/2,rx=xs+kw;let o='';
  if(k>1)o+=figTxt(bb,xs+kw/2-1,y,k,z,400);
  o+=`<polyline points="${figPS([[rx,y+z*.08],[rx+z*.14,y-z*.04],[rx+z*.34,y+z*.5],[rx+z*.62,y-z*.6],[rx+z*.74+tw+2,y-z*.6]])}" fill="none" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/>`;figExt(bb,rx,y,all/2,z);
  o+=figTxt(bb,rx+z*.74+tw/2,y,m,z,400);if(suf)o+=figTxt(bb,rx+z*.74+tw+5+figW(suf,z)/2,y,suf,z,400);return o}
function figSimp(n){let k=1;for(let f=Math.floor(Math.sqrt(n));f>1;f--)if(n%(f*f)==0){k=f;break}return[k,n/(k*k)]}
/* texto que aceita raiz ("2√5 u") */
function figLabS(bb,x,y,t,z){const m=String(t).match(/^(\d*)\s*√\s*(\d+)\s*(.*)$/);return m?figRadS(bb,x,y,m[1]?+m[1]:1,+m[2],z,m[3]):figTxt(bb,x,y,t,z,400)}
/* valor: inteiro, decimal, fração, número misto, raiz ou π */
function figValS(bb,x,y,s,z){s=String(s).trim().replace(/-/g,'−');let m;
  if(m=s.match(/^(−?\d+)\s+(\S+)\s*\/\s*(\S+)$/)){const f=figFracS(bb,x+10,y,m[2],m[3],z);return figTxt(bb,x+10-f.w/2-6-figW(m[1],z)/2,y,m[1],z,400)+f.o}
  if(m=s.match(/^(−?)\s*(\S+)\s*\/\s*(\S+)$/)){const f=figFracS(bb,x+(m[1]?6:0),y,m[2],m[3],z);return f.o+(m[1]?figTxt(bb,x+6-f.w/2-5,y,'−',z,400):'')}
  if(m=s.match(/^(−?)\s*√\s*(\d+)$/)){const sg=m[1]?z*.7:0,all=z*.78+figW(m[2],z)+3,xs=x-(sg+all)/2;return(m[1]?figTxt(bb,xs+sg/2,y,'−',z,400):'')+figRadS(bb,xs+sg+all/2,y,1,m[2],z,'')}
  return figTxt(bb,x,y,s.replace('.',','),z,400)}
function figVal(s){s=String(s).trim().replace(/−/g,'-');if(!s)return NaN;let m=s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);if(m)return(m[1]?-1:1)*(+m[2]+m[3]/m[4]);
  const e=s.replace(/π/g,'pi').replace(/√\s*(\d+(?:[.,]\d+)?)/g,'sqrt($1)'),fn=figExpr(e);if(!fn)return NaN;try{const v=fn(0);return isFinite(v)?v:NaN}catch(x){return NaN}}
const figGcd=(a,b)=>b?figGcd(b,a%b):a,figPt=x=>String(Math.round(x*100)/100).replace('.',',').replace('-','−');

/* --- Fração --- */
function figNovaFra(){return{t:'fra',f:'bar',n:8,k:3,lab:'frac',txt:'',st:'g',man:{},w:90}}
function figFraOn(f,fi,i){const key=fi+'.'+i;return f.man&&key in f.man?!!f.man[key]:(fi*f.n+i<f.k)}
function figFraCount(f){const m=figFraM(f);let c=0;if(f.f=='bol'){for(let i=0;i<f.n;i++)if(figFraOn(f,0,i))c++;return c}for(let a=0;a<m;a++)for(let i=0;i<f.n;i++)if(figFraOn(f,a,i))c++;return c}
function figFraM(f){return f.f=='bol'?1:Math.min(4,Math.max(1,Math.ceil(f.k/f.n)))}
function figInnerFra(f){const n=Math.max(1,Math.min(12,f.n|0)),m=figFraM(f),bb=[1e9,1e9,-1e9,-1e9],W=360,fl=f.st=='p'?'#111':f.st=='h'?'url(#hc)':'#cfcfcf';let o='<defs><pattern id="hc" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#111" stroke-width="1.3"/></pattern></defs>',y=14;
  const part=(tag,at,fi,i)=>{o+=`<${tag} ${at} fill="${figFraOn(f,fi,i)?fl:'#fff'}" stroke="#111" stroke-width="1.5" data-f="${fi}" data-i="${i}"/>`};
  if(f.f=='bar'){for(let a=0;a<m;a++){const pw=300/n;for(let i=0;i<n;i++){part('rect',`x="${figN(30+i*pw)}" y="${y}" width="${figN(pw)}" height="34"`,a,i);figExt(bb,30+i*pw+pw/2,y+17,pw/2,17)}y+=48}}
  else if(f.f=='cir'){const per=3,r=48;for(let a=0;a<m;a++){const row=Math.floor(a/per),col=a%per,cnt=Math.min(per,m-row*per),cx=W/2+(col-(cnt-1)/2)*112,cy=y+r+row*(2*r+14);figExt(bb,cx,cy,r,r);
    for(let i=0;i<n;i++){const a0=-Math.PI/2+i*2*Math.PI/n,a1=-Math.PI/2+(i+1)*2*Math.PI/n;if(n==1)part('circle',`cx="${figN(cx)}" cy="${figN(cy)}" r="${r}"`,a,i);else part('path',`d="M${figN(cx)} ${figN(cy)}L${figN(cx+r*Math.cos(a0))} ${figN(cy+r*Math.sin(a0))}A${r} ${r} 0 ${(a1-a0)>Math.PI?1:0} 1 ${figN(cx+r*Math.cos(a1))} ${figN(cy+r*Math.sin(a1))}Z"`,a,i)}}y+=Math.ceil(m/per)*(2*r+14)}
  else if(f.f=='gra'){let c=1,rr=n;for(let q=1;q*q<=n;q++)if(n%q==0){c=n/q;rr=q}const cw=Math.min(110/Math.max(c,rr),34),gw=c*cw,gh=rr*cw,per=3;
    for(let a=0;a<m;a++){const row=Math.floor(a/per),col=a%per,cnt=Math.min(per,m-row*per),gx=W/2+(col-(cnt-1)/2)*(gw+22)-gw/2,gy=y+row*(gh+14);figExt(bb,gx+gw/2,gy+gh/2,gw/2,gh/2);for(let i=0;i<n;i++)part('rect',`x="${figN(gx+(i%c)*cw)}" y="${figN(gy+Math.floor(i/c)*cw)}" width="${figN(cw)}" height="${figN(cw)}"`,a,i)}y+=Math.ceil(m/per)*(gh+14)}
  else{const pr=6,rd=14;for(let i=0;i<n;i++){const row=Math.floor(i/pr),col=i%pr,cnt=Math.min(pr,n-row*pr),cx=W/2+(col-(cnt-1)/2)*38,cy=y+rd+row*38;part('circle',`cx="${figN(cx)}" cy="${figN(cy)}" r="${rd}"`,0,i);figExt(bb,cx,cy,rd,rd)}y+=Math.ceil(n/pr)*38}
  const cnt=figFraCount(f),cu=String(f.txt||'').trim();
  if(f.lab!='no'||cu){y+=26;const x=W/2;let mm;
    if(cu){if(mm=cu.match(/^(\d+)\s+(\S+)\s*\/\s*(\S+)$/)){const r=figFracS(bb,x+10,y,mm[2],mm[3],22);o+=r.o+figTxt(bb,x+10-r.w/2-8-figW(mm[1],22)/2,y,mm[1],22,400)}else if(mm=cu.match(/^(\S+)\s*\/\s*(\S+)$/))o+=figFracS(bb,x,y,mm[1],mm[2],22).o;else o+=figTxt(bb,x,y,cu,22,400)}
    else if(f.lab=='mix'&&cnt>=n){const wh=Math.floor(cnt/n),rm=cnt%n;if(rm==0)o+=figTxt(bb,x,y,wh,22,400);else{const r=figFracS(bb,x+10,y,rm,n,22);o+=r.o+figTxt(bb,x+10-r.w/2-8-figW(wh,22)/2,y,wh,22,400)}}
    else o+=figFracS(bb,x,y,cnt,n,22).o;y+=26}
  figExt(bb,W/2,y,W/2,4);bb[0]=Math.min(bb[0],0);bb[2]=Math.max(bb[2],W);bb[1]=Math.min(bb[1],0);return{o,bb}}

/* --- Reta numérica --- */
function figNovaRnum(){return{t:'rnum',a:0,b:4,d:4,m:'int',sp:true,sa:true,pts:[{n:'A',v:'3/4',s:1},{n:'B',v:'√2',s:1},{n:'C',v:'π',s:1}],w:100}}
function figInnerRnum(f){const bb=[1e9,1e9,-1e9,-1e9],a=+f.a,b=+f.b,d=Math.max(1,Math.min(12,f.d|0)),x0=34,x1=326,L=x1-x0,u=L/(b-a),X=v=>x0+(v-a)*u,y0=100,nt=Math.round((b-a)*d),sp=L/nt,mm=f.m;let o='',step=1;while(sp*step<30&&mm!='int')step++;
  const ln=(p,q,w)=>{o+=`<line x1="${figN(p[0])}" y1="${figN(p[1])}" x2="${figN(q[0])}" y2="${figN(q[1])}" stroke="#111" stroke-width="${w}"/>`;figExt(bb,p[0],p[1],1,1);figExt(bb,q[0],q[1],1,1)};
  ln([x0-14,y0],[x1+14,y0],1.6);if(f.sa)[[x1+14,1],[x0-14,-1]].forEach(([x,s])=>{o+=`<path d="M${x} ${y0}L${x-s*8} ${y0-4}L${x-s*8} ${y0+4}Z" fill="#111"/>`});
  for(let i=0;i<=nt;i++){const v=a+i/d,x=X(v),big=i%d==0;ln([x,y0-(big?7:4)],[x,y0+(big?7:4)],big?1.5:1.1);
    const show=mm=='int'?big:mm=='no'?false:i%step==0;if(!show)continue;const ty=y0+26;
    if(mm=='int')o+=figTxt(bb,x,ty,figPt(v),13,400);else if(mm=='dc')o+=figTxt(bb,x,ty,figPt(v),12,400);
    else{let num=Math.round(v*d),de=d;if(f.sp){const g=num==0?de:figGcd(Math.abs(num),de);num/=g;de/=g}if(de==1)o+=figTxt(bb,x,ty,String(num).replace('-','−'),13,400);else o+=figFracS(bb,x,ty-2,String(num).replace('-','−'),de,12).o}}
  const L2=[];(f.pts||[]).forEach(p=>{const v=figVal(p.v);if(!isFinite(v)||v<a||v>b)return;L2.push({p,x:X(v),lv:0})});L2.sort((p,q)=>p.x-q.x);for(let j=1;j<L2.length;j++)if(L2[j].x-L2[j-1].x<48&&L2[j-1].lv==0)L2[j].lv=1;
  L2.forEach(q=>{o+=`<circle cx="${figN(q.x)}" cy="${y0}" r="4" fill="#111"/>`;o+=figTxt(bb,q.x,y0-18,q.p.n,15,600);if(q.p.s)o+=figValS(bb,q.x,y0-48-q.lv*34,q.p.v,15)});
  bb[0]=Math.min(bb[0],0);bb[2]=Math.max(bb[2],360);bb[1]=Math.min(bb[1],10);bb[3]=Math.max(bb[3],y0+40);return{o,bb}}
/* pontos de f.pts que não aparecem (fora do intervalo ou valor inválido) */
function figRnumErros(f){return(f.pts||[]).filter(p=>{const v=figVal(p.v);return!isFinite(v)||v<+f.a||v>+f.b}).map(p=>p.n)}

/* --- Malha quadriculada --- */
function figNovaMal(){return{t:'mal',C:12,R:8,V:[[2,2],[8,2],[8,5],[2,5]],cl:true,shd:{},u:'u',nv:true,ms:true,lg:false,sl:[],w:90}}
const FIG_TRI={a:[[0,0],[1,0],[0,1]],b:[[1,0],[1,1],[0,1]],c:[[0,0],[1,0],[1,1]],d:[[0,0],[1,1],[0,1]]};
function figMalG(f){const C=Math.max(3,Math.min(20,f.C|0)),R=Math.max(3,Math.min(14,f.R|0)),cs=Math.min(320/C,230/R);return{C,R,cs,ox:(360-C*cs)/2,oy:10}}
function figMalSide(a,b,u){const dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]),us=u?' '+u:'';if(!dx||!dy)return(dx+dy)+us;const n=dx*dx+dy*dy,s=Math.sqrt(n);if(Number.isInteger(s))return s+us;const q=figSimp(n);return(q[0]>1?q[0]:'')+'√'+q[1]+us}
function figMalArea(V){let s=0;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2}
function figMalPint(f){let t=0;Object.values(f.shd||{}).forEach(c=>{if(c)t+=c.f?1:(c.a?.5:0)+(c.b?.5:0)+(c.c?.5:0)+(c.d?.5:0)});return t}
/* conferência (só para o professor): área e perímetro da figura traçada */
function figMalConf(f){const V=f.V||[],n=V.length,u=f.u||'u',p=figMalPint(f),ps=p?'Pintados: '+figFm(p)+' u.a.':'';
  if(n<3||!f.cl)return n>=3?'Figura aberta: feche tocando no primeiro ponto. '+ps:(ps||'Toque nos cruzamentos para traçar a figura.');
  let ints=0;const rads={};for(let i=0;i<n;i++){const a=V[i],b=V[(i+1)%n],dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]);if(!dx||!dy)ints+=dx+dy;else{const nn=dx*dx+dy*dy,s=Math.sqrt(nn);if(Number.isInteger(s))ints+=s;else{const q=figSimp(nn);rads[q[1]]=(rads[q[1]]||0)+q[0]}}}
  let txt=ints?String(ints):'',num=ints;Object.keys(rads).forEach(m=>{txt+=(txt?' + ':'')+(rads[m]>1?rads[m]:'')+'√'+m;num+=rads[m]*Math.sqrt(+m)});
  return 'Conferência: área '+figFm(figMalArea(V))+' u.a.; perímetro '+txt+' '+u+(Object.keys(rads).length?' ≈ '+figFm(num):'')+'.'+(ps?' '+ps:'')}
function figInnerMal(f){const g=figMalG(f),{C,R,cs,ox,oy}=g,bb=[0,0,360,10],X=c=>ox+c*cs,Y=r=>oy+r*cs,V=f.V||[],n=V.length,u=f.u===undefined?'u':f.u;let o='';
  Object.keys(f.shd||{}).forEach(k=>{const c=f.shd[k],p=k.split(',');if(!c||+p[0]>=C||+p[1]>=R)return;const x=X(+p[0]),y=Y(+p[1]);
    if(c.f){o+=`<rect x="${figN(x)}" y="${figN(y)}" width="${figN(cs)}" height="${figN(cs)}" fill="#cfcfcf"/>`;return}
    ['a','b','c','d'].forEach(t=>{if(c[t])o+=`<polygon points="${figPS(FIG_TRI[t].map(q=>[x+q[0]*cs,y+q[1]*cs]))}" fill="#cfcfcf"/>`});
    if(c.a||c.b)o+=`<line x1="${figN(x)}" y1="${figN(y+cs)}" x2="${figN(x+cs)}" y2="${figN(y)}" stroke="#111" stroke-width="1.3"/>`;
    if(c.c||c.d)o+=`<line x1="${figN(x)}" y1="${figN(y)}" x2="${figN(x+cs)}" y2="${figN(y+cs)}" stroke="#111" stroke-width="1.3"/>`});
  for(let i=0;i<=C;i++)o+=`<line x1="${figN(X(i))}" y1="${figN(Y(0))}" x2="${figN(X(i))}" y2="${figN(Y(R))}" stroke="#8a8a8a" stroke-width=".7"/>`;
  for(let j=0;j<=R;j++)o+=`<line x1="${figN(X(0))}" y1="${figN(Y(j))}" x2="${figN(X(C))}" y2="${figN(Y(j))}" stroke="#8a8a8a" stroke-width=".7"/>`;
  figExt(bb,X(C/2),Y(R/2),C*cs/2,R*cs/2);
  if(n>1)o+=`<${f.cl?'polygon':'polyline'} points="${figPS(V.map(p=>[X(p[0]),Y(p[1])]))}" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"/>`;
  let cx=0,cy=0;V.forEach(p=>{cx+=X(p[0])/n;cy+=Y(p[1])/n});
  V.forEach((p,i)=>{o+=`<circle cx="${figN(X(p[0]))}" cy="${figN(Y(p[1]))}" r="3.2" fill="#111"/>`;if(f.nv){const dx=X(p[0])-cx,dy=Y(p[1])-cy,d=Math.hypot(dx,dy)||1;o+=figTxt(bb,X(p[0])+dx/d*14,Y(p[1])+dy/d*14,'ABCDEFGHIJ'[i]||'',14,600)}});
  if(f.cl&&f.ms)V.forEach((p,i)=>{const q=V[(i+1)%n],s=(f.sl||[])[i]||{},ver=s.ver===undefined?true:s.ver;if(!ver)return;const mx=(X(p[0])+X(q[0]))/2,my=(Y(p[1])+Y(q[1]))/2,dx=X(q[0])-X(p[0]),dy=Y(q[1])-Y(p[1]),l=Math.hypot(dx,dy)||1;let nx=dy/l,ny=-dx/l;if(nx*(mx-cx)+ny*(my-cy)<0){nx=-nx;ny=-ny}o+=figLabS(bb,mx+nx*16,my+ny*14,s.txt||figMalSide(p,q,u),12.5)});
  let h=Y(R)+8;
  if(f.lg){o+=`<rect x="${figN(ox)}" y="${figN(h)}" width="14" height="14" fill="#cfcfcf" stroke="#111" stroke-width="1"/>`;o+=figTxt(bb,ox+22+figW('= 1 u.a.',12.5)/2,h+7,'= 1 u.a.',12.5,400)+figTxt(bb,ox+110+figW('1 '+(u||'u')+' = lado do quadradinho',12.5)/2,h+7,'1 '+(u||'u')+' = lado do quadradinho',12.5,400);h+=24;
    if(Object.values(f.shd||{}).some(c=>c&&!c.f&&(c.a||c.b||c.c||c.d))){o+=`<polygon points="${figPS([[ox,h+14],[ox+14,h+14],[ox+14,h]])}" fill="#cfcfcf" stroke="#111" stroke-width="1"/><polygon points="${figPS([[ox,h+14],[ox+14,h],[ox,h]])}" fill="#fff" stroke="#111" stroke-width="1"/>`+figTxt(bb,ox+22+figW('2 metades = 1 u.a.',12.5)/2,h+7,'2 metades = 1 u.a.',12.5,400);h+=24}}
  figExt(bb,180,h,180,2);return{o,bb}}
