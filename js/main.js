import * as THREE from 'three';
import {V,mat,mesh,grp,heart,coin,rboxG,ITEMS,ICONS,WORDM,Pig,Bull,loadAll} from './models.js?v=1798891256';
import {SETS,makeChest,makeKey} from './royal.js?v=1798891256';
import './story.js?v=1798891256';
import {SKINS} from './more.js?v=1798891256';
import './furniture.js?v=1798891256';
import './furn2.js?v=1798891256';
import {ROOMS,makeHouse,piece,sizeOf,roomAt,march,visible,free as okAt,inside,route,onWall,arrange} from './house.js?v=1798891256';
import {CHARS,become} from './chars.js?v=1798891256';
import {setup as board} from './board.js?v=1798891256';
import {play,hush,warm} from './voice.js?v=1798891256';
import {outdoors,seasonOf,THEMES} from './season.js?v=1798891256';
import {note,setup as calendar,MODES} from './diary.js?v=1798891256';
import {sometimes} from './cry.js?v=1798891256';
import {inApp,leave,fromHash,keep,kept} from './out.js?v=1798891256';
import {CON,VOW,DBL,STAGES,REVIEW,JOIN,make,split,eul,iya,iga,sound,name,kind,heard,speak,askText,FIRST,WAYS,question,alike,meet,tell,WL,wordQs,wordAsk,WORDS,STROKES} from './hangul.js?v=1798891256';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=Math.random,pick=a=>a[R()*a.length|0],wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=R()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}; // h는 이 파일 안의 고정 글자만 쓴다

/* ── 저장: 이 기기 + 계정(다른 기기에서도 이어하기) ── */
const KEY='hangul-card-v1',fresh=()=>({v:3,rd:[],mis:{},ch:'pig',cs:{},got:0,done:0,ud:{},log:{},clr:null,th:'auto',rw:10,cnt:0,wb:[],ep:1,gold:0,earned:0,t:0,stage:0,stat:{},own:{},put:[],mv:0,paper:{},made:{},seen:{},wear:{},care:{},tr:{},st:{},rev:[],day:'',chest:0,box:0,pin:''});
const good=o=>o&&typeof o=='object'&&typeof o.gold=='number'&&Array.isArray(o.put);
/* v2: 단계가 여섯 개로 바뀌었다. 예전 기록은 자음·모음을 끝낸 데까지 이어 주고, 끝낸 단계마다 보물상자를 준다 */
const up=o=>{if(!(o.v>=2)){o.stage=Math.min(2,o.stage||0);o.got=o.stage;o.box=(o.box?1:0)+o.stage;o.v=2}if(o.v<3){o.stage=(o.stage||0)*2;o.v=3}if(!o.clr){o.clr={};for(let i=0;i<(o.stage||0);i++)o.clr[i]=1;for(let i=0;i<(o.got||0);i++)o.clr[i*2]=1}return o}; /* v3: 단계마다 복습이 붙어 열두 단계. 짝수 번호가 배우기, 홀수 번호가 복습 */
let S=fresh(),ref=null,saving=0,dirty=0;
// ep: 초기화 횟수. 더 큰 쪽이 이기므로 초기화 전 기록은 다른 기기나 계정에 남아 있어도 되살아나지 않는다
const stash=o=>{try{localStorage.setItem(KEY+'-before-reset',JSON.stringify(o))}catch{}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(good(o)){if((o.ep||0)>=S.ep)S={...fresh(),...up(o)};else{stash(o);localStorage.removeItem(KEY)}}}catch{}
const push=async()=>{if(!ref||saving)return;saving=1;while(dirty){dirty=0;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch{break}await wait(1500)}saving=0};
const save=()=>{S.t=Date.now();const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch{}keep(j);dirty=1;push()};
let synced=null;async function cloud(){try{const db=await window.claude?.use('db'),u=await window.claude?.use('user');if(!db||!u)return;const id=await u.id();if(!id)return;
  const r=db.collection('data/users/'+id).doc('game'),s=await r.get();if(s.metadata?.fromCache)return;
  if(s.exists){const o=JSON.parse(JSON.stringify(s.data()));const a=o?.ep||0;if(good(o)&&a==S.ep){if(o.pin)S.pin=o.pin;else o.pin=S.pin} /* 같은 회차면 어느 쪽 기록이 이기든 비밀번호를 남긴다. 처음부터 다시 한 뒤에는 옛 비밀번호도 되살리지 않는다 */ if(good(o)&&a<S.ep){if(o.earned)stash(o);S.t||=Date.now()}else if(good(o)&&(a>S.ep||o.earned>S.earned||(o.earned==S.earned&&o.t>S.t))){S={...fresh(),...up(o)};try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}refresh()}}
  ref=r;if(S.t){dirty=1;push()}}catch{}}

/* ── 소리 ── */
let ac;const snd=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return null}}if(ac.state=='suspended')ac.resume();return ac};
const tone=(f,t=0,d=.15,type='sine',v=.18,f2)=>{const a=snd();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d)};
const noise=(t,d,f,v)=>{const a=snd();if(!a)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(R()*2-1)*(1-i/c.length)**2;const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();l.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(l).connect(g).connect(a.destination);s.start(a.currentTime+t)};
const SFX={tap:()=>tone(520,0,.08,'triangle',.12,700),coin:i=>{tone(990,i*.09,.08,'square',.05);tone(1320,i*.09+.06,.16,'square',.05)},yay:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.22,'triangle',.16)),boing:()=>tone(150,0,.28,'sine',.3,60),oink:()=>{const c=CHARS[S.ch]?.cry;if(c){c.forEach(([a,b,d,y,t=0])=>tone(a,t,d,y,y=='sine'||y=='triangle'?.2:.1,b));return}tone(170,0,.13,'sawtooth',.09,110);tone(210,.16,.16,'sawtooth',.09,120)},no:()=>tone(240,0,.22,'triangle',.16,150),step:()=>noise(0,.15,180,.7),whoosh:()=>noise(0,.25,900,.3),punch:()=>{tone(110,0,.3,'sine',.6,35);noise(0,.35,1400,.7);noise(.03,.5,6000,.25)},merge:()=>{tone(400,0,.2,'triangle',.18,900);tone(1200,.16,.25,'sine',.12)},munch:()=>[0,.22,.44].forEach(t=>noise(t,.1,2200,.45))};
let voice=null,tts=null,sayId=0,silent=0,deaf=0; /* silent: 말하기가 연달아 시작되지 못한 횟수 */ const synth=window.speechSynthesis;
let voices=[];const weak={},DROID=/android/i.test(navigator.userAgent),PHONE=/android|iphone|ipad|mobile/i.test(navigator.userAgent);
/* 목소리 순서: 소리를 자주 못 낸 목소리는 뒤로, 휴대폰에서는 기기 안의 목소리 먼저(인터넷 목소리는 느린 곳에서 낱말을 빠뜨린다) */
const findVoice=()=>{const q=v=>-(weak[v.name]||0)*4+(PHONE&&v.localService?2:0)+(/google|유나|yuna|natural|online/i.test(v.name)?1:0);voices=(synth?.getVoices()||[]).filter(v=>/^ko/i.test(v.lang)).sort((a,b)=>q(b)-q(a));voice=voices[0]||null};
if(synth){findVoice();synth.addEventListener?.('voiceschanged',findVoice)}
const cap=t=>{$('#cap').textContent=t;$('#cap').classList.toggle('on',!!t)};
/* 말을 끊자마자 다음 말을 시키면 그 말을 통째로 빠뜨리는 휴대폰이 있어, 끊은 때를 적어 두고 조금 쉬었다 말한다 */
let cutAt=-1e9;const hushAll=()=>{hush();try{if(synth&&(synth.speaking||synth.pending)){synth.cancel();cutAt=performance.now()}}catch{}try{tts?.stop?.()}catch{}};
function say(text,show=1){const id=++sayId;if(show)cap(text);return new Promise(res=>{let done=0;const fin=()=>{if(done)return;done=1;if(id==sayId)setTimeout(()=>id==sayId&&cap(''),500);res(id==sayId)};
  const est=900+text.length*230,letters=(text.match(/[가-힣]/g)||[]).length;hushAll();
  const old=()=>{if(done)return;if(id!=sayId){fin();return}if(!synth||(!voice&&synth.getVoices().length)){if(tts){tts.speak(text,{rate:.9}).then(fin,()=>setTimeout(fin,est));return}play(snd(),text,1).then(ok=>{if(!ok&&show)silent++;ok?fin():setTimeout(fin,est)});return}phone()};
  /* 안드로이드(갤럭시)와 음성 기능이 없는 곳에서는 녹음 목소리를 먼저 쓴다. 아이폰과 컴퓨터는 휴대폰 목소리가 잘 나므로 그대로 쓴다 */
  const rec=next=>{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive){setTimeout(fin,est);return}play(snd(),text).then(ok=>{if(ok){silent=0;fin()}else next()},next)};
  /* 소리가 안 나면(시작 못 함, 오류, 말이 안 되게 빨리 끝남) 다른 목소리와 보통 빠르기로 세 번까지 다시 말한다 */
  let n=0;const tried=[];const phone=()=>{const gap=90-(performance.now()-cutAt);gap>0?setTimeout(go,gap):go()},go=()=>{if(done)return;if(id!=sayId){fin();return}const my=++n,v=my<3?voices.find(x=>!tried.includes(x.name))||(my==1?voice:null):null,u=new SpeechSynthesisUtterance(text);let t0=0,over=0;u.lang='ko-KR';if(v){u.voice=v;tried.push(v.name)}if(my==1){u.rate=.88;u.pitch=1.15}
    const bad=()=>{if(over)return;over=1;clearTimeout(w);if(done||id!=sayId){fin();return}if(!navigator.userActivation||navigator.userActivation.hasBeenActive){if(v){weak[v.name]=(weak[v.name]||0)+1;findVoice()}if(my<3){hushAll();const again=()=>setTimeout(go,120);if(my==1){deaf++;rec(again)}else again();return}silent++}setTimeout(fin,est)};
    const w=setTimeout(bad,my==1?1600:1300);
    u.onstart=()=>{clearTimeout(w);t0=performance.now();setTimeout(()=>{if(!over){over=1;fin()}},est*1.7+2000)};
    u.onend=()=>{if(over)return;if(letters&&(!t0||performance.now()-t0<letters*(window.__quick??40))){bad();return}over=1;clearTimeout(w);silent=0;fin()};
    u.onerror=e=>{if(/interrupted|canceled/.test(e?.error||'')&&id!=sayId){over=1;clearTimeout(w);fin()}else bad()};
    window.__u=u;try{synth.resume?.();synth.speak(u)}catch{bad()}};
  if(DROID||deaf>1||!synth||(!voice&&synth.getVoices().length))rec(old);else old()})}
async function lines(a,on){const my=screenId;for(let i=0;i<a.length;i++){if(my!=screenId)return false;on?.(i);if(!await say(a[i])||my!=screenId)return false;await wait(150)}return true}
let guideText=[],pending=false;
const guide=(a,on)=>{guideText=a;pending=!navigator.userActivation?.hasBeenActive;return lines(a,on)};
addEventListener('pointerdown',e=>{snd();if(pending){pending=false;if(!e.target.closest?.('button'))lines(guideText)}},true);

/* ── 3D 무대 ── */
const cv=$('#c'),r3=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r3.autoClear=false;r3.toneMapping=THREE.ACESFilmicToneMapping;r3.toneMappingExposure=1.12;r3.shadowMap.enabled=true;r3.shadowMap.type=THREE.PCFSoftShadowMap;
let dpr=Math.min(devicePixelRatio||1,2),W=1,H=1;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,120),sky=0xa9dcef;scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,26,70);
const envS=new THREE.Scene();{const q=(c,x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);envS.add(m)};envS.background=new THREE.Color(0x9a8878);q(0xffffff,-4,6,4,5,4,5);q(0xcfe8ff,5,3,3,3,5,2.5);q(0xffe0b8,0,2,-6,8,3,2)}
const env=new THREE.PMREMGenerator(r3).fromScene(envS,.03).texture;
const lights=(s,sh)=>{const k=new THREE.DirectionalLight(0xffeed8,2.1);k.position.set(-4,9,7);if(sh){k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-9,right:9,top:9,bottom:-7,near:.5,far:32});k.shadow.bias=-.0008;k.shadow.normalBias=.06;k.shadow.radius=5}s.add(k,k.target,new THREE.HemisphereLight(0xe6f3ff,0xd0a070,.85));s.environment=env;return k};
const key=lights(scene,1),over=new THREE.Scene(),ocam=new THREE.OrthographicCamera(0,1,0,-1,-600,600);lights(over);
const thumbS=new THREE.Scene(),tcam=new THREE.PerspectiveCamera(24,1,.1,60);lights(thumbS);
const TH={},THC={};
function thumb(id,f,spin=.35){if(TH[id])return TH[id];const o=f(),n=Math.min(200,W,H)|0,px=Math.floor(n*dpr);thumbS.add(o);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V()),s=b.getSize(V()),d=Math.max(s.length()*.86,Math.max(s.x,s.y)*1.02)/(2*Math.tan(.21));
  tcam.position.set(c.x+d*Math.sin(-spin),c.y+d*.28,c.z+d*Math.cos(spin));tcam.lookAt(c);r3.setScissorTest(true);r3.setViewport(0,0,n,n);r3.setScissor(0,0,n,n);r3.setClearColor(0,0);r3.clear();r3.render(thumbS,tcam);
  const q=document.createElement('canvas');q.width=q.height=px;q.getContext('2d').drawImage(cv,0,cv.height-px,px,px,0,0,px,px);r3.setScissorTest(false);r3.setViewport(0,0,W,H);thumbS.remove(o);THC[id]=q;return TH[id]=q.toDataURL()}
const itemPic=k=>thumb('it'+k,ITEMS[k].f,ITEMS[k].k=='wall'||ITEMS[k].k=='paper'?.12:.45),icon=k=>thumb('ic'+k,ICONS[k],['coin','back','say','ok','turn','heart','star','pen','mail'].includes(k)?0:.4);
const picOf=k=>ITEMS[k]?itemPic(k):thumb(k,WORDM[k]),wordPic=l=>picOf(WORDS[l][1]),WK=new Map(WL);
const icons=()=>$$('img[data-i]').forEach(i=>{if(!i.src)i.src=icon(i.dataset.i)});

/* 들판: 계절에 따라 바뀐다 (season.js) */
const field=outdoors(calm),out=field.g;scene.add(out);const weather=()=>field.set(seasonOf(new Date(),S.th),scene);weather();
const stageG=grp();scene.add(stageG);{const d=mesh(new THREE.CylinderGeometry(2.5,2.7,.35,48),0xf3c987,0,-.18,0),r=mesh(new THREE.TorusGeometry(2.52,.09,12,60),0xe5484d,0,0,0);r.rotation.x=Math.PI/2;stageG.add(d,r)}

/* 집: 방 일곱 개와 마당 (house.js) */
const house=makeHouse(field.tree);house.visible=false;scene.add(house);const YARD=7;

/* 캐릭터 */
let pig,bull,screen='start',screenId=0,T=0;const place={pig:V(),bull:V(8,0,-1)};
const parts=[];
function hearts(n=14){const p=pig.g.position,s=pig.g.scale.x;for(let i=0;i<n;i++){const h=heart(pick([0xff4d6d,0xff7fae,0xe5383b]));h.position.set(p.x+(R()-.5)*1.4*s,p.y+(1.5+R())*s,p.z+1.1*s);const v=V((R()-.5)*3.2,2.2+R()*2.2,1.2+R()*2.6).multiplyScalar(s);h.castShadow=false;h.scale.setScalar(.001);scene.add(h);parts.push({o:h,v,t:-i*.07,life:1.9,s:(.35+R()*.45)*s,g:-1.2*s,sp:(R()-.5)*4})}}
const coins=[];
function coinsTo(n,x,y,from){const b=$('#gold').getBoundingClientRect();const k=Math.min(n,12);for(let i=0;i<k;i++){const c=coin();c.scale.setScalar(.001);over.add(c);coins.push({o:c,t:-i*.07,x0:x+(R()-.5)*90,y0:y+(R()-.5)*60,x1:b.left+34,y1:b.top+28,i})}
  const a=S.gold-n,st=performance.now();const tick=()=>{const p=Math.min(1,Math.max(0,(performance.now()-st-600)/900));$('#gn').textContent=Math.round(a+n*p);if(p<1&&goldN==my)requestAnimationFrame(tick)},my=++goldN;tick()}
let goldN=0;const showGold=()=>{goldN++;$('#gn').textContent=S.gold};
const earn=(n,x,y)=>{S.gold+=n;S.earned+=n;save();coinsTo(n,x,y)};

