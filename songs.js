/* Bài tập + bài công cộng viết bằng: nốt[:trường độ]. Nốt = tên+quãng tám (E4) hoặc dây-phím (1-5). r = lặng. [a b] = cùng lúc */
const SC={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],pentm:[0,3,5,7,10],pentM:[0,2,4,7,9],blues:[0,3,5,6,7,10],dorian:[0,2,3,5,7,9,10],phryg:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],harm:[0,2,3,5,7,8,11]};
const SCN={major:'Trưởng',minor:'Thứ tự nhiên',pentm:'Ngũ cung thứ',pentM:'Ngũ cung trưởng',blues:'Blues',dorian:'Dorian',phryg:'Phrygian',lydian:'Lydian',mixo:'Mixolydian',harm:'Thứ hòa thanh'};
const spider=(()=>{const o=[];for(let s=6;s>=1;s--)for(let f=1;f<=4;f++)o.push(s+'-'+f+':.5');return o.join(' ')})();
const upDown=a=>{const l=a.split(' ');return[...l,...l.slice(0,-1).reverse()]};
const run=(a,d)=>{const l=upDown(a);const u=(l.length-1)*d%4;return l.map((x,i)=>x+':'+(i===l.length-1?4-u:d)).join(' ')};
const arp=(...c)=>c.map(x=>x.split(' ').map(n=>n+':.5').join(' ')).join(' ');
const EX=[
{id:'day-buong',g:'Khởi động',lv:0,t:'Sáu dây buông',n:'Gảy từng dây, để tiếng ngân đủ phách',bpm:60,ts:4,s:'6-0:1 5-0 4-0 3-0 2-0 1-0 2-0 3-0 4-0 5-0 6-0:2'},
{id:'nhen',g:'Khởi động',lv:0,t:'Nhện bò 1-2-3-4',n:'Mỗi ngón một phím, giữ ngón sát dây',bpm:60,ts:4,s:spider},
{id:'pick-deu',g:'Khởi động',lv:0,t:'Pick xuống lên đều tay',n:'Một nốt, bốn kiểu trường độ',bpm:70,ts:4,s:'3-5:1 3-5 3-5 3-5 3-5:.5 3-5 3-5 3-5 3-5 3-5 3-5 3-5 3-5:1.5 3-5:.5 3-5:1 3-5 3-5:2 3-5:2'},
{id:'c-mo',g:'Âm giai',lv:0,t:'C trưởng ở thế mở',n:'Từ C dây 5 lên C dây 2 rồi về',bpm:70,ts:4,s:run('5-3 4-0 4-2 4-3 3-0 3-2 2-0 2-1',1)},
{id:'goc-day-65',g:'Cần đàn',lv:1,t:'Nốt gốc trên dây 6 và 5',n:'Đọc to tên nốt khi đánh',bpm:60,ts:4,s:'6-0:1 6-1 6-3 6-5 6-7 6-8 6-10:2 5-0:1 5-2 5-3 5-5 5-7 5-8 5-10:2'},
{id:'rai-hop-am',g:'Hợp âm',lv:1,t:'Rải Am, C, G, Em',n:'Giữ nguyên thế bấm, để các dây ngân chồng nhau',bpm:60,ts:4,s:arp('5-0 4-2 3-2 2-1 1-0 2-1 3-2 4-2','5-3 4-2 3-0 2-1 1-0 2-1 3-0 4-2','6-3 4-0 3-0 2-0 1-3 2-0 3-0 4-0','6-0 4-2 3-0 2-0 1-0 2-0 3-0 4-2')},
{id:'riff-power',g:'Riff',lv:1,t:'Riff power chord ở E',n:'Nốt E thấp chặn tay, power chord để vang',bpm:80,ts:4,s:'6-0:.5 6-0 [6-3 5-5]:1 6-0:.5 6-0 [6-5 5-7]:1 6-0:.5 6-0 [6-3 5-5]:1 [5-5 4-7]:1 [5-7 4-9]:1 6-0:.5 6-0 [6-3 5-5]:1 6-0:.5 6-0 [6-5 5-7]:1 [6-3 5-5]:1 [6-1 5-3]:1 [6-0 5-2]:2'},
{id:'quang-tam',g:'Cần đàn',lv:2,t:'Quãng tám khắp cần',n:'Cách hai dây, lên hai phím; qua dây 2 thì lên ba',bpm:65,ts:4,s:'6-3:1 4-5 5-3 3-5 4-2 2-5 3-0 1-3 3-2:1 1-5 4-5 2-8 5-5 3-7 6-5 4-7'},
{id:'c-truong',g:'Âm giai',lv:2,t:'C trưởng, thế phím 7',n:'Hình có gốc ở dây 6 phím 8',bpm:70,ts:4,s:run('6-8 6-10 5-7 5-8 5-10 4-7 4-9 4-10 3-7 3-9 3-10 2-8 2-10 1-7 1-8',.5)},
{id:'a-thu',g:'Âm giai',lv:2,t:'A thứ tự nhiên, thế phím 5',n:'Hai quãng tám, mỗi ngón một phím',bpm:70,ts:4,s:run('6-5 6-7 6-8 5-5 5-7 5-8 4-5 4-7 3-4 3-5 3-7 2-5 2-6 2-8 1-5',.5)},
{id:'a-ngu-cung',g:'Âm giai',lv:2,t:'A ngũ cung thứ, hình 1',n:'Hình quan trọng nhất của guitar điện',bpm:70,ts:4,s:run('6-5 6-8 5-5 5-7 4-5 4-7 3-5 3-7 2-5 2-8 1-5 1-8',.5)},
{id:'nhay-day',g:'Kỹ thuật',lv:3,t:'Nhảy dây',n:'Luyện tay phải tìm dây mà không nhìn',bpm:65,ts:4,s:'5-5:.5 3-5 5-7 3-7 4-5 2-5 4-7 2-8 3-5 1-5 3-7 1-8 3-7 1-5 3-5 1-5 4-7 2-8 4-5 2-5 5-7 3-7 5-5:1'},
{id:'vong-nam',g:'Cần đàn',lv:3,t:'Vòng quãng năm trên hai dây',n:'C G D A E B, đọc tên khi đánh',bpm:60,ts:4,s:'5-3:1 4-5 4-0 3-2 6-0 5-2 6-2 5-4 5-4:1 6-2 5-2 6-0 5-0 4-0 6-3 5-3'},
{id:'blues-a',g:'Riff',lv:3,t:'Nền blues ở A',n:'Nốt trên dây 4 đổi 2-4-5-4, dây 5 giữ La',bpm:80,ts:4,s:'[5-0 4-2]:.5 [5-0 4-2] [5-0 4-4] [5-0 4-4] [5-0 4-5] [5-0 4-5] [5-0 4-4] [5-0 4-4] [5-0 4-2] [5-0 4-2] [5-0 4-4] [5-0 4-4] [5-0 4-5] [5-0 4-5] [5-0 4-4] [5-0 4-4] [4-0 3-2] [4-0 3-2] [4-0 3-4] [4-0 3-4] [4-0 3-5] [4-0 3-5] [4-0 3-4] [4-0 3-4] [5-0 4-2] [5-0 4-2] [5-0 4-4] [5-0 4-4] [5-0 4-2]:2'},
{id:'cau-solo-am',g:'Solo',lv:4,t:'Câu solo trên Am F C G',n:'Mỗi ô rơi vào bậc 3 của hợp âm',bpm:70,ts:4,s:'3-5:1.5 3-7:.5 2-5:1 3-7 3-5:.5 3-7:.5 2-5:1 3-7 3-5:1 1-0:1.5 2-8:.5 2-5:1 3-5 2-0:1 2-3 3-7:2'},
{id:'d-dorian',g:'Âm giai',lv:4,t:'D Dorian, thế phím 5',n:'Nhấn nốt B, nốt đặc trưng của điệu',bpm:70,ts:4,s:run('5-5 5-7 5-8 4-5 4-7 3-4 3-5 3-7 2-5 2-6 2-8 1-5 1-7 1-8 1-10',.5)},
{id:'a-hoa-thanh',g:'Âm giai',lv:5,t:'A thứ hòa thanh',n:'Nghe rõ bước 1,5 cung F lên G#',bpm:65,ts:4,s:run('6-5 6-7 6-8 5-5 5-7 5-8 4-6 4-7 3-4 3-5 3-7 2-5 2-6 2-9 1-5',.5)}
];
/* Giai điệu đã thuộc phạm vi công cộng: có đủ sheet + tab, bản rút gọn soạn riêng cho trang này */
const PD=[
{id:'ode',lv:0,t:'Ode to Joy',a:'Ludwig van Beethoven, 1824',n:'Chỉ dùng ba dây đầu, đi liền bậc',bpm:84,ts:4,key:'C trưởng',s:'E4:1 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4:1 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4:1 D4 E4 C4 D4 E4:.5 F4 E4:1 C4 D4 E4:.5 F4 E4:1 D4 C4 D4 G3:2 E4:1 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2'},
{id:'happy',lv:0,t:'Happy Birthday',a:'Mildred và Patty Hill, 1893',n:'Bài ai cũng nhờ bạn đàn',bpm:90,ts:3,pick:1,key:'C trưởng',s:'G3:.75 G3:.25 A3:1 G3 C4 B3:2 G3:.75 G3:.25 A3:1 G3 D4 C4:2 G3:.75 G3:.25 G4:1 E4 C4 B3 A3 F4:.75 F4:.25 E4:1 C4 D4 C4:2'},
{id:'arirang',lv:1,t:'Arirang',a:'Dân ca Hàn Quốc',n:'Ngũ cung trưởng, bản rút gọn',bpm:80,ts:3,key:'C ngũ cung trưởng',s:'G3:1.5 A3:.5 G3 A3 C4:1.5 D4:.5 C4 D4 E4:1 D4:.5 C4 A3 G3 G3:1.5 A3:.5 G3 A3 C4:1.5 D4:.5 C4 D4 E4:.5 D4 C4 A3 G3 A3 C4:1.5 D4:.5 C4:1 C4:3 G4:2 G4:1 G4 E4 D4 E4 D4:.5 C4 A3 G3 G3:1.5 A3:.5 G3 A3 C4:1.5 D4:.5 C4 D4 E4:.5 D4 C4 A3 G3 A3 C4:1.5 D4:.5 C4:1 C4:3'},
{id:'grace',lv:1,t:'Amazing Grace',a:'Giai điệu New Britain, 1829',n:'Ngân dài, hợp để tập vibrato',bpm:76,ts:3,pick:1,key:'C trưởng',s:'G3:1 C4:2 E4:.5 C4 E4:2 D4:1 C4:2 A3:1 G3:2 G3:1 C4:2 E4:.5 C4 E4:2 D4:1 G4:3 G4:2 E4:1 G4:2 E4:.5 C4 E4:2 D4:1 C4:2 A3:1 G3:2 G3:1 C4:2 E4:.5 C4 E4:2 D4:1 C4:3'},
{id:'auld',lv:1,t:'Auld Lang Syne',a:'Dân ca Scotland',n:'Đúng bài của đêm giao thừa',bpm:84,ts:4,pick:1,key:'C trưởng',s:'G3:1 C4:1.5 C4:.5 C4:1 E4 D4:1.5 C4:.5 D4:1 E4 C4:1.5 C4:.5 E4:1 G4 1-5:3 1-5:1 G4:1.5 E4:.5 E4:1 C4 D4:1.5 C4:.5 D4:1 E4 C4:1.5 A3:.5 A3:1 G3 C4:3'},
{id:'romance',lv:1,t:'Romance (giai điệu)',a:'Khuyết danh, Tây Ban Nha, thế kỷ 19',n:'Cả bài nằm trên dây 1, rất tốt để thuộc cần',bpm:88,ts:3,key:'E thứ',s:'1-7:1 1-7 1-7 1-7 1-5 1-3 1-3 1-2 1-0 1-0 1-3 1-7 1-12 1-12 1-12 1-12 1-10 1-8 1-8 1-7 1-5 1-5 1-7 1-8 1-7 1-8 1-7 1-11 1-8 1-7 1-7 1-5 1-3 1-3 1-2 1-0 1-2 1-2 1-2 1-2 1-3 1-2 1-0 1-0 1-0 1-0:3'},
{id:'green',lv:2,t:'Greensleeves',a:'Dân ca Anh, thế kỷ 16',n:'Nhịp 3, có nốt F# và G# tạo màu',bpm:92,ts:3,pick:1,key:'A thứ',s:'A3:1 C4:2 D4:1 E4:1.5 F4:.5 E4:1 D4:2 B3:1 G3:1.5 A3:.5 B3:1 C4:2 A3:1 A3:1.5 G#3:.5 A3:1 B3:2 G#3:1 E3:2 A3:1 C4:2 D4:1 E4:1.5 F4:.5 E4:1 D4:2 B3:1 G3:1.5 A3:.5 B3:1 C4:1.5 B3:.5 A3:1 G#3:1.5 F#3:.5 G#3:1 A3:3 A3:3 G4:3 G4:1.5 F#4:.5 E4:1 D4:2 B3:1 G3:1.5 A3:.5 B3:1 C4:2 A3:1 A3:1.5 G#3:.5 A3:1 B3:2 G#3:1 E3:3 G4:3 G4:1.5 F#4:.5 E4:1 D4:2 B3:1 G3:1.5 A3:.5 B3:1 C4:1.5 B3:.5 A3:1 G#3:1.5 F#3:.5 G#3:1 A3:3'},
{id:'rising',lv:2,t:'House of the Rising Sun (rải)',a:'Dân ca Mỹ',n:'Kiểu rải tự soạn trên vòng Am C D F E',bpm:72,ts:3,key:'A thứ',s:arp('5-0 3-2 2-1 1-0 2-1 3-2','5-3 3-0 2-1 1-0 2-1 3-0','4-0 3-2 2-3 1-2 2-3 3-2','4-3 3-2 2-1 1-1 2-1 3-2','5-0 3-2 2-1 1-0 2-1 3-2','5-3 3-0 2-1 1-0 2-1 3-0','6-0 3-1 2-0 1-0 2-0 3-1','6-0 3-1 2-0 1-0 2-0 3-1','5-0 3-2 2-1 1-0 2-1 3-2','5-3 3-0 2-1 1-0 2-1 3-0','4-0 3-2 2-3 1-2 2-3 3-2','4-3 3-2 2-1 1-1 2-1 3-2','5-0 3-2 2-1 1-0 2-1 3-2','6-0 3-1 2-0 1-0 2-0 3-1')+' 5-0:3'},
{id:'canon',lv:2,t:'Canon in D (chủ đề)',a:'Johann Pachelbel, khoảng 1680',n:'Hai lượt: nốt dài rồi nốt đen',bpm:72,ts:4,key:'D trưởng',s:'F#4:2 E4 D4 C#4 B3 A3 B3 C#4 D4:1 F#4 1-5 G4 F#4 D4 F#4 E4 D4 B3 D4 1-5 G4 1-7 1-5 G4 F#4:4'},
{id:'mountain',lv:3,t:'In the Hall of the Mountain King',a:'Edvard Grieg, 1875',n:'Bắt đầu chậm, tăng tốc mỗi lượt. Chặn tay trên dây 5 rất đã',bpm:90,ts:4,key:'A thứ',s:'5-0:.5 5-2 5-3 4-0 4-2 5-3 4-2:1 4-1:.5 5-2 4-1:1 4-0:.5 5-1 4-0:1 5-0:.5 5-2 5-3 4-0 4-2 5-3 4-2 3-2 3-0 4-2 5-3 4-2 3-0:2'},
{id:'elise',lv:3,t:'Für Elise (mở đầu)',a:'Ludwig van Beethoven, 1810',n:'Hạ một quãng tám, pick luân phiên nghiêm ngặt',bpm:60,ts:1.5,tsl:'3/8',pick:.5,key:'A thứ',s:'E4:.25 D#4 E4 D#4 E4 B3 D4 C4 A3:.75 C3:.25 E3 A3 B3:.75 E3:.25 G#3 B3 C4:.75 E3:.25 E4 D#4 E4 D#4 E4 B3 D4 C4 A3:.75 C3:.25 E3 A3 B3:.75 E3:.25 C4 B3 A3:1.5'}
];
const G_={k:'K-pop',u:'US-UK',v:'V-pop'};
/* Bài còn bản quyền: chỉ vòng hợp âm, không lời, không tab. url = trang công khai đã đối chiếu. ck=1: vòng đã đối chiếu với nguồn */
const SONGS=[
{id:'day6-page',g:'k',lv:2,t:'Time of Our Life',a:'DAY6',y:2019,o:'한 페이지가 될 수 있게',capo:3,p:[['Đoạn chính','F G Am C | F G C C'],['Nối','Em Am Dm E | Am Am Am Am']],f:'Pop punk: quạt xuống đều móc đơn, chặn tay ở đoạn đầu rồi mở tung ở điệp khúc.',url:'https://www.kpopchords.com/2021/04/day6-time-of-our-life-chords.html',ck:1},
{id:'apt',g:'k',lv:1,t:'APT.',a:'ROSÉ & Bruno Mars',y:2024,capo:0,p:[['Điệp khúc, power chord','Ab5 Bb5 C5 Eb5'],['Bản dễ, capo 3','F G Am C']],f:'Bản thu dùng power chord. Bài rất hợp để luyện trượt một hình tay, nhịp nhanh khoảng 150 BPM.',url:'https://modernguitartuition.squarespace.com/all-posts/how-to-play-apt-by-rose-and-bruno-mars-on-guitar',ck:1},
{id:'dynamite',g:'k',lv:1,t:'Dynamite',a:'BTS',y:2020,capo:4,p:[['Cả bài','Am Dm G C']],f:'Một vòng duy nhất. Tập quạt funk 16 móc kép, tay trái nhả để câm dây.',url:'https://www.kpopchords.com/2020/08/bts-dynamite-chords.html',ck:1},
{id:'spring-day',g:'k',lv:2,t:'Spring Day',a:'BTS',y:2017,o:'봄날',capo:1,p:[['Mở đầu và rap','D F#m Bm G'],['Kết','D F#m G Gm | Bm F#m G Gm']],f:'Cú rẽ G sang Gm là hợp âm mượn iv, xem bài "Hợp âm mượn".',url:'https://tabs.ultimate-guitar.com/tab/bts/spring-day-chords-1947307',ck:1},
{id:'haru',g:'k',lv:2,t:'Haru Haru',a:'BIGBANG',y:2008,o:'하루하루',capo:4,p:[['Điệp khúc','G A Bm Bm']],f:'Ba hợp âm, trọng tâm là giữ groove và đổi Bm cho sạch.',url:'https://www.kpopchords.com/2020/10/bigbang-haru-haru-chords.html',ck:1},
{id:'through-night',g:'k',lv:3,t:'Through the Night',a:'IU',y:2017,o:'밤편지',capo:3,p:[['Câu mở','F G Em Am'],['Điệp khúc','F Fm Em Am | Dm E7 Am G']],f:'Tiếng clean, rải nhẹ, để ý F sang Fm.',url:'https://www.kpopchords.com/2021/02/iu-through-night-chords.html',ck:1},
{id:'creep',g:'u',lv:2,t:'Creep',a:'Radiohead',y:1992,capo:0,p:[['Cả bài','G B C Cm']],f:'Bốn hợp âm lặp mãi: luyện đối lập clean và distortion. B là dominant phụ, Cm là hợp âm mượn.'},
{id:'zombie',g:'u',lv:1,t:'Zombie',a:'The Cranberries',y:1994,capo:0,p:[['Cả bài','Em C G D']],f:'Đoạn đầu clean, điệp khúc power chord nặng.'},
{id:'teen-spirit',g:'u',lv:1,t:'Smells Like Teen Spirit',a:'Nirvana',y:1991,capo:0,p:[['Vòng chính','F5 Bb5 Ab5 Db5']],f:'Power chord và tiếng câm dây xen giữa. Tay phải không bao giờ dừng.'},
{id:'knockin',g:'u',lv:0,t:"Knockin' on Heaven's Door",a:'Bob Dylan',y:1973,capo:0,p:[['Cả bài','G D Am Am | G D C C']],f:'Bài đổi hợp âm đầu tiên lý tưởng.'},
{id:'let-it-be',g:'u',lv:1,t:'Let It Be',a:'The Beatles',y:1970,capo:0,p:[['Cả bài','C G Am F | C G F C']],f:'Nếu F khó, dùng Fmaj7 trước.'},
{id:'stand-by-me',g:'u',lv:1,t:'Stand by Me',a:'Ben E. King',y:1961,capo:0,p:[['Cả bài','A A F#m F#m | D E A A']],f:'Vòng I–vi–IV–V kinh điển. Tập chặn F#m.'},
{id:'wonderful',g:'u',lv:1,t:'Wonderful Tonight',a:'Eric Clapton',y:1977,capo:0,p:[['Đoạn chính','G D C D']],f:'Sau khi đệm được, dùng nốt dây 2 để tập bend đúng cao độ.'},
{id:'with-without',g:'u',lv:1,t:'With or Without You',a:'U2',y:1987,capo:0,p:[['Cả bài','D A Bm G']],f:'Vòng I–V–vi–IV. Thử delay móc đơn chấm.'},
{id:'boulevard',g:'u',lv:1,t:'Boulevard of Broken Dreams',a:'Green Day',y:2004,capo:1,p:[['Đoạn chính','Em G D A'],['Điệp khúc','C G D Em']],f:'Hiệu ứng tremolo ở đoạn đầu, power chord ở điệp khúc.'},
{id:'oasis',g:'u',lv:2,t:"Don't Look Back in Anger",a:'Oasis',y:1995,capo:0,p:[['Đoạn chính','C G Am E | F G C G']],f:'E là dominant phụ kéo về Am hoặc F. Solo bằng C trưởng.'},
{id:'hotel',g:'u',lv:3,t:'Hotel California',a:'Eagles',y:1976,capo:0,p:[['Đoạn chính','Bm F# A E | G D Em F#']],f:'Toàn hợp âm chặn. Solo dùng B thứ, tới F# thì đổi sang B thứ hòa thanh.'},
{id:'viva',g:'u',lv:0,t:'Viva la Vida',a:'Coldplay',y:2008,capo:1,p:[['Cả bài','C D G Em']],f:'Nhịp đẩy đều, mỗi hợp âm một ô.'},
{id:'duong-den',g:'v',lv:2,t:'Đường đến ngày vinh quang',a:'Bức Tường',y:null,capo:0,p:[['Đoạn 1','C C Am F | G E Am F | D G'],['Điệp khúc','C G Dm E | F G F G']],f:'Slow rock. Điệp khúc chuyển power chord, palm mute ở cuối câu.',url:'https://hopamchuan.com/song/490/duong-den-ngay-vinh-quang-duong-den-vinh-quang/',ck:1},
{id:'bong-hong',g:'v',lv:0,t:'Bông hồng thủy tinh',a:'Bức Tường',y:null,capo:0,p:[['Đoạn 1','G G Em C | D D']],f:'Bốn hợp âm mở, nên đây là bài rock Việt dễ vào nhất.',url:'https://hopamchuan.com/playlist/v/55778/buc-tuong',ck:1},
{id:'mat-den',g:'v',lv:3,t:'Mắt đen',a:'Bức Tường',y:null,capo:1,p:[['Đoạn 1','Dm Bb Dm C | Dm F Gm C']],f:'Giọng thứ, rất hợp để solo D ngũ cung thứ.',url:'https://hopamviet.vn/chord/song/mat-den/W8IUI700.html',ck:1},
{id:'mascara',g:'v',lv:2,t:'Mascara',a:'Chillies',y:null,capo:0,p:[['Cả bài','D F#m Bm A | G G']],f:'Indie: thử hợp âm bảy (F#m7, Bm7) với chorus và reverb.',url:'https://hopamchuan.com/song/29026/mascara/',ck:1},
{id:'em-dung-khoc',g:'v',lv:1,t:'Em đừng khóc',a:'Chillies',y:null,capo:0,p:[['Đoạn 1','Bb C Am Dm'],['Điệp khúc','Bb C Dm F']],f:'Đoạn đầu chơi clean, rải nhẹ. Tới điệp khúc chuyển power chord, quạt xuống dứt khoát và để ngân. Chính khoảng cách to nhỏ giữa hai đoạn làm điệp khúc nghe bùng lên.',url:'https://hopamviet.vn/chord/song/em-dung-khoc/W8IU7U9F.html',ck:1},
{id:'noi-nay',g:'v',lv:1,t:'Nơi này có anh',a:'Sơn Tùng M-TP',y:2017,capo:0,p:[['Cả bài','F G Am Em | F G C C']],f:'Vòng IV–V–vi–iii. Học F chặn là chơi được cả bài.',url:'https://hopamviet.vn/chord/song/noi-nay-co-anh/W8IUUOAI.html',ck:1},
{id:'lan-cuoi',g:'v',lv:3,t:'Lần cuối',a:'Ngọt',y:null,capo:0,p:[['Đoạn 1','C E Am Gm | F D7 G G'],['Điệp khúc','C A Dm Fm | Em Am D7 G']],f:'Có E và D7 là dominant phụ, Gm là hợp âm mượn. Bài học hòa âm gói trong 8 ô.',url:'https://hopamviet.vn/chord/song/lan-cuoi/W8IU70I6.html',ck:1},
{id:'diem-xua',g:'v',lv:1,t:'Diễm xưa',a:'Trịnh Công Sơn',y:1960,capo:0,p:[['Đoạn 1','Am C Dm E7 | Am E7 C E7']],f:'Bất hủ. Chơi clean, rải chậm, để bass đi trước.',url:'https://hopamchuan.com/song/301/diem-xua/',ck:1},
{id:'ha-trang',g:'v',lv:1,t:'Hạ trắng',a:'Trịnh Công Sơn',y:null,capo:0,p:[['Đoạn 1','Am Dm E7 E7 | Am Dm E7 Am']],f:'Ba hợp âm i–iv–V7. Rất hợp để tập thứ hòa thanh trên E7.',url:'https://hopamviet.vn/chord/song/ha-trang/W8IU0FE9.html',ck:1}
];
/* Chưa đối chiếu được vòng hợp âm nên chỉ mở trang tra cứu */
const MORE=[['k','You Were Beautiful (예뻤어)','DAY6'],['k','Ditto','NewJeans'],['k','Gee',"Girls' Generation"],['k','As If It’s Your Last','BLACKPINK'],['k','Eight','IU'],['u','Bohemian Rhapsody','Queen'],['u','Sweet Child O’ Mine',"Guns N' Roses"],['u','Nothing Else Matters','Metallica'],['u','Comfortably Numb','Pink Floyd'],['u','Yellow','Coldplay'],['v','Waiting for You','MONO'],['v','Người đàn bà hóa đá','Bức Tường'],['v','Tâm hồn của đá','Bức Tường'],['v','Biển nhớ','Trịnh Công Sơn'],['v','Lạc trôi','Sơn Tùng M-TP']];
/* Kiểu tay phải cho một ô 4 phách. D quạt xuống, U lên, x câm dây, P chặn tay, B bass, 1-3 gảy từng dây, - nghỉ */
const PAT={one:['Dễ nhất: mỗi phách một lần','D D D D'],ballad:['Ballad','D - D U - U D U'],rai:['Rải ballad','B 3 2 3 1 3 2 3'],slow:['Slow rock rải','B 3 2 1 2 3 B 3 2 1 2 3'],slowq:['Slow rock quạt','D - D D - U D - D D - U'],shuffle:['Blues shuffle','D - U D - U D - U D - U'],down:['Quạt xuống đều','D D D D D D D D'],rock:['Rock chặn tay','D P P P D P P P'],pop:['Pop móc kép','D - - - D - U - - U D U D - U -'],big:['Điệp khúc dồn','D - D D - D D D'],bigs:['Điệp khúc shuffle','D - D D - D D - D D - D'],funk:['Funk','D - x U x - D U x - D - x U x U']};
const PDEF={'day6-page':'down',apt:'down',dynamite:'funk','spring-day':'ballad',haru:'pop','through-night':'rai',creep:'pop',zombie:'ballad','teen-spirit':'pop',knockin:'ballad','let-it-be':'ballad','stand-by-me':'ballad',wonderful:'rai','with-without':'down',boulevard:'pop',oasis:'pop',hotel:'pop',viva:'down','duong-den':'slowq','bong-hong':'slowq','mat-den':'slow',mascara:'ballad','em-dung-khoc':'rai','noi-nay':'ballad','lan-cuoi':'shuffle','diem-xua':'slow','ha-trang':'slow'};
const enc=encodeURIComponent;
const links=(t,a,g)=>{const q=enc((t+' '+a).replace(/[()]/g,''));return[...(g==='v'?[['Hợp Âm Chuẩn','https://hopamchuan.com/search?q='+enc(t)]]:[]),['Ultimate Guitar','https://www.ultimate-guitar.com/search.php?search_type=title&value='+enc(t.replace(/\(.*\)/,'').trim()+(g==='v'?'':' '+a))],['Songsterr (tab)','https://www.songsterr.com/?pattern='+q],['MuseScore (sheet)','https://musescore.com/sheetmusic?text='+q],['Nghe bản gốc trên YouTube','https://www.youtube.com/results?search_query='+q],['Video dạy guitar bài này','https://www.youtube.com/results?search_query='+q+enc(g==='v'?' hướng dẫn guitar':' guitar lesson')]]};

