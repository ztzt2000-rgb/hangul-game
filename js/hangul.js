// 학습 순서와 읽어 줄 말
export const CON=[...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'],VOW=[...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'],DBL=[...'ㄲㄸㅃㅆㅉ'],MIX=[...'ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ'];
const AC=[...CON,...DBL],AV=[...VOW,...MIX];
const NAME=['기역','니은','디귿','리을','미음','비읍','시옷','이응','지읒','치읓','키읔','티읕','피읖','히읗','쌍기역','쌍디귿','쌍비읍','쌍시옷','쌍지읒'],SND=[...'그느드르므브스응즈츠크트프흐끄뜨쁘쓰쯔'],VS=[...'아야어여오요우유으이애얘에예와왜외워웨위의'];
export const JOIN={ㅐ:'ㅏㅣ',ㅒ:'ㅑㅣ',ㅔ:'ㅓㅣ',ㅖ:'ㅕㅣ',ㅘ:'ㅗㅏ',ㅙ:'ㅗㅐ',ㅚ:'ㅗㅣ',ㅝ:'ㅜㅓ',ㅞ:'ㅜㅔ',ㅟ:'ㅜㅣ',ㅢ:'ㅡㅣ'}; // 조합 모음이 만들어지는 원리
const CI=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],VI=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],TI=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
export const make=(c,v,t='')=>String.fromCharCode(0xAC00+(CI.indexOf(c)*21+VI.indexOf(v))*28+TI.indexOf(t));
export const split=s=>{const n=s.charCodeAt(0)-0xAC00;return n<0||n>11171?[s]:[CI[n/588|0],VI[(n%588)/28|0],TI[n%28]].filter(Boolean)};
const jong=s=>{const n=s.charCodeAt(s.length-1)-0xAC00;return n>=0?n%28:0};
export const eul=s=>s+(jong(s)?'을':'를'),iya=s=>s+(jong(s)?'이야':'야'),iga=s=>s+(jong(s)?'이':'가'),wa=s=>s+(jong(s)?'이랑':'랑');
export const isCon=l=>AC.includes(l),isVow=l=>AV.includes(l);
export const sound=l=>{let i=AC.indexOf(l);if(i>=0)return SND[i];i=AV.indexOf(l);return i>=0?VS[i]:l};
export const name=l=>{const i=AC.indexOf(l);return i>=0?NAME[i]:sound(l)};
const two=l=>JOIN[l]&&`${wa(sound(JOIN[l][0]))} ${iga(sound(JOIN[l][1]))} 만난 ${sound(l)}`;
export const kind=l=>DBL.includes(l)?'쌍자음':isCon(l)?'자음':isVow(l)?'모음':'글자';
// 글자 찾기 6단계. 받침 단계에는 실제 낱말에 쓰이는 글자만 넣는다(갘, 낳처럼 안 쓰는 글자는 묻지 않는다)
export const STAGES=[{t:'자음 ㄱ~ㅎ',L:CON},{t:'모음 ㅏ~ㅣ',L:VOW},{t:'쌍자음 ㄲ~ㅉ',L:DBL},{t:'조합 모음 ㅐ~ㅢ',L:MIX},
 {t:'글자 (자음+모음)',L:[...CON.map(c=>make(c,'ㅏ')),...VOW.slice(1).map(v=>make('ㄱ',v))]},
 {t:'받침 넣기',L:[...'각간갇갈감갑갓강갖꽃엌같갚좋국눈곧달곰밥옷공낮빛밭숲']}];
