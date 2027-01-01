// 보물상자와 그 안의 옷 세트 (공주 · 왕자 · 왕). 몸에 붙는 것은 돼지 좌표로 만들고 [물건, 붙일 곳(hop 또는 팔 번호)]로 돌려준다
import * as THREE from 'three';
import {V,G,ITEMS,mat,mesh,grp,heart,coin,at,box,ball,lathe,cyl,tube,ring,clay,clothes,part,zero} from './models.js?v=1798804249';
const PINK=0xff4f9a,BLUE=0x2f7df0,RED=0xe3202f,GOLD=0xf5b51f,gold={metalness:.75,roughness:.24},mg=()=>mat(GOLD,gold);
const cut=new THREE.IcosahedronGeometry(1,0);
const gem=(r,c,x,y,z,s=[1,1,.7])=>{const m=mesh(cut,mat(c,{roughness:.04,metalness:.15,emissive:c,emissiveIntensity:.28,flatShading:true}),x,y,z);m.scale.set(s[0]*r,s[1]*r,s[2]*r);return m};
const set=(r,c,x,y,z,s=[1,1,.7])=>{const b=ball(r*1.22,GOLD,x,y,z-r*.35,[s[0],s[1],.55],gold);return[b,gem(r,c,x,y,z,s)]}; // 금 받침 + 보석
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.22:1;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new THREE.ShapeGeometry(s)})(),starM=new THREE.MeshBasicMaterial({color:0xffffff,side:2,toneMapped:false});
const twinkle=(x,y,z,r)=>{const m=new THREE.Mesh(starG,starM);m.position.set(x,y,z);m.userData.tw=r;m.scale.setScalar(r);return m};
const surf=(x,y)=>{const P=G.pig.attributes.position.array;let z=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x)<.05&&Math.abs(P[i+1]-y)<.05&&P[i+2]>z)z=P[i+2];return z};
const skin=(g,u,css,o={},off=0)=>mesh(g,clay(new THREE.MeshPhysicalMaterial({roughness:.5,side:2,...o}),u,css,off)); // 뱃살과 함께 출렁이는 조각
const bead=(u,r,css,x,y,off=.05)=>{const g=cut.clone();g.scale(r,r,r*.7);g.translate(x,y,surf(x,y)+off);return skin(g,u,css,{roughness:.05,flatShading:true})};

/* 신발: 발 부분만 떼어 내어 감싼다 */
let feet;const shoes=(css,bow,o)=>u=>{feet??=part(G.pig,y=>y<.36);return[[skin(feet,zero,css,{roughness:.18,clearcoat:1,...o},.055),'hop'],...[-1,1].flatMap(s=>[...bow(s*.54,s),...[[-.2,.3,.5],[.22,.12,.62],[.02,.22,.68]].map(([x,y,z],i)=>twinkle(s*.54+x,y,z,.11-i*.015))].map(o=>[o,'hop']))]};
/* 치마와 망토 */
function sheet(pts,o={}){const g=new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(26),96,o.a0||0,o.a||Math.PI*2),p=g.attributes.position;const y0=pts[0][1],y1=pts.at(-1)[1];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=Math.max(0,(y0-y)/(y0-y1))**1.3,w=1+Math.sin(a*(o.n||14))*.055*k;p.setXYZ(i,x*w,y,z*w*(o.sz||.92)+(o.z||.2))}g.computeVertexNormals();return g}
const cape=(css,edge,fur)=>{const pts=[[.74,2.3],[1.0,2.0],[1.3,1.3],[1.62,.5],[1.75,.1]],a0=1.72,a=Math.PI*2-2*a0,g=sheet(pts,{a0,a,n:10,sz:.85,z:.05});const e=t=>{const q=a0+a*t,w=1.75*(1+Math.sin(Math.atan2(Math.sin(q),Math.cos(q))*10)*.05);return[Math.sin(q)*w,.12,Math.cos(q)*w*.85+.05]};
  const out=[skin(g,zero,css),tube([...Array(45)].map((_,i)=>e(i/44)),fur?.13:.06,edge,fur?{roughness:1}:gold)];for(const s of[a0,a0+a])out.push(tube(pts.map(([r,y])=>[Math.sin(s)*r,y,Math.cos(s)*r*.85+.05]),fur?.1:.05,edge,fur?{roughness:1}:gold));
  if(fur)for(let i=0;i<15;i++){const[x,y,z]=e((i+.5)/15);out.push(ball(.045,0x1c1816,x*1.06,y+(i%2?.06:-.02),z*1.08))}return out};
