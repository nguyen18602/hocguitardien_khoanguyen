/* Âm thanh: tổng hợp tiếng đàn, nghe cao độ, chấm điểm. Không đụng tới giao diện. */
const TUNE=[64,59,55,50,45,40]; // dây 1..6, chuẩn EADGBE
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const VN={C:'Đô',D:'Rê',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
const midiHz=m=>440*2**((m-69)/12), hzMidi=f=>69+12*Math.log2(f/440);
const mod=(a,n)=>((a%n)+n)%n;
const nname=m=>NN[mod(Math.round(m),12)];
const nfull=m=>nname(m)+(Math.floor(Math.round(m)/12)-1);
const vname=n=>VN[n[0]]+(n[1]==='#'?' thăng':n[1]==='b'?' giáng':'');
const median=a=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y),k=b.length>>1;return b.length%2?b[k]:(b[k-1]+b[k])/2};

/* Một tiếng gảy: cộng hài âm, tắt dần, nên cao độ đúng tuyệt đối để dùng làm mẫu */
function pluck(midi,sr,sec=2.4){
  const n=Math.floor(sr*sec),o=new Float32Array(n),f=midiHz(midi),H=Math.min(14,Math.floor(7000/f));
  let pk=0;
  for(let h=1;h<=H;h++){
    const a=Math.sin(h*Math.PI*.18)/h**1.15,d=1.1+h*.55+(midi-40)*.022,w=2*Math.PI*f*h/sr;
    for(let i=0;i<n;i++)o[i]+=a*Math.exp(-d*i/sr)*Math.sin(w*i);
  }
  for(let i=0;i<sr*.006;i++)o[i]=o[i]*(i/(sr*.006))+(Math.random()-.5)*.25*(1-i/(sr*.006));
  for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(o[i]));
  for(let i=0;i<n;i++)o[i]=o[i]/pk*.85*Math.min(1,(n-i)/(sr*.05));
  return o;
}

/* Dây đàn điện để nghe mẫu: tắt hai giai đoạn, hơi lệch hài âm như dây thép thật, ngân dài */
function gstring(midi,sr,sec=4.5){
  const n=Math.floor(sr*sec),o=new Float32Array(n),f=midiHz(midi),H=Math.min(16,Math.floor(6500/f)),pp=.17+(midi%3)*.012;let pk=0;
  for(let h=1;h<=H;h++){
    const fh=f*h*Math.sqrt(1+.00006*h*h),w=2*Math.PI*fh/sr,c=Math.cos(w),s=Math.sin(w),a=Math.abs(Math.sin(h*Math.PI*pp))/h*(fh>2800?2800/fh:1),d1=Math.exp(-(3+h*.9)/sr),d2=Math.exp(-(.42+h*.2+(midi-40)*.014)/sr);
    let x=Math.cos(h*1.7),y=Math.sin(h*1.7),e1=a*.45,e2=a*.55;
    for(let i=0;i<n;i++){o[i]+=y*(e1+e2);const t=x*c-y*s;y=x*s+y*c;x=t;e1*=d1;e2*=d2}
  }
  const q=Math.floor(sr*.004);for(let i=0;i<q*3;i++){if(i<q)o[i]*=i/q;o[i]+=(Math.random()-.5)*.12*(1-i/(q*3))}
  for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(o[i]));for(let i=0;i<n;i++)o[i]=o[i]/pk*.85*Math.min(1,(n-i)/(sr*.3));
  return o;
}

/* Cao độ một khung: NSDF (McLeod). Trả về {m: midi lẻ, c: độ rõ 0..1} */
function pitch(buf,sr){
  const D=sr>30000?2:1,n=Math.floor(buf.length/D),x=new Float32Array(n);
  for(let i=0;i<n;i++)x[i]=D===2?(buf[2*i]+buf[2*i+1])/2:buf[i];
  const r=sr/D,T=Math.min(Math.floor(r/68),n>>1),lo=Math.floor(r/1400),W=n-T,s=new Float32Array(T+1);
  let e0=0,e1=0;for(let i=0;i<W;i++){e0+=x[i]*x[i]}e1=e0;
  for(let t=0;t<=T;t++){
    let a=0;for(let i=0;i<W;i++)a+=x[i]*x[i+t];
    s[t]=2*a/(e0+e1+1e-9);
    e1+=x[W+t]*x[W+t]-x[t]*x[t];if(W+t+1>=n)break;
  }
  let t=1;while(t<T&&s[t]>0)t++;
  const pk=[];let best=0;
  while(t<T){
    while(t<T&&s[t]<=0)t++;
    let b=-1;while(t<T&&s[t]>0){if((b<0||s[t]>s[b])&&s[t]>=s[t-1]&&s[t]>=s[t+1])b=t;t++}
    if(b>=lo){pk.push(b);best=Math.max(best,s[b])}
  }
  if(!pk.length||best<.5)return{m:0,c:0};
  const p=pk.find(i=>s[i]>=best*.92),a=s[p-1],b=s[p],c=s[p+1],q=p+(a-c)/(2*(a-2*b+c)||1);
  return{m:hzMidi(r/q),c:b};
}