/* 입체 글자 카드: 투명 단추 자리에 3D 판을 겹쳐 그린다 */
const tiles=new Set(),texC={};
/* look: 글꼴·색·크기를 바꾼 모습. 겉모습이 아니라 글자를 보게 한다 (쓰고 나면 지운다) */
const FONTS=['Jua','Gowun Batang','Gaegu','Do Hyeon','Jua'],INKS=['#4a2c1d','#1f4f8f','#a82a30','#2f7036','#6f3a8a'],newLook=l=>{const f=pick(FONTS);let ok=0;try{ok=document.fonts.check(`40px "${f}"`,l)}catch{}return{f:ok?f:'Jua',c:pick(INKS),s:(.82+R()*.24)*({'Gaegu':1.4,'Gowun Batang':1.1}[ok?f:'']||1),r:(R()-.5)*.24}};
function iconTex(k){if(texC['#'+k])return texC['#'+k];icon(k);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=k=='ok'?'#ffe9a6':'#fff6e4';x.fillRect(0,0,256,256);x.drawImage(THC['ic'+k],24,24,208,208);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return texC['#'+k]=[t,null]}
function texs(l,k){if(!k&&texC[l])return texC[l];const mk=(bg,fg,bl)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,256);x.fillStyle=fg;if(k){x.translate(128,128);x.rotate(k.r);x.translate(-128,-128)}x.font=`${k?'bold ':''}${(l.length>1?120:190)*(k?.s||1)}px ${k?`"${k.f}",`:''}Jua,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';if(bl)x.filter='blur(3px)';const m=x.measureText(l),h=m.actualBoundingBoxAscent-m.actualBoundingBoxDescent;x.fillText(l,128+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,128+h/2);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const a=mk('#fff6e4',k?.c||'#4a2c1d'),b=mk('#fff','#000',1);a.colorSpace=THREE.SRGBColorSpace;return k?[a,b]:texC[l]=[a,b]}
/* 단어 카드: 그림 + 글자 */
function wordTex(w){if(texC['w'+w])return texC['w'+w];const k=WK.get(w);picOf(k);const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d');x.fillStyle='#fff6e4';x.fillRect(0,0,384,384);x.drawImage(THC[ITEMS[k]?'it'+k:k],72,0,240,240);x.fillStyle='#4a2c1d';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.min(118,360/w.length)}px Jua,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`;x.fillText(w,192,308);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return texC['w'+w]=[t,null]}
const tileG=rboxG(1,1,.3,.09),faceG=(()=>{const g=new THREE.PlaneGeometry(.8,.8);g.translate(0,0,.152);return g})();
class Tile{constructor(l,o={}){this.l=l;const[a,b]=this.tx=o.icon?iconTex(o.icon):o.word?wordTex(l):o.look?texs(l,o.look):texs(l);this.own=!!o.look;this.f=new THREE.Mesh(faceG,o.word||o.icon?new THREE.MeshBasicMaterial({map:a,toneMapped:false,transparent:true}):new THREE.MeshStandardMaterial({map:a,bumpMap:b,bumpScale:6,roughness:.5,transparent:true}));
    this.b=mesh(tileG,new THREE.MeshStandardMaterial({color:0xfff6e4,roughness:.5}));this.e=mesh(tileG,new THREE.MeshStandardMaterial({color:o.c||0xee8a2c,roughness:.5}),0,-.035,-.1);this.e.scale.set(1.03,1.03,.8);if(o.word)this.f.scale.set(1.12,1.12,1);
    this.g=grp(this.b,this.f,this.e);over.add(this.g);this.el=o.el;this.x=o.x||0;this.y=o.y||0;this.w=o.w||100;this.k=0;this.k1=1;this.t=-(o.d||0);this.shake=0;this.pop=0;this.glow=0;tiles.add(this);this.fit()}
  fit(){if(this.el){const r=this.el.getBoundingClientRect();this.x=this.cx=r.left+r.width/2;this.y=this.cy=r.top+r.height/2;this.w=r.width}}
  to(x,y,w,d=.6){this.a={x0:this.x,y0:this.y,w0:this.w,x,y,w:w||this.w,t:0,d};return this}
  face(k){this.f.material.map=iconTex(k)[0]}
  kill(){this.k1=0;this.dead=1}
  up(dt){this.t+=dt;if(this.t<0){this.g.scale.setScalar(.001);return}this.k+=(this.k1-this.k)*Math.min(1,dt*10);this.shake*=Math.exp(-4*dt);this.pop*=Math.exp(-3.2*dt);
    if(this.a){const a=this.a;a.t+=dt;const p=Math.min(1,a.t/a.d),e=p*p*(3-2*p);this.x=a.x0+(a.x-a.x0)*e;this.y=a.y0+(a.y-a.y0)*e;this.w=a.w0+(a.w-a.w0)*e;if(p==1)this.a=null}
    const gl=this.glow?1+Math.sin(T*8)*.05:1,s=this.w*Math.max(.001,this.k)*(1+this.pop*.22)*gl;this.g.scale.set(s,s,s);
    this.g.position.set(this.x+Math.sin(this.t*42)*this.shake*14,-this.y,this.glow||this.pop>.05?120:0);this.g.rotation.set(-.2+Math.sin(T*1.5+this.x)*.03,Math.sin(T*1.2+this.y)*.07+(this.pop>.03?this.pop*Math.PI*2:0),Math.sin(this.t*30)*this.shake*.12);
    this.e.material.emissive.setHex(this.glow?0x7a4a00:0);
    if(this.dead&&this.k<.03){over.remove(this.g);tiles.delete(this);if(this.own)this.tx.forEach(t=>t?.dispose());this.f.material.dispose();this.b.material.dispose();this.e.material.dispose()}}}
const clearTiles=()=>tiles.forEach(t=>t.kill());

/* 화면 배치 */
function fitCards(box,n,maxC){const a=box.getBoundingClientRect();let best=[0,1];for(let c=1;c<=Math.min(n,maxC||n);c++){const r=Math.ceil(n/c),w=Math.min((a.width-14*(c-1))/c,(a.height-14*(r-1))/r);if(w>best[0])best=[w,c]}box.style.setProperty('--w',Math.floor(Math.min(best[0],190))+'px');box.style.setProperty('--c',best[1])}
function size(){W=innerWidth;H=innerHeight;r3.setPixelRatio(dpr);r3.setSize(W,H,false);ocam.right=W;ocam.bottom=-H;ocam.updateProjectionMatrix();field.place(screen,W/H);const f=$('#fx');f.width=W;f.height=H;if(screen=='play'&&Q.n)fitQ();if(screen=='lesson')sizeMk();if(screen=='write')sizePad();if(screen=='map')drawMap();tiles.forEach(t=>t.fit())}
addEventListener('resize',size);
const HB=[4.7,4.4];let camK=V(0,2,12),shakeC=0;
function camera(dt){cam.aspect=W/H;const st=$('#'+screen+' .stage').getBoundingClientRect(),cy0=0;let tan=0,cx=W/2,cy=H/2,look=V(0,2.05,0),d,up=.7;
  if(screen=='home'){homeView(dt);return}cam.fov=32;tan=Math.tan(Math.PI*32/360);
  if(!st.width){d=13}
  else{cx=st.left+st.width/2;cy=st.top+st.height/2;d=Math.max(HB[0]/(2*tan)*H/st.height,(screen=='treasure'?5.4:HB[1])/(2*tan)*H/st.width);d=Math.min(d,30);look.y=2.0}
  const p=V(look.x,look.y+up,look.z+d);if(shakeC>.01&&!calm)p.add(V((R()-.5)*shakeC,(R()-.5)*shakeC,0));shakeC*=Math.exp(-5*dt);
  cam.position.copy(p);cam.lookAt(look);cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  key.target.position.set(look.x,0,0);key.position.set(look.x-4,9,7)}

/* ── 황소 펀치 ── */
const fx=$('#fx').getContext('2d');let cracks=[],crackA=0;
function crack(){const cx=W/2+(R()-.5)*W*.25,cy=H/2+(R()-.5)*H*.25,L=Math.hypot(W,H)*.6,n=15,rays=[];for(let i=0;i<n;i++){let a=i/n*Math.PI*2+(R()-.5)*.25,x=cx,y=cy;const p=[[x,y]];for(let d=0;d<L;){const s=L*(.05+R()*.09);d+=s;a+=(R()-.5)*.3;x+=Math.cos(a)*s;y+=Math.sin(a)*s;p.push([x,y])}rays.push(p)}cracks.push({cx,cy,rays});crackA=1.5}
function drawFx(dt){if(crackA<=0){if(cracks.length){cracks=[];fx.clearRect(0,0,W,H)}return}crackA-=dt*.62;fx.clearRect(0,0,W,H);fx.globalAlpha=Math.min(1,Math.max(0,crackA));fx.lineJoin='round';
  for(const c of cracks){for(const[col,w,o]of[['#22395080',5,2.5],['#ffffff',2.6,0]]){fx.strokeStyle=col;c.rays.forEach((p,i)=>{fx.lineWidth=w;fx.beginPath();p.forEach(([x,y],j)=>j?fx.lineTo(x+o,y+o):fx.moveTo(x+o,y+o));fx.stroke();const q=c.rays[(i+1)%c.rays.length];fx.lineWidth=w*.6;fx.beginPath();for(const k of[1,2,4])if(p[k]&&q[k]){fx.moveTo(p[k][0]+o,p[k][1]+o);fx.lineTo(q[k][0]+o,q[k][1]+o)}fx.stroke()})}
    const g=fx.createRadialGradient(c.cx,c.cy,0,c.cx,c.cy,70);g.addColorStop(0,'#fffffff0');g.addColorStop(1,'#ffffff00');fx.fillStyle=g;fx.fillRect(c.cx-70,c.cy-70,140,140)}fx.globalAlpha=1}
const anim=(d,f)=>new Promise(r=>{let t=0;const o={u(dt){t+=dt;const p=Math.min(1,t/d);f(p);if(p==1){anims.delete(o);r()}}};anims.add(o)}),anims=new Set();
const bullAt=m=>m==0?V(7.5,0,-2):m==1?V(2.25,0,-1.7):V(2.0,0,-.4);
let bullBusy=0;
async function punch(){bullBusy=1;pig.do('scared');SFX.step();const ray=()=>{const d=V(0,0,.5).unproject(cam).sub(cam.position).normalize();return d};
  const s0=place.bull.clone();const goal=()=>{const d=ray(),p=cam.position.clone().addScaledVector(d,4.1);p.y-=2.55;p.z-=0;return p};
  await anim(.55,p=>{const e=p*p*(3-2*p);place.bull.lerpVectors(s0,goal(),e);place.bull.y+=Math.sin(p*Math.PI)*.8});
  const aim=()=>cam.position.clone().addScaledVector(ray(),1.02);
  for(let n=0;n<3;n++){const i=n%2;await anim(.16,p=>{bull.p[i]=-.12*p;bull.aim[i]=aim()});SFX.whoosh();await anim(.11,p=>{bull.p[i]=p*p;bull.aim[i]=aim()});SFX.punch();shakeC=.5;crack();try{navigator.vibrate?.(120)}catch{}await wait(150);await anim(.2,p=>{bull.p[i]=1-p;bull.aim[i]=aim()})}
  bull.aim=[null,null];const s1=place.bull.clone();await wait(350);await anim(.8,p=>{place.bull.lerpVectors(s1,V(9,0,-2),p*p*(3-2*p));place.bull.y+=Math.abs(Math.sin(p*9))*.35});bullBusy=0}

/* ── 글자 찾기 · 단어 찾기 (Q.mode: 'f' 글자, 'w' 단어) ── */
const Q={n:0,mode:'f'},m=l=>S.stat[l]?.m||0,END=STAGES.length*2,cur=()=>STAGES[S.stage>>1]||REVIEW,rv=()=>S.stage<END&&S.stage%2==1,stepN=i=>(i%2?'복습 ':'')+`${(i>>1)+1}단계`,RWS=[5,10,20,30,50,100],rw=()=>S.rw||10;
// 오답 후보: 같은 단계 글자. 복습에만 나오는 글자(너, 도…)는 자음이나 모음이 같은 글자
function others(t){const s=STAGES.find(s=>s.L.includes(t)),i=s?.L.indexOf(t),p=split(t);let a=!s?REVIEW.L.filter(l=>{const q=split(l);return q.length==2&&(q[0]==p[0]||q[1]==p[1])}):s.L==DBL?[...DBL,...CON]:s==cur()&&!rv()?s.L.slice(0,Math.max(6,i+3)):s.L;
  return a.filter(l=>l!=t&&heard(l)!=heard(t))} // 소리가 같은 글자(갇·갓·갖, 애·에)는 듣고 구별할 수 없으니 함께 내지 않는다
async function next(){const L=cur().L;Q.q=(Q.q||0)+1;const known=L.filter(l=>m(l)>0),nu=L.find(l=>m(l)<1);S.rev=S.rev.filter(l=>REVIEW.L.includes(l));
  S.rd||=[];S.mis||={};const td=today(),due=S.rev.find(l=>l!=Q.l&&Q.q>=(Q.gap||0))||(Q.q%2==0?Object.keys(S.mis).find(l=>l!=Q.l&&S.mis[l]!=td&&REVIEW.L.includes(l)):null); // 틀린 글자는 몇 문제 뒤에, 그리고 다음 날 한 번 더
  const todo=rv()?L.filter(l=>!S.rd.includes(l)):[];let t=due||(rv()?pick(todo.filter(l=>l!=Q.l))||todo[0]:Q.q%3==0&&known.length>2?known.sort((a,b)=>m(a)-m(b)||R()-.5).find(l=>l!=Q.l)||nu:nu);if(!t)t=pick(L);
  Q.l=t;Q.miss=0;const box=clearQ(),easy=m(t)<1||!S.stat[t],ways=easy||Q.show?['find']:WAYS(t).filter(w=>w!=Q.way);Q.way=pick(ways)||'find';Q.fw=Q.way=='first'?pick(FIRST[t]):'';
  const n=readQ()?3:easy&&L.indexOf(t)<4?4:6;let ot=shuf(others(t));if(!easy)ot.sort((a,b)=>alike(b,t)-alike(a,t));if(Q.way=='sound')ot=ot.filter(l=>alike(l,t)<.5||DBL.includes(l)==DBL.includes(t)); /* 그와 끄는 소리만으로 가리기 어렵다 */
  const near=easy||readQ()?ot.slice(0,n-1):[...ot.slice(0,3),...shuf(ot.slice(3)).slice(0,n-4)],set=shuf([t,...near]);
  // 정답 글자는 화면에 보이지 않고 소리로만 알려 준다. 소리가 안 나는 기기에서만 글자를 보여 준다.
  const my=screenId;dots();
  if(!S.stat[t]&&!S.seen['i'+t]){ // 처음 만나는 글자는 문제 전에 한 번만, 만들어지는 모습과 함께 소개하고 치운다
    ask('새 '+kind(t));pig.do('talk');const p=split(t),a=p.length==3?[make(p[0],p[1]),p[2]]:p.length==2?p:JOIN[t]?[...JOIN[t]]:null,c=box.getBoundingClientRect();
    if(a)join(a,t,0,[],'#cards',p.length==1);else new Tile(t,{x:c.left+c.width/2,y:c.top+c.height/2,w:Math.min(230,c.width*.6,c.height*.8),c:0x55b35c});
    await Promise.all([say(meet(t)),wait(a?3300:0)]);await wait(500);if(my!=screenId)return;S.seen['i'+t]=1;clearTiles();await wait(350);if(my!=screenId)return}
  deal(set,0,!easy);return reask()}
const readQ=()=>Q.mode=='f'&&(Q.way=='readn'||Q.way=='reads');
function clearQ(){Q.on=0;Q.show=silent>1;const box=$('#cards');clearTiles();box.replaceChildren();return box}
const colsQ=()=>Q.w2?(H<=480&&W>H?4:2):0;
function fitQ(){const box=$('#cards');if(!readQ()){fitCards(box,Q.n,colsQ());return}const a=box.getBoundingClientRect(),c=a.width>a.height*1.9?4:3,w=Math.min((a.width-14*(c-1))/c,c==4?a.height:(a.height-14)/2,170);box.style.setProperty('--w',Math.floor(w)+'px');box.style.setProperty('--c',c);box.firstChild.style.gridColumn=c==4?'auto':'1/-1'}
function deal(set,word,look){const box=$('#cards'),read=!word&&readQ();Q.sel=null;Q.big=null;if(!set.includes(Q.l))set[0]=Q.l; /* 정답 카드는 반드시 있다 */ Q.n=set.length;Q.on=1;ask();Q.w2=word;if(read)box.append(el('div'));fitQ();
  Q.t=set.map((l,j)=>{const b=el('button');b.setAttribute('aria-label',word?l:read?`소리 ${j+1}`:name(l));box.append(b);const tl=new Tile(l,{el:b,word,icon:read?'say':0,look:look&&!word&&!read?newLook(l):0,d:.1+j*.07,c:[0xee8a2c,0x3a86c8,0x55b35c,0xff7fae,0xb06ed0,0xf5b51f][j%6]});b.onclick=()=>tap(tl);return tl});if(read)Q.big=new Tile(Q.l,{el:box.firstChild,look:{...newLook(Q.l),r:0},c:0x55b35c});Q.t.forEach(t=>t.fit());box.style.pointerEvents='auto';pig.do('talk');dots()}