const furRing=()=>{const o=[];for(let i=0;i<26;i++){const a=i/26*Math.PI*2,x=Math.sin(a),z=Math.cos(a);o.push(ball(.17,0xfffdf5,x*.8,2.24-(z>0?z*.12:0),z*.68+.1,[1,.85,1],{roughness:1}));if(i%2)o.push(ball(.04,0x1c1816,x*.94,2.27-(z>0?z*.12:0),z*.83+.1))}return o};
const chain=(c,n=13,r=.075)=>{const o=[];for(let i=0;i<n;i++){const a=(i/(n-1)*2-1)*1.75,x=Math.sin(a)*.76,y=2.34-Math.max(0,Math.cos(a))*.36,z=Math.cos(a)*.86+.12;o.push(i%2?gem(r*1.15,c,x,y,z+.03,[1,1,1]):ball(r,GOLD,x,y,z,null,gold))}return o};

const hop=(...a)=>a.map(o=>[o,'hop']),one=(...a)=>grp(...a);
const pic=b=>()=>{const g=grp(),arm=[0,1].map(i=>{const a=grp(),s=i?1:-1;a.position.set(s*.76,2.12,.12);a.rotation.z=s*.75;return a});b(zero).forEach(([o,w])=>(w=='hop'?g:arm[w]).add(o));arm.forEach(a=>a.children.length&&g.add(a));return g};
const R=(n,a,parts,x={})=>({n,p:0,k:'wear',a,gift:1,parts,f:pic(parts),...x});
const HIDE=k=>({hide:k}),cloth=(k,extra)=>u=>{const[b,...sl]=clothes(k,u,.034);return[[b,'hop'],...sl.map((m,i)=>[m,i]),...extra(u)]};
const crown=(r,h,c,n)=>{const g=grp(cyl(r*1.02,r,.2,GOLD,0,.1,0,gold));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.sin(a),z=Math.cos(a);g.add(at(mesh(new THREE.ConeGeometry(r*.33,h,4),mg(),x*r*.86,.16+h/2,z*r*.86),0,a),ball(.065,GOLD,x*r*.88,.2+h,z*r*.88,null,gold));const e=gem(.075,i%2?0xffd23f:c,x*r*1.03,.11,z*r*1.03,[1,1,1]);g.add(e)}return g};
const held=(o,x=.05)=>{o.position.set(x,-.92,.28);o.rotation.set(.25,0,-.42);return o};