// 여섯 단계를 모두 깬 뒤의 복습: 자음·모음 조합 140글자까지 모두 나온다
export const REVIEW={t:'모두 깸 (복습)',L:[...new Set([...STAGES.flatMap(s=>s.L),...CON.flatMap(c=>VOW.map(v=>make(c,v)))])]};
/* 소리가 같아서 듣고는 구별할 수 없는 글자끼리는 한 문제에 함께 나오면 안 된다 (갇·갓·갖·같, 애·에, 왜·외·웨) */
const TS={ㅅ:'ㄷ',ㅆ:'ㄷ',ㅈ:'ㄷ',ㅊ:'ㄷ',ㅌ:'ㄷ',ㅎ:'ㄷ',ㅋ:'ㄱ',ㄲ:'ㄱ',ㅍ:'ㅂ'},VT={ㅔ:'ㅐ',ㅖ:'ㅒ',ㅚ:'ㅙ',ㅞ:'ㅙ'};
export const heard=l=>{const p=split(l);if(p.length==1)return VT[l]||l;return p[0]+(VT[p[1]]||p[1])+(p[2]?TS[p[2]]||p[2]:'')};
/* 발음만 들려주기 */
export const speak=l=>{const p=split(l);return p.length==3?`${l}! ${make(p[0],p[1])} 밑에 ${name(p[2])}, ${l}!`:p.length==2?`${l}! ${sound(p[0])}, ${sound(p[1])}, ${l}!`:isCon(l)?`${sound(l)}! ${name(l)}, ${sound(l)}!`:two(l)?`${sound(l)}! ${two(l)}!`:`${sound(l)}! ${sound(l)}!`};
export const askText=l=>{const p=split(l);return p.length==1&&isCon(l)?`${sound(l)}! ${name(l)} 찾기!`:`${speak(l)} ${sound(l)} 찾기!`};
export const meet=l=>{const p=split(l);return p.length>1?`${speak(l)} 이건 ${iya(l)}.`:`새 ${eul(kind(l))} 만났다! 이건 ${two(l)?iya(two(l)):iya(name(l))}. ${sound(l)}!`};
export const tell=l=>{const p=split(l);return p.length==3?`이건 ${name(p[2])} 받침이 있는 ${iya(l)}.`:p.length==2?`이건 받침이 없는 ${iya(l)}.`:two(l)?`이건 ${iya(two(l))}.`:`이건 ${iya(name(l))}.`};