/* 단어 찾기: 자음 → 모음 → 받침 차례로 묻는다. 열 문제가 한 묶음 */
const KINDS=['자음','모음','받침'];
async function nextW(){if(S.wb.length>=10)S.wb=[];const k=KINDS[S.wb.length%3],qs=wordQs.filter(q=>q.k==k&&q.l!=Q.w?.l),w=Q.w=pick(qs);let t=pick(w.yes);if(t==Q.l)t=pick(w.yes);Q.l=t;Q.miss=0;clearQ();const pool=shuf(w.no);deal(shuf([t,...pool.slice(0,3)]),1);return reask()}
// 글자를 보고 소리 고르기: 카드 세 장이 차례로 소리를 낸다. 한 번 누르면 들어 보고, 또 누르면 고른다
const voiceOf=l=>Q.way=='readn'?name(l):sound(l);
async function reask(){if(Q.mode=='w')return say(wordAsk(Q.w),Q.show);if(!readQ())return say(question(Q.way,Q.l,Q.fw),Q.show);const q=Q.q,ts=Q.t,live=()=>q==Q.q&&Q.t==ts&&Q.on;if(!await say(question(Q.way,Q.l)))return;
  for(const t of ts){if(!live())return;t.pop=.3;if(!await say(voiceOf(t.l)+'!',0))return;await wait(120)}if(live())say('눌러서 들어 보고, 맞으면 한 번 더 눌러!')}
function ask(t){const w=Q.mode=='w'&&Q.w;$('#ask b').textContent=Q.show&&!t?(w?w.l:Q.l):'';$('#ask span').textContent=t||(w?{자음:'이 자음이 있는 단어',모음:'이 모음이 있는 단어',받침:'이 받침이 있는 단어'}[w.k]:{readn:'이름이 뭘까?',reads:'어떻게 읽을까?',first:'첫소리 찾기'}[Q.way]||kind(Q.l)+' 찾기');const g=$('#askp'),k=!t&&!w&&Q.way=='first'&&WK.get(Q.fw);g.hidden=!k;if(k)g.src=picOf(k)}
const dots=()=>{const w=Q.mode=='w',L=cur().L,lv=$('#lvl');lv.hidden=false;lv.textContent=w?`${Math.min(10,S.wb.length+(Q.on?1:0))} / 10`:S.stage<END?`${stepN(S.stage)}  ${L.filter(l=>rv()?S.rd?.includes(l):m(l)>0).length} / ${L.length}`:'모두 깸';
  $('#dots').replaceChildren(...(w?[...Array(10)].map((_,i)=>el('i',S.wb[i]==1?'on':S.wb[i]==0?'no':'')):[0,1,2,3,4].map(i=>el('i',i<(S.combo||0)%5?'on':''))))};
const has=(w,q)=>q.k=='받침'?`${name(q.l)} 받침이`:q.k=='모음'?`${sound(q.l)}, 모음 ${iga(sound(q.l))}`:`${sound(q.l)}, 자음 ${iga(name(q.l))}`;
// 씻는 기계를 산 뒤에는 열다섯 문제마다 조금 지저분해져서 또 씻을 일이 생긴다 (파리는 다시 오지 않는다)
const muddy=()=>{S.cnt=(S.cnt||0)+1;if(S.cnt%15==0&&lv('bath')>1&&Object.keys(ITEMS).some(k=>ITEMS[k].uses&&!ITEMS[k].max&&S.own[k])){S.care.bath=Math.max(1,lv('bath')-1);S.care.bw=1;pig.look(S.care)}};
async function toChest(my,t){S.box=(S.box||0)+1;save();pig.do('happy');hearts(30);await say(t);if(my==screenId){trTry=0;go('treasure')}}
async function tap(t){if(!Q.on||t.dead)return;const my=screenId,w=Q.mode=='w',c=$('#cards').getBoundingClientRect();SFX.tap();
  if(!w&&readQ()&&Q.sel!=t){Q.sel=t;Q.t.forEach(x=>x.face(x==t?'ok':'say'));t.pop=.3;say(voiceOf(t.l)+'!',0);return}
  if(t.l==Q.l){Q.on=0;t.glow=0;if(Q.big){t.kill();t=Q.big}t.pop=1;SFX.yay();const g=Math.max(1,Math.round(rw()*[1,.7,.5,.2][Math.min(3,Q.miss)]));
    note(S,w?'w':'f',S.stage);if(w)S.wb.push(Q.miss?0:1);else{const st=S.stat[t.l]??={ok:0,no:0,m:0};if(!Q.miss){S.rev=S.rev.filter(l=>l!=Q.l);if(S.mis[Q.l]!=today())delete S.mis[Q.l];if(rv()&&cur().L.includes(Q.l)&&!S.rd.includes(Q.l))S.rd.push(Q.l);st.ok++;st.m=Math.min(5,st.m+1)}else{S.mis[Q.l]=today();Q.gap=Q.q+3;if(!S.rev.includes(Q.l))S.rev=[...S.rev,Q.l].slice(-12);st.no++;st.m=Math.max(0,st.m-(Q.miss>1?1:0))}}
    Q.t.forEach(x=>x!=t&&x.kill());t.to(c.left+c.width/2,c.top+c.height/2,Math.min(w?280:230,c.width*(w?.7:.5),c.height*.8),.4);
    if(Q.miss<3){pig.do('happy');SFX.boing();hearts(16)}[0,1,2,3].forEach(SFX.coin);if(!w)S.combo=(S.combo||0)+(Q.miss<3?1:0);muddy();earn(g,t.x,t.y);dots();if(!bullBusy)Q.b=0;
    const wd=!w&&WORDS[Q.l];if(wd)setTimeout(()=>my==screenId&&showWord(Q.l,c.left+c.width/2,c.top+c.height*.42,t),650);
    if(Q.miss<3){await sometimes(snd(),CHARS[S.ch]?S.ch:'pig');if(my!=screenId)return}
    await say(w?`${Q.l}! ${Q.l}에는 ${has(Q.l,Q.w)} 있어! 딩동댕!`:`${speak(Q.l)} 딩동댕!${wd?` ${wd[0]}!`:''}`);$('#word').classList.remove('on');if(my!=screenId)return;await wait(250);if(my!=screenId)return;
    if(w){if(S.wb.length>=10){const n=S.wb.filter(x=>x).length;S.wb=[];save();if(n==10){await toChest(my,'우와! 열 문제를 모두 한 번에 맞혔어! 어? 저게 뭐지?');return}await say(`열 문제 끝! ${n}개를 한 번에 맞혔어. 열 개를 모두 한 번에 맞히면 보물상자를 줄게! 다시 해 보자!`);if(my!=screenId)return}nextW();return}
    if(Q.miss<3&&S.combo%5==0){const b=rw()*2;earn(b,W/2,H/2);pig.do('happy');hearts(26);SFX.yay();await say(`다섯 번 맞혔다! 보너스 골드 ${b}개!`);if(my!=screenId)return}
    if(S.stage<END&&cur().L.every(l=>rv()?S.rd.includes(l):m(l)>0)){const was=S.stage,s=++S.stage,n=s>>1,end=s>=END;S.rd=[];if(end)S.done=1;locks();note(S,'c',was);const nx=end?'복습까지 열두 단계를 모두 깼어! 단어 찾기랑 글자 만들기 자물쇠가 열렸어!':s%2?`${stepN(was)}를 깼어! 다음은 ${stepN(s)}야. 배운 글자를 마구 섞어서 낼게!`:`${stepN(was)}를 깼어! 다음은 ${stepN(s)}, ${iya(['','모음','쌍자음','두 모음이 만난 모음','자음이랑 모음이 만난 글자','받침이 있는 글자'][n])}!`;
      const box=!S.clr[was];S.clr[was]=1;if(box)S.box=(S.box||0)+1;save();stampAt={i:was,box,nx};pig.do('happy');hearts(30);SFX.yay();await wait(900);if(my==screenId)go('map');return}
    next()}
  else{Q.miss++;t.shake=1;SFX.no();if(Q.miss<3){Q.on=0;setTimeout(()=>{if(my==screenId)Q.on=1},350);pig.do('no');Q.b=Q.miss;SFX.step();const b=Q.miss==2?'황소가 온다! ':'',h=(!w&&readQ()?`${Q.way=='readn'?`${iya(name(t.l))}? 아니야.`:`${sound(t.l)}? 아니야.`} `:w?`${t.l}에는 ${has(t.l,Q.w)} 없어. `:tell(t.l)+' ')+b;if(readQ()){Q.sel=null;Q.t.forEach(x=>x.face('say'));say(h+'다시 들어 보고 골라 봐!');return}say(h+(w?wordAsk(Q.w):Q.way=='find'?`${eul(name(Q.l))} 다시 찾아봐! ${sound(Q.l)}!`:'다시! '+question(Q.way,Q.l,Q.fw)),Q.show);if(!Q.show)cap((w?`${t.l}! 여기에는 없어. `:tell(t.l)+' ')+b+'다시 듣고 찾아봐!')}
    else if(Q.miss==3){Q.on=0;if(!w)S.stat[Q.l]??={ok:0,no:0,m:0};cap('');sayId++;hushAll();await punch();if(my!=screenId)return;Q.b=0;Q.on=1;const a=Q.t.find(x=>x.l==Q.l);a.glow=1;Q.sel=readQ()?a:null;say(`괜찮아! 반짝이는 카드가 ${iya(readQ()?voiceOf(Q.l):name(Q.l))}. 눌러 봐!`)}}}
const WRULES=['단어 찾기야! 내가 말하는 자음이나 모음, 받침이 들어 있는 단어를 찾아서 눌러!','열 문제를 모두 한 번에 맞히면 보물상자를 줄게. 시작!'];
const myName=()=>(CHARS[S.ch]||CHARS.pig).n;
const RULES=()=>[`안녕! 나는 ${iya(myName())}. 글자 찾기 규칙을 알려 줄게.`,'내가 하는 말을 잘 듣고, 맞는 카드를 눌러! 스피커를 누르면 다시 들려줄게.','맞히면 내가 뱃살을 출렁출렁, 하트를 날리고 골드를 줄게!','세 번 틀리면 황소가 나타나서 권투 장갑으로 쾅!','골드를 모으면 가게에서 간식이랑 물건을 사서, 우리 집을 꾸밀 수 있어. 시작!'];
async function rules(){const ok=await guide(RULES(),i=>{if(i==0){pig.do('talk');SFX.oink()}if(i==1)pig.do('talk');if(i==2){pig.do('happy');SFX.boing();hearts(14)}if(i==3){Q.b=2;SFX.step()}if(i==4){Q.b=0;pig.do('happy')}});return ok}

/* ── 글자 만들기 ── */
const LS=[
 {a:['ㄱ','ㅏ'],say:'글자는 자음이랑 모음이 만나서 만들어져.'},
 {a:['ㄱ','ㅏ'],r:'가',say:'자음 그, 모음 아. 둘이 합치면… 가!'},
 {a:['ㄴ','ㅏ'],r:'나',say:'모음 아는 자음 오른쪽에 붙어. 느, 아, 나!'},
 {a:['ㄱ','ㅗ'],r:'고',say:'모음 오는 자음 아래에 붙어. 그, 오, 고!'},
 {a:['고','ㅁ'],r:'곰',say:'글자 밑에 자음을 하나 더 놓으면 받침이야. 고, 밑에 미음, 곰!'},
 {a:['가','ㄱ'],r:'각',say:'가, 밑에 기역, 각!'},
 {a:['가','ㄴ'],r:'간',say:'가, 밑에 니은, 간!'}];
const below=x=>[...'ㅗㅛㅜㅠㅡ'].includes(x)||CON.includes(x);
async function join(a,r,fast,keep=[],where='#board',side=0){const b=$(where).getBoundingClientRect(),w=Math.min(b.width*.32,b.height*.4,170),cx=b.left+b.width/2,cy=b.top+b.height/2,my=screenId,v=!side&&below(a[1]),o=w*.72;
  tiles.forEach(t=>keep.includes(t)||t.kill());const A=new Tile(a[0],{x:cx-(v?0:o),y:cy-(v?o:0),w,c:0x3a86c8}),B=new Tile(a[1],{x:cx+(v?0:o),y:cy+(v?o:0),w,c:VOW.includes(a[1])?0xe5484d:0xf5b51f,d:.25});
  if(!r)return;await wait(fast?650:2300);if(my!=screenId||A.dead)return;A.to(cx-(v?0:w*.3),cy-(v?w*.3:0),w,.35);B.to(cx+(v?0:w*.3),cy+(v?w*.3:0),w,.35);await wait(330);if(my!=screenId||A.dead)return;A.kill();B.kill();SFX.merge();const t=new Tile(r,{x:cx,y:cy,w:Math.min(w*1.7,b.height*.8),c:0x55b35c});t.pop=1;pig.do('happy');hearts(6)}
async function lesson(){$('#lesson').classList.remove('free');$('#new').hidden=true;$('#skip').textContent='내가 만들기';const my=screenId;
  const ok=await guide(LS.map(s=>s.say),i=>{join(LS[i].a,LS[i].r);pig.do('talk')});if(ok&&my==screenId)free()}
const mk={c:null,v:null};
function sizeMk(){if(!$('#lesson').classList.contains('free'))return;const w=$('#mk').getBoundingClientRect().width,k=Math.floor(Math.min((w-48)/7,H/(H>W?13:8.6)));$$('#mk .cards').forEach(e=>e.style.setProperty('--w',k+'px'))}
function free(){S.seen.lesson=1;save();clearTiles();$('#lesson').classList.add('free');$('#skip').textContent='설명 다시 듣기';mk.c=mk.v=mk.r=null;mk.busy=0;$('#new').hidden=true;
  for(const[id,L,k,c]of[['#mc',CON,'c',0x3a86c8],['#mv',VOW,'v',0xe5484d]])$(id).replaceChildren(...L.map(l=>{const b=el('button');b.setAttribute('aria-label',name(l));b.dataset.l=l;b.onclick=()=>pickMk(k,l);return b}));
  sizeMk();mk.t=$$('#mk .cards button').map((b,i)=>new Tile(b.dataset.l,{el:b,d:i*.02,c:i<14?0x3a86c8:0xe5484d}));guide(['이제 네가 만들어 봐! 파란 자음 하나, 빨간 모음 하나를 눌러. 그다음에 받침도 붙일 수 있어!'])}
// 자음+모음으로 글자가 되면(mk.r) 자음 카드가 노란색으로 바뀌고, 이때 누른 자음은 받침이 된다
function mkMode(r){mk.r=r;mk.t.forEach((x,i)=>{x.glow=0;if(i<14)x.e.material.color.setHex(r?0xf5b51f:0x3a86c8)});$('#new').hidden=!r}
function newMk(){mk.c=mk.v=null;mkMode(null);tiles.forEach(t=>mk.t.includes(t)||t.kill())}
async function pickMk(k,l){if(mk.busy)return;SFX.tap();const my=screenId,keep=mk.t,hold=k=='c'&&mk.r;
  if(!hold){mk[k]=l;keep.forEach(x=>{if(CON.includes(x.l)==(k=='c'))x.glow=0});keep.find(x=>x.l==l).glow=1}
  if(!mk.c||!mk.v){say(k=='c'?`${sound(l)}! 이제 빨간 모음을 눌러.`:`${sound(l)}! 이제 파란 자음을 눌러.`);return}
  mk.busy=1;note(S,'m');const r=mk.last=hold?make(mk.c,mk.v,l):make(mk.c,mk.v),a=hold?[mk.r,l]:[mk.c,mk.v];
  await Promise.all([join(a,r,1,keep),say(hold?`${mk.r} 밑에 ${name(l)} 받침, ${r}!`:`${sound(a[0])}, ${sound(a[1])}, ${r}!`)]);if(my!=screenId)return;
  if(!S.made[r]){S.made[r]=1;earn(3,W/2,H/3);SFX.coin(0)}
  if(hold){mk.c=mk.v=null;mkMode(null)}else mkMode(r);mk.busy=0;say(hold?'또 만들어 볼까? 파란 자음을 눌러.':'노란 자음을 누르면 받침이 붙어!')}

function showWord(l,x,y,tile){const e=$('#word'),[w]=WORDS[l];e.querySelector('img').src=wordPic(l);const b=e.querySelector('b');b.replaceChildren();const f=el('i');f.textContent=w[0];b.append(f,w.slice(1));e.style.left=x+'px';e.style.top=y+'px';e.classList.add('on');if(tile)tile.to(x-e.offsetWidth*.5-52,y-e.offsetHeight*.3,Math.min(92,tile.w*.5),.35);SFX.merge()}

