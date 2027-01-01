{
const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const I={drum:'M4 9c0-2 3.6-3.5 8-3.5S20 7 20 9s-3.6 3.5-8 3.5S4 11 4 9zM4 9v8c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V9M3 2l7 6M21 2l-7 6',home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',book:'M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z',neck:'M3 8h18M3 12h18M3 16h18M8 5v14M14 5v14M19 5v14',mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',song:'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z',tune:'M12 21v-7M7 3v7a5 5 0 0010 0V3',play:'M7 4l13 8-13 8z',stop:'M6 6h12v12H6z',back:'M15 5l-7 7 7 7',pen:'M4 20l4-1L20 7l-3-3L5 16zM14 6l3 3',voice:'M8 11a4 4 0 118 0v1a4 4 0 01-8 0zM12 16v5M8 21h8',fire:'M12 3c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const PICK='<path d="M17 36C7 25 2 16 2 10 2 4 9 2 17 2s15 2 15 8c0 6-5 15-15 26z"/>';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ALL=[...EX,...PD];ALL.forEach(parse);

/* ---------- Lưu tiến độ: trình duyệt + tài khoản ---------- */
const blank=()=>({done:{},best:{},days:{},weak:{},imps:{},lat:null});
let S=blank(),L={tone:'clean',vol:.8,dev:'',draft:'',skip:true,focus:'all',vr:null},ref=null,writing=false,dirty=false;
const get=(k,f)=>{try{return{...f,...JSON.parse(localStorage.getItem(k)||'{}')}}catch{return f}};
S=get('gt1',S);L=get('gt1-set',L);if(!L.v3){L.v3=1;L.focus='all'}L.skip=false;
const keepL=()=>{try{localStorage.setItem('gt1-set',JSON.stringify(L))}catch{}};
function merge(a,b){
  const o=blank();o.done={...b.done,...a.done};o.lat=a.lat??b.lat??null;
  for(const k of new Set([...Object.keys(a.best||{}),...Object.keys(b.best||{})]))o.best[k]=Math.max(a.best?.[k]||0,b.best?.[k]||0);
  for(const d of new Set([...Object.keys(a.days||{}),...Object.keys(b.days||{})]))o.days[d]={...b.days?.[d],...a.days?.[d]};
  for(const k of new Set([...Object.keys(a.weak||{}),...Object.keys(b.weak||{})])){const x=a.weak?.[k],y=b.weak?.[k];o.weak[k]=(x?.n||0)>=(y?.n||0)?x:y}
  for(const k of new Set([...Object.keys(a.imps||{}),...Object.keys(b.imps||{})])){const x=a.imps?.[k],y=b.imps?.[k];o.imps[k]=!x?y:!y?x:(x.u>=y.u?x:y)}
  return o;
}
function save(){try{localStorage.setItem('gt1',JSON.stringify(S))}catch{}streak();dirty=true;push()}
async function push(){if(!ref||writing||!dirty)return;writing=true;dirty=false;try{await ref.set(JSON.parse(JSON.stringify(S)));$('#sync').textContent='Tiến độ đã lưu vào tài khoản Claude của bạn.'}catch{$('#sync').textContent='Chưa lưu được vào tài khoản, tiến độ vẫn nằm trên trình duyệt này.'}writing=false;if(dirty)setTimeout(push,1500)}
(async()=>{try{
  const [db,u]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;
  const r=db.doc('data/users/'+id+'/progress');let s=await r.get();
  if(s.metadata?.fromCache)return;
  if(s.exists)S=merge(S,s.data());ref=r;save();if(!busy())route();
}catch{}})();
const mark=k=>{const d=today();S.days[d]={...S.days[d],[k]:1};save()};
function streak(){let n=0;const d=new Date();const key=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');if(!S.days[key(d)])d.setDate(d.getDate()-1);while(S.days[key(d)]){n++;d.setDate(d.getDate()-1)}$('#streak').textContent=n;return n}

/* ---------- Phát âm ---------- */
let gtr=null,rvb=null,ac=null,bus=null,drive=null,wall=null;const cache={},nodes=new Set();
function audio(){
  if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    bus=ac.createGain();const c=ac.createDynamicsCompressor();bus.connect(c).connect(ac.destination);
    // Tiếng clean có chút vang phòng
    gtr=ac.createGain();gtr.connect(bus);const rv=ac.createConvolver(),rg=ac.createGain(),rn=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,rn,ac.sampleRate);for(let z=0;z<2;z++){const x=ir.getChannelData(z);let p=0;for(let i=0;i<rn;i++){p+=.35*((Math.random()*2-1)-p);x[i]=p*Math.exp(-5*i/rn)}}rv.buffer=ir;rg.gain.value=.34;rvb=ac.createGain();rvb.connect(rv).connect(rg).connect(bus);gtr.connect(rvb);
    drive=ac.createGain();drive.gain.value=5;const w=ac.createWaveShaper(),k=new Float32Array(1024);for(let i=0;i<1024;i++)k[i]=Math.tanh((i/512-1)*3.2);w.curve=k;w.oversample='2x';
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;const g=ac.createGain();g.gain.value=.38;drive.connect(w).connect(lp).connect(g).connect(bus);
    // Tường guitar: hai ampli trái phải, khác màu mỗi bên là một lượt đánh riêng như thu đúp
    wall=ac.createGain();wall.two=[];const cv=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1024-1;cv[i]=Math.tanh(x*9+.25)-Math.tanh(.25)}
    [[-.8,760,4300,7],[.8,1050,5000,5.5]].forEach(([pn,mid,top,gn])=>{const F=(type,f,G=0,Q=.7)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.gain.value=G;b.Q.value=Q;return b},i=ac.createGain(),sh=ac.createWaveShaper(),one=ac.createGain(),o=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
      i.gain.value=gn/9;sh.curve=cv;sh.oversample='4x';wall.two.push(one);wall.connect(one);o.gain.value=.3;if(p.pan)p.pan.value=pn;
      one.connect(F('highpass',85)).connect(F('peaking',mid,4,.8)).connect(i).connect(sh).connect(F('highpass',95)).connect(F('peaking',150,3,.9)).connect(F('peaking',2600,4,.9)).connect(F('lowpass',top)).connect(F('lowpass',top*1.15)).connect(o).connect(p).connect(bus)})}
  if(ac.state!=='running')ac.resume();bus.gain.value=L.vol;return ac;
}
function tone(m,t=0,d=1.6,g=.5,out,rate=1){
  audio();const k=Math.round(m);if(!cache[k]){const x=gstring(k,ac.sampleRate);cache[k]=ac.createBuffer(1,x.length,ac.sampleRate);cache[k].copyToChannel(x,0)}
  const s=ac.createBufferSource(),v=ac.createGain(),at=Math.max(ac.currentTime,t||0);s.buffer=cache[k];s.playbackRate.value=rate;v.gain.setValueAtTime(g,at);v.gain.setValueAtTime(g,at+d);v.gain.linearRampToValueAtTime(0,at+d+.08);
  s.connect(v).connect(out||(L.tone==='big'?wall:L.tone==='drive'?drive:gtr));s.start(at);s.stop(at+d+.1);nodes.add(s);s.onended=()=>nodes.delete(s);
}
function click(t,hi){audio();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hi?2600:1900;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.03);o.connect(g).connect(bus);o.start(t);o.stop(t+.04);nodes.add(o);o.onended=()=>nodes.delete(o)}
const hush=()=>{nodes.forEach(n=>{try{n.stop()}catch{}});nodes.clear()};
const strum=(c,t=0,d=1.8)=>{audio();const h=typeof c==='string'?chord(c):c,b=t||ac.currentTime;let i=0;for(let s=6;s>=1;s--)if(h.fr[s-1]>=0)tone(TUNE[s-1]+h.fr[s-1],b+.022*i++,d,.3)};