/* Tách từng nốt từ luồng âm. push() mỗi ~16ms với 4096 mẫu gần nhất. */
class Ear{
  constructor(sr,thr=.006){this.sr=sr;this.thr=thr;this.h=[];this.last=-1;this.pend=null;this.cur=0;this.leg=[]}
  push(buf,t){
    let r=0;const k=1024;for(let i=buf.length-k;i<buf.length;i++)r+=buf[i]*buf[i];r=Math.sqrt(r/k);
    const out={rms:r,m:0,c:0,ev:null};
    if(r>this.thr*.6){const p=pitch(buf,this.sr);out.m=p.m;out.c=p.c}
    const low=this.h.length?Math.min(...this.h):0;this.h.push(r);if(this.h.length>4)this.h.shift();
    const done=()=>{const p=this.pend;this.pend=null;if(p&&p.v.length>=2){this.cur=median(p.v);this.leg=[];return{t:p.t,m:this.cur}}return null};
    if(r>this.thr&&r>low*1.45&&t-this.last>.09){out.ev=done();this.pend={t,v:[]};this.last=t}
    else if(this.pend){
      const a=t-this.pend.t;
      if(a>.055&&out.c>.86)this.pend.v.push(out.m);
      if(a>.14&&this.pend.v.length>=4)out.ev=done();else if(a>.34)out.ev=done();
    }else if(this.cur&&out.c>.93&&r>this.thr*1.6&&Math.abs(out.m-this.cur)>.75){ // hammer-on, pull-off
      const g=this.leg;if(g.length&&Math.abs(g[g.length-1].m-out.m)>.3)g.length=0;g.push({t,m:out.m});
      if(g.length>=5){const m=median(g.map(x=>x.m));if(Math.abs(Math.abs(m-this.cur)-12)>.4)out.ev={t:g[0].t-.04,m,leg:1};this.cur=m;g.length=0}
    }else this.leg.length=0;
    return out;
  }
}
/* Phân tích cả một file ghi âm */
async function scan(x,sr,onp){
  const ear=new Ear(sr),hop=Math.round(sr*.016),ev=[];let pk=0;
  for(let i=0;i<x.length;i+=7)pk=Math.max(pk,Math.abs(x[i]));ear.thr=Math.max(.002,pk*.035);
  let n=0;for(let i=4096;i<x.length;i+=hop){const r=ear.push(x.subarray(i-4096,i),i/sr);if(r.ev)ev.push(r.ev);if(++n%120===0){onp&&onp(i/x.length);await new Promise(r=>setTimeout(r))}}
  return ev;
}