/* ── 따라 쓰기: 획순대로 점을 따라가면 색이 채워진다 ── */
const ALL=[...CON,...VOW],pad=$('#pad'),px=pad.getContext('2d'),Wr={i:0,k:0,n:0,on:0};
const dense=p=>{const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.025));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(p.at(-1));return o};
function sizePad(){const r=$('#padw').getBoundingClientRect(),w=Math.floor(Math.min(r.width,r.height,560));pad.style.width=pad.style.height=w+'px';pad.width=pad.height=w*Math.min(dpr,2)}
function writeAt(i,intro){Wr.i=(i+24)%24;if(S.wi!==Wr.i){S.wi=Wr.i;save()}const l=ALL[Wr.i];Wr.l=l;Wr.S=STROKES[l].map(dense);Wr.k=0;Wr.n=0;Wr.on=1;Wr.demo=0;$('#word').classList.remove('on');pig.do('talk');const a=[...(intro?['손가락으로 글자를 따라 써 보자! 숫자 순서대로, 반짝이는 점을 따라가면 돼.']:[]),`${sound(l)}! ${eul(name(l))} 써 보자!`];guide(a)}
function drawPad(dt){const w=pad.width,q=w*.105;if(!w||!Wr.S)return;px.clearRect(0,0,w,w);px.lineCap=px.lineJoin='round';const path=(p,n=p.length)=>{px.beginPath();for(let i=0;i<n;i++)i?px.lineTo(p[i][0]*w,p[i][1]*w):px.moveTo(p[i][0]*w,p[i][1]*w);if(n==1)px.lineTo(p[0][0]*w+.1,p[0][1]*w);px.stroke()};
  px.strokeStyle='#e3c596';px.lineWidth=2*w/500;px.setLineDash([w*.02,w*.02]);px.beginPath();px.moveTo(w/2,w*.05);px.lineTo(w/2,w*.95);px.moveTo(w*.05,w/2);px.lineTo(w*.95,w/2);px.stroke();px.setLineDash([]);
  for(const[c,b,o]of[['#c9a26a',q*1.22,0],['#ecd5ab',q*1.05,w*.006]]){px.strokeStyle=c;px.lineWidth=b;px.save();px.translate(0,o);Wr.S.forEach(p=>path(p));px.restore()}
  for(const[c,b,o]of[['#a82a30',q,w*.008],['#e5484d',q*.94,0],['#ff8f8f',q*.22,-q*.2]]){px.strokeStyle=c;px.lineWidth=b;px.save();px.translate(0,o);Wr.S.forEach((p,i)=>{if(i<Wr.k)path(p);else if(i==Wr.k&&Wr.n)path(p,Wr.n)});px.restore()}
  if(Wr.k<Wr.S.length){const p=Wr.S[Wr.k];Wr.demo+=dt*22;const j=Math.min(p.length-1,Wr.n+Math.floor(Wr.demo%(p.length-Wr.n+12))),d=p[j];px.fillStyle='#fff8';px.beginPath();px.arc(d[0]*w,d[1]*w,q*.46,0,7);px.fill();px.fillStyle='#ffd23f';px.strokeStyle='#b27c0c';px.lineWidth=w*.007;px.beginPath();px.arc(d[0]*w,d[1]*w,q*(.3+Math.sin(T*8)*.03),0,7);px.fill();px.stroke()}
  px.font=`${q*.62}px Jua,sans-serif`;px.textAlign='center';px.textBaseline='middle';Wr.S.forEach((p,i)=>{if(i<Wr.k)return;const a=p[0],b=p[Math.min(4,p.length-1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(a[0]-(b[0]-a[0])/L*.075)*w,y=(a[1]-(b[1]-a[1])/L*.075)*w;px.fillStyle=i==Wr.k?'#3a86c8':'#b99a6b';px.beginPath();px.arc(x,y,q*.4,0,7);px.fill();px.fillStyle='#fff';px.fillText(i+1,x,y+q*.03)})}
let pen=0;const penAt=e=>{if(!Wr.on)return;const r=pad.getBoundingClientRect();for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const x=(c.clientX-r.left)/r.width,y=(c.clientY-r.top)/r.height;for(;;){const p=Wr.S[Wr.k];if(!p)break;let hit=-1;for(let j=Wr.n;j<Math.min(p.length,Wr.n+7);j++)if(Math.hypot(p[j][0]-x,p[j][1]-y)<.105)hit=j;if(hit<0)break;Wr.n=hit+1;Wr.demo=0;if(Wr.n>=p.length){Wr.k++;Wr.n=0;pen=0;tone(520+Wr.k*110,0,.2,'triangle',.18);if(Wr.k==Wr.S.length)wrote();return}break}}};
pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);pen=1;penAt(e)});pad.addEventListener('pointermove',e=>pen&&penAt(e));for(const t of['pointerup','pointercancel'])pad.addEventListener(t,()=>pen=0);
async function wrote(){Wr.on=0;const my=screenId,l=Wr.l,i=Wr.i,first=!S.tr[l],r=pad.getBoundingClientRect();note(S,'t');S.tr[l]=(S.tr[l]||0)+1;S.wi=(i+1)%24;earn(first?8:3,r.left+r.width/2,r.top+r.height/2);[0,1,2].forEach(SFX.coin);SFX.yay();pig.do('happy');hearts(14);await wait(500);if(my!=screenId||Wr.i!=i)return;showWord(l,r.left+r.width/2,r.top+r.height/2);await say(`참 잘 썼어! ${name(l)}, ${WORDS[l][0]}!`);await wait(300);if(my==screenId&&Wr.i==i&&!Wr.on)writeAt(i+1)}
$('#wP').onclick=()=>{SFX.tap();writeAt(Wr.i-1)};$('#wN').onclick=()=>{SFX.tap();writeAt(Wr.i+1)};$('#wR').onclick=()=>{SFX.tap();writeAt(Wr.i)};