/* Ban nhạc đệm mẫu: guitar, trống, bass theo từng điệu trong styles.js */
let nz=null;
function noise(t,d,f,g,type='bandpass'){audio();if(!nz){nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=nz.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();s.buffer=nz;b.type=type;b.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(v).connect(bus);s.start(t,Math.random()*.5);s.stop(t+d+.02);nodes.add(s);s.onended=()=>nodes.delete(s)}
function kick(t){const o=ac.createOscillator(),v=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);v.gain.setValueAtTime(.55,t);v.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(v).connect(bus);o.start(t);o.stop(t+.22);nodes.add(o);o.onended=()=>nodes.delete(o)}
function snare(t,g=1){noise(t,.16,1700,.34*g,'highpass');noise(t,.09,420,.4*g);const o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(230,t);o.frequency.exponentialRampToValueAtTime(165,t+.07);v.gain.setValueAtTime(.3*g,t);v.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(v).connect(bus);o.start(t);o.stop(t+.13);nodes.add(o);o.onended=()=>nodes.delete(o)}
function tom(t,f,g=.5){const o=ac.createOscillator(),v=ac.createGain();o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.08);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(v).connect(bus);o.start(t);o.stop(t+.3);nodes.add(o);o.onended=()=>nodes.delete(o)}
const ALLL={g:1,d:1,b:1},tk=(st,loud)=>(loud?st.G:st.g).split(' ');
/* Một ô nhịp của cả ban. o: {cs(phách)→hợp âm, t, sp, id, loud, lay, n, fill, crash} */
function bar(o){
  const st=STY[o.id],B=st.b,{t,sp,loud}=o,lay=o.lay||ALLL,K=tk(st,loud),N=K.length,dt=B*sp/N,cAt=i=>o.cs(i*B/N+1e-6),sub=N/B;
  const thick=(st.wall&&(loud||st.wg))||L.tone==='big',dr=!thick&&(st.drv||L.tone==='drive');
  if(lay.g)K.forEach((k0,i)=>{
    const c=cAt(i),nw=i>0&&cAt(i-1)!==c;let k=k0;if(nw&&/[-.]/.test(k)&&!/[.]/.test(st.g[0]))k=loud?'D':'B';if(k==='-'||k==='.')return;
    let e=i+1;while(e<N&&K[e]==='-'&&cAt(e)===c)e++;let ce=i+1;while(ce<N&&cAt(ce)===c)ce++;
    const h=chord(c),low=[6,5,4,3,2,1].find(s=>h.fr[s-1]>=0),m=s=>TUNE[s-1]+h.fr[s-1],all=[6,5,4,3,2,1].filter(s=>h.fr[s-1]>=0),at=t+i*dt+(i?Math.random()*.006:0),d=Math.max(.06,(e-i)*dt-.015),ring=(ce-i)*dt,vel=(i%sub===0?1:.84)*(.94+Math.random()*.12)*(loud?1:.86);
    const hit=(ss,g,dur,gap=.01,out)=>ss.forEach((s,j)=>tone(m(s),at+j*gap,dur,g*vel,out));
    if(thick&&/[DdUPbmn]/.test(k)){const P=chord(/^[A-G][#b]?/.exec(c)[0]+'5'),pw=[6,5,4,3].filter(s=>P.fr[s-1]>=0).map(s=>TUNE[s-1]+P.fr[s-1]),sh=k==='P',q=sh?Math.min(.075,d):d;
      wall.two.forEach((w,z)=>{const late=z?.003+Math.random()*.01:0;pw.forEach((x,j)=>tone(x,at+late+j*(k==='U'?.003:.006),q,(sh?.4:k==='d'||k==='U'?.4:.52)*vel,w,z?1.0018:.9988))});
      if(!sh&&!/5$/.test(c)&&loud)(k==='U'?all.slice(-3).reverse():all.slice(-4)).forEach((s,j)=>tone(m(s),at+j*.008,d,.13*vel,gtr));return}
    const out=dr?drive:gtr;
    if(k==='D')hit(all,.25,d,loud?.009:.016,out);else if(k==='d')hit(all.slice(-5),.17,d,.01,out);else if(k==='U')hit(all.slice(-4).reverse(),.17,d,.008,out);
    else if(k==='c')hit(all.slice(-3),.27,Math.min(d,/[.]/.test(st.g)||st.md==='nhun'?.13:d),.006,out);else if(k==='b')hit(all.slice(0,3),.26,d,.01,out);
    else if(k==='x')noise(at,.045,1500,.2*vel);else if(k==='P')hit(all.slice(0,2),.34,.07,.005,out);
    else if(k==='m'||k==='n'){const r=m(low);[r,r+(k==='m'?7:9)].forEach(x=>tone(x,at,d*.9,.3*vel,out))}
    else if(k==='B'||k==='T')hit([low],.44,ring,0,out),k==='T'&&hit(all.slice(-3),.22,d,.003,out);
    else if(k==='A')hit([all[1]===low-1?all[1]:low],.38,ring,0,out);
    else{let s=+k;while(s<low&&h.fr[s-1]<0)s++;if(nw)tone(m(low),at,ring,.38*vel,out);hit([Math.min(s,low)],.33,ring,0,out)}});
  const row=(x,f)=>{for(let i=0;i<x.length;i++)if(x[i]!=='.'&&x[i]!=='-')f(x[i],t+i*B*sp/x.length,i,x.length)};
  if(lay.d){const fl=o.fill&&!st.tri&&B===4,end=t+3*sp,V=loud?1:.62;
    row(loud?st.K:st.k,(c,q)=>{kick(q);if(loud)noise(q,.012,3200,.12)});
    row(loud?st.S:st.s,(c,q)=>{if(fl&&q>=end-.01)return;c==='r'?noise(q,.03,2100,.5):snare(q,V)});
    row(loud?st.H:st.h,(c,q,i,n)=>{if(fl&&q>=end-.01)return;const a=(i%(n/B)===0?1:.6)*(loud?1:.75);c==='o'?noise(q,.2,7200,.15*a,'highpass'):noise(q,.035,8200,.13*a,'highpass')});
    if(fl)[0,1,2,3].forEach(i=>{const q=end+i*sp/4;i<2?snare(q,.6+i*.15):tom(q,i===2?150:105,.5)});
    if(o.crash)noise(t,1.6,5400,.26,'highpass')}
  if(lay.b){const x=loud&&st.BB||st.B;for(let i=0;i<x.length;i++){if(x[i]==='.'||x[i]==='-')continue;const c=cAt(i*N/x.length);let e=i+1;while(e<x.length&&x[e]==='-'&&cAt(e*N/x.length)===c)e++;const h=chord(c),lo=[6,5,4,3,2,1].find(s=>h.fr[s-1]>=0),r=mod(TUNE[lo-1]+h.fr[lo-1]-28,12)+28,mi=/^[A-G][#b]?m(?!aj)/.test(c),iv={1:0,3:mi?3:4,5:7,6:mi?8:9,8:12}[x[i]];tone(r+iv,t+i*B*sp/x.length,Math.max(.08,(e-i)*B*sp/x.length*.94),loud?.46:.42,bus)}
    for(let i=1;i<x.length;i++)if(x[i]==='-'&&cAt(i*N/x.length)!==cAt((i-1)*N/x.length)){const h=chord(cAt(i*N/x.length)),lo=[6,5,4,3,2,1].find(s=>h.fr[s-1]>=0);tone(mod(TUNE[lo-1]+h.fr[lo-1]-28,12)+28,t+i*B*sp/x.length,(x.length-i)*B*sp/x.length*.9,.4,bus)}}
}
/* Chạy liên tục. tl:[{c,loud,...}] mỗi mục cb phách. on(mục, ô lưới) để tô sáng */
function jam({tl,cb,id,sp,t0,loud=false,lay,loop=true,on,end}){
  const B=STY[id].b,tot=tl.length*cb,ld=x=>x.loud??loud;let n=0,pc=-1,ps=-1;const at=b=>tl[Math.floor(b/cb)%tl.length];
  const feed=()=>{while(t0+n*B*sp<ac.currentTime+.7&&(loop||n*B<tot)){const b0=n*B,x=at(b0),nx=at(b0+B),pv=n?at(b0-1):null,l=ld(x),sw=(loop||b0+B<tot)&&(ld(nx)!==l||nx.sec!==x.sec);bar({cs:q=>at(b0+q).c,t:t0+n*B*sp,sp,id,loud:l,lay,n,fill:sw||n%8===7,crash:l&&(!n||n%8===0||pv&&(ld(pv)!==l||pv.sec!==x.sec))});n++}};
  feed();const tick=()=>{if(!R.run)return;feed();const b=(ac.currentTime-t0)/sp;if(!loop&&b>=tot){end&&end();return}if(b>=0){const c=Math.floor(b/cb)%tl.length,N=tk(STY[id],ld(tl[c])).length,s=Math.floor(b%B/B*N);if(c!==pc||s!==ps){on(c,s,c!==pc);pc=c;ps=s}}R.raf=requestAnimationFrame(tick)};tick();
}
/* ---------- Micro ---------- */
const M={on:false,subs:new Set(),err:''};let raf=0;
async function micOn(){
  audio();M.err='';
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotAllowedError'};
    const au={echoCancellation:false,noiseSuppression:false,autoGainControl:false};if(L.dev)au.deviceId={ideal:L.dev};
    M.st=await navigator.mediaDevices.getUserMedia({audio:au});
    M.src=ac.createMediaStreamSource(M.st);M.a=ac.createAnalyser();M.a.fftSize=4096;M.f=ac.createAnalyser();M.f.fftSize=16384;M.f.smoothingTimeConstant=0;M.src.connect(M.a);M.src.connect(M.f);
    M.buf=new Float32Array(4096);M.db=new Float32Array(8192);M.ear=new Ear(ac.sampleRate);M.on=true;
    try{M.devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId)}catch{M.devs=[]}
    M.st.getTracks()[0].onended=()=>micOff();cancelAnimationFrame(raf);listen();
  }catch(e){M.on=false;M.err=e.name==='NotFoundError'?'Không tìm thấy micro. Hãy cắm micro hoặc audio interface rồi thử lại.':!window.claude?'Chưa dùng được micro. Hãy mở trang bằng địa chỉ https hoặc localhost, bấm biểu tượng ổ khóa cạnh địa chỉ và cho phép micro. Hoặc ghi âm rồi tải file lên để chấm.':'Chưa dùng được micro ở đây. Nếu bạn đang ở trong app Claude trên điện thoại, hãy mở trang này bằng trình duyệt (Chrome, Edge, Safari) tại claude.ai và cho phép micro. Hoặc ghi âm bằng điện thoại rồi tải file lên để chấm.'}
  paintMic();return M.on;
}
function micOff(){M.on=false;cancelAnimationFrame(raf);M.st?.getTracks().forEach(t=>t.stop());try{M.src?.disconnect()}catch{}if(R.run&&R.mode!=='listen')stop();paintMic()}
function listen(){
  if(!M.on)return;M.a.getFloatTimeDomainData(M.buf);const was=M.ear.last,o=M.ear.push(M.buf,ac.currentTime);o.on=M.ear.last!==was;
  const b=$('#lvl'),n=$('#now');if(b)b.style.width=Math.min(100,Math.max(0,100+20*Math.log10(o.rms+1e-6)*1.6))+'%';if(n&&o.c>.9)n.textContent=nfull(o.m);
  M.subs.forEach(f=>f(o));raf=requestAnimationFrame(listen);
}
function micBar(x=''){return`<div class="mic" id="mic" data-x="${x}"></div>`}
function paintMic(){
  const e=$('#mic');if(!e)return;e.classList.toggle('live',M.on);
  e.innerHTML=(M.on?`<button data-a="micoff">${ic('stop')}Tắt micro</button><div class="lvl" title="Mức tín hiệu"><i id="lvl"></i></div><span class="now" id="now">–</span>${M.devs?.length>1?`<select id="dev" aria-label="Nguồn thu">${M.devs.map((d,i)=>`<option value="${esc(d.deviceId)}"${d.deviceId===L.dev?' selected':''}>${esc(d.label||'Nguồn '+(i+1))}</option>`).join('')}</select>`:''}${e.dataset.x?`<button data-a="calib">${S.lat===null?'Cân độ trễ':'Cân lại độ trễ ('+Math.round(S.lat*1000)+' ms)'}</button>`:''}`:`<button class="pri" data-a="micon">${ic('mic')}Bật micro để mình nghe</button><span class="sm soft">Âm thanh chỉ được phân tích trong trình duyệt, không gửi đi và không lưu lại.</span>`)+(M.err?`<div class="note">${M.err}</div>`:'')+'<div id="calsay" class="sm" style="flex-basis:100%" hidden></div>';
}
async function calib(){
  stop();const say=$('#calsay');say.hidden=false;say.textContent='Nghe 4 tiếng gõ, rồi gảy một dây bất kỳ đúng vào 8 tiếng gõ tiếp theo.';
  const t0=ac.currentTime+.4,sp=.75,ev=[];for(let i=0;i<12;i++)click(t0+i*sp,i%4===0);
  const f=o=>{if(o.ev)ev.push(o.ev.t)};M.subs.add(f);await new Promise(r=>setTimeout(r,(12*sp+1)*1000));M.subs.delete(f);
  const d=ev.filter(t=>t>t0+3.6*sp).map(t=>{const k=(t-t0)/sp;return(k-Math.round(k-.2))*sp});
  if(d.length<5){say.textContent='Mới nghe được '+d.length+' tiếng. Hãy tăng âm lượng đàn hoặc đưa micro lại gần rồi thử lại.';return}
  S.lat=median(d);save();paintMic();const s=$('#calsay');s.hidden=false;s.textContent='Xong. Độ trễ của bạn khoảng '+Math.round(S.lat*1000)+' ms, từ giờ mình sẽ trừ đi khi chấm nhịp.';
}

/* ---------- Cần đàn, sơ đồ hợp âm ---------- */
function neck(dots=[],{max=15,cap='',tap=false}={}){
  const W=900,H=190,x0=46,fw=(W-x0-8)/max,y=s=>20+(s-1)*27,X=f=>f===0?22:x0+(f-.5)*fw;let o='';
  [3,5,7,9,12,15].filter(f=>f<=max).forEach(f=>o+=f===12?`<circle class="in" cx="${X(f)}" cy="${y(2.5)}" r="6"/><circle class="in" cx="${X(f)}" cy="${y(4.5)}" r="6"/>`:`<circle class="in" cx="${X(f)}" cy="${y(3.5)}" r="6"/>`);
  for(let f=0;f<=max;f++)o+=`<line class="fr" x1="${x0+f*fw}" x2="${x0+f*fw}" y1="12" y2="163"${f?'':' style="stroke-width:7"'}/>`+`<text class="nm" x="${X(f)}" y="183">${f}</text>`;
  for(let s=1;s<=6;s++)o+=`<line class="st" x1="34" x2="${W}" y1="${y(s)}" y2="${y(s)}" stroke-width="${.8+s*.42}"/>`;
  if(tap)for(let s=1;s<=6;s++)for(let f=0;f<=max;f++)o+=`<rect class="tap" data-a="tap" data-s="${s}" data-f="${f}" x="${f?x0+(f-1)*fw:6}" y="${y(s)-13}" width="${f?fw:36}" height="27"/>`;
  dots.forEach(([s,f,l,c])=>{if(f<=max)o+=`<g class="d ${c||''}" data-a="dot" data-s="${s}" data-f="${f}"><circle cx="${X(f)}" cy="${y(s)}" r="12.5"/><text x="${X(f)}" y="${y(s)+4}">${esc(l??nname(TUNE[s-1]+f))}</text></g>`});
  return`<div class="neck" tabindex="0" aria-label="Cần đàn, dây 1 ở trên"><svg viewBox="0 0 ${W} ${H}">${o}</svg></div>${cap?`<p class="sm soft" style="margin-top:8px">${esc(cap)}</p>`:''}`;
}
function diagram(h,bad=[]){
  const fs=h.fr.filter(f=>f>0),mn=fs.length?Math.min(...fs):1,mx=fs.length?Math.max(...fs):1,b=mx<=4?1:mn,x=s=>10+(6-s)*13,y=f=>18+(f-b+.5)*18;let o='';
  for(let s=1;s<=6;s++)o+=`<line x1="${x(s)}" x2="${x(s)}" y1="18" y2="90"/>`;for(let i=0;i<=4;i++)o+=`<line x1="10" x2="75" y1="${18+i*18}" y2="${18+i*18}"${i===0&&b===1?' class="nut"':''}/>`;
  if(b>1)o+=`<text x="84" y="31" style="text-anchor:end;font-size:10px" dx="5">${b}</text>`;
  h.fr.forEach((f,i)=>{const s=i+1,B=bad.includes(s)?' class="bad"':'';o+=f<=0?`<text x="${x(s)}" y="12"${bad.includes(s)?' style="fill:var(--red)"':''}>${f<0?'×':'○'}</text>`:`<g${B}><circle cx="${x(s)}" cy="${y(f)}" r="6.2"/><text class="f" x="${x(s)}" y="${y(f)+3.2}">${h.fg[i]||''}</text></g>`});
  return`<svg class="chd" viewBox="0 0 94 96" aria-hidden="true">${o}</svg>`;
}
const chBtn=(n,x='')=>{const h=chord(n);return`<button class="ch ${x}" data-a="strum" data-c="${esc(n)}"><b>${esc(n)}</b>${diagram(h)}</button>`};
const DEG=['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'];
function scaleDots(root,sc,lab='note',lo=0,hi=15){const r=RT[root],o=[];for(let s=1;s<=6;s++)for(let f=lo;f<=hi;f++){const k=mod(TUNE[s-1]+f-r,12);if(SC[sc].includes(k))o.push([s,f,lab==='deg'?DEG[k]:nname(TUNE[s-1]+f),k?'':'root'])}return o}

/* ---------- Bản nhạc: khuông + tab ---------- */
function drawScore(el,p,from=0,to=p.bars-1){
  const W=Math.max(320,el.clientWidth),by={};p.notes.forEach((n,i)=>{const b=barOf(p,n.t);if(b>=from&&b<=to)(by[b]=by[b]||[]).push(i)});
  const need=b=>Math.max(96,(by[b]||[]).length*27+22),rows=[];let r=[],w=36;
  for(let b=from;b<=to;b++){const k=need(b);if(r.length&&(w+k>W||r.length>=4)){rows.push(r);r=[];w=36}r.push(b);w+=k}if(r.length)rows.push(r);
  const SP=8,T0=44,TB=T0+4*SP,G0=T0+92,GS=12,HT=G0+5*GS+20,stepOf=m=>{const k=mod(m,12),l=[0,0,1,1,2,3,3,4,4,5,5,6][k];return{st:Math.floor(m/12-1)*7+l,sh:[1,3,6,8,10].includes(k)}};
  let out='';
  rows.forEach((R,ri)=>{
    const tot=R.reduce((s,b)=>s+need(b),0),last=ri===rows.length-1&&tot<(W-36)*.6,k=last?1.25:Math.max(1,(W-37)/tot),w=Math.max(W,36+tot*k);let x=36,g='';const end=36+tot*k;
    for(let i=0;i<5;i++)g+=`<line class="ln" x1="0" x2="${end}" y1="${T0+i*SP}" y2="${T0+i*SP}"/>`;for(let i=0;i<6;i++)g+=`<line class="ln" x1="0" x2="${end}" y1="${G0+i*GS}" y2="${G0+i*GS}"/>`;
    g+=`<text class="cf" x="3" y="${TB-4}">𝄞</text>`+['T','A','B'].map((c,i)=>`<text class="tx" x="12" y="${G0+16+i*18}">${c}</text>`).join('')+`<line class="bl" x1=".6" x2=".6" y1="${T0}" y2="${G0+5*GS}"/>`;
    R.forEach(b=>{
      const bw=need(b)*k,st=barStart(p,b),ln=p.pick&&!b?p.pick:p.ts;g+=`<text class="tx sm" x="${x+6}" y="14">${b+1}</text>`;
      (by[b]||[]).forEach((i,qi)=>{
        const n=p.notes[i],lst=by[b],nx=x+18+(.45*(n.t-st)/ln+.55*qi/lst.length)*(bw-22);let q=`<rect class="hl" x="${nx-12}" y="20" width="24" height="${G0+5*GS-12}" rx="6"/>`;
        const S2=n.ms.map(m=>({m,...stepOf(m+12)})),hi=Math.max(...S2.map(a=>a.st)),lo=Math.min(...S2.map(a=>a.st)),yy=s=>TB-(s-30)*SP/2;
        S2.forEach(a=>{const Y=yy(a.st);for(let l=28;l>=a.st;l-=2)q+=`<line class="s" x1="${nx-9}" x2="${nx+9}" y1="${yy(l)}" y2="${yy(l)}" stroke-width="1"/>`;for(let l=40;l<=a.st;l+=2)q+=`<line class="s" x1="${nx-9}" x2="${nx+9}" y1="${yy(l)}" y2="${yy(l)}"/>`;
          q+=`<ellipse class="${n.d>=2?'o':'h'}" cx="${nx}" cy="${Y}" rx="5.2" ry="3.8" transform="rotate(-18 ${nx} ${Y})"/>`;if(a.sh)q+=`<text class="tx" x="${nx-11}" y="${Y+5}">#</text>`;if([.375,.75,1.5,3].includes(n.d))q+=`<circle class="h" cx="${nx+9}" cy="${Y-2}" r="1.3"/>`});
        if(n.d<4){const up=(hi+lo)/2<34,a=up?yy(lo):yy(hi),z=up?yy(hi)-26:yy(lo)+26,sx=up?nx+4.8:nx-4.8;q+=`<line class="s" x1="${sx}" x2="${sx}" y1="${a}" y2="${z}"/>`;const fl=n.d<.5?2:n.d<1?1:0;for(let f=0;f<fl;f++){const Y=z+(up?f*6:-f*6);q+=`<path class="s" d="M${sx} ${Y}q7 ${up?5:-5} 6 ${up?13:-13}"/>`}}
        n.ns.forEach(a=>{const Y=G0+(a.s-1)*GS;q+=`<rect class="bg" x="${nx-(a.f>9?8:5)}" y="${Y-6}" width="${a.f>9?16:10}" height="12"/><text class="tx" x="${nx}" y="${Y+4.6}">${a.f}</text>`});
        g+=`<g class="n" data-a="note" data-n="${i}">${q}</g>`;
      });
      x+=bw;g+=`<line class="bl" x1="${x}" x2="${x}" y1="${T0}" y2="${TB}"/><line class="bl" x1="${x}" x2="${x}" y1="${G0}" y2="${G0+5*GS}"/>`;
    });
    out+=`<svg width="${w}" height="${HT}" viewBox="0 0 ${w} ${HT}" role="img" aria-label="Ô nhịp ${R[0]+1} đến ${R[R.length-1]+1}">${g}</svg>`;
  });
  el.innerHTML=out;
}

/* ---------- Trình luyện tập ---------- */
let R={run:false,mode:'listen'};const busy=()=>R.run||M.on;
const where=n=>n.ns.map(a=>a.f?'dây '+a.s+' phím '+a.f:'dây '+a.s+' buông').join(' + ');
const nEl=i=>app.querySelector(`.n[data-n="${i}"]`);
const setN=(i,c)=>{const e=nEl(i);if(e)e.className.baseVal='n '+c};
const say=(t,c='')=>{const e=$('#say');if(e){e.textContent=t;e.className='say '+c}};
function stop(){(R.tos||[]).forEach(clearTimeout);R.tos=[];R.dtok=null;R.deaf=0;curPt(-1);if(R.f)M.subs.delete(R.f);cancelAnimationFrame(R.raf);clearTimeout(R.to);hush();R.run=false;R.f=null;const b=$('#go');if(b)b.innerHTML=ic('play')+'Bắt đầu';app.querySelectorAll('.cur').forEach(e=>e.classList.remove('cur'))}
function openPiece(p,opt={}){
  stop();R={p,run:false,mode:M.on?'wait':'listen',bpm:p.bpm,from:0,to:p.bars-1,kind:opt.kind||'ex',...opt};
  const bo=s=>Array.from({length:p.bars},(_,i)=>`<option value="${i}"${i===s?' selected':''}>${i+1}</option>`).join('');
  app.innerHTML=`<a class="btn back" href="#${opt.back||'practice'}">${ic('back')}${opt.back==='songs'?'Bài hát':'Bài tập'}</a>
  <div class="ttl"><h2>${esc(p.t)}</h2><p>${esc([p.a,p.key,p.n].filter(Boolean).join('. '))}</p></div>${micBar(1)}
  <div class="ctl"><div class="seg" role="group" aria-label="Chế độ">${[['listen','Nghe mẫu'],['wait','Chờ mình đánh'],['tempo','Theo nhịp']].map(m=>`<button data-a="mode" data-m="${m[0]}" class="${R.mode===m[0]?'on':''}">${m[1]}</button>`).join('')}</div>
  <label for="bpm"><span>Tốc độ: <b id="bpmo">${R.bpm}</b> BPM</span><input type="range" id="bpm" min="30" max="180" value="${R.bpm}"></label>
  ${p.bars>1?`<label for="bf">Từ ô<select id="bf">${bo(0)}</select></label><label for="bt">Tới ô<select id="bt">${bo(p.bars-1)}</select></label>`:''}
  <button class="pri" id="go" data-a="go">${ic('play')}Bắt đầu</button><button data-a="ex">${ic('play')}Nghe mẫu</button></div>
  <p class="sm soft" id="mh"></p><div class="card"><div class="score" id="score"></div></div><p class="say" id="say" aria-live="polite"></p><div id="nk"></div><div id="rep" class="box"></div>
  <details class="box card"><summary style="cursor:pointer;font-weight:700">Không dùng được micro? Chấm từ file ghi âm</summary><p class="sm soft" style="margin:8px 0">Ghi âm đoạn đang chọn bằng điện thoại, không cần metronome, rồi tải lên. Mình tự khớp tốc độ và chấm.</p><label for="rec" class="sm">File ghi âm (mp3, m4a, wav)</label><br><input type="file" id="rec" accept="audio/*,video/mp4"><p class="sm" id="recsay" aria-live="polite"></p></details>`;
  paintMic();redraw();hint();nextDot(firstNote());
}
const firstNote=()=>R.p.notes.findIndex(n=>barOf(R.p,n.t)>=R.from);
const inSel=n=>{const b=barOf(R.p,n.t);return b>=R.from&&b<=R.to};
function redraw(){if(R.p&&$('#score'))drawScore($('#score'),R.p,R.from,R.to)}
function hint(){const e=$('#mh');if(e)e.textContent={listen:'Nghe và nhìn trước. Chạm vào từng nốt để nghe riêng.',wait:'Mình đứng yên chờ tới khi bạn đánh đúng nốt đang sáng. Hợp để học thế tay.',tempo:'Có một ô đếm trước, sau đó bạn đánh theo metronome và nhận báo cáo. Nên đeo tai nghe để micro không thu tiếng gõ.'}[R.mode]}
function nextDot(i){const e=$('#nk'),n=R.p.notes[i];if(!e||!n)return;const nx=R.p.notes.slice(i+1,i+4).flatMap(a=>a.ns.map(b=>[b.s,b.f])).filter(([s,f],k,A)=>!n.ns.some(a=>a.s===s&&a.f===f)&&A.findIndex(z=>z[0]===s&&z[1]===f)===k);const sc=e.querySelector('.neck')?.scrollLeft||0;e.innerHTML=neck([...nx.map(a=>[...a,undefined,'']),...n.ns.map(a=>[a.s,a.f,undefined,'next'])],{cap:'Vàng là nốt cần đánh, trắng là vài nốt kế tiếp.'});e.querySelector('.neck').scrollLeft=sc}
async function go(){
  if(R.run)return stop();if(R.ch)return goCh();audio();
  if(R.mode!=='listen'&&!M.on&&!(await micOn()))return;
  $('#rep').innerHTML='';app.querySelectorAll('.n').forEach(e=>e.className.baseVal='n');R.run=true;$('#go').innerHTML=ic('stop')+'Dừng';
  const p=R.p,idx=p.notes.map((n,i)=>i).filter(i=>inSel(p.notes[i]));if(!idx.length)return stop();
  if(R.mode==='wait')return goWait(idx);
  const sp=60/R.bpm,t0=barStart(p,R.from),step=p.ts===1.5?.5:1,cnt=R.mode==='tempo'?(p.ts===1.5?3:p.ts):0,S0=ac.currentTime+.25,base=S0+cnt*sp,end=Math.min(p.len,barStart(p,R.to+1));
  for(let b=0;b<cnt-1e-6;b+=step)click(S0+b*sp,b===0);
  const off=p.pick&&R.from===0?p.pick:0;for(let b=t0;b<end-1e-6;b+=step)if(R.mode==='tempo'||$('#say'))click(base+(b-t0)*sp,Math.abs(mod(b-off-(off?0:t0),p.ts))<1e-6);
  if(R.mode==='listen')idx.forEach(i=>{const n=p.notes[i];n.ms.forEach((m,k)=>tone(m,base+(n.t-t0)*sp+k*.012,Math.max(.15,n.d*sp*.95),n.ms.length>1?.32:.5))});
  const ev=[];if(R.mode==='tempo'){R.f=o=>{if(o.ev)ev.push(o.ev)};M.subs.add(R.f);say('Đếm vào…')}
  let cur=-1;const tick=()=>{
    if(!R.run)return;const b=t0+(ac.currentTime-base)/sp;let k=-1;for(const i of idx)if(p.notes[i].t<=b+.02)k=i;
    if(k!==cur){if(cur>=0)nEl(cur)?.classList.remove('cur');nEl(k)?.classList.add('cur');cur=k;if(k>=0){nextDot(k);if(R.mode==='tempo')say('')}}
    if(ac.currentTime>base+(end-t0)*sp+(R.mode==='tempo'?.7:.2)){
      if(R.mode==='listen'){stop();return}
      const ex=idx.map(i=>({t:base+(p.notes[i].t-t0)*sp,ms:p.notes[i].ms,i}));stop();
      const g=grade(ex,ev.filter(e=>e.t>base-.35),{timed:true,lat:S.lat});report(g,idx,{timed:true});return}
    R.raf=requestAnimationFrame(tick)};tick();
}
function goWait(idx){
  const p=R.p,res=idx.map(()=>null);let k=0,extra=0,tries=0,t1=0;const nx=()=>{app.querySelectorAll('.cur').forEach(e=>e.classList.remove('cur'));const i=idx[k];nEl(i)?.classList.add('cur');nextDot(i);if(!tries)say('Đánh '+p.notes[i].ms.map(nname).join(' + ')+', '+where(p.notes[i]))};nx();
  R.f=o=>{
    if(!o.ev||ac.currentTime<(R.deaf||0)||o.ev.t<(R.deaf||0))return;const i=idx[k],n=p.notes[i];let bd=99;n.ms.forEach(m=>[0,12,-12].forEach(c=>{const d=o.ev.m-m-c;if(Math.abs(d)<Math.abs(bd))bd=d}));
    if(Math.abs(bd)<.55){if(!res[k])res[k]={st:'ok',cents:Math.round(bd*100),heard:o.ev.m,dt:null,diff:0};setN(i,res[k].st==='ok'?'ok':'bad');k++;tries=0;if(k===idx.length){const ok=res.filter(r=>r.st==='ok').length;stop();report({notes:res,extra,pit:ok/res.length,tm:null,clean:Math.max(0,1-extra/res.length),score:Math.round(100*ok/res.length)},idx,{});return}nx()}
    else if(!o.ev.leg&&o.ev.t-t1>.2){t1=o.ev.t;tries++;extra++;if(!res[k])res[k]={st:'wrong',heard:o.ev.m,diff:Math.round(o.ev.m-n.ms[0]),cents:null,dt:null};setN(i,'cur bad');say(`Bạn vừa đánh ${nfull(o.ev.m)}, cần ${n.ms.map(nfull).join(' hoặc ')}: ${where(n)}. ${why(n,Math.round(o.ev.m-n.ms[0]))}`,'bad')}
  };M.subs.add(R.f);
}
const why=(n,d)=>{const a=n.ns[0],s=a.s;if(Math.abs(d)<=2)return d>0?`Tay đang cao hơn ${d} phím.`:`Tay đang thấp hơn ${-d} phím.`;const up=s>1?TUNE[s-2]-TUNE[s-1]:99,dn=s<6?TUNE[s]-TUNE[s-1]:99;if(d===up)return`Có vẻ bạn gảy nhầm sang dây ${s-1}.`;if(d===dn)return`Có vẻ bạn gảy nhầm sang dây ${s+1}.`;return''};

/* ---------- Báo cáo: sai gì, vì sao, sửa thế nào ---------- */
function report(g,idx,{timed,free}={}){
  const p=R.p,N=g.notes,fx=[],nt=k=>p.notes[idx[k]];
  N.forEach((r,k)=>{const late=r.st==='ok'&&r.dt!==null&&Math.abs(r.dt)>.09;setN(idx[k],r.st==='ok'?(late?'ok late':'ok'):r.st==='miss'?'miss':'bad');
    nt(k).ns.forEach(a=>{const w=S.weak[a.s+'-'+a.f]||{n:0,e:0};S.weak[a.s+'-'+a.f]={n:w.n+1,e:w.e+(r.st==='ok'?0:1)}})});
  const ok=N.filter(r=>r.st==='ok'),miss=N.map((r,k)=>({r,k})).filter(x=>x.r.st==='miss'),bad=N.map((r,k)=>({r,k})).filter(x=>x.r.st==='wrong');
  const heard=ok.length+bad.length;
  if(!heard)fx.push(['','Mình không nghe được nốt nào','Kiểm tra thanh tín hiệu ở trên có nhảy khi bạn gảy không. Đưa micro sát loa ampli, hoặc chọn đúng audio interface.']);
  // 1. Sai cao độ, gom theo kiểu lỗi
  const gr={};bad.forEach(x=>{const w=why(nt(x.k),x.r.diff)||'Lệch nhiều so với nốt cần đánh.';(gr[w]=gr[w]||[]).push(x)});
  Object.entries(gr).sort((a,b)=>b[1].length-a[1].length).slice(0,3).forEach(([w,l])=>fx.push(['',`${w.replace(/\.$/,'')} (${l.length} lần)`,l.slice(0,4).map(x=>`ô ${barOf(p,nt(x.k).t)+1}: cần ${nt(x.k).ms.map(nname).join('+')} ở ${where(nt(x.k))}, nghe ra ${nname(x.r.heard)}`).join('; ')+'. '+(/nhầm sang dây/.test(w)?'Tựa cạnh bàn tay phải lên ngựa làm điểm mốc rồi tập riêng bài Nhảy dây.':'Nhìn cần đàn trước khi chuyển thế, đặt ngón 1 vào đúng phím gốc rồi mới đánh.')]));
  // 2. Nốt câm
  if(miss.length&&heard){const c={};miss.forEach(x=>nt(x.k).ns.forEach(a=>c[a.s]=(c[a.s]||0)+1));const t=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
    const sh=miss.filter(x=>nt(x.k).d*60/R.bpm<.22).length;
    fx.push(['',`${miss.length} nốt không nghe thấy, nhiều nhất ở dây ${t[0]}`,(sh>miss.length/2?'Phần lớn là nốt ngắn, nên khả năng cao là tốc độ vượt sức tay. Hạ xuống '+Math.round(R.bpm*.75)+' BPM.':'Bấm bằng đầu ngón sát thanh phím và kiểm tra ngón bên cạnh có chạm dây '+t[0]+' không.')+' Vị trí: ô '+[...new Set(miss.map(x=>barOf(p,nt(x.k).t)+1))].slice(0,6).join(', ')+'.'])}
  // 3. Lệch cent
  const cs={};ok.forEach(r=>{const k=N.indexOf(r),a=nt(k).ns;if(a.length===1)(cs[a[0].s]=cs[a[0].s]||[]).push({c:r.cents,f:a[0].f})});
  const all=Object.values(cs).flat().map(x=>x.c);
  if(all.length>=4&&Math.abs(median(all))>14)fx.push(['t',`Cả đàn đang ${median(all)>0?'cao':'thấp'} khoảng ${Math.abs(Math.round(median(all)))} cent`,'Đây là lỗi dây chứ không phải lỗi tay. Vào trang Lên dây rồi quay lại.']);
  else Object.entries(cs).forEach(([s,l])=>{const m=median(l.map(x=>x.c));if(l.length<2||Math.abs(m)<16)return;const op=l.filter(x=>!x.f);
    fx.push(['t',`Dây ${s} ${m>0?'cao':'thấp'} khoảng ${Math.abs(Math.round(m))} cent`,m>0&&(!op.length||Math.abs(median(op.map(x=>x.c)))<10)?'Dây buông ổn nhưng nốt bấm bị cao: bạn đang bấm quá mạnh hoặc kéo lệch dây. Thả lỏng, chỉ bấm vừa đủ kêu.':'Chỉnh lại dây này ở trang Lên dây.'])});
  // 4. Nhịp
  if(timed||free){const d=ok.map(r=>r.dt).filter(x=>x!==null);if(d.length>=4){
    const m=median(d),sd=Math.sqrt(d.reduce((a,x)=>a+(x-m)**2,0)/d.length),h=d.length>>1,dr=median(d.slice(h))-median(d.slice(0,h));
    if(timed&&S.lat!==null&&Math.abs(m)>.035)fx.push(['t',m>0?`Bạn vào trễ trung bình ${Math.round(m*1000)} ms`:`Bạn vào sớm trung bình ${Math.round(-m*1000)} ms`,m>0?'Chuẩn bị ngón trái trước khi phách tới và đếm to thành tiếng.':'Bạn đang đuổi theo nhịp. Hãy nghe tiếng gõ rồi để tiếng đàn rơi vào giữa nó.']);
    if(Math.abs(dr)>.06)fx.push(['t',dr<0?'Càng về cuối càng nhanh':'Càng về cuối càng chậm',dr<0?'Hồi hộp làm tay chạy. Nhấn rõ phách 1 mỗi ô để neo lại.':'Tay mỏi hoặc đoạn sau khó hơn. Tập riêng nửa sau.']);
    if(sd>.055)fx.push(['t',`Nhịp chưa đều, dao động khoảng ±${Math.round(sd*1000)} ms`,'Giữ tay phải chuyển động xuống lên liên tục như con lắc. Tập với bài "Pick xuống lên đều tay".'])}}
  if(free)fx.push(['g',`Bạn đánh ở khoảng ${Math.round(R.bpm/g.tempo)} BPM`,`Tốc độ mục tiêu đang chọn là ${R.bpm} BPM.`]);
  if(g.extra>Math.max(2,N.length*.15))fx.push(['t',`Có ${g.extra} tiếng thừa`,timed||free?'Thường là dây bên cạnh ngân theo. Dùng cạnh bàn tay phải chặn dây trầm và lưng ngón trỏ trái chặn dây mảnh.':'Đó là các lần thử sai. Nhìn vị trí trên cần trước rồi mới gảy.']);
  // Ô yếu nhất
  const bs={};N.forEach((r,k)=>{const b=barOf(p,nt(k).t);bs[b]=bs[b]||{n:0,e:0};bs[b].n++;if(r.st!=='ok')bs[b].e++;else if(r.dt!==null&&Math.abs(r.dt)>.09)bs[b].e+=.5});
  const wb=Object.entries(bs).filter(x=>x[1].e>0).sort((a,b)=>b[1].e/b[1].n-a[1].e/a[1].n)[0];
  if(!fx.filter(f=>f[0]!=='g').length)fx.push(['g','Sạch và đều',`Tăng lên ${R.bpm+5} BPM hoặc chuyển bài tiếp theo.`]);
  const bar=(l,v)=>`<div>${l}: ${Math.round(v*100)}%<i style="--w:${Math.round(v*100)}%"></i></div>`,full=R.from===0&&R.to===p.bars-1,old=S.best[R.id]||0;
  if(full&&(timed||free)&&R.id)S.best[R.id]=Math.max(old,g.score);
  if(heard)mark(R.kind==='song'?'song':'warm');else save();
  $('#rep').innerHTML=`<div class="card"><div class="rep"><div><div class="big">${g.score}</div><span class="sm soft">trên 100${full&&old?', kỷ lục '+Math.max(old,S.best[R.id]||0):''}</span><div class="bars">${bar('Đúng nốt',g.pit)}${g.tm!==null&&g.tm!==undefined&&ok.length>=4?bar('Đúng nhịp',g.tm):''}${bar('Gọn tiếng',g.clean)}</div></div><div><h3>Nên sửa gì trước</h3><ul class="fix">${fx.slice(0,6).map(f=>`<li class="${f[0]}"><b>${esc(f[1])}</b>${esc(f[2])}</li>`).join('')}</ul>${timed&&S.lat===null?'<p class="sm soft" style="margin-top:10px">Chưa cân độ trễ nên mình chỉ chấm độ đều, chưa kết luận sớm hay trễ. Bấm "Cân độ trễ" ở thanh micro, mất 10 giây.</p>':''}<div class="row" style="margin-top:14px">${wb?`<button class="pri" data-a="redo" data-b="${wb[0]}">Tập riêng ô ${+wb[0]+1} ở ${Math.round(R.bpm*.7)} BPM</button>`:''}<button data-a="go">Đánh lại</button>${full?'':'<button data-a="full">Trở lại cả bài</button>'}</div></div></div></div>`;
  say('');$('#rep').scrollIntoView({behavior:'smooth',block:'nearest'});
}
async function fromFile(file){
  const s=$('#recsay');s.textContent='Đang đọc file…';
  try{audio();const b=await ac.decodeAudioData(await file.arrayBuffer());if(b.duration>240){s.textContent='File dài quá 4 phút. Hãy cắt còn đoạn cần chấm.';return}
    const x=b.getChannelData(0),ev=await scan(x,b.sampleRate,q=>s.textContent='Đang nghe '+Math.round(q*100)+'%');
    const p=R.p,idx=p.notes.map((n,i)=>i).filter(i=>inSel(p.notes[i])),sp=60/R.bpm,ex=idx.map(i=>({t:p.notes[i].t*sp,ms:p.notes[i].ms}));
    s.textContent='Nghe được '+ev.length+' nốt.';report(grade(ex,ev,{free:true}),idx,{free:true});
  }catch{s.textContent='Không đọc được file này. Hãy thử mp3, m4a hoặc wav.'}
}

/* ---------- Luyện hợp âm ---------- */
function openChords(s){
  stop();const mk=i=>s.p[i][1].split(/[\s|]+/).filter(Boolean);
  R={ch:true,s,sec:0,list:mk(0),run:false,mode:M.on?'wait':'listen',kind:'song',id:s.id,mk,sty:(SS[s.id]||['ballad'])[0],loud:false};const q=SS[s.id]||[];R.bpm=q[1]||STY[R.sty].bpm;R.cb0=q[2]||0;
  const lk=links(s.t,s.a||'',s.g||'u');
  app.innerHTML=`<a class="btn back" href="#${s.back||'songs'}">${ic('back')}${s.back?'Phòng sáng tác':'Bài hát'}</a><div class="ttl"><h2>${esc(s.t)}</h2><p>${esc([s.o,s.a,s.y].filter(Boolean).join(', '))}${s.capo?'. Kẹp capo phím '+s.capo+' để khớp bản thu':''}</p></div>
  ${s.p.length>1?`<div class="seg" style="margin-bottom:12px">${s.p.map((x,i)=>`<button data-a="sec" data-i="${i}" class="${i?'':'on'}">${esc(x[0])}</button>`).join('')}</div>`:''}
  <div class="pgr" id="pgr"></div><div class="chs" id="chs"></div><p class="say" id="say" aria-live="polite"></p>
  <div class="card box demo"><h3>Nghe mình đàn mẫu</h3><div class="steps3"><button data-a="dm" data-k="ch">${ic('play')}<span>1. Từng hợp âm<small>Gảy từng dây rồi quạt</small></span></button><button data-a="dm" data-k="rh">${ic('play')}<span>2. Tay phải<small>Một hợp âm, chậm</small></span></button><button class="pri" data-a="dm" data-k="all">${ic('play')}<span>3. Đoạn êm<small>Cả ban, lặp tới khi bấm dừng</small></span></button><button class="hot" data-a="dm" data-k="big">${ic('play')}<span>4. Điệp khúc mạnh<small>Trống dồn, tay phải dày</small></span></button><button class="pri" data-a="dm" data-k="full">${ic('play')}<span>5. Cả bài<small>Êm, bung, rồi lại êm</small></span></button><button data-a="st">${ic('stop')}<span>Dừng</span></button></div>
  <div class="ctl" style="margin:14px 0 8px"><label for="sty">Điệu<select id="sty">${Object.entries(STY).map(([k,v])=>`<option value="${k}"${k===R.sty?' selected':''}>${v.t}</option>`).join('')}</select></label><div class="seg" role="group" aria-label="Độ mạnh"><button data-a="ld" data-v="0" class="on">Êm</button><button data-a="ld" data-v="1">Mạnh</button></div><label for="band" class="ck"><span><input type="checkbox" id="band"${L.band===false?'':' checked'}> Kèm trống và bass</span></label></div><div id="why"></div><div class="lg" id="pt"></div><p class="sm soft" style="margin-top:8px">${LGD}</p></div><div class="box">${micBar('')}</div>
  <div class="ctl"><div class="seg" role="group" aria-label="Chế độ">${[['listen','Nghe mẫu'],['wait','Kiểm từng hợp âm'],['tempo','Đệm theo nhịp']].map(m=>`<button data-a="mode" data-m="${m[0]}" class="${R.mode===m[0]?'on':''}">${m[1]}</button>`).join('')}</div><label for="bpm"><span>Tốc độ: <b id="bpmo">${R.bpm}</b> BPM</span><input type="range" id="bpm" min="40" max="200" value="${R.bpm}"></label><button data-a="tap">Gõ nhịp</button><button class="pri" id="go" data-a="go">${ic('play')}Bắt đầu</button><button data-a="ex">${ic('play')}Nghe mẫu</button></div>
  <div id="rep"></div>
  ${s.f?`<div class="card box"><h3>Cách chơi cho ra chất bài này</h3><p>${esc(s.f)}</p></div>`:''}
  ${s.a?`<div class="card box"><h3>Sheet và tab đầy đủ</h3><p class="sm soft" style="margin-bottom:10px">Ở đây chỉ có vòng hợp âm rút gọn${s.ck?', đã đối chiếu với trang nguồn':' theo bản chơi phổ biến'}. Bản có lời, tab và solo nằm ở các trang dưới. Tìm được tab chữ thì dán vào mục "Dán tab" để mình chấm.</p><div class="lks">${s.url?`<a class="btn pri" href="${esc(s.url)}" target="_blank" rel="noopener">Trang nguồn</a>`:''}${lk.map(l=>`<a class="btn" href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div></div>`:''}`;
  paintMic();paintPg();paintPat();
}
const LGD='↓ quạt xuống (đậm là mạnh), ↑ quạt lên, C chát 3 dây mảnh, × câm dây, P chặn tay, B dây bass, số là dây cần gảy, ô trống là để ngân.';
const GLY={D:'↓',d:'<em>↓</em>',U:'↑',x:'×','-':'','.':'','c':'C',b:'B',B:'B',A:'B',T:'B+C',m:'V',n:'VI'};
function gridHTML(id,loud){const st=STY[id],G=tk(st,loud),N=G.length,sub=N/st.b,ct=sub===4?['','e','&','a']:sub===3?['','và','a']:['','và'],pick=(x,f)=>G.map((_,i)=>{const r=i*x.length/N;return r%1?'':f(x[r])}),rows=[['Đếm',G.map((_,i)=>i%sub?ct[i%sub]:i/sub+1),'ct'],['Guitar',G.map(k=>GLY[k]??k),'gt'],['Hi-hat',pick(loud?st.H:st.h,c=>c==='.'?'':c==='o'?'○':'×'),''],['Snare',pick(loud?st.S:st.s,c=>c==='.'?'':c==='r'?'◦':'●'),''],['Kick',pick(loud?st.K:st.k,c=>c==='.'?'':'●'),''],['Bass',pick(loud&&st.BB||st.B,c=>/\d/.test(c)?c:''),'']];
  return rows.map(r=>`<div class="lr ${r[2]}"><b>${r[0]}</b><div style="grid-template-columns:repeat(${N},minmax(0,1fr))">${r[1].map((x,i)=>`<span data-i="${i}" class="${i%sub?'':'b'}">${x}</span>`).join('')}</div></div>`).join('')}
function paintPat(){const e=$('#pt');if(!e)return;e.innerHTML=gridHTML(R.sty,R.loud);app.querySelectorAll('[data-a=ld]').forEach(x=>x.classList.toggle('on',+x.dataset.v===+R.loud));const q=SS[R.s.id]||[],st=STY[R.sty],w=$('#why');if(w)w.innerHTML=`<p style="margin:4px 0 10px"><b>${st.t}</b>, ${st.n}. ${esc(R.loud?st.how[1]:st.how[0])} <a href="#y-${R.sty}">Học kỹ điệu này</a></p><p class="sm soft" style="margin-bottom:10px">${q[1]?`Tốc độ bản thu ${q[3]===2?(R.s.id==='lan-cuoi'?'khoảng 57 BPM (suy ra từ số 170 trên trang đo tempo)':q[1]+' BPM theo trang đo tempo'):'áng chừng '+q[1]+' BPM'}.`:`Chưa có tempo chắc chắn của bản thu, đang dùng tốc độ thường gặp của điệu. Mở bài gốc rồi bấm Gõ nhịp theo để khớp.`} Đây là bản đệm theo điệu, không chép lại phần guitar của ban nhạc.</p>`}
const curPt=(i,root=$('#pt'))=>root?.querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));
let taps=[];function tapN(){const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2200)taps=[];taps.push(n);if(taps.length>9)taps.shift();if(taps.length<4)return 0;return Math.round(60000*(taps.length-1)/(n-taps[0]))}
const cbOf=()=>{const B=STY[R.sty].b;return R.cb0&&B===4?R.cb0:B};
function paintPg(){if(!$('#pgr'))return;$('#pgr').innerHTML=R.list.map((c,i)=>`<div data-b="${i}" data-a="strum" data-c="${esc(c)}">${esc(c)}</div>`).join('');$('#chs').innerHTML=[...new Set(R.list)].map(c=>chBtn(c)).join('')}
const pg=(i,c,add)=>{const e=app.querySelector(`#pgr [data-b="${i}"]`);if(e)add?e.classList.add(c):e.className=c};
const curCh=i=>{app.querySelectorAll('#pgr .cur').forEach(e=>e.classList.remove('cur'));pg(i,'cur',1);app.querySelectorAll('#chs .ch').forEach(e=>e.classList.toggle('on',e.dataset.c===R.list[i]))};
function chSay(r,c){const t=[],h=chord(c);r.fix.slice(0,2).forEach(x=>t.push(x.f<0?`dây ${x.s} không thuộc hợp âm này nhưng vẫn kêu, hãy chặn hoặc đừng gảy tới`:x.g===0?`dây ${x.s} đang kêu như dây buông, cần bấm phím ${x.f}`:`dây ${x.s} nghe như phím ${x.g}, cần ${x.f?'phím '+x.f:'để buông'}`));r.str.filter(x=>!x.ok&&!r.fix.some(f=>f.s===x.s)).slice(0,2).forEach(x=>t.push(`dây ${x.s} bị câm, ${h.fr[x.s-1]?'bấm sát thanh phím và dựng ngón lên':'ngón bên cạnh đang chạm vào'}`));return t.join('; ')}
const snap=c=>{M.f.getFloatFrequencyData(M.db);return checkChord(M.db,ac.sampleRate,chord(c).fr)};
async function goCh(){
  audio();if(R.mode!=='listen'&&!M.on&&!(await micOn()))return;
  $('#rep').innerHTML='';app.querySelectorAll('#pgr div').forEach(e=>e.className='');R.run=true;$('#go').innerHTML=ic('stop')+'Dừng';const A=R.list,log=[];
  const fin=()=>{stop();repCh(log)},band=L.band!==false,cb=cbOf();
  if(R.mode==='wait'){let k=0,at=0,first=true;curCh(0);say('Gảy '+A[0]+' một lần, để ngân nửa giây.');
    R.f=o=>{if(ac.currentTime<(R.deaf||0)){at=0;return}if(o.on&&!at)at=ac.currentTime+.45;if(!at||ac.currentTime<at)return;at=0;const c=A[k],r=snap(c);if(first)log.push({c,r});
      if(r.ok){pg(k,'ok');first=true;k++;if(k===A.length)return fin();curCh(k);say(c+' sạch. Tiếp: '+A[k],'ok')}else{first=false;say(c+': '+(chSay(r,c)||'chưa đủ nốt, gảy lại chậm hơn')+'.','bad');app.querySelectorAll('#chs .ch.on svg').forEach(e=>e.outerHTML=diagram(chord(c),[...r.fix.map(x=>x.s),...r.str.filter(x=>!x.ok).map(x=>x.s)]))}};
    M.subs.add(R.f);return}
  const sp=60/R.bpm,S0=ac.currentTime+.25;
  if(R.mode==='listen'){const secs=app.querySelectorAll('[data-a=sec]'),tl=R.full?R.full.flatMap(([i,l])=>R.mk(i).map((c,k)=>({c,loud:!!l,sec:i,k}))):A.map((c,k)=>({c,k,sec:R.sec}));
    jam({tl,cb,id:R.sty,sp,t0:S0,loud:R.loud,lay:band?ALLL:{g:1},loop:!R.full,end:()=>{stop();say('Hết bài. Giờ tới lượt bạn đàn.','ok')},on:(c,s,nc)=>{const x=tl[c];if(R.full&&(x.sec!==R.sec||x.loud!==R.loud)){R.sec=x.sec;R.loud=x.loud;R.list=R.mk(x.sec);secs.forEach((e,j)=>e.classList.toggle('on',j===x.sec));paintPg();paintPat()}curPt(s);if(nc){curCh(x.k);say((R.full?R.s.p[x.sec][0]+(x.loud?' (mạnh)':' (êm)')+': ':'Đang đánh ')+x.c+', sắp tới '+tl[(c+1)%tl.length].c)}}});return}
  const base=S0+4*sp;for(let b=0;b<4;b++)click(S0+b*sp,b===0);
  let sch=0;const feed=()=>{while(base+sch*cb*sp<ac.currentTime+.6&&sch<A.length){for(let b=0;b<cb;b++)click(base+(sch*cb+b)*sp,b%STY[R.sty].b===0);sch++}};feed();
  let cur=-1,ck=-1;const tick=()=>{if(!R.run)return;feed();const x=(ac.currentTime-base)/sp/cb,i=Math.floor(x);if(i!==cur&&i<A.length){cur=i;if(i>=0)curCh(i)}
    if(R.mode==='tempo'){const j=Math.floor((ac.currentTime-base-Math.min(.45,cb*sp*.5)-(S.lat||.05))/sp/cb);if(j>ck&&j<A.length&&j>=0){ck=j;const r=snap(A[j]);log.push({c:A[j],r});pg(j,r.ok?'ok':'bad',1)}}
    if(R.mode==='tempo'&&x>=A.length+.05){fin();return}R.raf=requestAnimationFrame(tick)};tick();
}
const pickSec=i=>{R.sec=i;R.list=R.mk(i);app.querySelectorAll('[data-a=sec]').forEach((x,j)=>x.classList.toggle('on',j===i));paintPg()};
function demoCh(k){
  stop();R.full=null;
  if(k==='big'){const i=R.s.p.findIndex(x=>/Điệp khúc/.test(x[0]));if(i>=0&&i!==R.sec)pickSec(i);R.loud=true}else if(k==='all')R.loud=false;
  else if(k==='full'){const p=R.s.p,d=p.findIndex(x=>/Điệp khúc/.test(x[0]));R.full=R.s.fm||(p.length>1&&d>0?[...p.slice(0,d).flatMap((_,i)=>[[i,0],[i,0]]),[d,1],[d,1],[0,0],[d,1],[d,1]]:p.length>1?p.map((_,i)=>[i,i?1:0]).concat(p.map((_,i)=>[i,1])):[[0,0],[0,0],[0,1],[0,1],[0,0]]);pickSec(R.full[0][0]);R.loud=!!R.full[0][1]}
  paintPat();if(k==='all'||k==='big'||k==='full'){setMode('listen');return goCh()}
  stop();audio();$('#rep').innerHTML='';const tok=R.dtok={},T=(f,ms)=>{const id=setTimeout(()=>{if(R.dtok===tok)f()},ms);R.tos=(R.tos||[]).concat(id)},t0=ac.currentTime+.15;
  if(k==='rh'){const c=R.list[0],slow=Math.max(40,Math.round(R.bpm*.6)),sp=60/slow,B=STY[R.sty].b;curCh(0);say('Tay phải trên hợp âm '+c+', chậm còn '+slow+' BPM. Nhìn ô sáng và đếm theo.');R.run=true;for(let b=0;b<4*B;b++)click(t0+b*sp,b%B===0);jam({tl:[1,2,3,4].map(()=>({c})),cb:B,id:R.sty,sp,t0,loud:R.loud,lay:{g:1},loop:false,end:()=>{stop();say('')},on:(c,s)=>curPt(s)});return}
  let t=0;[...new Set(R.list)].forEach(c=>{const h=chord(c),L2=[6,5,4,3,2,1].filter(s=>h.fr[s-1]>=0),i=R.list.indexOf(c);T(()=>{curCh(i);say(c+': '+L2.map(s=>'dây '+s+(h.fr[s-1]?' phím '+h.fr[s-1]:' buông')).join(', '))},150+t*1000);L2.forEach((s,j)=>tone(TUNE[s-1]+h.fr[s-1],t0+t+j*.38,.38*(L2.length-j)+.2,.42));t+=L2.length*.38+.25;strum(c,t0+t,1.5);t+=1.9});T(()=>{say('');app.querySelectorAll('#chs .on,#pgr .cur').forEach(e=>e.classList.remove('on','cur'))},150+t*1000);
}
const setMode=m=>{R.mode=m;app.querySelectorAll('[data-a=mode]').forEach(x=>x.classList.toggle('on',x.dataset.m===m));hint()};
function repCh(log){
  if(!log.length)return;const ok=log.filter(x=>x.r.ok).length,sc=Math.round(100*log.reduce((s,x)=>s+(x.r.ok?1:x.r.cov*.6),0)/log.length),by={};log.forEach(x=>{if(!x.r.ok)(by[x.c]=by[x.c]||[]).push(x.r)});
  if(R.id)S.best[R.id]=Math.max(S.best[R.id]||0,sc);mark('song');
  $('#rep').innerHTML=`<div class="card"><div class="rep"><div><div class="big">${sc}</div><span class="sm soft">${ok} trên ${log.length} hợp âm sạch</span></div><div><h3>Nên sửa gì trước</h3><ul class="fix">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).slice(0,4).map(([c,l])=>`<li><b>${esc(c)}, ${l.length} lần</b>${esc(chSay(l[0],c)||'Chuyển chậm nên chưa đủ nốt khi vào phách 1. Tập đổi riêng hợp âm này 60 giây.')}.</li>`).join('')||'<li class="g"><b>Tất cả đều sạch</b>Tăng 5 đến 10 BPM rồi thử lại.</li>'}</ul><p class="sm soft" style="margin-top:10px">Nhận dạng từng dây trong hợp âm là ước lượng. Tiếng clean cho kết quả chuẩn nhất.</p></div></div></div>`;
}

/* ---------- Các trang ---------- */
const GT=`<svg class="gt" viewBox="0 0 1000 300" aria-hidden="true"><path d="M0 0" /><path d="M700 62C650 52 610 40 586 54c-16 10-4 30 18 36 22 5 30 14 30 30v60c0 16-8 26-28 32-20 7-26 24-10 34 26 16 70 0 110 4 60 6 110 26 170 18 62-8 92-58 92-116S944 46 890 36C826 24 760 74 700 62z" fill="#a51f13" transform="translate(6 10)"/><path d="M700 62C650 52 610 40 586 54c-16 10-4 30 18 36 22 5 30 14 30 30v60c0 16-8 26-28 32-20 7-26 24-10 34 26 16 70 0 110 4 60 6 110 26 170 18 62-8 92-58 92-116S944 46 890 36C826 24 760 74 700 62z" fill="#e23b2a"/><path d="M706 74c60 10 120-32 182-26 30 4 52 18 64 40-30-20-60-24-100-16-60 12-110 22-170 14-30-4-56-14-70-24 30-2 62 6 94 12z" fill="#f2705f"/><path d="M640 110c50 4 90-16 140-14 30 2 40 30 52 66 10 32 40 42 30 66-10 20-60 12-100 4-44-8-90-6-112-22-14-10-10-20-10-36z" fill="#f4f1e8"/><rect x="0" y="122" width="672" height="56" fill="#4b2a1c"/><rect x="0" y="122" width="672" height="6" fill="#6a3f2b"/>${[40,110,178,244,308,370,430,487,541,592,640].map(x=>`<rect x="${x}" y="122" width="3.5" height="56" fill="#d9d3c4"/>`).join('')}${[144,276,401,514].map(x=>`<circle cx="${x}" cy="150" r="6" fill="#e9e1cd"/>`).join('')}<circle cx="616" cy="138" r="5" fill="#e9e1cd"/><circle cx="616" cy="162" r="5" fill="#e9e1cd"/>${[692,748,800].map((x,i)=>`<rect x="${x}" y="116" width="20" height="68" rx="10" fill="#1c1c1c"/>${[0,1,2,3,4,5].map(k=>`<circle cx="${x+10}" cy="${126+k*9.6}" r="2.6" fill="#d8d8d8"/>`).join('')}`).join('')}<rect x="846" y="112" width="26" height="76" rx="4" fill="#cfd5d6"/><rect x="846" y="112" width="8" height="76" rx="4" fill="#f2f5f5"/>${[0,1,2,3,4,5].map(k=>`<line x1="0" x2="852" y1="${128+k*9}" y2="${126+k*9.6}" stroke="#f4f4ee" stroke-width="${1+k*.35}"/>`).join('')}${[[806,206],[838,222]].map(([x,y])=>`<circle cx="${x}" cy="${y+2}" r="11" fill="#b9b3a2"/><circle cx="${x}" cy="${y}" r="11" fill="#fffdf4"/><line x1="${x}" x2="${x+6}" y1="${y}" y2="${y-7}" stroke="#555" stroke-width="2"/>`).join('')}</svg>`;
const FOCUS={all:['Lộ trình',null],sty:['Điệu',[12]],nl:['Nhạc lý',[0,1,2,3,4,5,11]],elec:['Guitar điện',[10,7]],pent:['Ngũ cung',[6]],write:['Nhạc sĩ',[8]],sing:['Ca sĩ',[9]]};
const LB_=Object.fromEntries(LESSONS.map(l=>[l.id,l])),ORDER=PATH.flatMap(p=>p.l),stOf=id=>PATH.findIndex(p=>p.l.includes(id)),stDone=i=>PATH[i].l.filter(x=>S.done[x]).length;
const nextLesson=()=>LB_[ORDER.find(i=>!S.done[i])||ORDER[ORDER.length-1]],curSt=()=>stOf(nextLesson().id);
const weakTop=()=>Object.entries(S.weak).filter(([,w])=>w.n>=3&&w.e/w.n>=.25).sort((a,b)=>b[1].e/b[1].n-a[1].e/a[1].n).slice(0,12);
const P={
home(){
  const d=S.days[today()]||{},l=nextLesson(),c=curSt(),pt=PATH[c],by=(x,y)=>(S.best[x.id]||0)-(S.best[y.id]||0),ex=pt.x.map(i=>EX.find(e=>e.id===i)).filter(Boolean).sort(by)[0],sg=pt.s.map(i=>[...PD,...SONGS].find(e=>e.id===i)).sort(by)[0],w=weakTop(),n=Object.keys(S.done).filter(i=>LB_[i]).length;
  app.innerHTML=`<section class="hero"><div class="tx"><h2>Cắm đàn vào, mình nghe và sửa cho bạn</h2><p>${LESSONS.length} bài nhạc lý, ${EX.length} bài tập, ${SONGS.length} vòng hợp âm, phòng sáng tác và luyện hát.</p><a class="btn" href="#l-${l.id}">${n?'Học tiếp: '+esc(l.t):'Bắt đầu từ số 0'}</a></div>${GT}</section>
  <div class="card stg"><div><b>Chặng ${c+1} trên ${PATH.length}: ${esc(pt.t)}</b><span class="soft sm">${esc(pt.g)}</span></div><div class="pbar" role="img" aria-label="Tiến độ lộ trình">${PATH.map((p,i)=>`<i class="${i===c?'on':''}" style="--w:${Math.round(stDone(i)/p.l.length*100)}%"></i>`).join('')}</div></div>
  <div class="sec"><h3>Buổi tập hôm nay, khoảng 30 phút</h3></div><div class="steps">${[['tune','tuner','tune','Lên dây','3 phút'],['warm','p-'+ex.id,'mic',ex.t,'Khởi động, 7 phút'],['lesson','l-'+l.id,'book',l.t,'Nhạc lý, 10 phút'],['song',(PD.includes(sg)?'p-':'s-')+sg.id,'song',sg.t,(sg.a||'')+', 10 phút']].map(s=>`<a class="step${d[s[0]]?' done':''}" href="#${s[1]}">${ic(s[2])}<b>${esc(s[3])}</b><small>${d[s[0]]?'Xong hôm nay':esc(s[4])}</small></a>`).join('')}</div>
  <div class="two box"><div class="card"><h3>Chỗ tay hay sai</h3>${w.length?neck(w.map(([k,v])=>{const[s,f]=k.split('-').map(Number);return[s,f,undefined,v.e/v.n>.5?'bad':'']}),{cap:'Đỏ là sai hơn nửa số lần. Dữ liệu cộng dồn từ mọi lần chấm.'}):'<p class="soft">Sau vài lần được chấm, bản đồ các nốt hay sai của riêng bạn sẽ hiện ở đây, để biết nên tập đâu trước.</p>'}</div><div class="card"><h3>Tiến độ</h3><div class="nums"><div><b>${n}/${LESSONS.length}</b><span>bài nhạc lý</span></div><div><b>${Object.values(S.best).filter(x=>x>=80).length}</b><span>bài đạt từ 80 điểm</span></div><div><b>${Object.keys(S.days).length}</b><span>ngày đã tập</span></div></div></div></div>`;
},
theory(){
  const nx=nextLesson().id,it=x=>`<a href="#l-${x.id}" class="${S.done[x.id]?'done':x.id===nx?'next':''}"><svg class="pk" viewBox="0 0 34 38" aria-label="${S.done[x.id]?'Đã xong':''}">${PICK}</svg><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span></a>`,f=FOCUS[L.focus]?.[1],nm=i=>[...EX,...PD,...SONGS].find(e=>e.id===i);
  app.innerHTML=`<div class="ttl"><h2>Học từ số 0 tới bậc thầy</h2><p>${LESSONS.length} bài chia thành ${PATH.length} chặng, nhạc lý và guitar điện đi song song. Cứ theo thứ tự là không bị hổng.</p></div>
  <div class="ctl"><div class="seg" role="group" aria-label="Xem theo">${Object.entries(FOCUS).map(([k,v])=>`<button data-a="focus" data-v="${k}" class="${L.focus===k?'on':''}">${v[0]}</button>`).join('')}</div></div>`+(f?f.map(i=>{const l=LESSONS.filter(x=>x.lv===i);return`<section class="lv"><h3>${LEVELS[i]}<small>${l.filter(x=>S.done[x.id]).length}/${l.length} bài</small></h3><div class="ls">${l.map(it).join('')}</div></section>`}).join(''):PATH.map((p,i)=>`<details class="stage${stDone(i)===p.l.length?' full':''}"${i===curSt()?' open':''}><summary><span class="sn">${i+1}</span><span><b>${esc(p.t)}</b><small>${esc(p.g)}</small></span><span class="sm soft">${stDone(i)}/${p.l.length}</span></summary><div class="sb"><div class="ls">${p.l.map(x=>it(LB_[x])).join('')}</div><div class="two" style="margin-top:14px"><div><h4>Bài tập của chặng</h4><div class="lks">${p.x.map(k=>`<a class="btn" href="#p-${k}">${esc(nm(k).t)}${S.best[k]?' · '+S.best[k]:''}</a>`).join('')}</div></div><div><h4>Bài hát nên chơi</h4><div class="lks">${p.s.map(k=>`<a class="btn" href="#${PD.some(q=>q.id===k)?'p':'s'}-${k}">${esc(nm(k).t)}</a>`).join('')}</div></div></div><p class="ms"><b>Qua chặng khi:</b> ${esc(p.m)}</p></div></details>`).join(''));
},
lesson(id){
  const l=LB_[id];if(!l)return P.theory();const i=ORDER.indexOf(id),x=ALL.find(a=>a.id===l.x),nx=LB_[ORDER[i+1]],pv=LB_[ORDER[i-1]],si=stOf(id),ds=[].concat(l.d);
  app.innerHTML=`<a class="btn back" href="#theory">${ic('back')}Lộ trình</a><div class="ttl"><h2>${esc(l.t)}</h2><p>${esc(l.s)}. Chặng ${si+1}, bài ${PATH[si].l.indexOf(id)+1} trên ${PATH[si].l.length}</p></div><div class="card" id="demo">${ds.map((q,k)=>`<div class="dm" data-k="${k}">${demo(q)}</div>`).join('')}</div>
  <div class="card box"><ul class="pts">${l.b.map(b=>`<li><svg viewBox="0 0 34 38" aria-hidden="true">${PICK}</svg>${esc(b)}</li>`).join('')}</ul><div class="err"><b>Lỗi hay gặp.</b> ${esc(l.e)}</div></div>
  ${x?`<div class="card box row"><div style="flex:1 1 260px"><h3 style="margin-bottom:2px">Đánh thử: ${esc(x.t)}</h3><p class="sm soft">${esc(x.n)}</p></div><a class="btn pri" href="#p-${x.id}">${ic('mic')}Mở bài tập</a></div>`:''}
  ${l.go?`<div class="card box row"><div style="flex:1 1 260px"><h3 style="margin-bottom:2px">Áp vào bài thật</h3><p class="sm soft">Mở bài, chọn "5. Cả bài" để nghe êm rồi bung.</p></div><a class="btn pri" href="#s-${l.go}">Mở bài hát</a></div>`:''}
  ${l.tool?`<div class="card box row"><div style="flex:1 1 260px"><h3 style="margin-bottom:2px">${l.tool==='studio'?'Viết ngay trong Phòng sáng tác':l.tool==='styles'?'Thử ngay ở trang Điệu':'Tập ngay ở trang Luyện hát'}</h3><p class="sm soft">${l.tool==='studio'?'Ghép hợp âm, nghe thử, ghi lời và lưu ý tưởng.':l.tool==='styles'?'Gõ nhịp, trả lời ba câu, nhận gợi ý điệu.':'Đo quãng giọng và kiểm tra cao độ bằng micro.'}</p></div><a class="btn pri" href="#${l.tool}">Mở</a></div>`:''}
  <div class="card box" id="quiz"><h3>Kiểm tra nhanh</h3>${l.q.map((q,k)=>`<div class="q" data-k="${k}"><p>${esc(q[0])}</p><div class="row">${q[1].map((o,j)=>`<button data-a="ans" data-k="${k}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="row box"><button class="pri" data-a="fin" data-id="${l.id}">${S.done[l.id]?'Đã xong':'Đánh dấu đã học xong'}</button>${pv?`<a class="btn" href="#l-${pv.id}">Bài trước</a>`:''}${nx?`<a class="btn" href="#l-${nx.id}">Bài tiếp: ${esc(nx.t)}</a>`:''}</div>`;
  ds.forEach((q,k)=>{if(q.k==='ex'){const e=ALL.find(a=>a.id===q.id);drawScore($(`.dm[data-k="${k}"] .score`),e,0,Math.min(7,e.bars-1))}if(q.k==='amp')ampSet(AMPS.Clean,'neck')});
},
neck(){
  const o=N0;app.innerHTML=`<div class="ttl"><h2>Học theo phím</h2><p>Chọn giọng và âm giai để xem toàn bộ nốt trên cần. Chạm bất kỳ phím nào để nghe.</p></div>${micBar('')}
  <div class="ctl"><label for="nr">Nốt gốc<select id="nr">${NN.map(n=>`<option${n===o.r?' selected':''}>${n}</option>`).join('')}</select></label><label for="ns">Âm giai<select id="ns"><option value="">Tất cả nốt tự nhiên</option>${Object.entries(SCN).map(([k,v])=>`<option value="${k}"${k===o.s?' selected':''}>${v}</option>`).join('')}</select></label><label for="np">Vùng phím<select id="np">${[['0-15','Cả cần'],['0-4','0 đến 4'],['5-8','5 đến 8'],['7-10','7 đến 10'],['9-13','9 đến 13']].map(x=>`<option value="${x[0]}"${x[0]===o.p?' selected':''}>${x[1]}</option>`).join('')}</select></label><div class="seg" role="group" aria-label="Nhãn"><button data-a="lab" data-v="note" class="${o.l==='note'?'on':''}">Tên nốt</button><button data-a="lab" data-v="deg" class="${o.l==='deg'?'on':''}">Bậc</button></div><button data-a="scplay">${ic('play')}Nghe âm giai</button></div><div id="nb"></div>
  <div class="two box"><div class="card"><h3>Trò chơi: Tìm nốt</h3><div id="g1"></div></div><div class="card"><h3>Trò chơi: Nghe quãng</h3><div id="g2"></div></div></div>
  <div class="card box"><h3>Từ điển hợp âm</h3><div class="ctl"><label for="cr">Nốt gốc<select id="cr">${NN.map(n=>`<option>${n}</option>`).join('')}</select></label></div><div class="chs" id="cd"></div></div>`;
  paintMic();paintNeck();game1();game2();dict();
},
practice(){
  const g=[...new Set(EX.map(e=>e.g))];app.innerHTML=`<div class="ttl"><h2>Luyện và chấm</h2><p>Mình nghe từng nốt, so cao độ và nhịp, rồi nói rõ sai ở ô nào, dây nào và nên sửa ra sao.</p></div>${micBar(1)}${g.map(k=>`<section class="lv"><h3>${k}</h3><div class="ls">${EX.filter(e=>e.g===k).map(e=>`<a href="#p-${e.id}" class="${(S.best[e.id]||0)>=80?'done':''}"><svg class="pk" viewBox="0 0 34 38">${PICK}</svg><span><b>${esc(e.t)}</b><small>${LEVELS[e.lv]}, ${e.bpm} BPM${S.best[e.id]?', cao nhất '+S.best[e.id]:''}</small></span></a>`).join('')}</div></section>`).join('')}
  <div class="card"><h3>Để mình nghe chuẩn nhất</h3><ul class="pts"><li><svg viewBox="0 0 34 38">${PICK}</svg>Tốt nhất là cắm đàn qua audio interface rồi chọn nó ở thanh micro. Nếu không, để micro cách loa ampli 20 đến 30 cm.</li><li><svg viewBox="0 0 34 38">${PICK}</svg>Dùng tiếng clean, tắt reverb, delay và distortion khi chấm. Distortion làm hợp âm bị nhận sai.</li><li><svg viewBox="0 0 34 38">${PICK}</svg>Đeo tai nghe có dây khi đánh theo nhịp. Tai nghe Bluetooth trễ nhiều, cần cân độ trễ trước.</li></ul></div>`;paintMic();
},
songs(){
  const f=SF,im=Object.entries(S.imps).filter(([,x])=>x&&!x.del&&!x.w),lvt=l=>LEVELS[l];
  app.innerHTML=`<div class="ttl"><h2>Bài hát</h2><p>Bản phạm vi công cộng có đủ sheet và tab để chấm từng nốt. Bài còn bản quyền có vòng hợp âm để đệm, kèm đường dẫn tới sheet công khai.</p></div>
  <div class="ctl"><div class="seg" role="group" aria-label="Lọc">${[['all','Tất cả'],['me','Playlist của bạn'],['pd','Có sheet và tab'],['k','K-pop'],['u','US-UK'],['v','V-pop'],['im','Dán tab']].map(x=>`<button data-a="sf" data-v="${x[0]}" class="${f===x[0]?'on':''}">${x[1]}</button>`).join('')}</div></div>
  ${f==='all'||f==='im'?`<div class="card" style="margin-bottom:20px"><h3>Dán tab hoặc hợp âm của bất kỳ bài nào</h3><p class="sm soft" style="margin-bottom:10px">Mở một trang công khai, chép phần tab 6 dòng hoặc lời có hợp âm, dán vào đây. Mình biến nó thành bài tập chấm được. Chỉ mình bạn thấy. Tab chữ không ghi trường độ nên nhịp là phỏng đoán theo khoảng cách.</p><label for="it" class="sm">Tên bài</label><input type="text" id="it" placeholder="Ví dụ: riff mở đầu" maxlength="80"><label for="ix" class="sm" style="display:block;margin-top:8px">Tab hoặc hợp âm</label><textarea id="ix" spellcheck="false" placeholder="e|-----------------|&#10;B|-----------------|&#10;G|-----------------|&#10;D|-------2---4-----|&#10;A|-2-----2---2-----|&#10;E|-0---0-----------|">${esc(L.draft)}</textarea><div class="row" style="margin-top:10px"><button class="pri" data-a="imp">Tạo bài tập</button><span class="sm" id="isay" aria-live="polite"></span></div>${im.length?`<div class="sng box">${im.map(([k,x])=>`<div class="row"><a class="btn" style="flex:1" href="#i-${esc(k)}">${esc(x.t)}</a><button data-a="idel" data-id="${esc(k)}" aria-label="Xoá ${esc(x.t)}">Xoá</button></div>`).join('')}</div>`:''}</div>`:''}
  ${f==='all'||f==='pd'?`<div class="sec"><h3>Có đủ sheet và tab</h3><span class="sm soft">Giai điệu thuộc phạm vi công cộng</span></div><div class="sng">${PD.map(s=>`<a href="#p-${s.id}"><b>${esc(s.t)}</b><small>${esc(s.a)}</small><div class="v">${lvt(s.lv)}, ${s.bars} ô${S.best[s.id]?', cao nhất '+S.best[s.id]:''}</div></a>`).join('')}</div>`:''}
  ${[['me','Playlist của bạn',x=>x.me,m=>m[4]],...['k','u','v'].map(g=>[g,G_[g],x=>x.g===g,m=>m[0]===g])].filter(([g])=>f===g||f==='all'&&g!=='me').map(([g,ti,ok,mo])=>{const L=SONGS.filter(ok).sort((a,b)=>a.lv-b.lv);return`<div class="sec"><h3>${ti}</h3><span class="sm soft">${L.length} bài, từ dễ tới khó</span></div><div class="sng">${L.map(s=>`<a href="#s-${s.id}"><b>${esc(s.t)}</b><small>${esc(s.a)}</small><div class="v">${esc([...new Set(s.p[0][1].split(/[\s|]+/))].join(' '))}</div><small>${lvt(s.lv)}${s.capo?', capo '+s.capo:''}${S.best[s.id]?', cao nhất '+S.best[s.id]:''}</small></a>`).join('')}</div><div class="box">${MORE.filter(mo).map(m=>`<details class="more"><summary>${esc(m[1])} <span class="soft" style="font-weight:400">${esc(m[2])}, chưa có vòng, mở sheet công khai</span></summary><div class="lks">${(m[3]?[['Trang hợp âm',m[3]]]:[]).concat(links(m[1],m[2],m[0])).map(l=>`<a class="btn" href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div></details>`).join('')}</div>`}).join('')}`;
},
tuner(){
  const t=TN[tn];app.innerHTML=`<div class="ttl"><h2>Lên dây</h2><p>Gảy một dây, mình tự nhận ra đó là dây nào. Chạm vào dây để nghe tiếng chuẩn.</p></div>${micBar('')}<div class="ctl"><label for="tn">Kiểu lên dây<select id="tn">${TN.map((x,i)=>`<option value="${i}"${i===tn?' selected':''}>${x[0]}</option>`).join('')}</select></label></div>
  <div class="card tn"><div class="n" id="tnn">–</div><p id="tns" class="say">${M.on?'Gảy một dây':'Bật micro để bắt đầu'}</p><svg class="gauge" viewBox="0 0 500 90" aria-hidden="true"><rect x="10" y="40" width="480" height="14" rx="7" fill="var(--tint)"/><rect x="226" y="40" width="48" height="14" fill="var(--ok)"/>${[-50,-25,0,25,50].map(c=>`<text x="${250+c*4.6}" y="78" text-anchor="middle" font-size="14" fill="var(--soft)">${c>0?'+':''}${c}</text>`).join('')}<path id="nd" d="M0 8l11 -8h-22zM-3 4h6v56h-6z" transform="translate(250 0)" fill="var(--red)"/></svg>
  <div class="strs">${[6,5,4,3,2,1].map(s=>`<button data-a="ref" data-s="${s}" id="ts${s}">${nname(t[1][s-1])}<small>dây ${s}</small></button>`).join('')}</div></div>`;paintMic();
  let h=[],hold=0;const okS=new Set();const f=o=>{
    if(!$('#nd')){M.subs.delete(f);return}if(o.c<.93||o.rms<.004)return;h.push(o.m);if(h.length>6)h.shift();const m=median(h),T=TN[tn][1];let s=0;T.forEach((x,i)=>{if(Math.abs(x-m)<Math.abs(T[s]-m))s=i});
    const c=(m-T[s])*100,g=Math.abs(c)<5;$('#tnn').textContent=nname(T[s]);$('#tnn').classList.toggle('ok',g);$('#nd').setAttribute('transform',`translate(${250+Math.max(-50,Math.min(50,c))*4.6} 0)`);$('#nd').setAttribute('fill',g?'var(--ok)':'var(--red)');
    $('#tns').textContent=g?`Dây ${s+1} chuẩn`:Math.abs(c)>100?`Dây ${s+1} còn lệch xa, vặn ${c<0?'căng lên':'chùng xuống'}`:`Dây ${s+1} ${c<0?'thấp':'cao'} ${Math.abs(Math.round(c))} cent, vặn ${c<0?'căng lên':'chùng xuống'}`;
    app.querySelectorAll('.strs .on').forEach(e=>e.classList.remove('on'));$('#ts'+(s+1)).classList.add('on');hold=g?hold+1:0;if(hold>25&&!okS.has(s)){okS.add(s);$('#ts'+(s+1)).classList.add('ok');if(okS.size===6){$('#tns').textContent='Cả sáu dây đã chuẩn';mark('tune')}}};page=f;M.subs.add(f);
}};
let W=null,vo=null;const wNew=()=>({t:'',k:0,m:'major',sec:0,p:[['Đoạn 1',[]],['Tiền điệp khúc',[]],['Điệp khúc',[]],['Bridge',[]]],ly:['','','',''],id:null});
P.studio=()=>{
  W=W||(()=>{try{return JSON.parse(L.w)}catch{return null}})()||{...wNew(),p:[['Đoạn 1',['C','Am','F','Fm']],['Tiền điệp khúc',[]],['Điệp khúc',['F','G','Em','Am']],['Bridge',[]]]};
  const sv=Object.entries(S.imps).filter(([,x])=>x?.w&&!x.del);
  app.innerHTML=`<div class="ttl"><h2>Phòng sáng tác</h2><p>Ghép hợp âm cho từng phần, nghe thử, ghi lời ngay bên dưới. Mỗi ô là một ô nhịp.</p></div>
  <div class="ctl"><label for="wt" style="flex:1 1 200px">Tên bài<input type="text" id="wt" maxlength="80" placeholder="Bài chưa đặt tên" value="${esc(W.t)}"></label><label for="wk">Giọng<select id="wk">${KEYN.map((n,i)=>`<option value="${i}"${i===W.k?' selected':''}>${n}</option>`).join('')}</select></label><label for="wm">Điệu<select id="wm"><option value="major"${W.m==='major'?' selected':''}>Trưởng</option><option value="minor"${W.m==='minor'?' selected':''}>Thứ</option></select></label></div>
  <div class="seg" style="margin-bottom:12px" role="group" aria-label="Phần">${W.p.map((x,i)=>`<button data-a="wsec" data-i="${i}" class="${i===W.sec?'on':''}">${esc(x[0])}${x[1].length?' ('+x[1].length+')':''}</button>`).join('')}</div>
  <div class="card"><div class="pgr" id="wb"></div><div class="ctl" style="margin-bottom:10px"><label for="wst">Điệu<select id="wst">${Object.entries(STY).map(([k,v])=>`<option value="${k}"${k===(STY[L.wst]?L.wst:'ballad')?' selected':''}>${v.t}</option>`).join('')}</select></label></div><div class="row"><button class="pri" data-a="wplay">${ic('play')}Nghe phần này</button><button data-a="wbig">${ic('play')}Nghe tiếng mạnh</button><button data-a="st">${ic('stop')}Dừng</button><button data-a="wundo">Bỏ ô cuối</button><button data-a="wclr">Xoá phần này</button></div><p class="say" id="say" aria-live="polite"></p>
  <label for="wl" class="sm">Lời cho ${esc(W.p[W.sec][0].toLowerCase())}</label><textarea id="wl" class="ly" placeholder="Viết lời ở đây. Một ý, nhiều hình ảnh.">${esc(W.ly[W.sec])}</textarea></div>
  <div class="two box"><div class="card" id="wp"></div><div><div class="card"><h3>Vòng mồi theo cảm xúc</h3><div class="lks">${IDEAS.map((x,i)=>`<button data-a="widea" data-i="${i}">${x[0]}</button>`).join('')}</div><p class="sm soft" style="margin-top:10px">Chép vào phần đang mở, theo giọng bạn chọn. Hãy đổi ít nhất một hợp âm để thành của mình.</p></div><div class="card box" id="wn"></div></div></div>
  <div class="row box"><button class="pri" data-a="wsave">Lưu bài</button><button data-a="wopen">Lưu và luyện đệm bài này</button><button data-a="wnew">Bài mới</button><span id="wsay" class="sm" aria-live="polite"></span></div>
  ${sv.length?`<div class="sec"><h3>Bài của bạn</h3></div><div class="sng">${sv.sort((x,y)=>y[1].u-x[1].u).map(([k,x])=>`<div class="row"><button style="flex:1" data-a="wload" data-id="${esc(k)}">${esc(x.t)}</button><button data-a="wdel" data-id="${esc(k)}" aria-label="Xoá ${esc(x.t)}">Xoá</button></div>`).join('')}</div>`:''}`;
  paintW();
};
function keepW(){L.w=JSON.stringify(W);keepL()}
function paintW(){
  const A=W.p[W.sec][1],pal=palette(W.k,W.m);keepW();
  $('#wb').innerHTML=A.length?A.map((c,i)=>`<div data-b="${i}" data-a="strum" data-c="${esc(c)}">${esc(c)}</div>`).join(''):'<p class="soft" style="grid-column:1/-1">Chưa có ô nào. Chạm hợp âm bên dưới để thêm.</p>';
  $('#wp').innerHTML=pal.map(([t,l])=>`<h3>${t}</h3><div class="lks" style="margin-bottom:16px">${l.map(([c,r])=>`<button class="wc" data-a="wadd" data-c="${esc(c)}"><span>${esc(c)}<small>${esc(r)}</small></span></button>`).join('')}</div>`).join('');
  const l=A[A.length-1],f=A[0],tip=[],home=KEYN[W.k]+(W.m==='minor'?'m':''),n=A.length;
  if(!n)tip.push('Chọn vòng mồi hoặc bắt đầu bằng '+home+' để nghe như ở nhà.');
  else{if(n%4)tip.push(`Đang có ${n} ô. Câu 4 hoặc 8 ô dễ hát hơn; 6 ô tạo cảm giác hụt, hãy chỉ dùng khi cố ý.`);
    if(W.sec===1&&RT[/^[A-G][#b]?/.exec(l)[0]]!==mod(W.k+7,12))tip.push('Tiền điệp khúc nên kết ở '+keyCh(W.k,7,'')+' (V) để điệp khúc bung ra.');
    if(W.sec===2&&f&&W.p[0][1][0]===f)tip.push('Điệp khúc đang mở đầu bằng cùng hợp âm với đoạn 1. Thử bắt đầu bằng '+keyCh(W.k,W.m==='major'?5:8,'')+' để nghe khác hẳn.');
    if(W.sec===3&&W.p[2][1].includes(f))tip.push('Bridge nên bắt đầu bằng hợp âm chưa có ở điệp khúc.');
    if(l===home&&W.sec!==2)tip.push('Phần này đang kết ở nhà. Kết ở IV hoặc V thì người nghe muốn nghe tiếp.');
    if(!tip.length)tip.push('Ổn rồi. Giờ ngân thử giai điệu lên trên, giữ nốt hợp âm ở phách 1.')}
  const r=KEYN[W.k],sc=W.m==='major'?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  $('#wn').innerHTML=`<h3>Góp ý cho phần này</h3><ul class="pts">${tip.map(x=>`<li><svg viewBox="0 0 34 38" aria-hidden="true">${PICK}</svg>${esc(x)}</li>`).join('')}</ul><p class="sm soft" style="margin-top:12px">Nốt để viết giai điệu ở ${r} ${W.m==='major'?'trưởng':'thứ'}: ${sc.map(x=>KEYN[mod(W.k+x,12)]).join(' ')}</p>`;
}
function wPlay(big){const A=W.p[W.sec][1];if(!A.length){say('Phần này chưa có hợp âm.');return}stop();audio();const id=STY[L.wst]?L.wst:'ballad',B=STY[id].b,tl=A.concat(A).map(c=>({c}));R.run=true;jam({tl,cb:B,id,sp:60/STY[id].bpm,t0:ac.currentTime+.15,loud:!!big,lay:L.band!==false?ALLL:{g:1},loop:false,end:stop,on:(c,s,nc)=>{if(!nc)return;app.querySelectorAll('#wb .cur').forEach(e=>e.classList.remove('cur'));app.querySelector(`#wb [data-b="${c%A.length}"]`)?.classList.add('cur')}})}
function wSave(){const id=W.id||'w'+Date.now().toString(36);W.id=id;S.imps[id]={w:1,t:W.t||'Bài chưa đặt tên',x:JSON.stringify(W),u:Date.now()};keepW();save();return id}
P.voice=()=>{
  const v=L.vr;app.innerHTML=`<div class="ttl"><h2>Luyện hát</h2><p>Đo quãng giọng, tập hát đúng nốt và tìm tông hợp với mình.</p></div>${micBar('')}
  <div class="two"><div class="card"><h3>Quãng giọng của bạn</h3><div id="vr"></div></div><div class="card"><h3>Hát đúng nốt</h3><div id="vp"></div></div></div>
  <div class="card box"><h3>Khởi động năm nốt</h3><p class="soft" style="margin-bottom:10px">Ngân "ưm" hoặc rung môi theo đàn: Đô Rê Mi Fa Sol rồi về. Mỗi lượt cao thêm nửa cung. Dừng trước khi thấy căng cổ.</p><div class="row"><button class="pri" data-a="vwarm" data-g="48">${ic('play')}Giọng nam</button><button class="pri" data-a="vwarm" data-g="57">${ic('play')}Giọng nữ</button><button data-a="st">${ic('stop')}Dừng</button></div><p class="say" id="say" aria-live="polite"></p></div>
  <div class="card box"><h3>Tông nào hợp với bạn?</h3><p class="soft" style="margin-bottom:10px">Nhập nốt thấp nhất và cao nhất của bài theo bản gốc, mình gợi ý nên dời bao nhiêu.</p><div class="ctl"><label for="sl">Nốt thấp nhất<select id="sl">${Array.from({length:37},(_,i)=>i+43).map(m=>`<option value="${m}"${m===52?' selected':''}>${nfull(m)}</option>`).join('')}</select></label><label for="sh">Nốt cao nhất<select id="sh">${Array.from({length:37},(_,i)=>i+50).map(m=>`<option value="${m}"${m===69?' selected':''}>${nfull(m)}</option>`).join('')}</select></label></div><p id="vk" style="font-weight:700"></p></div>`;
  paintMic();vo={m:0,hist:[],lo:null,hi:null,rec:false,tgt:0,hold:0,ok:0,n:0};paintV();vKey();
  const f=o=>{if(!$('#vr')){M.subs.delete(f);return}if(ac.currentTime<(vo.deaf||0)){vo.hist=[];return}if(o.c<.9||o.rms<.006){vo.hist=[];return}
    const H=vo.hist;H.push(o.m);if(H.length>18)H.shift();const m=median(H),st=H.length===18&&Math.max(...H)-Math.min(...H)<1.1;
    if(vo.rec&&st){const q=Math.round(m);if(vo.lo===null||q<vo.lo){vo.lo=q;paintV()}if(vo.hi===null||q>vo.hi){vo.hi=q;paintV()}}
    if(vo.tgt){let d=m-vo.tgt;while(d>6)d-=12;while(d<-6)d+=12;const e=$('#vn');if(e){e.setAttribute('transform',`translate(${250+Math.max(-50,Math.min(50,d*25))*4.6} 0)`);e.setAttribute('fill',Math.abs(d)<.35?'var(--ok)':'var(--red)');$('#vs').textContent=Math.abs(d)<.35?'Đúng, giữ nguyên':d<0?'Hơi thấp, đẩy hơi đều hơn':'Hơi cao, thả lỏng cổ';vo.hold=Math.abs(d)<.35?vo.hold+1:0;if(vo.hold>45){vo.ok++;vo.hold=0;vo.tgt=0;mark('voice');paintV('Chuẩn! Bấm để lấy nốt khác.')}}}};
  page=f;M.subs.add(f);
};
function paintV(msg=''){
  const v=vo.rec?{lo:vo.lo,hi:vo.hi}:L.vr,e=$('#vr');if(!e)return;const near=v?.hi&&v.hi-v.lo>6?VTYPE.map(x=>[x[0],Math.abs(x[1]-v.lo)+Math.abs(x[2]-v.hi)]).sort((a,b)=>a[1]-b[1])[0][0]:'';
  e.innerHTML=`${v?.lo?`<p style="font-size:30px;font-weight:800">${nfull(v.lo)} tới ${nfull(v.hi)}</p><p class="soft sm">${v.hi-v.lo} nửa cung${near&&!vo.rec?', gần với '+near.toLowerCase()+' (ước lượng, chỉ để chọn tông)':''}. Tầm hát thoải mái khoảng ${nfull(v.lo+2)} tới ${nfull(v.hi-3)}.</p>`:`<p class="soft">${vo.rec?'Ngân "a" một nốt giữa, trượt xuống thấp nhất còn rõ tiếng, rồi lên cao nhất còn thoải mái. Giữ mỗi nốt nửa giây.':'Bật micro, rồi hát từ nốt thấp nhất lên cao nhất mà không gồng.'}</p>`}<div class="row" style="margin-top:12px"><button class="pri" data-a="vrec">${vo.rec?'Xong, lưu lại':v?.lo?'Đo lại':'Bắt đầu đo'}</button></div>`;
  const p=$('#vp');p.innerHTML=`${vo.tgt?`<p style="font-size:30px;font-weight:800">${nfull(vo.tgt)}</p><svg class="gauge" viewBox="0 0 500 66" aria-hidden="true"><rect x="10" y="40" width="480" height="14" rx="7" fill="var(--tint)"/><rect x="210" y="40" width="80" height="14" fill="var(--ok)"/><path id="vn" d="M0 8l11 -8h-22zM-3 4h6v56h-6z" transform="translate(250 0)" fill="var(--red)"/></svg><p class="say" id="vs">Nghe, tưởng tượng, rồi hát và giữ gần một giây</p>`:`<p class="soft">${msg||'Mình đánh một nốt trong tầm giọng của bạn. Bạn hát lại, kim về giữa là đúng. Khác quãng tám vẫn tính.'}</p>`}<div class="row" style="margin-top:12px"><button class="pri" data-a="vnote">${ic('play')}${vo.tgt?'Nghe lại nốt':'Cho mình một nốt'}</button>${vo.tgt?'<button data-a="vnext">Nốt khác</button>':''}<span class="soft sm">Đúng ${vo.ok} nốt</span></div>`;
}
function vKey(){const a=+$('#sl').value,b=+$('#sh').value,v=L.vr,e=$('#vk');if(!v){e.textContent='Hãy đo quãng giọng trước.';return}if(b<=a){e.textContent='Nốt cao nhất phải cao hơn nốt thấp nhất.';return}const f=fitKey(v.lo,v.hi,a,b);e.textContent=(f.s===0?'Giữ nguyên tông gốc là hợp.':`Nên ${f.s>0?'nâng':'hạ'} ${Math.abs(f.s)} nửa cung.`+(f.s>0?` Cách nhanh: kẹp capo cao thêm ${f.s} phím.`:' Cách nhanh: chọn hợp âm của giọng thấp hơn, hoặc giảm số phím capo nếu đang kẹp.'))+(f.over?' Bài này rộng hơn tầm giọng hiện tại, nên đổi vài nốt cao hoặc thấp.':'')}
const N0={r:'A',s:'pentm',p:'0-15',l:'note'};let SF='all',tn=0,page=null;
const TN=[['Chuẩn (E A D G B E)',TUNE],['Drop D',[64,59,55,50,45,38]],['Hạ nửa cung (Eb)',TUNE.map(x=>x-1)],['DADGAD',[62,57,55,50,45,38]]];
let steps={};
function demo(d){
  if(d.k==='pic')return PIC[d.id](GT);if(d.k==='amp')return ampHTML(d.pk);if(d.k==='flow')return flowHTML(d.list);if(d.k==='beat')return beatHTML(d.list);if(d.k==='sty')return syBlock(d);
  if(d.k==='keys')return`<div style="margin-bottom:6px">${pianoSVG(d.on,{ch:d.ch})}</div><div class="row"><button data-a="kp" data-ms="${Object.keys(d.on).map(Number).sort((x,y)=>x-y).map(k=>60+k)}" data-ch="${d.ch||''}">${ic('play')}Nghe</button><span class="sm soft">${esc(d.cap)}</span></div>`;
  if(d.k==='curve')return`<div class="cvs">${d.list.map((x,i)=>`<button data-a="cv" data-m="${x[1]}" data-c="${esc(JSON.stringify(x[2]))}"><b>${esc(x[0])}</b>${curveSVG(x[2])}<small>${esc(x[3]||'')}</small></button>`).join('')}</div><p class="sm soft" style="margin-top:8px">Đường đỏ là cao độ theo thời gian. Chạm để nghe.</p>`;
  if(d.k==='steps'){const id='s'+Object.keys(steps).length;steps[id]={l:d.list,i:0};return`<div class="stp" data-id="${id}">${stepHTML(id)}</div>`}
  if(d.k==='dots')return neck(d.dots.map(([s,f,l])=>[s,f,l,d.root&&d.root[0]===s&&d.root[1]===f?'root':'']),{cap:d.cap})+`<button data-a="dseq" data-ms="${d.dots.map(x=>TUNE[x[0]-1]+x[1])}" style="margin-top:10px">${ic('play')}Nghe lần lượt</button>`;
  if(d.k==='scale')return neck(scaleDots(d.root,d.sc,'deg',d.lo,d.hi),{cap:`${d.root} ${SCN[d.sc].toLowerCase()}. Số là bậc, vàng là nốt gốc.`})+`<div style="margin:12px 0">${pianoSVG(Object.fromEntries(SC[d.sc].map(k=>[mod(RT[d.root]+k,12),DEG[k]])))}</div><p class="sm soft" style="margin-bottom:8px">Cũng các nốt ấy trên phím piano, số là bậc.</p>`+`<button data-a="scplay" data-r="${d.root}" data-s="${d.sc}" style="margin-top:10px">${ic('play')}Nghe âm giai</button>`;
  if(d.k==='ch')return`<div class="chs">${d.list.map(c=>chBtn(c)).join('')}</div><p class="sm soft" style="margin-top:8px">Chạm để nghe. Số trong chấm là ngón tay, × là không gảy.</p>`;
  if(d.k==='prog')return d.list.map(x=>`<div class="row" style="margin-bottom:10px"><button data-a="prog" data-c="${esc(x[1])}">${ic('play')}${esc(x[0])}</button><b>${esc(x[1])}</b></div>`).join('')+`<div class="chs">${[...new Set(d.list.flatMap(x=>x[1].split(' ')))].slice(0,8).map(c=>chBtn(c)).join('')}</div>`;
  if(d.k==='rhy')return d.list.map((x,i)=>`<div class="row" style="margin-bottom:10px"><button data-a="rhy" data-d="${x[1]}" style="min-width:210px">${ic('play')}${esc(x[0])}</button><span style="display:flex;flex:1 1 200px;gap:3px;height:28px">${x[1].map(v=>`<i style="flex:${Math.abs(v)};border-radius:5px;${v<0?'border:2px dashed var(--line)':'background:var(--lead)'}"></i>`).join('')}</span></div>`).join('');
  if(d.k==='ex')return`<div class="score"></div><p class="sm soft">Trên là khuông nhạc, dưới là tab. Chạm từng nốt để nghe.</p>`;
  if(d.k==='circle'){const k=['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F'],m=['Am','Em','Bm','F#m','C#m','G#m','D#m','Bbm','Fm','Cm','Gm','Dm'],p=(i,r)=>{const a=(i*30-90)*Math.PI/180;return[200+r*Math.cos(a),200+r*Math.sin(a)]};
    return`<svg viewBox="0 0 400 400" style="display:block;width:100%;max-width:400px;margin:0 auto" role="img" aria-label="Vòng quãng năm">${k.map((c,i)=>{const[a,b]=p(i,160),[e,f]=p(i,100);return`<g data-a="strum" data-c="${c}" style="cursor:pointer"><circle cx="${a}" cy="${b}" r="32" fill="${[11,0,1].includes(i)?'var(--pick)':'var(--tint)'}"/><text x="${a}" y="${b+6}" text-anchor="middle" font-weight="800" font-size="18" fill="${[11,0,1].includes(i)?'#2b2000':'var(--ink)'}">${c}</text></g><g data-a="strum" data-c="${m[i]}" style="cursor:pointer"><circle cx="${e}" cy="${f}" r="23" fill="${[11,0,1].includes(i)?'var(--pick)':'var(--card)'}" stroke="var(--line)"/><text x="${e}" y="${f+5}" text-anchor="middle" font-weight="700" font-size="14" fill="${[11,0,1].includes(i)?'#2b2000':'var(--ink)'}">${m[i]}</text></g>`}).join('')}</svg><p class="sm soft" style="text-align:center">Cụm vàng là sáu hợp âm của giọng C trưởng. Chạm để nghe.</p>`}
  return'';
}
function stepHTML(id){const s=steps[id],[t,dots]=s.l[s.i];return`<p style="font-weight:800;font-size:18px;margin-bottom:8px">Bước ${s.i+1} trên ${s.l.length}: ${esc(t)}</p>${neck(dots.map((x,i)=>[...x,undefined,i===0?'root':'']))}<div class="row" style="margin-top:10px"><button data-a="stp" data-id="${id}" data-d="-1"${s.i?'':' disabled'}>Lùi</button><button class="pri" data-a="stp" data-id="${id}" data-d="0">${ic('play')}Nghe</button><button data-a="stp" data-id="${id}" data-d="1"${s.i<s.l.length-1?'':' disabled'}>Bước tiếp</button></div>`}
/* Ampli mô phỏng */
let AM=null,amv=[2,5,5,6,3],amk='neck';
function amp(){
  audio();if(AM)return AM;const f=(t,q)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=q;return b},A={in:ac.createGain(),pu:f('peaking',500),pl:f('lowpass',5000),hp:f('highpass',70),g:ac.createGain(),sh:ac.createWaveShaper(),b:f('lowshelf',180),m:f('peaking',750),t:f('highshelf',2400),cab:f('lowpass',5200),o:ac.createGain(),rv:ac.createConvolver(),rg:ac.createGain()};
  const c=new Float32Array(2048);for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*4);A.sh.curve=c;A.sh.oversample='4x';const n=ac.sampleRate*1.8|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.exp(-3.6*i/n)*.5}A.rv.buffer=ir;
  A.in.connect(A.pu).connect(A.pl).connect(A.hp).connect(A.g).connect(A.sh).connect(A.b).connect(A.m).connect(A.t).connect(A.cab).connect(A.o).connect(bus);A.o.connect(A.rv).connect(A.rg).connect(bus);return AM=A}
function ampSet(v,k){amv=v.slice();amk=k||amk;v.forEach((x,i)=>{const e=$('#kn'+i);if(e){e.value=x;$('#kv'+i).textContent=x;$('#kd'+i).style.setProperty('--r',x)}});if(ac)ampApply()}
function ampApply(){const A=amp(),[g,b,m,t,r]=amv,G=.18*2**(g*.62);A.g.gain.value=G;A.o.gain.value=.62/Math.max(.55,Math.tanh(G*1.2)*1.5);A.b.gain.value=(b-5)*2.6;A.m.gain.value=(m-5)*2.6;A.t.gain.value=(t-5)*2.6;A.rg.gain.value=r*r*.008;const p={neck:[320,5,2600],mid:[900,2,4200],bridge:[2600,8,9000]}[amk];A.pu.frequency.value=p[0];A.pu.gain.value=p[1];A.pl.frequency.value=p[2];A.hp.frequency.value=amk==='bridge'?190:amk==='mid'?110:70}
function paintNeck(){const[a,b]=N0.p.split('-').map(Number),e=$('#nb'),x=e.querySelector('.neck')?.scrollLeft||0;const d=N0.s?scaleDots(N0.r,N0.s,N0.l,a,b):scaleDots('C','major',N0.l,a,b);e.innerHTML=neck(d,{tap:true,cap:N0.s?`${N0.r} ${SCN[N0.s].toLowerCase()}: ${SC[N0.s].map(k=>{const n=NN[mod(RT[N0.r]+k,12)];return n+' ('+vname(n)+')'}).join(', ')}`:'Bảy nốt tự nhiên: C D E F G A B'});e.querySelector('.neck').scrollLeft=x}
function dict(){const r=$('#cr').value;$('#cd').innerHTML=['','m','7','maj7','m7','5'].map(q=>chBtn(r+q)).join('')}
const G1={ok:0,n:0,run:false};
function game1(msg='',c=''){const e=$('#g1');if(!e)return;if(!G1.run){e.innerHTML=`<p class="soft" style="margin-bottom:10px">Tìm đúng nốt được gọi tên. Chạm trên cần phía trên, hoặc bật micro rồi đánh thật trên đàn.</p><button class="pri" data-a="g1">Bắt đầu</button>`;return}
  e.innerHTML=`<p style="font-size:24px;font-weight:800">${NN[G1.k]} (${vname(NN[G1.k])}) trên dây ${G1.s}</p><p class="say ${c}">${msg}</p><p class="soft sm">Đúng ${G1.ok} trên ${G1.n}</p><button data-a="g1x" style="margin-top:10px">Dừng</button>`}
function g1new(){const p=G1.k+'-'+G1.s;do{G1.k=Math.floor(Math.random()*12);G1.s=1+Math.floor(Math.random()*6)}while(G1.k+'-'+G1.s===p)}
function g1try(m,s){if(!G1.run)return;G1.n++;const good=mod(Math.round(m),12)===G1.k&&(s===undefined||s===G1.s);if(good){G1.ok++;const o=NN[G1.k]+' dây '+G1.s;g1new();game1('Đúng, '+o,'ok')}else game1(mod(Math.round(m),12)===G1.k?'Đúng nốt nhưng khác dây':'Đó là '+nname(m),'bad')}
const QN={3:'3 thứ',4:'3 trưởng',5:'4 đúng',7:'5 đúng',10:'7 thứ',12:'Quãng tám'};const G2={ok:0,n:0};
function game2(msg='',c=''){const e=$('#g2');if(!e)return;e.innerHTML=`<p class="soft" style="margin-bottom:10px">Nghe hai nốt rồi chọn khoảng cách.</p><div class="row"><button class="pri" data-a="g2p">${ic('play')}${G2.q?'Nghe lại':'Nghe'}</button></div>${G2.q?`<div class="row" style="margin-top:10px">${Object.entries(QN).map(([k,v])=>`<button class="opt" data-a="g2a" data-v="${k}">${v}</button>`).join('')}</div>`:''}<p class="say ${c}">${msg}</p><p class="soft sm">Đúng ${G2.ok} trên ${G2.n}</p>`}
const g2play=()=>{audio();const t=ac.currentTime+.05;tone(G2.r,t,.7);tone(G2.r+G2.q,t+.75,1.2)};
function seq(ms,sp=.38){hush();audio();const t=ac.currentTime+.05;ms.forEach((m,i)=>tone(m,t+i*sp,sp*1.1))}

/* ---------- Điều hướng, sự kiện ---------- */
const NAV=[['home','home','Hôm nay'],['theory','book','Lộ trình'],['styles','drum','Điệu'],['neck','neck','Cần đàn'],['practice','mic','Luyện và chấm'],['songs','song','Bài hát'],['studio','pen','Sáng tác'],['voice','voice','Luyện hát'],['tuner','tune','Lên dây']];
function route(){
  stop();steps={};R={run:false,mode:'listen'};if(page){M.subs.delete(page);page=null}G1.run=false;
  const h=location.hash.slice(1)||'home',k=h[1]==='-'?h[0]:'',id=h.slice(2),tab=k==='l'?'theory':k==='y'?'styles':k==='p'?(PD.some(x=>x.id===id)?'songs':'practice'):k==='s'||k==='i'?'songs':k==='w'?'studio':P[h]&&h!=='lesson'&&h!=='sty'?h:'home';
  $('#nav').innerHTML=NAV.map(n=>`<a href="#${n[0]}" class="${n[0]===tab?'on':''}"${n[0]===tab?' aria-current="page"':''}>${ic(n[1])}${n[2]}</a>`).join('');const on=$('#nav .on');if(on)$('#nav').scrollLeft=on.offsetLeft-60;
  const im=k==='i'&&S.imps[id];
  if(k==='y'&&STY[id])P.sty(id);else if(k==='l')P.lesson(id);else if(k==='p'&&ALL.some(x=>x.id===id)){const p=ALL.find(x=>x.id===id),s=PD.includes(p);openPiece(p,{id,kind:s?'song':'ex',back:s?'songs':'practice'})}
  else if(k==='s'&&SONGS.some(x=>x.id===id))openChords(SONGS.find(x=>x.id===id));
  else if(im&&!im.del){const d=importText(im.x);if(d?.kind==='tab')openPiece({...d,t:im.t,n:'Bài bạn dán vào',bpm:70},{id:'i-'+id,kind:'song',back:'songs'});else if(d)openChords({id:'i-'+id,t:im.t,a:'',g:'u',p:[['Cả bài',d.list.join(' ')]]});else P.songs()}
  else if(k==='w'&&S.imps[id]?.w&&!S.imps[id].del){let d;try{d=JSON.parse(S.imps[id].x)}catch{}const p=(d?.p||[]).filter(x=>x[1].length);p.length?openChords({id:'w-'+id,t:S.imps[id].t,a:'',g:'u',back:'studio',p:p.map(x=>[x[0],x[1].join(' ')])}):P.studio()}
  else P[tab]();
  if(page===null&&tab==='neck'){page=o=>{if(o.ev)g1try(o.ev.m)};M.subs.add(page)}
}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const setB=v=>{R.bpm=Math.max(40,Math.min(200,v));const e=$('#bpm');if(e){e.value=R.bpm;$('#bpmo').textContent=R.bpm}};
/* ---------- Trang Điệu ---------- */
const YS={p:'C Am F G',loud:false,lay:{g:1,d:1,b:1},id:'ballad'},YQ={b:0,m:'4',c:'2',f:'em'},YV=['C Am F G','Am F C G','G D Em C','Am Dm E7 Am','Bb C Dm F','A7 D7 E7 A7'];
const syBlock=d=>{const st=STY[d.id];return`<div class="syb" data-s="${d.id}" data-l="${d.l||0}" data-p="${d.p||''}" data-b="${d.bpm||''}" data-y="${d.lay||''}"><div class="row" style="margin-bottom:10px"><button class="pri" data-a="sy">${ic('play')}Nghe mẫu</button><label class="ck" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" class="slow"> Chậm lại</label><b class="nc" style="font-size:22px;min-width:52px"></b><span><b>${st.t}${d.l?', bản mạnh':''}</b><br><span class="sm soft">${d.bpm||st.bpm} BPM, ${esc(d.p||'C Am F G')}</span></span></div><div class="lg">${gridHTML(d.id,!!d.l)}</div>${d.cap?`<p class="sm soft" style="margin-top:6px">${esc(d.cap)}</p>`:''}</div>`};
P.styles=()=>{
  app.innerHTML=`<div class="ttl"><h2>Điệu và thể loại</h2><p>Mỗi điệu có đàn mẫu cả ban, lưới tay phải, và bài hát để áp vào. Cùng một vòng hợp âm, đổi điệu là thành bài khác.</p></div>
  <div class="sng">${Object.entries(STY).map(([k,s])=>`<div class="syb card" data-s="${k}" data-l="${s.wall?1:0}"><b>${s.t}</b><small>${s.n}</small><p class="sm" style="margin:8px 0 12px">${esc(s.f)}</p><div class="row"><button data-a="sy">${ic('play')}Nghe mẫu</button><a class="btn pri" href="#y-${k}">Học</a></div></div>`).join('')}</div>
  <div class="card box"><h3>Bài này đánh điệu gì?</h3><p class="soft" style="margin-bottom:12px">Mở bài bạn thích ở chỗ khác, gõ theo tiếng chát của trống, rồi trả lời ba câu.</p><div class="ctl"><button class="pri" data-a="tap" style="min-width:150px">Gõ nhịp</button><label for="q1">Đếm mấy thì khớp<select id="q1" data-yq="m"><option value="4">1 2 3 4</option><option value="3">1 2 3</option></select></label><label for="q2">Mỗi phách chia<select id="q2" data-yq="c"><option value="2">2 hoặc 4 tiếng</option><option value="3">3 tiếng đung đưa</option></select></label><label for="q3">Bài làm bạn muốn<select id="q3" data-yq="f"><option value="em">Lắng nghe, buồn, mơ</option><option value="manh">Gật đầu, hét theo</option><option value="nhun">Nhún, nhảy</option></select></label></div><div id="yg"></div></div>`;
  $('#q1').value=YQ.m;$('#q2').value=YQ.c;$('#q3').value=YQ.f;paintGuess()};
function paintGuess(){const e=$('#yg');if(!e)return;const r=Object.entries(STY).filter(([,s])=>s.b===+YQ.m&&(YQ.m==='3'||!!s.tri===(YQ.c==='3'))).map(([k,s])=>{let d=0;if(YQ.b)d=Math.min(...[1,2,.5].map((m,i)=>{const b=YQ.b*m;return(b<s.lo?(s.lo-b)/s.lo:b>s.hi?(b-s.hi)/s.hi:0)*3+(i?.35:0)}));return[k,s,d+(s.md===YQ.f?0:1)]}).sort((a,b)=>a[2]-b[2]).slice(0,3);
  e.innerHTML=`<p style="margin-bottom:8px">${YQ.b?`Bạn gõ khoảng <b>${YQ.b} BPM</b>. `:''}Thử theo thứ tự này:</p><div class="lks">${r.map(x=>`<a class="btn" href="#y-${x[0]}">${x[1].t}</a>`).join('')}</div><p class="sm soft" style="margin-top:8px">Đây là gợi ý theo nhịp và tốc độ. Hãy bật bài gốc, đàn thử từng điệu và tin vào tai.</p>`}
P.sty=id=>{const s=STY[id];YS.id=id;YS.loud=false;R.bpm=s.bpm;const so=SONGS.filter(x=>SS[x.id]?.[0]===id);
  app.innerHTML=`<a class="btn back" href="#styles">${ic('back')}Điệu</a><div class="ttl"><h2>${s.t}</h2><p>${s.n}. ${esc(s.f)}</p></div>
  <div class="card"><div class="ctl"><button class="pri" id="yb" data-a="yp"></button><div class="seg" role="group" aria-label="Độ mạnh"><button data-a="yd" data-v="0">Êm</button><button data-a="yd" data-v="1">Mạnh</button></div><label for="yp">Vòng hợp âm<select id="yp">${YV.map(v=>`<option${v===YS.p?' selected':''}>${v}</option>`).join('')}</select></label><label for="bpm"><span>Tốc độ: <b id="bpmo">${s.bpm}</b> BPM</span><input type="range" id="bpm" min="40" max="200" value="${s.bpm}"></label></div>
  <div class="row" style="margin-bottom:12px"><b class="nc" id="yn" style="font-size:26px;min-width:64px"></b>${[['g','Guitar'],['d','Trống'],['b','Bass']].map(x=>`<label class="ck" style="display:inline-flex;gap:6px;align-items:center;min-height:44px"><input type="checkbox" data-yl="${x[0]}"${YS.lay[x[0]]?' checked':''}> ${x[1]}</label>`).join('')}</div><div class="lg" id="pt"></div><p class="sm soft" style="margin-top:8px">${LGD}</p></div>
  <div class="two box"><div class="card"><h3>Tay phải đánh sao</h3><ul class="pts">${[['Êm',s.how[0]],['Mạnh',s.how[1]]].map(x=>`<li><svg viewBox="0 0 34 38" aria-hidden="true">${PICK}</svg>${esc(x[1])}</li>`).join('')}</ul><p style="margin-top:12px"><b>Đếm:</b> ${s.c}</p><p style="margin-top:8px"><b>Nhận ra bằng:</b> ${esc(s.sig)}</p><p class="sm soft" style="margin-top:8px">Tốc độ thường gặp ${s.lo} tới ${s.hi} BPM.</p></div>
  <div class="card"><h3>Tập theo bốn bước</h3><ol class="ols"><li>Tắt Guitar, để lại Trống. Vỗ tay theo snare 8 ô.</li><li>Bật Guitar, kéo tốc độ về ${Math.max(40,Math.round(s.bpm*.6))}. Câm dây tay trái, chỉ quạt theo ô sáng.</li><li>Tắt Guitar. Bạn đánh thay trên một hợp âm, rồi cả vòng.</li><li>Tăng 5 BPM mỗi lần sạch hai lượt, tới ${s.bpm}.</li></ol><div class="err" style="margin-top:12px"><b>Lỗi hay gặp.</b> ${esc(s.err)}</div></div></div>
  <div class="card box"><h3>Áp vào bài hát</h3>${so.length?`<div class="lks">${so.map(x=>`<a class="btn" href="#s-${x.id}">${esc(x.t)}</a>`).join('')}</div>`:'<p class="soft">Chưa có bài nào gắn sẵn điệu này. Mở bài bất kỳ rồi đổi mục Điệu để thử.</p>'}</div>`;paintY()};
function paintY(){const e=$('#yb');if(!e)return;e.innerHTML=R.run?ic('stop')+'Dừng':ic('play')+'Nghe mẫu';app.querySelectorAll('[data-a=yd]').forEach(x=>x.classList.toggle('on',+x.dataset.v===+YS.loud));if(!R.run)$('#pt').innerHTML=gridHTML(YS.id,YS.loud)}
function yPlay(){stop();paintY();audio();R.run=true;paintY();const tl=YS.p.split(' ').map(c=>({c}));jam({tl,cb:STY[YS.id].b,id:YS.id,sp:60/R.bpm,t0:ac.currentTime+.15,loud:YS.loud,lay:YS.lay,on:(c,s,nc)=>{curPt(s);if(nc)$('#yn').textContent=tl[c].c}})}
const act={
  dm:b=>demoCh(b.dataset.k),
  st:()=>{stop();clearTimeout(R.wt);say('')},
  focus:b=>{L.focus=b.dataset.v;keepL();P.theory()},
  wsec:b=>{stop();W.sec=+b.dataset.i;P.studio()},wadd:b=>{const A=W.p[W.sec][1];if(!R.run){hush();strum(b.dataset.c)}if(A.length<32){A.push(b.dataset.c);paintW()}},
  wundo:()=>{W.p[W.sec][1].pop();paintW()},wclr:()=>{stop();W.p[W.sec][1]=[];paintW()},wplay:()=>wPlay(false),wbig:()=>wPlay(true),
  widea:b=>{const x=IDEAS[b.dataset.i];stop();W.m=x[1];$('#wm').value=x[1];W.p[W.sec][1]=ideaCh(W.k,x[2]);paintW();wPlay(false)},
  wsave:()=>{wSave();P.studio();$('#wsay').textContent='Đã lưu.'},wopen:()=>{if(!W.p.some(x=>x[1].length)){$('#wsay').textContent='Hãy thêm vài hợp âm trước.';return}location.hash='w-'+wSave()},
  wnew:()=>{stop();W=wNew();P.studio()},wload:b=>{stop();try{W={...JSON.parse(S.imps[b.dataset.id].x),id:b.dataset.id}}catch{}P.studio();scrollTo(0,0)},
  wdel:b=>{if(!b.dataset.y){b.dataset.y=1;b.textContent='Xoá thật?';return}const k=b.dataset.id;S.imps[k]={del:1,u:Date.now()};if(W.id===k)W.id=null;save();P.studio()},
  vrec:async()=>{if(vo.rec){vo.rec=false;if(vo.hi-vo.lo>2){L.vr={lo:vo.lo,hi:vo.hi};keepL();mark('voice')}paintV();vKey();return}if(!M.on&&!(await micOn()))return;vo.lo=vo.hi=null;vo.rec=true;vo.tgt=0;paintV()},
  vnote:async()=>{if(!M.on&&!(await micOn()))return;if(!vo.tgt){const v=L.vr||{lo:50,hi:66},a=v.lo+3,b=Math.max(a+3,v.hi-4);let q;do q=a+Math.floor(Math.random()*(b-a+1));while(q===vo.last);vo.last=vo.tgt=q;vo.hold=0;paintV()}hush();vo.deaf=ac.currentTime+1.5;tone(vo.tgt,0,1.2,.6)},
  vnext:()=>{vo.tgt=0;act.vnote()},
  vwarm:b=>{stop();audio();const g=+b.dataset.g,t0=ac.currentTime+.2,sp=.42;let t=0;for(let k=0;k<8;k++){strum(KEYN[mod(g+k,12)],t0+t,.9);t+=1;[0,2,4,5,7,5,4,2,0].forEach((x,i)=>{tone(g+k+x,t0+t,i===8?.8:.4,.55);t+=i===8?1:sp});const kk=k,at=t;R.tos=(R.tos||[]).concat(setTimeout(()=>say('Lượt '+(kk+1)+' trên 8, bắt đầu từ '+nfull(g+kk)),200+(at-5.4)*1000))}R.tos.push(setTimeout(()=>{say('Xong khởi động. Uống ngụm nước rồi hát bài nhẹ trước.');mark('voice')},t*1000+300))},
  ex:()=>{if(R.run&&R.mode==='wait'){hush();audio();const i=R.ch?+(app.querySelector('#pgr .cur')?.dataset.b??0):+(app.querySelector('.n.cur')?.dataset.n??0);R.deaf=ac.currentTime+1.9;if(R.ch)strum(R.list[i],0,1.4);else R.p.notes[i].ms.forEach(m=>tone(m,0,1.1));return}stop();setMode('listen');go()},
  micon:()=>micOn(),micoff:()=>micOff(),calib:()=>calib(),go:()=>go(),
  mode:b=>{stop();R.mode=b.dataset.m;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));hint()},
  redo:b=>{R.from=R.to=+b.dataset.b;R.bpm=Math.max(30,Math.round(R.bpm*.7));sel();go()},full:()=>{R.from=0;R.to=R.p.bars-1;sel()},
  note:b=>{const p=R.p||ALL.find(a=>a.id===[].concat(LB_[location.hash.slice(3)]?.d||[]).find(q=>q.k==='ex')?.id);if(p&&!R.run){audio();p.notes[+b.dataset.n].ms.forEach(m=>tone(m))}},
  dot:b=>{audio();tone(TUNE[b.dataset.s-1]+ +b.dataset.f);if(G1.run)g1try(TUNE[b.dataset.s-1]+ +b.dataset.f,+b.dataset.s)},tap:b=>act.dot(b),
  strum:b=>{if(R.run&&R.mode!=='wait')return;hush();audio();if(R.run)R.deaf=ac.currentTime+2.3;strum(b.dataset.c)},ref:b=>{hush();audio();tone(TN[tn][1][b.dataset.s-1],0,2.2,.7)},
  dseq:b=>seq(b.dataset.ms.split(',').map(Number)),
  key:b=>{hush();tone(+b.dataset.m,0,1.4,.5)},kp:b=>{const m=b.dataset.ms.split(',').map(Number);seq(m,.34);if(b.dataset.ch){const t=ac.currentTime+.1+m.length*.34;m.forEach(x=>tone(x,t,1.6,.34))}},
  cv:b=>{hush();audio();const p=curvePts(JSON.parse(b.dataset.c)),m=+b.dataset.m,t=ac.currentTime+.05,D=1.9,N=240,c=new Float32Array(N);for(let i=0;i<N;i++){const u=i/(N-1);let k=p.findIndex(q=>q[0]>=u);if(k<1)k=1;const[a0,v0]=p[k-1],[a1,v1]=p[k];c[i]=2**((v0+(v1-v0)*Math.max(0,Math.min(1,(u-a0)/(a1-a0||1))))/12)}tone(m,t,D,.6);const s=[...nodes].pop();s.playbackRate.setValueCurveAtTime(c,t,D)},
  stp:b=>{const s=steps[b.dataset.id];s.i=Math.max(0,Math.min(s.l.length-1,s.i+ +b.dataset.d));const e=b.closest('.stp');e.innerHTML=stepHTML(b.dataset.id);const m=s.l[s.i][1].map(x=>TUNE[x[0]-1]+x[1]);seq(m,.3);const t=ac.currentTime+.1+m.length*.3;if(new Set(s.l[s.i][1].map(x=>x[0])).size===m.length)m.forEach(x=>tone(x,t,1.4,.3))},
  beat:b=>{hush();audio();const v=b.dataset.b.split(',').map(Number),u=+b.dataset.u*.62,t0=ac.currentTime+.1;const el=b.parentNode.querySelectorAll('i');for(let r=0;r<3;r++)v.forEach((x,i)=>{const t=t0+(r*v.length+i)*u;x===3?kick(t):noise(t,.06,x===2?1800:5200,x===2?.35:.16);setTimeout(()=>{el.forEach((e,j)=>e.classList.toggle('on',j===i))},(t-ac.currentTime)*1000)});setTimeout(()=>el.forEach(e=>e.classList.remove('on')),(3*v.length*u+.2)*1000)},
  pmt:b=>{hush();audio();const t=ac.currentTime+.05;for(let i=0;i<8;i++)[40,47].forEach(m=>tone(m,t+i*.22,b.dataset.v==='p'?.06:i===7?1.4:.2,.4,drive))},
  amps:b=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));ampSet(AMPS[b.dataset.v]);act.ampp({dataset:{v:'ch'}})},
  ampk:b=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));ampSet(amv,b.dataset.v);act.ampp({dataset:{v:'so'}})},
  ampp:b=>{hush();const A=amp();ampApply();const t=ac.currentTime+.05,v=b.dataset.v,n=(m,q,d,g)=>tone(m,t+q,d,g,A.in);if(v==='ch')[[45,52,57,60,64],[41,48,53,57,60,65]].forEach((c,k)=>c.forEach((m,i)=>n(m,k*1.3+i*.02,1.25,.16)));else if(v==='pw')[[40,0,.1],[40,.2,.1],[[43,50,55],.4,.5],[40,1,.1],[40,1.2,.1],[[45,52,57],1.4,.5],[[40,47,52],2,1.3]].forEach(([m,q,d])=>[].concat(m).forEach(x=>n(x,q,d,.24)));else[[69,0,.3],[72,.3,.3],[74,.6,.5],[72,1.1,.2],[69,1.3,.3],[67,1.6,.3],[69,1.9,1.4]].forEach(([m,q,d])=>n(m,q,d,.42))},
  scplay:b=>{const r=b.dataset.r||(N0.s?N0.r:'C'),s=b.dataset.s||N0.s||'major',k=45+mod(RT[r]-9,12),u=[...SC[s],12].map(x=>x+k);seq([...u,...u.slice(0,-1).reverse()],.3)},
  prog:b=>{hush();audio();const t=ac.currentTime+.05;b.dataset.c.split(' ').forEach((c,i)=>{for(let k=0;k<2;k++)strum(c,t+i*1.3+k*.65,.64)})},
  rhy:b=>{hush();audio();let t=ac.currentTime+.1;const s=t;for(let i=0;i<4;i++)click(s+i*.75,!i);b.dataset.d.split(',').forEach(v=>{if(v>0)tone(60,t,v*.7);t+=Math.abs(v)*.75})},
  ans:b=>{const l=LESSONS.find(x=>location.hash==='#l-'+x.id),q=l.q[b.dataset.k],e=b.closest('.q');if(e.dataset.d)return;e.dataset.d=1;const bs=e.querySelectorAll('button');bs[q[2]].classList.add('r');if(+b.dataset.j!==q[2])b.classList.add('w');else e.dataset.ok=1;const p=document.createElement('p');p.className='ex';p.textContent=q[3];e.append(p);if(document.querySelectorAll('.q[data-ok]').length===l.q.length&&!S.done[l.id]){S.done[l.id]=today();mark('lesson');const f=app.querySelector('[data-a=fin]');if(f)f.textContent='Đã xong'}},
  fin:b=>{S.done[b.dataset.id]=S.done[b.dataset.id]||today();mark('lesson');b.textContent='Đã xong'},
  lab:b=>{N0.l=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));paintNeck()},
  g1:()=>{Object.assign(G1,{ok:0,n:0,run:true});g1new();game1()},g1x:()=>{G1.run=false;game1()},
  g2p:()=>{if(!G2.q){const k=Object.keys(QN);G2.q=+k[Math.floor(Math.random()*k.length)];G2.r=45+Math.floor(Math.random()*12);game2()}g2play()},
  g2a:b=>{const a=G2.q;G2.n++;const ok=+b.dataset.v===a;if(ok)G2.ok++;G2.q=0;game2(ok?'Đúng: '+QN[a]:'Chưa đúng, đó là '+QN[a]+' ('+a+' nửa cung)',ok?'ok':'bad')},
  ld:b=>{const r=R.run&&!R.full;stop();R.full=null;R.loud=b.dataset.v==='1';paintPat();if(r&&R.mode==='listen')goCh()},
  tap:b=>{if(R.run)stop();const v=tapN();b.textContent=v?'Gõ nhịp: '+v:'Gõ tiếp...';if(v&&$('#bpm'))setB(v);if(v&&$('#yg')){YQ.b=v;paintGuess()}},
  sy:b=>{const e=b.closest('.syb'),on=e.dataset.on&&R.run;stop();app.querySelectorAll('.syb').forEach(x=>{delete x.dataset.on;const y=x.querySelector('[data-a=sy]');if(y)y.innerHTML=ic('play')+'Nghe mẫu';curPt(-1,x)});if(on)return;e.dataset.on=1;b.innerHTML=ic('stop')+'Dừng';
    const id=e.dataset.s,lo=e.dataset.l==='1',tl=(e.dataset.p||'C Am F G').split(' ').map(c=>({c})),sl=e.querySelector('.slow')?.checked?.65:1;audio();R.run=true;jam({tl,cb:STY[id].b,id,sp:60/((+e.dataset.b||STY[id].bpm)*sl),t0:ac.currentTime+.15,loud:lo,lay:e.dataset.y?Object.fromEntries([...e.dataset.y].map(x=>[x,1])):ALLL,on:(c,s,nc)=>{curPt(s,e);if(nc){const q=e.querySelector('.nc');if(q)q.textContent=tl[c].c}}})},
  yd:b=>{const r=R.run;stop();YS.loud=b.dataset.v==='1';paintY();if(r)yPlay()},yp:()=>{if(R.run)stop(),paintY();else yPlay()},
  sec:b=>{stop();R.full=null;R.sec=+b.dataset.i;R.list=R.mk(R.sec);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));paintPg();$('#rep').innerHTML='';say('')},
  sf:b=>{SF=b.dataset.v;P.songs()},
  imp:()=>{const x=$('#ix').value,d=importText(x),e=$('#isay');if(x.length>12000){e.textContent='Đoạn này dài quá, hãy dán từng phần.';return}if(!d){e.textContent='Chưa nhận ra tab hay hợp âm. Tab cần đủ 6 dòng liền nhau.';return}const id='b'+Date.now().toString(36);S.imps[id]={t:$('#it').value.trim()||'Bài chưa đặt tên',x,u:Date.now()};L.draft='';keepL();save();location.hash='i-'+id},
  idel:b=>{const k=b.dataset.id;if(!b.dataset.y){b.dataset.y=1;b.textContent='Xoá thật?';return}S.imps[k]={del:1,u:Date.now()};save();P.songs()}
};
const sel=()=>{const a=$('#bf'),b=$('#bt');if(a){a.value=R.from;b.value=R.to}$('#bpm').value=R.bpm;$('#bpmo').textContent=R.bpm;$('#rep').innerHTML='';redraw();nextDot(firstNote())};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a]?.(b)});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.kn){amv[+t.dataset.kn]=+t.value;ampSet(amv);$('[data-a=amps].on')?.classList.remove('on')}else if(t.id==='bpm'){if(R.run)stop();R.bpm=+t.value;if($('#yb'))paintY();$('#bpmo').textContent=t.value}else if(t.id==='vol'){L.vol=+t.value;keepL();if(bus)bus.gain.value=L.vol}else if(t.id==='ix'){L.draft=t.value;keepL()}else if(t.id==='wt'){W.t=t.value;keepW()}else if(t.id==='wl'){W.ly[W.sec]=t.value;keepW()}});
document.addEventListener('change',e=>{const t=e.target,v=t.value;
  if(t.id==='bf'||t.id==='bt'){stop();R[t.id==='bf'?'from':'to']=+v;if(R.from>R.to){if(t.id==='bf')R.to=R.from;else R.from=R.to}sel()}
  else if(t.id==='nr'){N0.r=v;paintNeck()}else if(t.id==='ns'){N0.s=v;paintNeck()}else if(t.id==='np'){N0.p=v;paintNeck()}else if(t.id==='cr')dict();else if(t.id==='sl'||t.id==='sh')vKey();else if(t.id==='wm'){W.m=v;paintW()}else if(t.id==='wk'){const d=+v-W.k;W.p.forEach(x=>x[1]=x[1].map(c=>{const m=/^([A-G][#b]?)(.*)$/.exec(c);return KEYN[mod(RT[m[1]]+d,12)]+m[2]}));W.k=+v;stop();paintW()}
  else if(t.id==='tn'){tn=+v;M.subs.delete(page);P.tuner()}else if(t.id==='tone'){L.tone=v;keepL()}
  else if(t.id==='dev'){L.dev=v;keepL();micOff();micOn()}else if(t.id==='sty'){stop();R.sty=v;if(!(SS[R.s?.id]||[])[1]||v!==SS[R.s.id][0])setB(STY[v].bpm);else setB(SS[R.s.id][1]);paintPat()}else if(t.id==='wst'){stop();L.wst=v;keepL()}else if(t.id==='yp'){stop();YS.p=v}else if(t.dataset.yl){YS.lay[t.dataset.yl]=t.checked?1:0;if(R.run){stop();yPlay()}}else if(t.dataset.yq){YQ[t.dataset.yq]=v;paintGuess()}else if(t.id==='band'){L.band=t.checked;keepL();if(R.run&&R.mode==='listen')stop()}else if(t.id==='rec'&&t.files[0])fromFile(t.files[0])});
let rw=innerWidth;const ro=new ResizeObserver(()=>{if(innerWidth!==rw&&!R.run){rw=innerWidth;redraw()}});ro.observe(document.body);
$('#tone').value=L.tone;$('#vol').value=L.vol;streak();route();
document.fonts?.ready.then(()=>{if(!R.run&&R.p&&!$('#rep')?.innerHTML)redraw()});
}