/* 단어의 첫소리로 묻기: 글자 → 그 글자로 시작하는 낱말 (모음은 ㅇ으로 시작하는 낱말) */
export const FIRST=Object.fromEntries(`ㄱ 고양이 가방 기차|ㄴ 나비 나무 너구리|ㄷ 다람쥐 도넛 다리|ㄹ 라면 로봇 리본|ㅁ 모자 문어 마늘|ㅂ 바나나 비행기 버스|ㅅ 사과 수박 시계|ㅇ 아기 오이 우유|ㅈ 자전거 지우개 주스|ㅊ 치마 치즈 초콜릿|ㅋ 코끼리 케이크 카메라|ㅌ 토끼 토마토 타조|ㅍ 포도 피자 파도|ㅎ 하마 호랑이 해바라기|ㄲ 꼬리 꿀벌|ㄸ 딸기 땅콩|ㅃ 빵집 뽀뽀|ㅆ 쌍둥이 씨앗|ㅉ 짜장면 찌개|ㅏ 아기 아빠|ㅑ 야구 야옹이|ㅓ 어항 어깨|ㅕ 여우 여름|ㅗ 오이 오리|ㅛ 요요 요리|ㅜ 우유 우산|ㅠ 유령 유리|ㅣ 이불 이마|ㅐ 애벌레|ㅔ 에어컨|ㅘ 왕관|ㅝ 원숭이|ㅢ 의자|가 가방 가위|나 나비 나무|다 다리 다람쥐|라 라면 라디오|마 마늘 마스크|바 바나나 바다|사 사과 사자|아 아기 아빠|자 자전거 자동차|차 차표|카 카메라 카드|타 타조|파 파도 파리|하 하마 하늘|거 거북이 거미|겨 겨울|고 고양이 고구마|교 교실|구 구름 구두|그 그네 그림|기 기차 기린|간 간장|감 감자|강 강아지|국 국수|눈 눈사람|달 달팽이|곰 곰돌이|공 공책`.split('|').map(x=>{const[l,...w]=x.split(' ');return[l,w]}));
const neun=w=>w+(jong(w)?'은':'는');
/* 묻는 방법. find 이름+소리 · name 이름만 · sound 소리만 · first 단어 첫소리 · readn/reads 글자를 보고 이름/소리 고르기 */
export const WAYS=l=>{const con=split(l).length==1&&isCon(l);return['find',...(con?['name','sound','readn','reads']:['reads','reads']),...(FIRST[l]?['first']:[])]};
export const question=(way,l,w)=>way=='name'?`${eul(name(l))} 찾아봐! ${name(l)}!`:way=='sound'?`${sound(l)}! ${sound(l)} 소리가 나는 글자를 찾아봐!`:way=='first'?split(l).length>1?`${w}! ${w}의 첫 글자를 찾아봐!`:isCon(l)?`${w}! ${neun(w)} 무슨 자음으로 시작할까?`:`${w}! ${neun(w)} 무슨 모음으로 시작할까?`:way=='readn'?'이 글자의 이름은 뭘까? 잘 들어 봐!':way=='reads'?'이 글자는 어떻게 읽을까? 잘 들어 봐!':askText(l);
/* 모양이 닮은 글자: 한 문제에 함께 내서 획 하나까지 보게 한다 */
const TWIN=Object.fromEntries('ㄱㅋㄴㄲ ㄴㄷㄱㄹ ㄷㅌㄹㄴㄸ ㄹㄷㅌ ㅁㅂㅇㅍ ㅂㅁㅍㅃ ㅅㅈㅊㅆ ㅇㅎㅁ ㅈㅊㅅㅉ ㅊㅈㅎ ㅋㄱㅌ ㅌㄷㅍㅋ ㅍㅌㅁㅂ ㅎㅇㅊ ㄲㄱㄸ ㄸㄷㄲ ㅃㅂㅆ ㅆㅅㅉ ㅉㅈㅆ ㅏㅑㅓㅣ ㅑㅏㅕ ㅓㅏㅕㅣ ㅕㅓㅑ ㅗㅛㅜㅡ ㅛㅗㅠ ㅜㅠㅗㅡ ㅠㅜㅛ ㅡㅗㅜㅣ ㅣㅡㅏㅓ ㅐㅒㅔ ㅒㅐㅖ ㅔㅖㅐ ㅖㅔㅒ ㅘㅝㅙㅚ ㅙㅞㅘㅚ ㅚㅟㅘㅢ ㅝㅘㅞㅟ ㅞㅙㅝㅟ ㅟㅚㅢㅝ ㅢㅟㅚ'.split(' ').map(x=>[x[0],x.slice(1)]));
export const alike=(a,b)=>{const p=split(a),q=split(b);if(p.length!=q.length)return 0;let n=0;for(let i=0;i<p.length;i++)n+=p[i]==q[i]?1:TWIN[p[i]]?.includes(q[i])?.8:0;return n/p.length};