/* ── 가게 ── */
const CARE=Object.keys(ITEMS).filter(k=>ITEMS[k].max),lv=k=>S.care[k]||0,BATH=3,cleanAll=CARE.reduce((a,k)=>a+ITEMS[k].max,BATH),cleanNow=()=>CARE.reduce((a,k)=>a+Math.min(lv(k),ITEMS[k].max),Math.min(BATH,lv('bath'))); // 목욕(bath)은 집에 놓은 욕조로, 나머지는 집에 놓은 미용 기계로 한다
const cleanBar=()=>{const n=Math.floor(cleanNow());return[el('span','','깨끗함'),...Array.from({length:cleanAll},(_,i)=>el('i',i<n?'on':''))]};
const TABS=[['snack','간식','donut'],['care','미용실','bath'],['room','거실 가구','sofa'],['bed','침실 가구','bed'],['study','공부방 가구','desk'],['kitchen','부엌 가구','fridge'],['wash','욕실과 화장실','toilet'],['play','놀이방','castle'],['wall','벽','clock'],['yard','마당','trike'],['wear','옷','tee']];let tab='snack';
const inTab=k=>!ITEMS[k].gift&&(ITEMS[k].tab||ITEMS[k].k)==tab||(tab=='wall'&&ITEMS[k].k=='paper')||(tab=='care'&&!!ITEMS[k].uses);
function shop(){$('#tabs').replaceChildren(...TABS.map(([k,n,i])=>{const b=el('button','clay');b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',k==tab);const g=el('img');g.src=itemPic(i);g.alt='';b.append(g);b.onclick=()=>{tab=k;SFX.tap();shop();say(n)};return b}));
  const bar=el('div','clean clay');bar.append(...cleanBar());$('#goods').replaceChildren(...(tab=='care'?[bar]:[]),...Object.keys(ITEMS).filter(inTab).map(k=>{const it=ITEMS[k],b=el('button','clay'+(S.gold<it.p?' no':'')),g=el('img');g.src=itemPic(k);g.alt='';const p=el('span','pr'),c=el('img');c.src=icon('coin');c.alt='골드';p.append(c,String(it.p));b.append(g,it.n,p);if(it.uses){const e=el('em');e.textContent=`${timesOf(k)}번이면 끝 · 하루 한 번`;b.append(e);if(S.own[k]){const o=el('em');o.textContent=S.own[k]+'개 있음';b.append(o)}}else if(S.own[k]){const e=el('em');e.textContent=S.own[k]+'개 있음';b.append(e)}b.onclick=()=>buy(k);return b}))}
function buy(k){SFX.tap();const it=ITEMS[k];const d=$('#buy'),can=S.gold>=it.p;d.replaceChildren();const g=el('img');g.src=itemPic(k);g.alt='';const h=el('h2');h.textContent=it.n;const p=el('div','pr'),c=el('img');c.src=icon('coin');c.alt='골드';p.append(c,String(it.p));const r=el('div','row'),no=el('button','btn b ic'),ni=el('img');ni.src=icon('back');ni.alt='';no.setAttribute('aria-label','그만두기');no.append(ni);no.onclick=()=>{d.close();sayId++;cap('')};r.append(no);
  const y=el('button','btn g',can?'살래요!':'글자 찾으러 가기');y.onclick=()=>{if(!can){d.close();go('map');return}if(S.gold<it.p)return;S.gold-=it.p;S.own[k]=(S.own[k]||0)+1;save();showGold();d.close();shop();SFX.yay();SFX.coin(0);pig.do('happy');hearts(10);say(`${it.n} 샀다! ${it.k=='wear'?'집에 가서 나한테 입혀 줘!':it.k=='snack'?'집에 가서 나한테 먹여 줘!':it.uses?`우리 집에 놓은 다음, 눌러서 ${it.max?'쓰기':'씻기'} 단추를 누르면 돼! 하루에 한 번만 쓸 수 있어.`:'우리 집에 놓아 보자!'}`)};r.append(y);d.append(g,h,p);if(it.uses)d.append(el('p','how',howOf(k)));d.append(r);d.showModal();say(can?`${it.n}! 골드 ${it.p}개야. ${it.uses?`${timesOf(k)}번 쓰면 깨끗해져! 하루에 한 번만 쓸 수 있어. `:''}살까?`:`${it.n}! 골드 ${it.p-S.gold}개가 더 필요해. 글자를 찾으러 가자!`)}

/* ── 깨끗해지기: 기계는 모두 집에 놓고 쓴다(wash, treat) ── */
/* 씻는 양: 한 번에 얼마나 씻기는지(WASH, 모두 3)가 정해져 있고, 남은 횟수는 지금 지저분한 정도에서 나온다. 그래서 "남았는데 안 되는" 일이 없다 */
const WASH={shower:1,bath:1,tub:1.5,washbot:3},timesOf=k=>ITEMS[k].max||Math.ceil(BATH/(WASH[k]||1)),needOf=k=>ITEMS[k].max?Math.max(0,ITEMS[k].max-lv(k)):Math.ceil((BATH-Math.min(BATH,lv('bath')))/(WASH[k]||1)-1e-6);
const PART=['','전부','절반','3분의 1','4분의 1'],howOf=k=>`한 번에 ${PART[timesOf(k)]}${timesOf(k)>1?'씩':''} 깨끗해져요. ${timesOf(k)>1?timesOf(k)+'번 쓰면 끝!':''}<br>하루에 한 번만 쓸 수 있어요.`;
/* 하루 한 번: 놓아 둔 기계마다(p.u), 그리고 상자에 넣었다 꺼내도 못 쓰게 가진 수만큼(S.ud) */
const usedN=k=>S.ud?.d==today()?S.ud.n[k]||0:0,usedUp=o=>o.p.u==today()||usedN(o.p.k)>=(S.own[o.p.k]||1),useUp=o=>{const k=o.p.k,d=today();if(S.ud?.d!=d)S.ud={d,n:{}};S.ud.n[k]=(S.ud.n[k]||0)+1;o.p.u=d;note(S,'b')};
const toss=(f,n,v0,life,s,g=0,at0=V())=>{for(let i=0;i<n;i++){const o=f(i),a=R()*7;o.castShadow=false;o.position.set(Math.cos(a)*1.2,.9+R()*2.4,1+R()*.6).multiplyScalar(at0.x||at0.z?.62:1).add(at0);o.scale.setScalar(.001);scene.add(o);parts.push({o,v:V((R()-.5)*v0,R()*v0*.8+.4,R()*v0*.4),t:-i*.05,life,s:s*(.5+R()*.8),g,sp:(R()-.5)*5})}};
const bubG=new THREE.SphereGeometry(.5,18,12),bubM=new THREE.MeshPhysicalMaterial({color:0xe8f8ff,transparent:true,opacity:.62,roughness:.05,clearcoat:1}),bubbles=(n,p,s=.42)=>toss(()=>new THREE.Mesh(bubG,bubM),n,1.6,2.4,s,.5,p),sparkle=n=>toss(()=>ICONS.star(),n,3.2,1.5,.42);
const BUZZ={wart:()=>{tone(90,0,1.6,'sawtooth',.07,260);[.3,.9,1.4].forEach(t=>tone(700,t,.12,'sine',.25,150))},hair:()=>{noise(0,1.6,1800,.25);[.2,.5,.8,1.1,1.4].forEach(t=>noise(t,.06,7000,.4))},brow:()=>[.1,.4,.7,1,1.3].forEach(t=>noise(t,.07,7000,.5)),teeth:()=>[0,.2,.4,.6,.8,1,1.2,1.4].forEach(t=>noise(t,.14,3800,.35)),bath:()=>{for(let i=0;i<16;i++)tone(300+R()*600,i*.11,.1,'sine',.1,1300)},eye:()=>[.4,.9,1.4].forEach(t=>tone(1200,t,.15,'sine',.2,500))};
function allClean(){if(cleanNow()<cleanAll||S.seen.clean)return 0;S.seen.clean=1;earn(100,W/2,H/2);hearts(34);if(screen!='home')sparkle(24);say(`우와! 완전히 깨끗해졌어! 멋쟁이 ${myName()} 완성! 선물로 골드 100개!`);return 1}

/* ── 보물상자: 글자 찾기 한 단계, 또는 단어 찾기 열 문제를 모두 한 번에 맞힐 때마다 하나(S.box: 안 연 개수). 열쇠를 자물쇠에 대고, 상자를 한 번 누르면 열린다 ── */
const back=()=>Q.mode=='w'?'words':'map';let Tr=null,trTry=0,trN=-1; // trTry: 부모님 화면의 미리 보기(선물은 주지 않는다)
const unchest=()=>{$('#trOk').classList.remove('on');if(!Tr)return;scene.remove(Tr.c.g,Tr.key);if(Tr.it)scene.remove(Tr.it);Tr=null;pig.wear(S.wear)};
const CX=.8,LOCK=V(CX,1.08,2.2),KEY0=V(CX+.95,3.55,2.6),HINT={key:'열쇠를 손가락으로 끌어서 자물쇠에 대 봐!',tap:'이제 보물상자를 한 번 눌러 봐!'};
const FXS={dog:()=>[0,.22].forEach(t=>{tone(520,t+.5,.11,'sawtooth',.1,260);noise(t+.5,.07,1500,.25)}),magic:()=>[1047,1319,1568,2093,2637].forEach((f,i)=>tone(f,.4+i*.08,.3,'sine',.12)),bird:()=>[0,.18,.36].forEach(t=>tone(1500,t+.4,.14,'square',.05,2400)),fart:()=>{tone(130,.4,.75,'sawtooth',.2,55);for(let i=0;i<12;i++)noise(.4+i*.06,.05,320,.9)},rocket:()=>{noise(.3,1.6,700,.8);tone(80,.3,1.4,'sawtooth',.08,500)},drum:()=>[0,.3,.6,.75,.9].forEach(t=>{tone(120,t+.4,.22,'sine',.5,50);noise(t+.4,.06,900,.4)}),roar:()=>{tone(190,.4,.9,'sawtooth',.2,60);noise(.4,.9,600,.8)},bell:()=>[0,.18,.36,.6,.78,.96].forEach(t=>{tone(2093,t+.4,.22,'sine',.12);tone(3136,t+.4,.15,'sine',.06)}),buzz:()=>[0,.5].forEach(t=>tone(210,t+.4,.45,'sawtooth',.09,250)),water:()=>{for(let i=0;i<9;i++)tone(350+R()*700,.4+i*.1,.1,'sine',.12,1500)}};
async function treasure(){const my=screenId,n=trTry?trN:SETS.findIndex(s=>!S.own[s.k[0]]),set=SETS[n],c=set?.c??0xffd23f,o=Tr={n,set,st:'',idle:0,t:0,c:makeChest(c,SKINS[((S.chest||0)+(trTry?n:0))%SKINS.length]),key:makeKey(c)};place.pig.set(-1.6,0,-.7);pig.g.scale.setScalar(.8);
  const g=o.c.g;g.position.set(CX,7,1);o.key.visible=false;scene.add(g,o.key);pig.do('scared');SFX.whoosh();await anim(.55,p=>g.position.y=7*(1-p*p));if(Tr!=o)return;SFX.punch();shakeC=.35;await anim(.5,p=>{const b=Math.sin(p*Math.PI*2)*(1-p)*.09;g.scale.set(1+b,1-b,1+b)});if(Tr!=o)return;g.scale.setScalar(1);
  await say('쿵! 커다란 보물상자다! 그런데 자물쇠로 잠겨 있네.');if(Tr!=o)return;o.key.visible=true;o.key.scale.setScalar(.001);SFX.merge();pig.do('happy');o.home=1;await anim(.5,p=>o.key.scale.setScalar(p));if(Tr!=o)return;sparkle(8);o.st='key';guideText=[HINT.key];say(HINT.key)}
const trPlane=new THREE.Plane(V(0,0,1),-KEY0.z),trAt=()=>{const q=V();return rc.ray.intersectPlane(trPlane,q)?q:null};
function trDown(e){const o=Tr;if(!o)return false;o.idle=0;const hit=rc.intersectObject(o.c.g,true).length>0;
  if(o.st=='key'){const q=trAt();if(q&&Math.hypot(q.x-o.key.position.x,q.y-o.key.position.y+.1)<.95){cv.setPointerCapture(e.pointerId);o.drag=o.key.position.clone().sub(q);SFX.tap();return true}if(hit){o.shake=1;SFX.no();say('잠겨 있어! '+HINT.key);return true}}
  else if(o.st=='tap'&&hit){openChest(o);return true}return false}
cv.addEventListener('pointermove',e=>{const o=Tr;if(!o?.drag||o.st!='key')return;rc.setFromCamera(ndc(e),cam);const q=trAt();if(!q)return;o.idle=0;o.key.position.copy(q.add(o.drag));const k=o.key.position;if(Math.min(Math.hypot(k.x-LOCK.x,k.y-LOCK.y),Math.hypot(k.x-LOCK.x,k.y-.75-LOCK.y))<.55)unlock(o)});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{if(Tr)Tr.drag=null});
function trTick(dt){const o=Tr;o.t+=dt;o.idle+=dt;if(o.home&&o.st!='turn'&&!o.drag)o.key.position.lerp(V(KEY0.x,KEY0.y+Math.sin(o.t*2.6)*.1,KEY0.z),Math.min(1,dt*9));if(o.home&&o.st!='turn')o.key.rotation.z=Math.sin(o.t*2)*.12;
  o.shake=(o.shake||0)*Math.exp(-5*dt);const w=o.st=='tap'?Math.max(0,Math.sin(o.t*3.4))**8*.35:0;o.c.lock.rotation.z=Math.sin(o.t*40)*o.shake*.3;if(o.st)o.c.g.rotation.z=Math.sin(o.t*42)*(w+o.shake*.4)*.06;
  if(o.it)o.it.rotation.y=Math.sin(o.t*2.2)*.5;if(HINT[o.st]&&!o.drag&&o.idle>9){o.idle=0;say(HINT[o.st])}}
async function unlock(o){o.st='turn';o.drag=null;sayId++;cap('');hushAll();const k=o.key,a=k.position.clone(),b=V(LOCK.x,LOCK.y,LOCK.z+.95),z=k.rotation.z,i=k.children[0];SFX.tap();await anim(.35,p=>{k.position.lerpVectors(a,b,p);i.rotation.x=p*Math.PI/2;k.rotation.z=z*(1-p)});if(Tr!=o)return;
  await anim(.15,p=>k.position.z=b.z-p*.25);if(Tr!=o)return;tone(900,0,.05,'square',.08);await anim(.45,p=>k.rotation.z=-p*Math.PI/2);if(Tr!=o)return;noise(0,.08,5000,.6);tone(1500,.02,.2,'triangle',.18,2200);
  await anim(.25,p=>o.c.sh.position.y=.2+p*.2);if(Tr!=o)return;const L=o.c.lock,y=L.position.y,r=k.position.clone();await anim(.5,p=>{const d=p*p*1.5;L.position.y=y-d;L.position.z=1.05+p*.7;k.position.set(r.x+p*.2,r.y-d,r.z+p*.5);k.scale.setScalar(1-p+.001);L.scale.setScalar(1-p*.999)});if(Tr!=o)return;k.visible=L.visible=false;SFX.step();sparkle(12);pig.do('happy');
  o.st='tap';o.idle=0;guideText=[HINT.tap];say('철컥! 자물쇠가 풀렸다! '+HINT.tap)}
async function openChest(o){o.st='open';o.c.g.rotation.z=0;const{set,n}=o,my=screenId;if(!trTry){S.box=Math.max(0,(S.box||1)-1);S.chest=(S.chest||0)+1;if(set){S.wear={};set.k.forEach(k=>{S.own[k]=1;S.wear[ITEMS[k].a]=k})}save()}
  sayId++;cap('');o.c.pile.visible=true;tone(180,0,.5,'sawtooth',.06,320);await anim(.75,p=>o.c.lid.rotation.x=-(1-(1-p)**3)*1.75);if(Tr!=o)return;[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.35,'triangle',.18));sparkle(26);hearts(16);pig.do('happy');
  if(!set){earn(trTry?0:100,W/2,H/2);[0,1,2,3].forEach(SFX.coin);await say('우와, 금화가 가득해! 골드 100개를 받았어!');if(Tr==o)$('#trOk').classList.add('on');return}
  await say(`우와! ${set.n} 세트가 들어 있어!`);if(Tr!=o)return;const w={};pig.wear(w);
  for(const k of set.k){const it=ITEMS[k],m=it.f(),b=new THREE.Box3().setFromObject(m),s=b.getSize(V()),q=b.getCenter(V());m.position.sub(q);const h=grp(m);const sc=1.55/Math.max(s.x,s.y,s.z);o.it=h;scene.add(h);SFX.whoosh();
    const A=V(CX,1.2,1),B=V(CX,2.95,1.9);await anim(.55,p=>{const e=1-(1-p)**3;h.position.lerpVectors(A,B,e);h.scale.setScalar(sc*(.15+.85*e))});if(Tr!=o)return;tone(1047,0,.25,'triangle',.14);tone(1568,.1,.3,'sine',.12);sparkle(5);await say(`${it.n}!`);if(Tr!=o)return;
    const P=V(place.pig.x,1.7,.6);await anim(.35,p=>{h.position.lerpVectors(B,P,p*p);h.scale.setScalar(sc*(1-.6*p))});if(Tr!=o)return;scene.remove(h);o.it=null;w[it.a]=k;pig.wear(w);SFX.merge();pig.jiggle(.8)}
  SFX.whoosh();const x=place.pig.x,z=place.pig.z;await anim(.7,p=>{const e=p*p*(3-2*p);o.c.g.position.x=CX+e*7;place.pig.set(x*(1-e),0,z*(1-e));pig.g.scale.setScalar(.8+.2*e)});if(Tr!=o)return;o.c.g.visible=false;
  pig.do('happy');SFX.yay();SFX.oink();hearts(10);sparkle(18);FXS[set.fx]?.();$('#trOk').classList.add('on');await say(set.end);if(Tr==o)await say(trTry?'미리 보기였어. 글자 찾기 단계를 깨면 진짜로 줄게!':'옷은 우리 집에서 갈아입을 수 있어!')}
$('#trOk').onclick=()=>{SFX.tap();go(trTry?'start':back())};

/* ── 단계 길: 열두 단계가 이어지고, 깰 때마다 도장이 쾅 찍히면서 보물상자가 나온다 ── */
let stampAt=null;const chestPic=(open,i)=>thumb('chest'+(open?'O':'')+i%4,()=>{const c=makeChest([0xff7fae,0x3a86c8,0xe5484d,0x55b35c][i%4],SKINS[i%4]);if(open){c.lid.rotation.x=-1.6;c.pile.visible=true;c.lock.visible=false}return c.g},.4);
const passed=i=>i<S.stage||!!S.clr[i],SHORT=['ㄱ ~ ㅎ','ㅏ ~ ㅣ','ㄲ ~ ㅉ','ㅐ ~ ㅢ','가 나 다','받침'];
function drawMap(){const b=$('#road'),r=b.getBoundingClientRect(),cols=r.width>r.height*1.25?6:r.width>r.height*.9?4:3,rows=END/cols,w=r.width/cols,h=r.height/rows,z=Math.min(w*.94,h*.94,170),P=i=>{const y=i/cols|0,x=y%2?cols-1-i%cols:i%cols;return[(x+.5)*w,(y+.5)*h]},new_=stampAt?.i;b.replaceChildren();
  const pts=[...Array(END)].map((_,i)=>P(i)),path=n=>pts.slice(0,n).map((p,i)=>(i?'L':'M')+p.join(' ')).join(''),now=Math.min(S.stage,END-1)+1-(new_!=null?1:0);
  const NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg');for(const[c,sw,d,da]of[['#b98f5b',30,path(END)],['#fff3dc',23,path(END)],['#f5b51f',15,path(now)],['#fff8',3,path(END),'2 13']]){const e=document.createElementNS(NS,'path');e.setAttribute('d',d);e.setAttribute('fill','none');e.setAttribute('stroke',c);e.setAttribute('stroke-width',sw*Math.min(1,z/120));e.setAttribute('stroke-linejoin','round');e.setAttribute('stroke-linecap','round');if(da)e.setAttribute('stroke-dasharray',da);v.append(e)}b.append(v);
  pts.forEach(([x,y],i)=>{const p=passed(i),fresh=i==new_,cur=i==S.stage&&!stampAt,e=el('button','node clay'+(cur?' now':p?' done':' wait')),c=el('img','ch'),t=el('b','',stepN(i)),sm=el('small','',i%2?'섞어서':SHORT[i>>1]);e.style.cssText=`left:${x-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px;--z:${z}px`;c.src=chestPic(p&&!fresh&&S.clr[i],i>>1);c.alt='';e.append(c,t,sm);e.setAttribute('aria-label',`${stepN(i)}${p?' 완료':''}`);
    if(p){const s=el('i','stamp'+(fresh?' hide':''),'완료');e.append(s)}if(cur){const q=el('img','me');q.src=`img/${CHARS[S.ch]?S.ch:'pig'}.webp`;q.alt='';e.append(q)}
    e.onclick=()=>{if(stampAt)return;SFX.tap();if(cur)go('play');else say(p?`${stepN(i)}는 벌써 깼어! 도장 쾅!`:`${stepN(i)}는 아직이야. 앞 단계를 먼저 깨 보자!`)};b.append(e)});$('#mapGo span').textContent=S.stage>=END?'모두 섞어서 하기':`${stepN(S.stage)} 시작`;$('#mapGo').style.visibility=stampAt?'hidden':''}
async function openMap(){const my=screenId,f=stampAt;drawMap();if(!f){S.seen.map=1;guide(GUIDE.map);return}
  const e=$$('#road .node')[f.i],s=e.querySelector('.stamp'),c=e.querySelector('.ch'),q=e.getBoundingClientRect(),cx=q.left+q.width/2,cy=q.top+q.height/2;guideText=GUIDE.map;await wait(450);if(my!=screenId)return;s.classList.remove('hide');s.classList.add('hit');SFX.whoosh();await wait(calm?0:260);if(my!=screenId)return;SFX.punch();try{navigator.vibrate?.(60)}catch{}shakeC=.3;$('#road').classList.add('thud');
  await say('도장 쾅! 완료!');if(my!=screenId)return;$('#road').classList.remove('thud');
  if(f.box){c.classList.add('pop');SFX.merge();await say(`우와! ${f.nx} 어? 저게 뭐지?`);if(my!=screenId)return;stampAt=null;trTry=0;go('treasure')}
  else{earn(rw()*5,cx,cy);await say(`우와! 선물로 골드 ${rw()*5}개! ${f.nx}`);if(my!=screenId)return;stampAt=null;drawMap()}}
$('#mapGo').onclick=()=>{if(stampAt)return;SFX.tap();go('play')};

/* ── 집 꾸미기: 1인칭으로 돌아다닌다. 씻거나 먹거나 옷을 입을 때만 3인칭(v3)으로 바뀐다 ── */
const live=[];let sel=null,seen=new Set([0]),hideO=null;
const me={x:0,z:3.5,yaw:0,pitch:-.1},EYE=2;let path=null,v3=null,v3k=0,keyM={f:0,t:0};
const TABROOM={room:0,bed:1,kitchen:2,wash:3,study:5,play:6,yard:YARD},roomFor=k=>{const it=ITEMS[k];return k.startsWith('toilet')||k=='paperbox'?4:it.tab=='care'?3:it.k=='yard'?YARD:it.k=='wall'?0:TABROOM[it.tab]??0};
/* 새집으로 이사: 놓아 두었던 물건은 알맞은 방으로 옮기고, 빈 방이 쓸쓸하지 않게 첫 가구를 선물한다 */
function moveIn(){S.mv=1;for(const k of['rug','sofa','bed','desk','chair','sink','toilet2','washstand','toybox'])if(!S.own[k]){S.own[k]=1;S.put.push({k})}
  S.put=arrange(S.put.filter(p=>ITEMS[p.k]).map(p=>({k:p.k,room:roomFor(p.k),u:p.u})).sort((a,b)=>sizeOf(b.k)[0]-sizeOf(a.k)[0]));const o=S.paper,n={};for(const i of[0,1])if(o[i])n[i]=o[i];S.paper=n;save()}
function enter(){Object.assign(me,{x:0,z:3.5,yaw:0,pitch:-.1});path=null;seen=visible(me.x,me.z,0,1);ROOMS.forEach((r,i)=>r.g.visible=seen.has(i))}
function build(){live.splice(0).forEach(o=>house.remove(o.g));sel=null;S.put.filter(p=>ITEMS[p.k]).forEach(add);ROOMS.forEach((r,i)=>r.m?.color.setHex(ITEMS[S.paper[i]]?.c??r.c));bag()}
function add(p){const g=piece(p.k);g.position.set(p.x,p.y||0,p.z);g.rotation.y=p.r||0;const o={p,g,wall:ITEMS[p.k].k=='wall',b:0,room:roomAt(p.x,p.z)};g.traverse(c=>c.userData.o=o);house.add(g);live.push(o);return o}
const left=k=>(S.own[k]||0)-S.put.filter(p=>p.k==k).length;
function bag(){const b=$('#bag');b.replaceChildren();for(const k of Object.keys(ITEMS)){const n=left(k);if(n<=0)continue;const e=el('button'),g=el('img');g.src=itemPic(k);g.alt='';e.setAttribute('aria-label',ITEMS[k].n);e.append(g);if(S.wear[ITEMS[k].a]==k)e.style.background='#ffd98a';if(n>1){const i=el('i');i.textContent=n;e.append(i)}e.onclick=()=>use(k);b.append(e)}
  const y=el('button','btn b'),g=el('img');g.src=icon('shop');g.alt='';y.append(g,'가게 가기');y.onclick=()=>go('shop');if(!b.children.length){const p=el('p');p.append(y);b.append(p)}}
let snack=null;
/* 거울처럼 내 모습 보기: 앞이 넓게 트인 쪽에서 비춘다. s초 뒤에 다시 1인칭으로 */
const wallAt=(x,z,dx,dz,r,g=.8)=>Math.max(.8,Math.min(Math.abs(dx)<1e-6?1e9:((dx>0?r.x1-g:r.x0+g)-x)/dx,Math.abs(dz)<1e-6?1e9:((dz>0?r.z1-g:r.z0+g)-z)/dz));
function front(p,a){const r=roomAt(p.x,p.z);let b=null;for(const q of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,3.1]){const t=a+q,d=Math.min(5,wallAt(p.x,p.z,Math.sin(t),Math.cos(t),ROOMS[r]));if(!b||d>b.d+.4){b={a:t,d}}if(d>=4.4)break}return{...b,r}}
function mirror(s=3,a=me.yaw+Math.PI){[me.x,me.z]=inside(me.x,me.z,roomAt(me.x,me.z),1.1);place.pig.set(me.x,0,me.z);const f=front(place.pig,a);v3={p:place.pig,a:f.a,d:f.d,until:s?T+s:Infinity};pig.g.rotation.y=f.a;path=null}
const fwd=()=>[-Math.sin(me.yaw),-Math.cos(me.yaw)];
function use(k){const it=ITEMS[k];if(washing)return;SFX.tap();if(it.k=='snack'){if(snack)return;S.own[k]--;save();bag();mirror(5);const g=it.f(),a=pig.g.rotation.y;g.position.set(me.x+Math.sin(a)*1.1,4,me.z+Math.cos(a)*1.1);g.scale.setScalar(.9);house.add(g);snack={g,t:0,s:0};say(`${it.n}! 냠냠, 고마워!`);return}
  if(it.k=='wear'){const on=S.wear[it.a]==k;if(on)delete S.wear[it.a];else S.wear[it.a]=k;save();pig.wear(S.wear);bag();mirror(4);pig.do('happy');SFX.merge();hearts(8);say(on?`${it.n} 벗었다!`:`${it.n}! 나 어때? 멋지지?`);return}
  v3=null;const r=roomAt(me.x,me.z);if(it.k=='paper'){if(r==YARD){say('벽지는 방 안에 붙일 수 있어.');return}const old=S.paper[r];S.own[k]--;if(old)S.own[old]=(S.own[old]||0)+1;S.paper[r]=k;save();ROOMS[r].m.color.setHex(it.c);bag();SFX.merge();say(`${ROOMS[r].n} 벽이 예뻐졌다!`);return}
  if(it.k=='wall'&&r==YARD){say('이건 방 벽에 걸 수 있어.');return}
  const[fx_,fz]=fwd(),sz=sizeOf(k);let p;if(it.k=='wall'){const w=onWall(r,V(me.x,EYE,me.z),V(fx_,.12,fz),sz[0]);p={k,x:+w.x.toFixed(2),z:+w.z.toFixed(2),y:+w.y.toFixed(2),r:w.r};me.pitch=.05}
  else{const half=Math.max(sz[0],sz[2])/2,d=Math.max(2.2,Math.min(2.6+half,march(me.x,me.z,fx_,fz,null,1)-half-.3)),[x,z]=inside(me.x+fx_*d,me.z+fz*d,r,Math.min(half,1.6)+.2);p={k,x:+x.toFixed(2),z:+z.toFixed(2),y:0,r:Math.round(me.yaw/(Math.PI/4))*Math.PI/4};me.pitch=-.2}
  S.put.push(p);save();const o=add(p);o.b=1;if(Math.hypot(p.x-me.x,p.z-me.z)<half_(o)+.9){const q=half_(o)+1.3-Math.hypot(p.x-me.x,p.z-me.z),X=me.x-fx_*q,Z=me.z-fz*q;if(okAt(X,Z)){me.x=X;me.z=Z}}select(o);bag();SFX.boing();say(`${it.n}! 손가락으로 끌어서 옮겨 봐.`)}