/* Hợp âm: dây 6→1, x = không gảy; ngón 1–4 */
const CH={C:['x32010','x32010'],D:['xx0232','xx0132'],E:['022100','023100'],G:['320003','210003'],A:['x02220','x01230'],Am:['x02210','x02310'],Em:['022000','023000'],Dm:['xx0231','xx0231'],F:['133211','134211'],C7:['x32310','x32410'],D7:['xx0212','xx0213'],E7:['020100','020100'],G7:['320001','320001'],A7:['x02020','x02030'],B7:['x21202','x21304'],Cmaj7:['x32000','x32000'],Fmaj7:['xx3210','xx3210'],Am7:['x02010','x02010'],Dm7:['xx0211','xx0211'],Em7:['022030','012030'],Dsus2:['xx0230','xx0130'],Dsus4:['xx0233','xx0134'],Cadd9:['x32030','x21030'],C9:['x3233x','x2134x'],Am9:['x02413','x02413'],'E7#9':['x7678x','x2134x'],Em9:['020002','010002']};
const RT={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
function chord(n){ // → {fr:[dây1..6], fg:[..]} phím -1 là không gảy
  const P=(a,b)=>({n,fr:a.slice().reverse(),fg:b.slice().reverse()});
  if(CH[n])return P([...CH[n][0]].map(c=>c==='x'?-1:+c),[...CH[n][1]].map(c=>c==='x'?0:+c));
  const m=/^([A-G][#b]?)(maj7|m7b5|m7|m9|m|7|5|sus2|sus4|add9|9|dim|aug|6)?(?:\/([A-G][#b]?))?$/.exec(n);if(!m)return null;
  const r=RT[m[1]],q=m[2]||'',e=mod(r-4,12),a=mod(r-9,12),E=e<=5||a>7;
  const sh={'':[[0,2,2,1,0,0],[1,3,4,2,1,1],[-1,0,2,2,2,0],[0,1,2,3,4,1]],m:[[0,2,2,0,0,0],[1,3,4,1,1,1],[-1,0,2,2,1,0],[0,1,3,4,2,1]],7:[[0,2,0,1,0,0],[1,3,1,2,1,1],[-1,0,2,0,2,0],[0,1,3,1,4,1]],m7:[[0,2,0,0,0,0],[1,3,1,1,1,1],[-1,0,2,0,1,0],[0,1,3,1,2,1]],maj7:[[0,-1,1,1,0,-1],[1,0,3,4,2,0],[-1,0,2,1,2,0],[0,1,3,2,4,1]],5:[[0,2,2,-1,-1,-1],[1,3,4,0,0,0],[-1,0,2,2,-1,-1],[0,1,3,4,0,0]]};
  const k=sh[q]?q:/^m/.test(q)?'m':q==='9'?'7':'',S=sh[k],b=E?e:a,F=S[E?0:1+1],G=S[E?1:3];
  return{...P(F.map(f=>f<0?-1:f+b),G.map((g,i)=>F[i]+b===0?0:g)),appx:k!==q};
}
/* "C4" → dây/phím ở thế thấp nhất */
function place(tok){
  let m=/^([1-6])-(\d+)$/.exec(tok);if(m)return{s:+m[1],f:+m[2]};
  m=/^([A-G]#?)(\d)$/.exec(tok);const k=RT[m[1]]+12*(+m[2]+1);
  for(let s=1;s<=6;s++)if(k>=TUNE[s-1])return{s,f:k-TUNE[s-1]};
  return{s:6,f:0};
}
function parse(p){ // → {notes:[{t,d,ns}], len, ts, pick}
  if(p.notes)return p;let t=0,d=1;const notes=[];
  for(const k of p.s.match(/\[[^\]]+\](?::[\d.]+)?|\S+/g)){
    const m=/^(\[[^\]]+\]|[^:]+)(?::([\d.]+))?$/.exec(k);if(m[2])d=+m[2];
    if(m[1]!=='r')notes.push({t,d,ns:m[1][0]==='['?m[1].slice(1,-1).split(' ').map(place):[place(m[1])]});
    t+=d;
  }
  notes.forEach(n=>n.ms=n.ns.map(x=>TUNE[x.s-1]+x.f));
  const pk=p.pick||0;return Object.assign(p,{notes,len:t,pick:pk,bars:Math.max(1,Math.ceil((t-pk)/p.ts-1e-6))+(pk?1:0)});
}
const barStart=(p,b)=>p.pick?(b?p.pick+(b-1)*p.ts:0):b*p.ts;
const barOf=(p,t)=>{const e=1e-6;return p.pick?(t+e<p.pick?0:1+Math.floor((t-p.pick+e)/p.ts)):Math.floor((t+e)/p.ts)};

/* Dán tab chữ hoặc bài có hợp âm → bài tập chơi được */
function importText(txt){
  const L=txt.replace(/\r/g,'').split('\n'),sys=[];let g=[];
  const isTab=l=>/^\s*[eEbBgGdDaA]?[#b]?\s*[|:]?[-|0-9hpbrx~\/\\()<>.*sStv^=: ]{6,}$/.test(l)&&(l.match(/-/g)||[]).length>=4;
  for(const l of [...L,'']){if(isTab(l)){g.push(l);if(g.length===6){sys.push(g);g=[]}}else if(l.trim()||g.length<6)g=[]}
  if(sys.length){
    const notes=[];let bar=0;
    for(const s of sys){
      const b=s.map(l=>l.replace(/^\s*[eEbBgGdDaA]?[#b]?\s*(?=[|:\-0-9])/,'').replace(/^[|:]+/,'').trimEnd()),w=Math.max(...b.map(x=>x.length)),r=b.map(x=>x.padEnd(w,'-'));
      const cut=[-1];for(let i=0;i<w;i++)if(r.filter(x=>x[i]==='|').length>=4)cut.push(i);if(cut[cut.length-1]<w-2)cut.push(w);
      for(let c=0;c<cut.length-1;c++){
        const a=cut[c]+1,z=cut[c+1],col={};if(z-a<2)continue;
        r.forEach((x,si)=>{for(let i=a;i<z;i++)if(/\d/.test(x[i])){let f=x[i],j=i;if(/\d/.test(x[i+1]||'')&&+(f+x[i+1])<=24){f+=x[++i]}(col[j]=col[j]||[]).push({s:si+1,f:+f})}});
        const ks=Object.keys(col).map(Number).sort((p,q)=>p-q);
        const lead=ks.length?Math.min(ks[0]-a,2):0,W=z-a-lead;let last=-1;
        ks.forEach((k,i)=>{let t=Math.round((k-a-lead)/W*16)/4;if(t<=last)t=last+.25;last=t;notes.push({t:bar*4+t,ns:col[k]})});bar++;
      }
    }
    if(notes.length){notes.forEach((n,i)=>{n.d=Math.max(.25,Math.min(4,(notes[i+1]?.t??bar*4)-n.t));n.ms=n.ns.map(x=>TUNE[x.s-1]+x.f)});return{kind:'tab',ts:4,pick:0,bars:bar,len:bar*4,notes}}
  }
  const C=/^[A-G][#b]?(?:maj7|m7b5|min7|m7|m9|m6|min|m|7|5|sus2|sus4|sus|add9|9|11|13|6|dim7?|aug)?(?:\/[A-G][#b]?)?$/,nm=c=>c.replace(/\/.*/,'').replace('min','m').replace(/sus$/,'sus4').replace(/dim7?|m7b5|m6/,'m').replace(/1[13]$/,'7'),seq=[];
  for(const l of L){
    const br=[...l.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1].trim()).filter(c=>C.test(c));
    if(br.length){seq.push(...br);continue}
    const w=l.trim().split(/[\s|,–-]+/).filter(Boolean);if(w.length&&w.every(x=>C.test(x)))seq.push(...w);
  }
  if(seq.length>1)return{kind:'chords',list:seq.slice(0,64).map(nm).filter(c=>chord(c))};
  return null;
}
if(typeof module!=='undefined')module.exports={EX,PD,SONGS,parse,chord,importText,barOf,links};