/* 단어 찾기: [낱말, 그림]. 그림은 가게 물건이나 WORDM의 모형을 쓴다 */
export const WL=Object.entries({나무:'tree',도넛:'donut',라면:'w_ramen',모자:'cap',바나나:'banana',사과:'apple',수박:'melon',옥수수:'corn',고구마:'potato',피자:'pizza',아이스크림:'icecream',자전거:'trike',책:'w_book',케이크:'cake',텔레비전:'tv',하트:'w_heart',아기:'w_baby',야구공:'w_baseball',어항:'fish',여우:'w_fox',오이:'w_cucumber',요요:'w_yoyo',우유:'w_milk',유령:'w_ghost',침대:'bed',돼지:'w_pig',소파:'sofa',시계:'clock',왕관:'crown',안경:'wzglass',리본:'ozbow',바구니:'ozbasket',목도리:'wzscarf',지팡이:'wzwand',앵무새:'prbird',깃발:'asflag',장화:'prboots',칼:'adsword',거북선:'adship',공룡:'dnhood',수염:'stbeard',날개:'unwing',뿔:'unhorn',구두:'pshoes',목걸이:'necklace',반지:'gemring',의자:'chair',책상:'desk',옷장:'wardrobe',벽난로:'fireplace',냉장고:'fridge',식탁:'dining',세탁기:'washer',욕조:'tub',변기:'toilet',로봇:'robot',기차:'train',텐트:'tent',성:'castle',드럼:'drum',거울:'mirror',달:'moonlamp',무지개:'rainbowpic',그네:'swing',시소:'seesaw',수영장:'pool',눈사람:'snowman',우체통:'mailbox',화분:'plant',곰:'teddy',꽃:'flower',별:'stars',공:'ball',미끄럼틀:'slide',분수:'fountain',피아노:'piano',가위:'brow',칫솔:'teeth',메달:'medal',꿀:'behoney',원피스:'dress',티셔츠:'tee',선글라스:'shades',싱크대:'sink',서랍장:'drawer',벤치:'bench',귀걸이:'earring',뚫어뻥:'hrplunger'});
const parts=w=>{const o={자음:new Set(),모음:new Set(),받침:new Set()};for(const s of w){const[c,v,t]=split(s);o.자음.add(c);o.모음.add(v);if(t){o.받침.add(t);o.자음.add(t)}}return o},WP=new Map(WL.map(([w])=>[w,parts(w)]));
// 헷갈리는 오답을 막는다: ㄱ 문제에 ㄲ 낱말, ㅏ 문제에 ㅐ·ㅘ 낱말, 소리가 같은 받침은 오답으로 내지 않는다
const LOOK={ㄱ:'ㄲㅋㄺ',ㄷ:'ㄸㅌ',ㅂ:'ㅃㅍㅄ',ㅅ:'ㅆㅄ',ㅈ:'ㅉㅊ',ㄹ:'ㅀㄺㄼ',ㅎ:'ㅀ',ㄲ:'ㄱ',ㅃ:'ㅂ',ㅆ:'ㅅ',ㅏ:'ㅐㅘㅑ',ㅑ:'ㅏ',ㅓ:'ㅔㅝㅕ',ㅕ:'ㅓㅖ',ㅗ:'ㅘㅙㅚㅛ',ㅛ:'ㅗ',ㅜ:'ㅝㅞㅟㅠ',ㅠ:'ㅜ',ㅡ:'ㅢ',ㅣ:'ㅢㅟㅚㅐㅔ',ㅐ:'ㅔㅒㅙ',ㅔ:'ㅐㅖㅞ',ㅙ:'ㅚㅞ',ㅚ:'ㅙㅞ'};
const QS=[];for(const k of['자음','모음','받침'])for(const l of k=='모음'?AV:AC){const yes=[],no=[];for(const[w,p]of WP){if(p[k].has(l)){if(k!='자음'||[...w].some(s=>split(s)[0]==l))yes.push(w)}else if(![...LOOK[l]||''].some(x=>p[k].has(x))&&!(k=='받침'&&[...p.받침].some(x=>(TS[x]||x)==(TS[l]||l))))no.push(w)}if(yes.length&&no.length>5)QS.push({k,l,yes,no})}
export const wordQs=QS;
export const wordAsk=q=>q.k=='받침'?`${name(q.l)} 받침이 있는 단어를 찾아봐! ${name(q.l)} 받침!`:q.k=='모음'?`${sound(q.l)}! 모음 ${iga(sound(q.l))} 들어간 단어를 찾아봐!`:`${sound(q.l)}! 자음 ${iga(name(q.l))} 들어간 단어를 찾아봐!`;