const half_=o=>{const s=o.g.userData.size;return Math.max(s[0],s[2])/2};
function select(o){sel=o;$('#tool').classList.toggle('on',!!o);if(o)washBtn();if(o)$('#tTurn').style.display=o.wall?'none':''}
$('#tTurn').onclick=()=>{if(!sel)return;sel.p.r=((sel.p.r||0)+Math.PI/4)%(Math.PI*2);sel.b=1;SFX.tap();save()};
$('#tBox').onclick=()=>{if(!sel)return;S.put.splice(S.put.indexOf(sel.p),1);house.remove(sel.g);live.splice(live.indexOf(sel),1);select(null);save();bag();SFX.tap();say('상자에 넣었어.')};
$('#tOk').onclick=()=>{select(null);SFX.yay()};
/* 집에서 씻고 꾸미기: 욕조·샤워 부스·목욕 기계에 들어간다. 기계마다 하루에 한 번 */
const inTub=k=>k=='tub'||k=='bath';let washing=0;
function washBtn(){const k=sel?.p.k,it=ITEMS[k],b=$('#tWash');b.hidden=!it?.uses;if(b.hidden)return;const n=needOf(k),u=usedUp(sel);b.classList.toggle('o',!n||u);b.querySelector('span').textContent=!n?'깨끗해!':u?'내일 또!':`${it.max?'쓰기':'씻기'} ${n}번 남음`}
/* 오늘 아직 쓸 수 있는 다른 기계 */
const another=()=>live.find(o=>ITEMS[o.p.k].uses&&!usedUp(o)&&needOf(o.p.k)>0);
const later=()=>{const a=another();return a?`오늘은 ${it_n(a.p.k)} 써 볼까?`:'내일 또 만나자!'};
$('#tWash').onclick=()=>{const o=sel,k=o?.p.k,it=ITEMS[k];if(!it?.uses||washing)return;SFX.tap();if(!needOf(k)){say(it.max?DONE[k]:'벌써 반짝반짝 깨끗해! 지저분해지면 또 씻자.');return}
  if(usedUp(o)){SFX.no();say(`이건 오늘 벌써 썼어! 하루에 한 번만 쓸 수 있어. ${later()}`);return}(it.max?treat:wash)(o)};
const DONE={wart:'혹이 모두 사라졌어! 매끈매끈!',hair:'머리가 아주 멋져졌어!',brow:'눈썹이 깔끔해졌어!',teeth:'이가 새하얗게 반짝여!',eye:'눈이 초롱초롱해졌어!'};
/* 3인칭으로 바꿔 씻는 모습을 보여 준다. 기계 앞이 트인 쪽에서 비추고, 사이를 가리는 가구는 잠깐 감춘다 */
function show(o,c){const r=o.p.r||0,h=o.g.userData.size,rm=ROOMS[roomAt(c.x,c.z)];let f=null;for(const q of[0,.3,-.3,.55,-.55,.8,-.8,1.05,-1.05]){const d=Math.min(5.5,wallAt(c.x,c.z,Math.sin(r+q),Math.cos(r+q),rm,.4)),v=d-Math.abs(q)*.5;if(!f||v>f.v+.05)f={a:r+q,d,v}}v3={p:c,a:f.a,d:f.d,until:Infinity,o,k:Math.max(1.15,h[1]/2.7),near:h[2]*.25};path=null;select(null);if(snack){house.remove(snack.g);snack=null}}
const spotBy=(o,d)=>{const r=o.p.r||0,i=roomAt(o.p.x,o.p.z),[x,z]=inside(o.p.x+Math.sin(r)*d,o.p.z+Math.cos(r)*d,i,.7);return V(x,0,z)};
/* 다 씻으면 기계에서 조금 떨어져, 가구에 가리지 않는 자리에 선다 */
const back1=(F,o)=>{const r=ROOMS[roomAt(o.p.x,o.p.z)],L=live.filter(l=>!l.wall&&l.g.userData.size[1]>.3),a=o.p.r||0;let b=-1e9;me.x=F.x;me.z=F.z;
  for(let x=r.x0+.7;x<=r.x1-.69;x+=.4)for(let z=r.z0+.7;z<=r.z1-.69;z+=.4){const dx=x-o.p.x,dz=z-o.p.z,d=Math.hypot(dx,dz)||1;let v=-Math.abs(d-half_(o)-2.6)+(dx*Math.sin(a)+dz*Math.cos(a))/d*.8;
    for(const l of L){const e=Math.hypot(l.p.x-x,l.p.z-z)-half_(l);if(e<.45)v-=6-e;if(l==o)continue;const t=((l.p.x-o.p.x)*dx+(l.p.z-o.p.z)*dz)/d/d;if(t>0&&t<1&&Math.hypot(o.p.x+dx*t-l.p.x,o.p.z+dz*t-l.p.z)<half_(l)+.1)v-=2}
    if(v>b){b=v;me.x=x;me.z=z}}
  me.yaw=Math.atan2(-(o.p.x-me.x),-(o.p.z-me.z));me.pitch=-.15};
/* 미용 기계: 기계가 날아와 한 단계 손질해 주고 돌아간다. at은 몸에 대는 자리(몸 크기 1 기준, 캐릭터가 보는 쪽이 앞) */
const SPOT={wart:[2.1,0,1],hair:[1.25,0,-.35],brow:[.95,1.9,1.15],teeth:[.75,.55,1.35],eye:[.95,1.9,1.15]};
async function treat(o){const k=o.p.k,it=ITEMS[k],my=screenId,ok=()=>my==screenId&&live.includes(o);washing=1;const p=place.pig,z=pig.g.scale.x,F=spotBy(o,half_(o)+1.3);p.set(me.x,0,me.z);if(roomAt(p.x,p.z)!=roomAt(F.x,F.z))p.copy(F);const A=p.clone();show(o,F);const a=v3.a;
  const talk=say(it.say);pig.do('walk');await anim(Math.min(1.4,.3+A.distanceTo(F)*.2),q=>{p.lerpVectors(A,F,q);pig.g.rotation.y=a});if(!ok())return;pig.do('scared');
  const g=o.g,from=g.position.clone(),s=SPOT[k],near=V(s[0]*Math.cos(a)+s[2]*Math.sin(a),s[1],-s[0]*Math.sin(a)+s[2]*Math.cos(a)).multiplyScalar(z).add(F),small=k=='brow'||k=='teeth'||k=='eye',r0=o.p.r||0;o.fly=1;SFX.whoosh();await anim(.6,q=>{const e=1-(1-q)**3;g.position.lerpVectors(from,near,e);g.position.y+=Math.sin(q*Math.PI)*.5;g.rotation.y=r0+(a-r0)*e});if(!ok())return;
  useUp(o);S.care[k]=Math.min(it.max,lv(k)+1);save();BUZZ[k]();await anim(1.9,q=>{const w=small?Math.sin(q*26)*.14:Math.sin(q*70)*.03;g.position.set(near.x+w*Math.cos(a),near.y+(small?Math.sin(q*40)*.04:0),near.z-w*Math.sin(a));g.rotation.y=a;pig.g.rotation.z=Math.sin(q*60)*.012});if(!ok())return;pig.g.rotation.z=0;
  pig.look(S.care);SFX.merge();pig.do('happy');SFX.yay();SFX.oink();hearts(10);await anim(.55,q=>{g.position.lerpVectors(near,from,q*q);g.rotation.y=a+(r0-a)*q});if(!ok())return;o.fly=0;await talk;if(!ok())return;await wait(900);if(!ok())return;washing=0;back1(F,o);v3=null;
  if(allClean())return;const n=needOf(k);say(n?`조금 더 깨끗해졌어! ${n}번 더 하면 끝이야! 이 기계는 하루에 한 번만 쓸 수 있어. 내일 또 해 줘!`:DONE[k])}
async function wash(o){const k=o.p.k,my=screenId,ok=()=>my==screenId&&live.includes(o);washing=1;const p=place.pig,r=o.p.r||0,F=spotBy(o,half_(o)*.7+1.1),I=V(o.p.x+Math.sin(r)*(k=='washbot'?.15:0),inTub(k)?.3:.14,o.p.z+Math.cos(r)*(k=='washbot'?.15:0));p.set(me.x,0,me.z);if(roomAt(p.x,p.z)!=roomAt(F.x,F.z))p.copy(F);const A=p.clone(),C=V(o.p.x,0,o.p.z);show(o,C);
  say(`${it_n(k)}에 들어가서 씻자!`);pig.do('walk');await anim(Math.min(1.4,.5+A.distanceTo(F)*.2),q=>{p.lerpVectors(A,F,q);pig.g.rotation.y=r+Math.PI*(1-q)*.8});if(!ok())return;pig.do('');pig.wear({});SFX.boing();await anim(.5,q=>{p.lerpVectors(F,I,q);p.y=I.y*q+Math.sin(q*Math.PI)*(inTub(k)?1.1:.35);pig.g.rotation.y=r});if(!ok())return;
  useUp(o);S.care.bath=Math.min(BATH,lv('bath')+(WASH[k]||1));S.care.bw=1;save();SFX.step();BUZZ.bath();noise(0,1.9,1100,.25);bubbles(34,C,.3);pig.do('happy');await anim(2.2,q=>{o.b=Math.max(o.b,.35);pig.g.rotation.y=r+(inTub(k)?Math.sin(q*18)*.25:q*Math.PI*4);if(q>.5)pig.look(S.care)});if(!ok())return;pig.g.rotation.y=r;BUZZ.bath();bubbles(14,C,.26);
  SFX.boing();await anim(.5,q=>{p.lerpVectors(I,F,q);p.y=I.y*(1-q)+Math.sin(q*Math.PI)*(inTub(k)?1.1:.35)});if(!ok())return;p.y=0;pig.wear(S.wear);pig.do('happy');SFX.yay();hearts(10);pig.g.rotation.y=v3.a;const n=needOf(k);const t=allClean()?0:say(n?`아, 개운해! 조금 깨끗해졌어! ${n}번 더 씻으면 반짝반짝해져! 여기는 하루에 한 번만 씻을 수 있어. ${later()}`:'아, 개운해! 반짝반짝 깨끗해졌어!');
  await wait(2600);if(!ok())return;washing=0;back1(F,o);v3=null}
const it_n=k=>ITEMS[k].n;
const rc=new THREE.Raycaster(),ndc=e=>new THREE.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),floorP=new THREE.Plane(V(0,1,0),0);let drag=null;
const hitPig=()=>rc.intersectObject(pig.body).length>0;
cv.addEventListener('pointerdown',e=>{rc.setFromCamera(ndc(e),cam);if(screen=='treasure'&&trDown(e))return;if(screen!='home'){if(pig&&!bullBusy&&hitPig()){pig.jiggle(1.3);SFX.boing();SFX.oink();if(screen=='start')who()}return}
  if(washing)return;cv.setPointerCapture(e.pointerId);if(v3k>.5){if(v3&&hitPig()){pig.jiggle(1.5);SFX.boing();SFX.oink();who()}else if(!snack)v3=null;drag=null;return}
  const d=rc.ray.direction,fl=Math.hypot(d.x,d.z)||1e-6,far=march(me.x,me.z,d.x/fl,d.z/fl)/fl,h=rc.intersectObjects(live.filter(o=>o.g.visible).map(o=>o.g),true)[0],o=h&&h.distance<far+.4?h.object.userData.o:null;
  if(o&&o==sel){const q=V();if(o.wall){drag={o,m:0}}else{rc.ray.intersectPlane(floorP,q);drag={o,off:q.lengthSq()?o.g.position.clone().sub(q):V(),m:0,far:!q.lengthSq()}}}else drag={tap:o,x:e.clientX,y:e.clientY,yaw:me.yaw,pitch:me.pitch,m:0,ray:rc.ray.clone(),far:far*fl,fl}});
const clampP=v=>Math.max(-.75,Math.min(.6,v));
cv.addEventListener('pointermove',e=>{if(!drag||screen!='home')return;drag.m+=Math.abs(e.movementX||1)+Math.abs(e.movementY||0);
  if(drag.o){if(drag.m<6)return;rc.setFromCamera(ndc(e),cam);const o=drag.o,rm=roomAt(me.x,me.z);drag.ex=e.clientX/W;if(o.wall){const w=onWall(rm==YARD?o.room:rm,cam.position,rc.ray.direction,o.g.userData.size[0]);if(w){Object.assign(o.p,{x:+w.x.toFixed(2),y:+w.y.toFixed(2),z:+w.z.toFixed(2),r:w.r});o.g.rotation.y=w.r}}
    else{const q=V(),d=rc.ray.direction,fl=Math.hypot(d.x,d.z)||1e-6;if(!rc.ray.intersectPlane(floorP,q)||q.distanceTo(cam.position)>16)q.set(cam.position.x+d.x/fl*8,0,cam.position.z+d.z/fl*8);if(!drag.far)q.add(drag.off);const dx=q.x-me.x,dz=q.z-me.z,L=Math.hypot(dx,dz)||1,mx=march(me.x,me.z,dx/L,dz/L,null,1)-.4,t=Math.min(L,mx),x=me.x+dx/L*t,z=me.z+dz/L*t,i=roomAt(x,z),s=o.g.userData.size,[X,Z]=inside(x,z,i,Math.min(1.5,Math.min(s[0],s[2])/2)+.16);o.p.x=+X.toFixed(2);o.p.z=+Z.toFixed(2)}o.room=roomAt(o.p.x,o.p.z);return}
  if(drag.m<6)return;if(path)path.look=0;const k=(W>H?1.5:1.25)/Math.min(W,900);me.yaw=drag.yaw+(e.clientX-drag.x)*k*1.25;me.pitch=clampP(drag.pitch+(e.clientY-drag.y)*k)});
const drop=e=>{if(!drag||screen!='home'){drag=null;return}const g=drag;drag=null;if(g.o){if(g.m>=6)save();else react(g.o);return}if(g.m>=10||e.type=='pointercancel')return;
  if(g.tap){if(sel!=g.tap)SFX.tap();select(g.tap);react(g.tap);return}if(sel){select(null);return}
  /* 바닥을 누르면 그 자리로 걸어간다. 벽이나 먼 곳을 누르면 그쪽으로 갈 수 있는 데까지 */
  const q=V(),d=g.ray.direction;let L=g.ray.intersectPlane(floorP,q)?Math.hypot(q.x-me.x,q.z-me.z):99;L=Math.max(0,Math.min(L,march(me.x,me.z,d.x/g.fl,d.z/g.fl,null,1)-.7,14));if(L>.4){SFX.step();walkTo(me.x+d.x/g.fl*L,me.z+d.z/g.fl*L)}};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
const NOTE=[262,294,330,349,392,440,494,523];let song=0;
function react(o){o.b=1;const k=o.p.k,m=(c,f)=>o.g.traverse(x=>x.isMesh&&x.material.emissive&&f(x));
  if(k=='piano'){const n=[4,4,5,5,4,4,2,4,4,2,2,1];for(let i=0;i<4;i++)tone(NOTE[n[(song*4+i)%12]],i*.24,.4,'triangle',.2);song++}
  else if(k=='lamp'){o.off=!o.off;m(0,x=>{x.userData.m??=x.material;if(o.off){const c=x.userData.m.clone();c.emissiveIntensity=0;x.material=c}else x.material=x.userData.m});tone(o.off?400:700,0,.06,'square',.06)}
  else if(k=='doghouse'){[0,.22].forEach(t=>{tone(420,t,.12,'sawtooth',.12,200);noise(t,.08,1500,.3)});say('멍멍!')}
  else if(k=='trike'){[0,.18].forEach(t=>tone(1568,t,.3,'sine',.16))}
  else if(k=='fountain'||k=='fish'){for(let i=0;i<6;i++)tone(500+R()*700,i*.09,.09,'sine',.1,1400)}
  else if(k=='clock'){[0,.4,.8].forEach((t,i)=>tone(i%2?900:1200,t,.05,'square',.07))}
  else if(k=='tv'){[523,659,784].forEach((f,i)=>tone(f,i*.12,.18,'square',.05));say('뉴스를 말씀드립니다. 돼지 뱃살이 더 커졌습니다!')}
  else if(k=='ball'){o.jump=1;SFX.boing()}
  else if(k=='goldpig'){SFX.oink();[0,1,2].forEach(SFX.coin)}
  else if(k=='toilet'){noise(0,1.3,900,.6);tone(420,0,1.1,'sine',.1,90)}
  else if(k=='washer'||k=='stove'||k=='sink'||inTub(k)||k=='shower'||k=='washbot'||k=='pool'){noise(0,.7,k=='stove'?5000:1100,.35);if(k!='stove')for(let i=0;i<6;i++)tone(400+R()*600,i*.1,.09,'sine',.09,1300)}
  else if(k=='fridge'){noise(0,.1,400,.6);say('시원하다! 뭐 먹을까?')}
  else if(k=='fireplace'){for(let i=0;i<9;i++)noise(i*.09,.04,3000+R()*3000,.35)}
  else if(k=='robot'){[660,880,550,990].forEach((f,i)=>tone(f,i*.11,.09,'square',.05));say('삐리삐리! 안녕하세요, 돼지 로봇입니다!')}
  else if(k=='train'){[0,.45].forEach(t=>{tone(740,t,.32,'triangle',.14);tone(932,t,.32,'triangle',.1)});say('칙칙폭폭!')}
  else if(k=='drum'){[0,.2,.4,.5,.6].forEach((t,i)=>{tone(i%2?200:110,t,.16,'sine',.4,50);noise(t,.07,i==4?7000:1500,.35)})}
  else if(k=='rockhorse'){[0,.12,.3,.42].forEach(t=>noise(t,.05,1300,.5));say('이랴! 따그닥따그닥!')}
  else if(k=='blocks')say('기역, 니은, 디귿! 글자 블록이야!')
  else if(k=='tramp'||k=='ballpit'){o.jump=1;SFX.boing()}
  else if(k=='slide'){tone(1100,0,.6,'sine',.14,300)}
  else SFX.boing()}