/* So nốt nghe được với nốt cần đánh. exp:[{t,ms:[midi..]}] ev:[{t,m}] ; timed=false: chỉ so thứ tự */
function align(exp,ev,timed,win=.38){
  const N=exp.length,M=ev.length,C=[],B=[];
  const cost=(a,b)=>{
    const d=Math.min(...a.ms.map(m=>{const q=Math.abs(b.m-m);return Math.min(q,Math.abs(q-12)+.01)}));
    const p=d<.55?0:.85+Math.min(.5,d*.03);
    if(!timed)return p;const dt=Math.abs(a.t-b.t);return dt>win?9:p+dt/win*.55;
  };
  for(let i=0;i<=N;i++){C.push(new Float32Array(M+1));B.push(new Uint8Array(M+1))}
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
    if(!i&&!j)continue;let c=1e9,b=0;
    if(i&&C[i-1][j]+1<c){c=C[i-1][j]+1;b=1}
    if(j&&C[i][j-1]+.5<c){c=C[i][j-1]+.5;b=2}
    if(i&&j){const q=C[i-1][j-1]+cost(exp[i-1],ev[j-1]);if(q<=c){c=q;b=3}}
    C[i][j]=c;B[i][j]=b;
  }
  const map=new Array(N).fill(-1);let i=N,j=M,extra=0;
  while(i||j){const b=B[i][j];if(b===3){map[--i]=--j}else if(b===1)i--;else{j--;extra++}}
  return{map,extra};
}
function grade(exp,ev,{timed=true,lat=null,free=false}={}){
  let e2=ev.map(e=>({...e,t:e.t-(lat??0)})),a,shift=0,tempo=1;
  if(free){ // file ghi âm: tự khớp nhịp độ
    a=align(exp,e2,false);const P=[];a.map.forEach((j,i)=>{if(j>=0)P.push([exp[i].t,e2[j].t])});
    if(P.length>2){const mx=P.reduce((s,p)=>s+p[0],0)/P.length,my=P.reduce((s,p)=>s+p[1],0)/P.length;
      let u=0,v=0;P.forEach(p=>{u+=(p[0]-mx)*(p[1]-my);v+=(p[0]-mx)**2});tempo=v?u/v:1;if(!(tempo>.2&&tempo<5))tempo=1;
      e2=e2.map(e=>({...e,t:mx+(e.t-my)/tempo}))}
  }else if(timed&&lat===null){
    a=align(exp,e2,true,.45);const d=[];a.map.forEach((j,i)=>{if(j>=0)d.push(e2[j].t-exp[i].t)});
    shift=median(d);e2=e2.map(e=>({...e,t:e.t-shift}));
  }
  if(!free)a=align(exp,e2,timed);
  const notes=exp.map((x,i)=>{
    const j=a.map[i];if(j<0)return{st:'miss'};
    const h=e2[j];let bm=x.ms[0],bd=99;x.ms.forEach(m=>{[0,12,-12].forEach(o=>{const d=h.m-m-o;if(Math.abs(d)+(o?.01:0)<Math.abs(bd)){bd=d;bm=m}})});
    const ok=Math.abs(bd)<.55,raw=h.m-x.ms[0];
    return{st:ok?'ok':'wrong',heard:h.m,diff:ok?0:Math.round(raw),cents:ok?Math.round(bd*100):null,dt:timed||free?h.t-x.t:null};
  });
  const ok=notes.filter(n=>n.st==='ok'),T=ok.filter(n=>n.dt!==null),tm=T.length?T.reduce((s,n)=>s+Math.max(0,1-Math.max(0,Math.abs(n.dt)-.035)/.16),0)/T.length:1;
  const pit=notes.length?ok.length/notes.length:0,clean=Math.max(0,1-a.extra/Math.max(4,notes.length));
  return{notes,extra:a.extra,pit,tm,clean,shift,tempo,score:Math.round(100*(timed||free?pit*(.65+.27*tm+.08*clean):pit*(.9+.1*clean)))};
}

/* Kiểm hợp âm: phổ dB (getFloatFrequencyData) so với thế bấm. fr[dây1..6]=phím hoặc -1 */
function checkChord(db,sr,fr,tune=TUNE){
  const n=db.length,bw=sr/2/n,lv=f=>{const k=f/bw,a=Math.max(1,Math.floor(k-1.2)),b=Math.min(n-2,Math.ceil(k+1.2));let m=-200;for(let i=a;i<=b;i++)m=Math.max(m,db[i]);return m};
  let top=-200;for(let i=Math.floor(70/bw);i<800/bw;i++)top=Math.max(top,db[i]);
  const ex=fr.map((f,s)=>f<0?null:midiHz(tune[s]+f));
  const str=ex.map((f,s)=>f?{s:s+1,l:lv(f)-top,ok:lv(f)-top>-27}:{s:s+1,mute:1,ok:true});
  const odd=[];
  for(let i=Math.floor(76/bw);i<520/bw;i++)if(db[i]>top-19&&db[i]>=db[i-1]&&db[i]>=db[i+1]&&db[i]>db[i-4]+3&&db[i]>db[i+4]+3){
    const d=(db[i-1]-db[i+1])/(2*(db[i-1]-2*db[i]+db[i+1])||1),f=(i+d)*bw;
    const fit=ex.some(e=>e&&[1,2,3,4,5,6].some(h=>Math.abs(1200*Math.log2(f/(e*h)))<Math.max(45,2400*bw/f)));
    if(!fit)odd.push(hzMidi(f));
  }
  const fix=[];
  odd.forEach(m=>{let b=null;fr.forEach((f,s)=>{const g=Math.round(m)-tune[s];if(g<0||g>15)return;const q=f<0?(g===0?0:9):Math.abs(g-f)+(str[s].ok?3:0);if(q<5&&(!b||q<b.q))b={q,s:s+1,f,g}});if(b&&!fix.some(x=>x.s===b.s))fix.push(b)});
  const need=new Set(fr.map((f,s)=>f<0?-1:mod(tune[s]+f,12)).filter(x=>x>=0)),have=new Set(str.filter(x=>!x.mute&&x.ok).map(x=>mod(tune[x.s-1]+fr[x.s-1],12)));
  const cov=[...need].filter(p=>have.has(p)).length/need.size;
  return{str,fix,cov,ok:cov===1&&!fix.length&&str.filter(x=>!x.ok).length<=1};
}
if(typeof module!=='undefined')module.exports={TUNE,pluck,gstring,pitch,Ear,scan,align,grade,checkChord,midiHz,hzMidi,nfull};