const SP=`float gl=fract(sin(dot(floor(p*34.),vec3(12.9,78.2,37.7)))*43758.5);`; // 반짝이 가루
const drop=(x,y,z)=>{const g=grp(ring(.07,.022,mg(),0,0,0),ball(.05,GOLD,0,-.1,0,null,gold),gem(.13,PINK,0,-.28,.02,[.85,1.35,.8]),gem(.05,0xffb3d6,0,-.5,.02,[1,1,1]),twinkle(.09,-.2,.16,.08));g.position.set(x,y,z);return g};
Object.assign(ITEMS,{
 tiara:R('분홍 보석 티아라','head',()=>{const g=grp(tube([...Array(13)].map((_,i)=>{const a=(i/6-1)*1.45;return[Math.sin(a)*.56,0,Math.cos(a)*.44]}),.045,GOLD,gold));for(let i=-4;i<=4;i++){const a=i*.31,k=Math.cos(a*1.15),x=Math.sin(a)*.56,z=Math.cos(a)*.44,h=.12+.4*k*k;g.add(at(mesh(new THREE.ConeGeometry(.075,h,4),mg(),x,h/2,z),0,a));g.add(...set(i?.06+.035*k:.15,PINK,x,h+(i?.03:.06),z+.03,i?[1,1,.8]:[1,1.25,.7]))}g.add(twinkle(.12,.72,.62,.13),twinkle(-.36,.4,.56,.09));g.position.set(0,3.42,.12);g.rotation.x=-.12;return hop(g)}),
 earring:R('분홍 보석 귀걸이','ear',()=>hop(...[[-.86,3.27,.27],[1.0,2.98,.3]].map(p=>drop(...p))),{f:()=>grp(drop(-.2,0,0),drop(.2,0,0))}),
 necklace:R('분홍 보석 목걸이','neck',()=>{const h=heart(PINK);h.scale.setScalar(.42);h.position.set(0,1.74,1.1);return hop(...chain(PINK),ball(.07,GOLD,0,1.93,1.02,null,gold),h,twinkle(.13,1.84,1.28,.1))}),
 gemring:R('분홍 보석 반지','ring',()=>{const g=grp(at(ring(.2,.05,mg(),0,0,0),Math.PI/2),...set(.17,PINK,0,.03,.27,[1.1,1,.75]),twinkle(.14,.16,.45,.1));g.position.set(0,-.84,.13);return[[g,0]]}),
 pdress:R('푸른 보석 분홍 드레스','top',cloth(5,u=>{const sk=sheet([[1.04,1.42],[1.2,1.14],[1.42,.75],[1.62,.34]]),up=sheet([[1.06,1.46],[1.23,1.17],[1.4,.9]],{n:18});const out=[[skin(sk,u,SP+'c=mix(vec3(.95,.2,.46),vec3(.85,.06,.3),smoothstep(1.2,.3,p.y));if(p.y<.43)c=vec3(1.,.9,.95);c+=step(.965,gl)*.7;'),'hop'],[skin(up,u,'c=vec3(1.,.4,.62);if(p.y<.95)c=vec3(1.,.93,.96);'),'hop']];
   for(const[x,y,r]of[[0,1.4,.12],[-.3,1.76,.08],[.3,1.76,.08],[-.52,1.92,.065],[.52,1.92,.065],[-.27,1.45,.07],[.27,1.45,.07]])out.push([bead(u,r,'c=vec3(.03,.2,.95);',x,y),'hop']);
   for(let i=-5;i<=5;i++){const a=i*.28,w=1+Math.sin(a*14)*.03,r=1.5;out.push([gem(.075,BLUE,Math.sin(a)*r*w,.6,Math.cos(a)*r*.92*w+.24,[1,1,.8]),'hop'])}
   for(const i of[0,1]){out.push([ball(.33,0xff7fb8,0,-.1,.01,[1,.85,1]),i],[at(ring(.24,.04,mat(0xfff0f6),0,-.34,.03),Math.PI/2),i])}return out}),HIDE(5)),
 pshoes:R('반짝이는 분홍 구두','foot',shoes(SP+'c=vec3(1.,.18,.5);c+=step(.86,gl)*.75;',(x,s)=>[...[-1,1].map(q=>at(ball(.13,0xffa6cf,x+q*.12,.31,.4),0,0,q*.35,[1,.7,.5])),gem(.075,PINK,x,.32,.47,[1,1,1])])),

 pcrown:R('파란 보석 왕자 왕관','head',()=>{const g=crown(.4,.3,BLUE,6);g.add(...set(.12,BLUE,0,.2,.43),twinkle(.16,.42,.55,.12));g.position.set(0,3.47,.08);g.rotation.set(-.05,0,-.1);return hop(g)}),
 pmedal:R('파란 별 훈장','neck',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.15:.32;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelSize:.03,bevelThickness:.03});return hop(...chain(BLUE),grp(...[mesh(g,mg(),0,1.68,1.02),gem(.12,BLUE,0,1.68,1.14)]),twinkle(.2,1.86,1.2,.1))}),
 pcoat:R('파랑 노랑 왕자 옷','top',cloth(6,()=>[0,1].flatMap(i=>{const s=i?1:-1;return[[ball(.27,GOLD,s*.05,.12,0,[1.1,.4,1],gold),i],...[-2,-1,0,1,2].map(q=>[ball(.05,0xffd23f,s*.24,0,q*.09,[1,1.8,1]),i])]})),HIDE(6)),
 pcape:R('파란 망토','back',()=>hop(...cape('c=gl_FrontFacing?vec3(.95,.45,.03):vec3(.02,.09,.5);',GOLD),...[-1,1].map(s=>ball(.11,GOLD,s*.7,2.24,.42,null,gold)),tube([[-.7,2.24,.44],[-.35,2.12,.8],[0,2.08,.9],[.35,2.12,.8],[.7,2.24,.44]],.035,GOLD,gold))),
 psword:R('왕자 검','hand',()=>[[held(grp(box(.17,1.25,.05,0xdfe6ee,0,.85,0,.02,{metalness:.7,roughness:.15}),at(box(.12,.12,.05,0xdfe6ee,0,1.47,0,.02,{metalness:.7,roughness:.15}),0,0,Math.PI/4),box(.56,.11,.14,GOLD,0,.2,0,.04,gold),cyl(.06,.06,.32,BLUE,0,.02,0),ball(.09,GOLD,0,-.17,0,null,gold),gem(.08,BLUE,0,.21,.09),twinkle(.1,1.3,.08,.12))),1]]),
 pboots:R('왕자 장화','foot',shoes('c=p.y>.25?vec3(.95,.45,.03):vec3(.02,.09,.48);',(x,s)=>[gem(.08,0xffd23f,x,.18,.6,[1,1,.8])])),

 kcrown:R('커다란 왕의 왕관','head',()=>{const g=crown(.5,.36,RED,8);g.add(ball(.42,0xb3122a,0,.28,0,[1,.95,1],{roughness:.9}));for(let i=0;i<4;i++){const a=i*Math.PI/2+.39;g.add(tube([[Math.sin(a)*.46,.3,Math.cos(a)*.46],[Math.sin(a)*.42,.62,Math.cos(a)*.42],[0,.8,0]],.04,GOLD,gold))}g.add(ball(.1,GOLD,0,.86,0,null,gold),gem(.11,RED,0,1.02,0,[1,1.2,1]),...set(.14,RED,0,.2,.53),twinkle(.2,.44,.62,.13),twinkle(.08,1.1,.12,.12));g.position.set(0,3.4,.06);g.rotation.x=-.06;return hop(g)}),
 kneck:R('빨간 보석 목걸이','neck',()=>{const o=chain(RED,15,.095);return hop(...o,...set(.2,RED,0,1.72,1.08,[1,1.2,.6]),...[-1,1].flatMap(s=>set(.11,0xffd23f,s*.27,1.83,1.03)),twinkle(.17,1.9,1.26,.12))}),
 krobe:R('빨강 노랑 왕의 옷','top',cloth(7,u=>[1.25,1.52].map(y=>[bead(u,.09,'c=vec3(1.,.5,.02);',0,y),'hop'])),HIDE(7)),
 kcape:R('하얀 털 망토','back',()=>hop(...cape('c=gl_FrontFacing?vec3(.95,.45,.03):vec3(.5,.01,.03);',0xfffdf5,1),...furRing())),
 kstaff:R('왕의 지팡이','hand',()=>[[held(grp(cyl(.055,.06,1.7,GOLD,0,.4,0,gold),ball(.09,RED,0,-.45,0),ball(.12,GOLD,0,1.25,0,[1,.5,1],gold),gem(.24,RED,0,1.5,0,[1,1.1,1]),...[0,1,2,3].map(i=>{const a=i*Math.PI/2;return tube([[Math.sin(a)*.1,1.25,Math.cos(a)*.1],[Math.sin(a)*.3,1.5,Math.cos(a)*.3],[0,1.82,0]],.03,GOLD,gold)}),ball(.07,GOLD,0,1.86,0,null,gold),twinkle(.2,1.7,.25,.13))),1]]),
 kshoes:R('빨간 황금 구두','foot',shoes('c=p.y>.25?vec3(1.,.95,.88):vec3(.66,.02,.05);',(x,s)=>[box(.24,.17,.06,GOLD,x,.2,.58,.03,gold),gem(.06,RED,x,.2,.63)]))
});
export const SETS=[
 {n:'공주',c:PINK,k:['tiara','earring','necklace','gemring','pdress','pshoes'],end:'짜잔! 분홍 보석 공주님이 됐어! 나 예쁘지?'},
 {n:'왕자',c:BLUE,k:['pcrown','pmedal','pcoat','pcape','psword','pboots'],end:'짜잔! 파랑 노랑 왕자님이 됐어! 나 멋지지?'},
 {n:'왕',c:RED,k:['kcrown','kneck','krobe','kcape','kstaff','kshoes'],end:'에헴! 빨강 노랑 임금님이 됐어! 모두 네 덕분이야!'}];