let roomB=-1;function rooms(){roomB=roomAt(me.x,me.z);const f=$('#meB img');f.src=`img/${CHARS[S.ch]?S.ch:'pig'}.webp`;const R_=$('#rooms');R_.replaceChildren(...ROOMS.map((r,i)=>{const b=el('button','clay');b.textContent=r.n;b.setAttribute('aria-pressed',roomB==i);b.onclick=()=>{if(washing)return;SFX.tap();toRoom(i);say(r.n+'!')};return b}));const a=R_.children[roomB];R_.scrollLeft=a.offsetLeft-(R_.clientWidth-a.offsetWidth)/2}
/* 걷기: 문을 지나는 길을 따라간다. 가구는 돌아가고, 꽉 막히면 그냥 지나간다 */
function walkTo(x,z,yaw,pitch){const L=route(me.x,me.z,x,z);let n=0,a=[me.x,me.z];for(const b of L){n+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}path={L,yaw,pitch,look:1,v:Math.max(3.6,n/2.6),stuck:0,best:1e9};v3=null}
function toRoom(i){const[x,z,y]=ROOMS[i].at;select(null);if(calm){Object.assign(me,{x,z,yaw:y,pitch:-.1});path=null;return}walkTo(x,z,y,-.1)}
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*Math.min(1,k)};
function step(dx,dz,ghost){let x=me.x+dx,z=me.z+dz;if(!okAt(x,z)){if(okAt(x,me.z))z=me.z;else if(okAt(me.x,z))x=me.x;else{x=me.x;z=me.z}}
  if(!ghost)for(const o of live){if(o.wall||o==drag?.o)continue;const s=o.g.userData.size;if(s[1]<.3)continue;const r=o.p.r||0,c=Math.cos(r),n=Math.sin(r),b=o.g.userData.b,X=x-o.p.x,Z=z-o.p.z;let lx=X*c-Z*n-(b.min.x+b.max.x)/2,lz=X*n+Z*c-(b.min.z+b.max.z)/2;const hx=s[0]/2+.38,hz=s[2]/2+.38;if(Math.abs(lx)>=hx||Math.abs(lz)>=hz)continue;
    const ax=hx-Math.abs(lx),az=hz-Math.abs(lz),sp=Math.hypot(dx,dz);if(ax<az){lx=Math.sign(lx||1)*hx;lz+=Math.sign(lz||1)*sp*.9}else{lz=Math.sign(lz||1)*hz;lx+=Math.sign(lx||1)*sp*.9}lx+=(b.min.x+b.max.x)/2;lz+=(b.min.z+b.max.z)/2;const nx=o.p.x+lx*c+lz*n,nz=o.p.z-lx*n+lz*c;if(okAt(nx,nz)){x=nx;z=nz}else if(!okAt(x,z)){x=me.x;z=me.z}}
  me.x=x;me.z=z}
let bob=0,vT=0;
function homeTick(dt){if(!v3&&!washing){
    if(drag?.o&&drag.m>=6&&drag.ex!=null&&(drag.ex<.08||drag.ex>.92))me.yaw+=(drag.ex<.5?1:-1)*dt*1.1;
    if(keyM.f||keyM.t){path=null;me.yaw+=keyM.t*dt*1.9;if(keyM.f){const[a,b]=fwd();step(a*keyM.f*dt*3.6,b*keyM.f*dt*3.6);bob+=dt*9}}
    else if(path&&!path.done){const p=path,[x,z]=p.L[0],dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz),end=p.L.length==1;if(d<(end?.12:.35)||p.stuck>2.2){p.L.shift();p.best=1e9;p.stuck=0;if(!p.L.length){if(p.yaw!=null)path={L:null,...p,done:1,t:0};else path=null}}
      else{if(d<p.best-.02){p.best=d;p.stuck=Math.max(0,p.stuck-dt)}else p.stuck+=dt;const s=Math.min(d,dt*p.v);step(dx/d*s,dz/d*s,p.stuck>.9);bob+=dt*9;if(p.look&&d>.6)me.yaw=turn(me.yaw,Math.atan2(-dx,-dz),dt*5);if(p.look)me.pitch+=(-.08-me.pitch)*Math.min(1,dt*3)}
      if(path?.done){path.t+=dt;me.yaw=turn(me.yaw,path.yaw,dt*6);if(path.t>.9)path=null}}
    const r=roomAt(me.x,me.z);if(r!=roomB)rooms();place.pig.set(me.x,0,me.z)}
  if(v3&&T>v3.until&&!snack)v3=null;
  if(snack){const s=snack,g=s.g,p=place.pig,f=pig.g.rotation.y;s.t+=dt;if(!s.s){g.position.y=Math.max(.3,4-s.t*s.t*7);if(g.position.y<=.3&&s.t>1){s.s=1;s.t=0;pig.do('eat');SFX.munch()}}else{const e=Math.min(1,s.t/1.2);g.position.lerp(V(p.x+Math.sin(f)*.72,1.05,p.z+Math.cos(f)*.72),dt*8);g.scale.setScalar(.7*(1-Math.floor(e*3)/3)+.001);if(e==1){house.remove(g);snack=null;hearts(18);SFX.boing();SFX.oink();if(v3)v3.until=T+2.2}}}
  $('#meB').setAttribute('aria-pressed',!!v3&&!washing);document.body.classList.toggle('busy',!!washing)}
/* 카메라: 1인칭(눈높이)과 3인칭 사이를 부드럽게 오간다 */
const fit3=(u,w)=>{if(v3)fit3.d=v3.d-(v3.near||0),fit3.s=v3.k||1;const d=(fit3.d||5),k=fit3.s||1;return Math.min(86,Math.max(38,Math.atan(Math.max(1.75*k/(d*u),1.35*k/(d*w)))*360/Math.PI))};
function homeView(dt){v3k+=((v3?1:0)-v3k)*Math.min(1,dt*(calm?60:7));if(!v3&&v3k<.01)v3k=0;const top=H<481?60:120,bot=$('#bag').offsetHeight;if(bot!=homeView.b)document.body.style.setProperty('--bag',(homeView.b=bot)+'px');const cy=(top+H-bot)/2,wide=W/H;cam.fov=(wide>1?54:70)*(1-v3k)+fit3((H-bot-top)/H,wide)*v3k;
  const w=calm?0:Math.sin(bob)*.035,P=V(me.x,EYE+w,me.z),c=Math.cos(me.pitch),L=V(me.x-Math.sin(me.yaw)*c,EYE+w+Math.sin(me.pitch),me.z-Math.cos(me.yaw)*c);
  if(v3)v3.last={x:v3.p.x+Math.sin(v3.a)*v3.d,z:v3.p.z+Math.cos(v3.a)*v3.d,X:v3.p.x,Z:v3.p.z},homeView.q=v3.last;const q=homeView.q;if(v3k&&q){P.lerp(V(q.x,2.3,q.z),v3k);L.lerp(V(q.X,1.5,q.Z),v3k)}
  if(shakeC>.01&&!calm)P.add(V((R()-.5)*shakeC*.4,(R()-.5)*shakeC*.4,0));shakeC*=Math.exp(-5*dt);
  cam.position.copy(P);cam.lookAt(L);cam.setViewOffset(W,H,0,H/2-cy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const yaw=Math.atan2(-(L.x-P.x),-(L.z-P.z)),half=Math.min(1.5,Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.max(.7,wide))+.25);seen=visible(P.x,P.z,yaw,half);ROOMS.forEach((r,i)=>r.g.visible=seen.has(i));pig.g.visible=v3k>.3;
  hideO=null;if(v3k>.3&&q)for(const o of live){if(o==v3?.o||o.wall){o.hid=0;continue}const dx=q.X-P.x,dz=q.Z-P.z,l=dx*dx+dz*dz||1,t=((o.p.x-P.x)*dx+(o.p.z-P.z)*dz)/l,e=Math.hypot(P.x+dx*t-o.p.x,P.z+dz*t-o.p.z),h=half_(o);o.hid=t>-.1&&t<.97&&e<h+.55&&o.g.userData.size[1]>.3}else for(const o of live)o.hid=0;
  const tx=P.x-Math.sin(yaw)*4,tz=P.z-Math.cos(yaw)*4;key.target.position.set(tx,0,tz);key.position.set(tx-4,9,tz+7);if(fr%3==0)r3.shadowMap.needsUpdate=true}
$('#meB').onclick=()=>{if(washing||snack)return;SFX.tap();if(v3)v3=null;else{select(null);mirror(0);pig.do('happy');say('이게 나야! 나를 누르면 친구를 바꿀 수 있어.')}};
for(const[id,f,t]of[['kF',1,0],['kB',-1,0],['kL',0,1],['kR',0,-1]]){const b=$('#'+id),on=e=>{e.preventDefault();if(washing)return;v3=null;keyM={f,t};try{b.setPointerCapture(e.pointerId)}catch{}},off=()=>{keyM={f:0,t:0}};b.addEventListener('pointerdown',on);for(const q of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(q,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
const KEYS={ArrowUp:['f',1],ArrowDown:['f',-1],ArrowLeft:['t',1],ArrowRight:['t',-1],w:['f',1],s:['f',-1],a:['t',1],d:['t',-1]};
addEventListener('keydown',e=>{const k=KEYS[e.key];if(k&&screen=='home'&&!washing&&!$('dialog[open]')){v3=null;keyM[k[0]]=k[1];e.preventDefault()}});addEventListener('keyup',e=>{const k=KEYS[e.key];if(k)keyM[k[0]]=0});addEventListener('blur',()=>keyM={f:0,t:0});

/* ── 캐릭터 바꾸기: 산 옷은 함께 쓰고, 입은 옷과 깨끗해진 정도는 캐릭터마다 따로 (S.cs) ── */
async function dressUp(){const k=CHARS[S.ch]?S.ch:'pig';if(pig.ch!=k){try{if(!await become(pig,k,()=>S.ch==k||!CHARS[S.ch]))return}catch{if(S.ch!=k)return;setCh(pig.ch||'pig');say('친구를 데려오지 못했어. 조금 있다가 다시 눌러 줘!');return}}pig.look(S.care);pig.wear(washing?{}:S.wear)}
function setCh(k){S.cs[S.ch]={wear:S.wear,care:S.care};const o=S.cs[k]||{};S.ch=k;S.wear=o.wear||{};S.care=o.care||{};save()}
function who(){const d=$('#who');if(d.open||Tr||washing)return;const g=el('div','grid');g.append(...Object.keys(CHARS).map(k=>{const b=el('button','clay'),i=el('img');i.src=`img/${k}.webp`;i.alt='';b.append(i,CHARS[k].n);b.setAttribute('aria-pressed',k==S.ch);b.onclick=()=>{d.close();SFX.tap();if(k!=S.ch)swap(k)};return b}));const x=el('button','btn b','닫기');x.onclick=()=>{d.close();SFX.tap()};d.replaceChildren(el('h2','','누구랑 놀까?'),g,x);d.showModal();say('누구랑 놀까? 친구를 골라 봐!')}
async function swap(k){const my=screenId;setCh(k);SFX.whoosh();await dressUp();if(S.ch!=k||pig.ch!=k)return;if(my!=screenId)return;if(screen=='home'){bag();rooms();mirror(3.5);hearts(8)}else sparkle(18);pig.do('happy');SFX.merge();SFX.oink();say(`안녕! 나는 ${iya(myName())}!${Object.keys(S.wear).length?'':' 나도 씻겨 주고 옷도 입혀 줘!'}`)}

/* ── 화면 전환 ── */
const GUIDE={start:['안녕! 글자 찾기를 누르면 시작이야. 나를 누르면 다른 친구로 바꿀 수 있어!'],shop:['여기는 가게야. 모은 골드로 간식이랑 물건을 살 수 있어. 갖고 싶은 걸 눌러 봐!'],map:['글자 찾기 길이야! 한 단계를 깰 때마다 도장을 쾅 찍고, 보물상자가 나와!','시작을 눌러 봐!'],home:['여기는 우리 집이야. 바닥을 누르면 걸어가고, 옆으로 밀면 둘러볼 수 있어.','위에 있는 방 이름을 누르면 그 방으로 가. 아래에 있는 물건을 누르면 집에 놓을 수 있어!']};
async function go(s){if(s!='map')stampAt=null;if(s=='home')note(S,'h');if(s=='shop')note(S,'s');if(s=='words'){Q.mode='w';s='play'}else if(s=='play')Q.mode='f';if(washing){washing=0;pig.wear(S.wear)}locks();screen=s;const my=++screenId;sayId++;hushAll();cap('');document.body.dataset.s=s;document.body.classList.toggle('wm',s=='play'&&Q.mode=='w');clearTiles();parts.splice(0).forEach(p=>scene.remove(p.o));Q.on=0;Q.b=0;mk.busy=0;$('#cards').replaceChildren();$('#word').classList.remove('on');Wr.on=0;unchest();pig.g.rotation.z=0;pig.look(S.care);select(null);$$('dialog[open]').forEach(d=>d.close());
  const h=s=='home';house.visible=h;stageG.visible=!h;out.position.set(0,0,h?10:0);out.rotation.y=h?Math.PI:0;weather();field.place(s,W/H);if(!h)place.pig.set(0,0,0);r3.shadowMap.autoUpdate=!h;pig.g.scale.setScalar(h?.56:1);pig.g.rotation.y=0;pig.do('');if(snack){house.remove(snack.g);snack=null}v3=null;v3k=0;path=null;showGold();
  if(!bullBusy)place.bull.copy(bullAt(0));
  pig.g.visible=s!='map';if(s=='map')stageG.visible=false;if((s=='play'||s=='map'&&!stampAt)&&S.box){trTry=0;if(s=='map')Q.mode='f';go('treasure')}else if(s=='map')openMap();else if(s=='treasure')treasure();else if(s=='play'){dots();const wm=Q.mode=='w';if(wm?!S.seen.wr:!S.seen.rules){$('#lvl').hidden=true;$('#ask b').textContent='';$('#ask span').textContent='잘 들어 봐';if(!await(wm?guide(WRULES,()=>pig.do('talk')):rules())||my!=screenId)return;S.seen[wm?'wr':'rules']=1;save()}else{guideText=wm?WRULES:RULES()}wm?nextW():next()}
  else if(s=='lesson')lesson();else if(s=='write'){sizePad();const n=ALL.findIndex(l=>!S.tr[l]);writeAt(S.wi??(n<0?0:n),1) /* 나갔다 와도 쓰던 글자부터 */}else{if(s=='shop')shop();if(s=='home'){const mv=!S.mv;if(mv)moveIn();enter();build();rooms();if(mv){guide(['새집으로 이사했어! 방이 일곱 개나 있어.','첫 가구는 선물이야! 바닥을 누르면 걸어가고, 옆으로 밀면 둘러볼 수 있어.']);return}}guide(GUIDE[s])}}
const refresh=()=>{locks();if(pig)dressUp();showGold();if(screen=='home')build();if(screen=='shop')shop()};
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
async function gift(){S.day=today();const my=screenId;document.body.classList.add('gift');SFX.yay();pig.do('happy');hearts(20);earn(20,W/2,H/2);await say('오늘도 왔구나! 선물로 골드 20개!');document.body.classList.remove('gift');return my==screenId}
const open6=()=>S.done||S.stage>=END,locks=()=>$$('[data-go=words],[data-go=lesson]').forEach(b=>b.classList.toggle('lock',!open6()));
$$('[data-go]').forEach(b=>b.onclick=async()=>{SFX.tap();pending=false;if(gifting)return;if(b.classList.contains('lock')){SFX.no();pig.do('no');say(`아직 자물쇠로 잠겨 있어! 글자 찾기를 복습까지 모두 깨면 열려. 지금은 ${stepN(S.stage)}야.`);return}if(S.day!=today()){gifting=1;const ok=await gift();gifting=0;if(!ok)return}go(b.dataset.go=='play'?'map':b.dataset.go)});let gifting=0;$('#back').onclick=()=>{SFX.tap();go(screen=='play'&&Q.mode=='f'?'map':'start')};
$('#again').onclick=()=>{SFX.tap();pending=false;if(screen=='play'){if(Q.on)reask()}else if(screen=='write')say(speak(Wr.l));else if(screen=='lesson'&&$('#lesson').classList.contains('free')&&mk.last)say(speak(mk.last));else if(screen=='lesson'&&!$('#lesson').classList.contains('free'))go('lesson');else if(screen=='start')rules();else if(screen=='map'&&stampAt);else lines(guideText)};
$('#ask').onclick=()=>Q.on&&reask();$('#new').onclick=()=>{if(mk.busy)return;SFX.tap();newMk();say('새 글자! 파란 자음을 눌러.')};$('#skip').onclick=()=>{SFX.tap();if($('#lesson').classList.contains('free'))go('lesson');else{screenId++;free()}};

/* ── 기록 옮기기: 다른 주소의 게임으로 골드와 집을 가져간다 ── */
const pipe=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
const pack=async()=>{const a=await pipe(new TextEncoder().encode(JSON.stringify(S)),CompressionStream);let s='';a.forEach(c=>s+=String.fromCharCode(c));return'HG1.'+btoa(s)};
const unpack=async t=>{t=t.replace(/\s/g,'');if(!t.startsWith('HG1.'))throw 0;const o=JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(atob(t.slice(4)),c=>c.charCodeAt(0)),DecompressionStream)));if(!good(o))throw 0;return o};
function mover(d){const w=el('div'),p=el('p','','골드, 집, 글자 기록을 다른 주소의 게임으로 옮길 수 있어요. 여기서 코드를 복사해, 옮겨 갈 게임의 이 칸에 붙여 넣으세요.'),x=el('textarea'),r=el('div','row'),c=el('button','btn b','기록 코드 복사'),i=el('button','btn g','기록 넣기');p.id='mvS';p.setAttribute('role','status');x.id='mvT';x.placeholder='기록 코드';x.setAttribute('aria-label','기록 코드');
  c.onclick=async()=>{try{x.value=await pack()}catch{p.textContent='이 기기에서는 기록 코드를 만들 수 없어요.';return}try{await navigator.clipboard.writeText(x.value);p.textContent='기록 코드를 복사했어요. 옮겨 갈 게임에 붙여 넣으세요.'}catch{x.select();p.textContent='아래 코드를 길게 눌러 모두 복사하세요.'}};
  let o=null;x.oninput=()=>{o=null;i.textContent='기록 넣기'};i.onclick=async()=>{if(!o){try{o=await unpack(x.value)}catch{p.textContent='기록 코드가 맞지 않아요. 처음부터 끝까지 모두 붙여 넣었는지 확인해 주세요.';return}p.textContent=`골드 ${o.gold}개가 든 기록이에요. 넣으면 지금 이 게임의 기록은 사라져요.`;i.textContent='정말 넣을까요?';return}
    stash(S);S={...fresh(),...up(o),ep:Math.max(S.ep,o.ep||0)+1};save();d.close();Q.l=null;Q.q=0;Q.gap=0;refresh();go('start')};r.append(c,i);w.append(p,x,r);return w}