// 글자마다 그림 단어 [단어, 그림 이름]
export const WORDS={ㄱ:['고구마','potato'],ㄴ:['나무','tree'],ㄷ:['도넛','donut'],ㄹ:['라면','w_ramen'],ㅁ:['모자','cap'],ㅂ:['바나나','banana'],ㅅ:['사과','apple'],ㅇ:['아이스크림','icecream'],ㅈ:['자전거','trike'],ㅊ:['책','w_book'],ㅋ:['케이크','cake'],ㅌ:['텔레비전','tv'],ㅍ:['피자','pizza'],ㅎ:['하트','w_heart'],ㄲ:['꽃밭','flower'],ㄸ:['땡땡이 원피스','dress'],ㅃ:['빨간 우체통','mailbox'],
 ㅏ:['아기','w_baby'],ㅑ:['야구공','w_baseball'],ㅓ:['어항','fish'],ㅕ:['여우','w_fox'],ㅗ:['오이','w_cucumber'],ㅛ:['요요','w_yoyo'],ㅜ:['우유','w_milk'],ㅠ:['유령','w_ghost'],ㅡ:['으쓱으쓱 돼지','w_pig'],ㅣ:['이불','bed']};
// 획순: 0~1 네모 칸 안의 점. 앞에서부터 차례로 긋는다
const arc=(x,y,r)=>[...Array(25)].map((_,i)=>[x-Math.sin(i/24*Math.PI*2)*r,y-Math.cos(i/24*Math.PI*2)*r]);
export const STROKES={ㄱ:[[[.2,.25],[.78,.25],[.74,.85]]],ㄴ:[[[.25,.18],[.25,.78],[.82,.78]]],ㄷ:[[[.22,.24],[.8,.24]],[[.22,.24],[.22,.78],[.82,.78]]],
 ㄹ:[[[.22,.2],[.78,.2],[.78,.49]],[[.22,.49],[.78,.49]],[[.22,.49],[.22,.8],[.82,.8]]],ㅁ:[[[.24,.24],[.24,.78]],[[.24,.24],[.76,.24],[.76,.78]],[[.24,.78],[.76,.78]]],
 ㅂ:[[[.25,.18],[.25,.8]],[[.75,.18],[.75,.8]],[[.25,.48],[.75,.48]],[[.25,.8],[.75,.8]]],ㅅ:[[[.5,.16],[.42,.5],[.18,.82]],[[.46,.45],[.82,.82]]],ㅇ:[arc(.5,.5,.32)],
 ㅈ:[[[.2,.22],[.78,.22],[.5,.54],[.18,.82]],[[.5,.54],[.82,.82]]],ㅊ:[[[.4,.09],[.6,.09]],[[.2,.3],[.78,.3],[.5,.58],[.18,.86]],[[.5,.58],[.82,.86]]],
 ㅋ:[[[.2,.22],[.78,.22],[.74,.85]],[[.2,.52],[.75,.52]]],ㅌ:[[[.22,.2],[.8,.2]],[[.22,.49],[.78,.49]],[[.22,.2],[.22,.8],[.82,.8]]],
 ㅍ:[[[.18,.22],[.82,.22]],[[.37,.22],[.37,.78]],[[.63,.22],[.63,.78]],[[.14,.78],[.86,.78]]],ㅎ:[[[.4,.09],[.6,.09]],[[.18,.29],[.82,.29]],arc(.5,.65,.21)],
 ㅏ:[[[.4,.12],[.4,.88]],[[.4,.5],[.76,.5]]],ㅑ:[[[.4,.12],[.4,.88]],[[.4,.38],[.76,.38]],[[.4,.62],[.76,.62]]],ㅓ:[[[.24,.5],[.6,.5]],[[.6,.12],[.6,.88]]],ㅕ:[[[.24,.38],[.6,.38]],[[.24,.62],[.6,.62]],[[.6,.12],[.6,.88]]],
 ㅗ:[[[.5,.26],[.5,.68]],[[.12,.68],[.88,.68]]],ㅛ:[[[.35,.26],[.35,.68]],[[.65,.26],[.65,.68]],[[.12,.68],[.88,.68]]],ㅜ:[[[.12,.32],[.88,.32]],[[.5,.32],[.5,.84]]],ㅠ:[[[.12,.32],[.88,.32]],[[.35,.32],[.35,.84]],[[.65,.32],[.65,.84]]],ㅡ:[[[.12,.5],[.88,.5]]],ㅣ:[[[.5,.12],[.5,.88]]]};