const starF=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.055:.12;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.03,bevelSize:.01,bevelThickness:.01})})();
/* 보물상자: 뚜껑은 뒤쪽 경첩으로 열리고, 자물쇠 고리는 위로 튀어 오른다 */
export function makeChest(c,[wood,deco,pat]=[0x9a5a2c,0x6d3c1b,'']){const W=2.6,D=1.7,H=1.2,half=(r,w,col,x,o)=>{const m=mesh(new THREE.CylinderGeometry(r,r,w,30,1,false,0,Math.PI),mat(col,{side:2,...o}),x,0,0);m.rotation.z=Math.PI/2;return m};
  const body=grp(box(W,H,D,wood,0,H/2,0,.08),...[.3,.62,.94].map(y=>box(W+.02,pat=='stripe'?.13:.03,D+.02,pat&&pat!='stripe'?wood:deco,0,y,0,.01)),...[-1.1,0,1.1].map(x=>box(.2,H+.03,D+.09,GOLD,x,H/2,0,.04,gold)),box(W+.1,.16,D+.1,GOLD,0,.1,0,.05,gold),box(W+.08,.13,D+.08,GOLD,0,H-.05,0,.05,gold),box(W-.2,.05,D-.2,0x2a1408,0,H+.01,0,.01));
  for(const x of[-1.1,1.1])for(const y of[.35,.85])body.add(ball(.06,0xffe08a,x,y,D/2+.05,null,gold));for(const s of[-1,1])body.add(at(ring(.2,.05,mg(),s*(W/2+.07),.72,0),0,Math.PI/2));
  if(pat&&pat!='stripe')for(const s of[-1,1])for(const[x,y]of[[.38,.3],[.78,.32],[.78,.85],[.58,.58]]){const o=pat=='heart'?heart(deco):pat=='star'?mesh(starF,deco):pat=='gem'?gem(.1,deco,0,0,0,[1,1.2,.8]):ball(.09,deco,0,0,0,[1,1,.4]);if(pat=='heart')o.scale.setScalar(.2);o.position.set(s*x,y,D/2+.03);body.add(o)}
  const pile=grp();for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt(i/34),k=coin();k.scale.setScalar(.36);k.position.set(Math.cos(a)*q*1.05,H+.05+(1-q)*.34,Math.sin(a)*q*.6);k.rotation.set(-1.2+Math.sin(i*7)*.5,i,Math.cos(i*5)*.5);pile.add(k)}pile.add(gem(.17,c,-.5,H+.32,.3,[1,1,1]),gem(.14,0x55d6a0,.55,H+.3,.32,[1,1,1]),gem(.15,0xffd23f,.12,H+.45,.2,[1,1,1]));pile.visible=false;
  const arch=grp(half(D/2,W,wood,0),...[-1.1,0,1.1].map(x=>half(D/2+.05,.2,GOLD,x,gold)),box(W+.08,.12,D+.08,GOLD,0,.02,0,.04,gold),box(W-.2,.05,D-.2,0x8c1733,0,-.05,0,.01));arch.scale.y=.82;arch.position.z=D/2;const lid=grp(arch,...[-.55,.55].map(x=>gem(.13,c,x,.42,D+-.08,[1,1,.6])));lid.position.set(0,H,-D/2);
  const sh=grp(tube([[-.2,0,0],[-.2,.24,0],[-.12,.38,0],[0,.43,0],[.12,.38,0],[.2,.24,0],[.2,0,0]],.055,0xc9ced6,{metalness:.8,roughness:.2}));sh.position.y=.2;const lock=grp(box(.68,.58,.24,GOLD,0,0,0,.09,gold),ball(.085,0x2a1408,0,.05,.12,[1,1,.3]),box(.075,.2,.04,0x2a1408,0,-.07,.115,.01),sh);lock.position.set(0,H-.12,D/2+.2);
  return{g:grp(body,pile,lid,lock),lid,lock,sh,pile}}
export function makeKey(c){const k=grp(ring(.27,.075,mg(),0,.3,0),gem(.16,c,0,.3,.02,[1,1,.8]),cyl(.07,.07,.95,GOLD,0,-.42,0,gold),ball(.11,GOLD,0,0,0,[1,.7,1],gold),box(.26,.1,.09,GOLD,.14,-.62,0,.03,gold),box(.2,.1,.09,GOLD,.11,-.82,0,.03,gold),twinkle(.2,.55,.12,.14));return grp(k)}
export {R,HIDE,cloth,hop,held,shoes,sheet,cape,skin,gem,twinkle,chain,gold,GOLD};