/* ── 부모님: 숫자 4자리를 맞혀야 열린다 (아이가 못 열게 하는 잠금일 뿐, 보안 장치는 아니다) ── */
const isPin=p=>/^\d{4}$/.test(p||'');
function askPin(mode,done){const d=$('#pin');let v='',first='',a=0,b=0;const h=el('h2'),p=el('p'),dots=el('div','dots'),pad=el('div','keys'),foot=el('div','row');p.setAttribute('aria-live','polite');
  const show=()=>{dots.replaceChildren(...(mode=='quiz'?[el('b','',v||'?')]:[0,1,2,3].map(i=>el('i',i<v.length?'on':''))))};
  const set=(m,msg)=>{mode=m;v='';if(m=='quiz'){a=12+(R()*8|0);b=6+(R()*4|0)}h.textContent=m=='open'?'비밀번호':m=='quiz'?`${a} × ${b} = ?`:m=='again'?'한 번 더':'새 비밀번호';p.textContent=msg||{open:'부모님만 들어갈 수 있어요.',new:'부모님만 아는 숫자 4개를 정해 주세요.',again:'같은 숫자 4개를 다시 눌러 주세요.',quiz:'답을 맞히면 비밀번호를 새로 정할 수 있어요.'}[m];fg.hidden=m!='open';show()};
  const bad=(m,msg)=>{SFX.no();dots.classList.remove('shake');void dots.offsetWidth;dots.classList.add('shake');set(m,msg)};
  const key=k=>{if(k=='x'){v=v.slice(0,-1);SFX.tap();show();return}if(v.length>=4)return;v+=k;SFX.tap();show();
    if(mode=='quiz'){const t=String(a*b);if(v.length>=t.length)v==t?set('new'):bad('quiz','틀렸어요. 새 문제를 풀어 주세요.');return}
    if(v.length<4)return;if(mode=='open')v==S.pin?ok():bad('open','비밀번호가 달라요. 다시 눌러 주세요.');else if(mode=='new'){first=v;set('again')}else if(v==first){S.pin=v;save();ok()}else bad('new','두 번호가 서로 달라요. 처음부터 다시 정해 주세요.')};
  const ok=()=>{d.close();SFX.merge();done()};
  pad.append(...['1','2','3','4','5','6','7','8','9','','0','x'].map(k=>{if(!k)return el('span');const q=el('button','clay',k=='x'?'지움':k);q.onclick=()=>key(k);return q}));
  const fg=el('button','btn o','잊었어요'),no=el('button','btn b','닫기');fg.onclick=()=>{SFX.tap();set('quiz')};no.onclick=()=>d.close();foot.append(fg,no);d.onkeydown=e=>{if(/^\d$/.test(e.key))key(e.key);else if(e.key=='Backspace')key('x')};
  d.replaceChildren(h,p,dots,pad,foot);set(mode);if(!d.open)d.showModal()}
const gate=async done=>{const my=screenId;if(!isPin(S.pin))await Promise.race([synced,wait(3000)]);if(my!=screenId||$('dialog[open]'))return;askPin(isPin(S.pin)?'open':'new',done)};$('#par').onclick=()=>{SFX.tap();gate(parents)};
const parents=()=>{const d=$('#pd');d.replaceChildren();const h=el('h2','','부모님 화면');const rows=REVIEW.L.filter(l=>S.stat[l]&&(S.stat[l].ok||S.stat[l].no)).map(l=>[l,S.stat[l].ok,S.stat[l].no]);
  const lb=el('label','','시작할 단계'),se=el('select');se.id='stg';[...STAGES.flatMap(s=>[s,s]),REVIEW].forEach((s,i)=>{const o=el('option');o.value=i;o.textContent=(i<END?stepN(i)+'  ':'')+s.t;se.append(o)});se.value=S.stage;se.onchange=()=>{S.stage=+se.value;S.rd=[];if(S.stage>=END)S.done=1;else if(!rv())cur().L.forEach(l=>S.stat[l]&&(S.stat[l].m=0));save();locks()};lb.append(se);
  const wl=el('label','','한 문제당 보상'),ws=el('select');ws.id='rw';RWS.forEach(n=>{const o=el('option');o.value=n;o.textContent=`골드 ${n}개`;ws.append(o)});ws.value=rw();ws.onchange=()=>{S.rw=+ws.value;save()};wl.append(ws);const wn=el('p','','한 번에 맞히면 모두 주고, 틀릴 때마다 줄어듭니다. 다섯 문제마다 주는 보너스도 함께 커집니다.');
  const hl=el('label','','배경'),hs=el('select');hs.id='th';for(const[k,n]of Object.entries(THEMES)){const o=el('option');o.value=k;o.textContent=n;hs.append(o)}hs.value=THEMES[S.th]?S.th:'auto';hs.onchange=()=>{S.th=hs.value;save();weather();field.place(screen,W/H)};hl.append(hs);
  const v=el('p','',voice?'이 기기의 한국어 목소리로 읽어 줍니다.':tts?'이 기기에 한국어 목소리가 없어 Claude 목소리로 읽습니다.':'이 기기에서 한국어 목소리를 찾지 못했습니다. 기기 설정의 텍스트 음성 변환에서 한국어를 추가해 주세요.');
  const t=el('div','t'),tb=el('table','','<tr><th>글자</th><th>한 번에 맞힘</th><th>틀린 뒤 맞힘</th></tr>');rows.forEach(r=>{const tr=el('tr');r.forEach(x=>{const c=el('td');c.textContent=x;tr.append(c)});tb.append(tr)});t.append(rows.length?tb:el('p','','아직 기록이 없습니다. 놀이를 시작하면 글자별 기록이 여기에 쌓입니다.'));
  const r=el('div','row'),c=el('button','btn o','엑셀에 붙일 표 복사');c.disabled=!rows.length;c.onclick=async()=>{try{await navigator.clipboard.writeText([['글자','한 번에 맞힘','틀린 뒤 맞힘'],...rows].map(r=>r.join('\t')).join('\n'));c.textContent='복사했습니다'}catch{c.textContent='복사하지 못했습니다'}};const x=el('button','btn b','닫기');x.onclick=()=>d.close();const z=el('button','btn','처음부터 다시');z.id='rs';let sure=0;z.onclick=()=>{if(!sure){sure=1;z.textContent='정말 모두 지울까요?';setTimeout(()=>{sure=0;z.textContent='처음부터 다시'},4000);return}
    stash(S);S={...fresh(),ep:S.ep+1};save();d.close();Q.l=null;Q.q=0;Q.gap=0;refresh();go('start')};
  const zn=el('p','','"처음부터 다시"는 글자 기록, 골드, 산 물건, 꾸민 집, 비밀번호를 모두 지웁니다.');const g=el('button','btn g','보물상자 미리 보기'),pk=el('label','','미리 볼 보물상자'),ps=el('select');ps.id='pks';SETS.forEach((s,i)=>{const o=el('option');o.value=i;o.textContent=`${i+1}번째  ${s.n} 세트${S.own[s.k[0]]?' (받음)':''}`;ps.append(o)});ps.value=(trN+1)%SETS.length;pk.append(ps);g.onclick=()=>{trTry=1;trN=+ps.value;go('treasure')};const cp=el('button','btn o','비밀번호 바꾸기');cp.onclick=()=>{d.close();askPin('new',parents)};r.append(c,g,cp,z,x);d.append(h,lb,wl,wn,hl,pk,v,t,zn,r,mover(d));d.showModal()};

/* ── 달력 ── */
calendar({dialog:$('#cal'),button:$('#calB'),S:()=>S,icon,say,SFX,stepN,END,face:()=>`img/${CHARS[S.ch]?S.ch:'pig'}.webp`,hush:()=>{sayId++;hushAll();cap('')}});

/* ── 개선사항 게시판 ── */
board({dialog:$('#mailD'),button:$('#mail'),badge:$('#mailN'),moved:$('#moved'),icon,say,SFX,hush:()=>{sayId++;hushAll();cap('')}});

/* ── 돌리기 ── */
let last=0,slow=0,fr=0;const queue=[];
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;const dt=Math.min(.05,raw||.016);T+=dt;
  if(++fr>90&&raw<.5){slow=slow*.97+raw*.03;if(slow>.034&&dpr>1){dpr=Math.max(1,dpr-.25);slow=0;fr=0;size()}}
  if(queue.length)queue.shift()();
  field.tick(dt);anims.forEach(a=>a.u(dt));if(!bullBusy)place.bull.lerp(bullAt(Q.b||0),Math.min(1,dt*3.5));
  if(screen=='write')drawPad(dt);if(screen=='home')homeTick(dt);if(Tr)trTick(dt);pig.g.position.copy(place.pig);if(screen!='home'||pig.g.visible)pig.update(dt);bull.g.visible=screen!='home'&&(bullBusy||place.bull.x<7);camera(dt);
  if(bull.g.visible){bull.g.position.copy(place.bull);bull.g.rotation.y=bullBusy?0:-.45;bull.g.scale.setScalar(bullBusy?1:.94);bull.update(dt)}
  for(const o of live){o.b*=Math.exp(-4*dt);const s=1+Math.sin(T*24)*o.b*.09;o.jump=Math.max(0,(o.jump||0)-dt*.7);o.g.visible=seen.has(o.room)&&o!=hideO&&!o.hid;if(!o.fly){o.g.position.set(o.p.x,(o.p.y||0)+Math.abs(Math.sin(o.jump*Math.PI*3))*o.jump*1.6,o.p.z);o.g.rotation.y+=((o.p.r||0)-o.g.rotation.y)*Math.min(1,dt*12)}const q=o==sel?1.04+Math.sin(T*6)*.012:1;o.g.scale.set(q*(2-s),q*s,q*(2-s))}
  if(sel&&screen=='home'){ // 단추는 가구를 가리지 않는 자리에: 위, 안 되면 아래, 안 되면 옆
    const b=new THREE.Box3().setFromObject(sel.g),p=b.getCenter(V()).project(cam),e=$('#tool'),tw=e.offsetWidth/2+8,low=H<481,t0=low?100:170,t1=H-(low?150:300);let l=W,r=0,t=H,d=0;
    for(let i=0;i<8;i++){const q=V(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);if(q.z>1)continue;const x=(q.x+1)/2*W,y=(1-q.y)/2*H;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y)}
    let x=(p.x+1)/2*W,y=t-76;if(y<t0){y=t0;if(d+8<=t1)y=Math.max(t0,d+8);else if(W-r>2*tw)x=r+tw;else if(l>2*tw)x=l-tw}
    e.style.visibility=p.z<1?'':'hidden';e.style.left=Math.max(tw,Math.min(W-tw,x))+'px';e.style.top=Math.min(t1,y)+'px'}
  for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t<0)continue;p.v.y+=p.g*dt;p.o.position.addScaledVector(p.v,dt);p.o.rotation.y+=p.sp*dt;p.o.scale.setScalar(p.s*Math.min(1,p.t*6)*Math.min(1,(p.life-p.t)*3)+.001);if(p.t>p.life){scene.remove(p.o);parts.splice(i,1)}}
  tiles.forEach(t=>{t.up(dt);t.g.visible=!bullBusy});
  for(let i=coins.length;i--;){const c=coins[i];c.t+=dt*1.15;if(c.t<0)continue;const p=Math.min(1,c.t),e=p*p*(3-2*p);c.o.position.set(c.x0+(c.x1-c.x0)*e,-(c.y0+(c.y1-c.y0)*e-Math.sin(p*Math.PI)*70),260);c.o.scale.setScalar(44*Math.min(1,p*8)*(1-p*.35));c.o.rotation.y+=dt*9;if(p==1){over.remove(c.o);coins.splice(i,1)}}
  r3.clear();r3.render(scene,cam);r3.clearDepth();r3.render(over,ocam);drawFx(dt)}

/* 카톡에서 실어 온 기록은 여기 기록이 아직 없을 때만 받는다. 하던 기록을 덮어쓰지 않는다 */
const played=()=>S.earned||S.stage||S.cnt||S.gold||S.put.length;
async function arrive(){if(!S.t){try{const o=JSON.parse(await kept());if(good(o)&&(o.ep||0)>=S.ep&&!S.t){S={...fresh(),...up(o)};save()}}catch{}}else keep(JSON.stringify(S));
  const c=fromHash(location.hash);if(c){history.replaceState(null,'',location.pathname+location.search);if(!played())try{const o=await unpack(c);if((o.ep||0)>=S.ep){S={...fresh(),...up(o)};save()}}catch{}}
  if(played())navigator.storage?.persist?.().catch(()=>{});if(inApp)leave(()=>played()?pack():'')}
(async()=>{await arrive();const bar=p=>$('#load i').style.setProperty('--p',p+'%');bar(20);
  try{await Promise.all([loadAll(),Promise.race([document.fonts.load('40px Jua',[...REVIEW.L,...WL.map(w=>w[0])].join('')),wait(5000)]).catch(()=>{})])}catch(e){$('#load').firstChild.textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';return}
  bar(75);pig=new Pig();bull=new Bull();pig.onLand=()=>SFX.boing();pig.ch='pig';scene.add(pig.g,bull.g);await Promise.race([dressUp(),wait(8000)]);size();icons();bar(95);
  for(const k of Object.keys(ITEMS))if(!ITEMS[k].gift||S.own[k])queue.push(()=>itemPic(k));for(const l of[...CON,...VOW])queue.push(()=>wordPic(l));
  for(const f of FONTS.slice(1,4))document.fonts.load(`bold 40px "${f}"`,REVIEW.L.join('')).catch(()=>{}); /* 다른 글꼴은 준비되면 쓴다 */
  synced=cloud();window.claude?.use('tts').then(t=>tts=t).catch(()=>{});
  requestAnimationFrame(t=>{last=t;frame(t);$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),450);go('start');if(DROID||!synth)setTimeout(()=>warm('안녕! 딩동댕! 골드 20개야. '+speak(cur().L[0])),1500)})})();
if(location.hostname=='localhost')window.dbg={say,field,needOf,usedUp,note,drawMap,get stampAt(){return stampAt},set stampAt(v){stampAt=v},mk,become,CHARS,get pig(){return pig},Wr,react,wash,treat,pick:o=>select(o),who,swap,get washing(){return washing},next,nextW,tap,WL,wordQs,REVIEW,ALL,SETS,ITEMS,pic:k=>itemPic(k),get Tr(){return Tr},cam,peek:n=>{trTry=1;trN=n;go('treasure')},me,walkTo,toRoom,use,mirror,get path(){return path},ROOMS,house,r3,seenRooms:()=>[...seen],get S(){return S},Q,go,earn,punch,tiles,save,STAGES,get sel(){return sel},live,place,arrange,sizeOf};
