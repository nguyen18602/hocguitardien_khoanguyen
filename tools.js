/* Phòng sáng tác và Luyện hát. Dùng chung audio.js, songs.js; app.js gọi qua TOOLS */
const ROM={major:['I','ii','iii','IV','V','vi'],minor:['i','bIII','iv','v','bVI','bVII']};
const KEYN=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const keyCh=(k,o,q)=>KEYN[mod(k+o,12)]+q;
/* Bảng hợp âm của một giọng: [tên, số La Mã, nhóm] */
function palette(k,mode){
  const P=mode==='major'?[[0,'','I'],[2,'m','ii'],[4,'m','iii'],[5,'','IV'],[7,'','V'],[9,'m','vi']]:[[0,'m','i'],[3,'','bIII'],[5,'m','iv'],[7,'m','v'],[8,'','bVI'],[10,'','bVII']];
  const X=mode==='major'?[[5,'m','iv mượn'],[10,'','bVII mượn'],[8,'','bVI mượn'],[4,'7','V7 về vi'],[9,'7','V7 về ii'],[2,'7','V7 về V']]:[[7,'7','V7 kéo về i'],[5,'','IV màu Dorian'],[0,'7','V7 về iv'],[1,'','bII Napoli'],[0,'','I trưởng, kết sáng']];
  const S=mode==='major'?[[0,'maj7','Imaj7'],[5,'maj7','IVmaj7'],[2,'m7','ii7'],[9,'m7','vi7'],[7,'7','V7']]:[[0,'m7','i7'],[3,'maj7','bIIImaj7'],[8,'maj7','bVImaj7'],[5,'m7','iv7']];
  return[['Trong giọng',P],['Màu lạ, dùng ít',X],['Hợp âm bảy, mơ màng',S]].map(([t,l])=>[t,l.map(([o,q,r])=>[keyCh(k,o,q),r])]);
}
const IDEAS=[['Ballad ấm mà tiếc','major',['0','9m','5','5m']],['Hoài niệm','major',['5','7','4m','9m']],['Pop quốc tế','major',['0','7','9m','5']],['Indie có cú rẽ','major',['0','4','9m','5m']],['Hùng tráng','minor',['0m','8','3','10']],['Quyết liệt','minor',['0m','10','8','77']],['Mơ màng','major',['0maj7','5maj7','0maj7','5maj7']],['Buồn mà trôi','minor',['0m','5m','10','3']]];
const ideaCh=(k,a)=>a.map(x=>x==='77'?keyCh(k,7,'7'):(m=>keyCh(k,+m[1],m[2]))(/^(\d+)(.*)$/.exec(x)));
/* Từ nốt thấp nhất và cao nhất của người hát, gợi ý dời tông một bài có biên [lo,hi] */
const fitKey=(lo,hi,a,b)=>{let best=null;for(let s=-11;s<=11;s++){const over=Math.max(0,b+s-(hi-2))+Math.max(0,lo+1-(a+s)),c=over*10+Math.abs(s);if(!best||c<best.c)best={s,c,over}}return best};
const VTYPE=[['Nam trầm',40,64],['Nam trung',45,67],['Nam cao',48,72],['Nữ trầm',53,77],['Nữ trung',57,81],['Nữ cao',60,84]];
if(typeof module!=='undefined')module.exports={palette,ideaCh,fitKey};
