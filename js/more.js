// 15번째 보물상자부터 나오는 옷 세트 34개. story.js와 같은 방식: 돼지 좌표로 만들고 [물건, 붙일 곳(hop 또는 팔 번호)]을 돌려준다
import * as THREE from 'three';
import {ITEMS,CLOTH,CUT,SLEEVE,mesh,grp,heart,at,box,ball,lathe,cyl,tube,ring} from './models.js?v=1798804249';
import {SETS,R,HIDE,cloth,hop,held,shoes,sheet,cape,skin,gem,twinkle,chain,gold,GOLD} from './royal.js?v=1798804249';
const S2=[-1,1],PI=Math.PI,TAU=PI*2,fz={roughness:1},st={metalness:.75,roughness:.2},glow=(c,i=.8)=>({emissive:c,emissiveIntensity:i});
const cone=(r,h,c,x,y,z,rx=0,rz=0,o)=>{const g=new THREE.ConeGeometry(r,h,20);g.translate(0,h/2,0);return at(mesh(g,c,x,y,z,o),rx,0,rz)};
const flat=(pts,d,c,x=0,y=0,z=0,o)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-d/2);return mesh(g,c,x,y,z,o)};
const star=(r,q=.45,n=5)=>[...Array(n*2)].map((_,i)=>[Math.sin(i*PI/n)*r*(i%2?q:1),Math.cos(i*PI/n)*r*(i%2?q:1)]),oval=(w,h,n=28)=>[...Array(n)].map((_,i)=>[Math.sin(i/n*TAU)*w,Math.cos(i/n*TAU)*h]);
const ringOf=(n,f)=>[...Array(n)].map((_,i)=>f(i/n*TAU,i)),disc=(r,d,c,x,y,z,o)=>at(cyl(r,r,d,c,x,y,z,o),PI/2);
const on=(y,...a)=>{const g=grp(...a);g.position.set(0,y,.05);g.rotation.x=-.08;return hop(g)},hat=(...a)=>on(3.45,...a); // 머리 위에 얹는 것
const hand=(...a)=>[[held(grp(...a)),1]],low=(...a)=>{const g=grp(...a);g.position.set(.05,-1.25,.28);return[[g,1]]}; // 손에 쥐는 것, 손에 드는 것
const dress=(u,css,o={})=>[skin(sheet([[1.04,o.top||1.42],[1.2,1.14],[(1.2+(o.w||1.6))/2,(1.14+(o.low||.34))/2],[o.w||1.6,o.low||.34]],{n:o.n||14}),u,css),'hop'];
const brim=(r,c,y=.02)=>cyl(r,r,.06,c,0,y,0),dome=(r,h,c,o)=>lathe([[r,0],[r*.96,h*.45],[r*.66,h*.85],[0,h]],c,0,0,0,o),hood=(c,o)=>mesh(new THREE.SphereGeometry(.94,32,18,0,TAU,0,1.32),c,0,-.5,-.07,{side:2,...o});
const btn=(c,...ys)=>ys.map(y=>[disc(.055,.05,c,0,y,1.12+(y<1.5?.12:0)),'hop']),badge=(o,x,y)=>{o.position.set(x,y,1.0);o.rotation.x=-.2;return[o,'hop']};
const stache=(c,w=1)=>hop(...S2.map(s=>at(ball(.13,c,s*.15*w,2.79,1.1,null,fz),0,0,s*-.35,[1.5*w,.6,.6]))),glasses=(c,r,lens,o)=>hop(...S2.flatMap(s=>[ring(r,.035,c,s*.29+.02,3.17,.84),disc(r,.02,lens,s*.29+.02,3.17,.83,o),tube([[s*.54+.02,3.2,.82],[s*.72,3.24,.5],[s*.82,3.26,.1]],.028,c)]));
let N=19;const suit=(css,sl,extra,lo=.3,arm=-.72)=>()=>{const k=N++;CLOTH[k]=`if(p.y<${lo.toFixed(2)}||p.y>2.27)discard;`+css;CUT[k]=[lo,arm];SLEEVE[k]=sl;return[cloth(k,extra||(()=>[])),HIDE(k)]},gown=(css,sl,extra)=>suit(css,sl,extra,.62,-.32);
const A={head:'head',face:'face',neck:'neck',top:'top',back:'back',hand:'hand',pet:'pet',foot:'foot'};
function kit(id,n,c,fx,end,o){const k=[];for(const a in A){if(!o[a])continue;const[nm,p]=o[a],q=typeof p=='function'&&a=='top'?p():[p];ITEMS[id+a]=R(nm,a,...q);k.push(id+a)}SETS.push({n,c,k,fx,end})}
const rgb=(r,g,b)=>`vec3(${r.toFixed(3)},${g.toFixed(3)},${b.toFixed(3)})`,C=h=>{const c=new THREE.Color(h);return rgb(c.r,c.g,c.b)};
const DOTS=(c,n,r)=>`{vec2 g=vec2(atan(p.x,p.z)*${n},p.y*${n});g.x+=.5*mod(floor(g.y),2.);if(length(fract(g)-.5)<${r})c=${C(c)};}`,BELLY=(c,w='1.25')=>`if(p.z>0.&&length((p.xy-vec2(0.,1.25))*vec2(${w},.95))<.86)c=${C(c)};`,ROWS=(c,n,q)=>`if(fract(p.y*${n})<${q})c=${C(c)};`,c=h=>`c=${C(h)};`;
const SHOE=(a,b,x=()=>[])=>shoes(`c=p.y>.25?${C(b)}:${C(a)};`,x);

/* ── 멋진 일을 하는 사람들 ── */
kit('ff','소방관',0xe5322f,'siren','삐뽀삐뽀! 소방관이 왔다! 불은 나한테 맡겨!',{
 head:['소방관 모자',()=>hat(at(cyl(.85,.85,.07,0xd21f26,0,0,-.08),.06,0,0,[1,1,1.12]),dome(.58,.6,0xe5322f),...[0,1,2].map(i=>at(box(.07,.06,1.1,0xffc91f,0,.5-Math.abs(i-1)*.06,0,.02),0,i*PI/3)),flat([[-.2,0],[-.22,.34],[0,.46],[.22,.34],[.2,0]],.05,GOLD,0,.1,.58,gold),ball(.07,0xffffff,0,.3,.62))],
 top:['소방관 옷',suit(c(0xd21f26)+'if(p.y<.95)c=vec3(.03,.035,.06);if(abs(p.y-.6)<.05||abs(p.y-1.22)<.07||abs(p.y-1.85)<.06)c=vec3(.95,.85,.03);','c=vec3(.6,.02,.03);if(abs(p.y+.45)<.06)c=vec3(.95,.85,.03);',()=>btn(0xffd23f,1.4,1.62,2))],
 hand:['빨간 소화기',()=>low(cyl(.22,.22,.62,0xe5322f,0,-.1,0),ball(.2,0xe5322f,0,.2,0,[1,.6,1]),box(.1,.16,.1,0x2b2624,0,.34,0,.03),box(.3,.06,.08,0x2b2624,.08,.44,0,.02),tube([[.05,.34,0],[.3,.3,.05],[.34,0,.1],[.3,-.2,.14]],.04,0x2b2624),box(.26,.2,.03,0xfffaf0,0,-.1,.22,.01))],
 foot:['방화 장화',SHOE(0x1c1816,0xffc91f)]});
kit('po','경찰',0x2f5fd0,'siren','꼼짝 마! 나는 동네를 지키는 경찰이야!',{
 head:['경찰 모자',()=>hat(cyl(.6,.58,.2,0x15223f,0,.08,0),cyl(.82,.62,.24,0x24407e,0,.3,0),at(ball(.5,0x111111,0,.02,.46,[1.1,.12,.7],{roughness:.15}),.25),flat(star(.17,.55,6),.05,GOLD,0,.28,.72,gold))],
 top:['경찰 옷',suit(c(0x3f74d8)+'if(p.y<.98)c=vec3(.02,.04,.13);if(p.y>.94&&p.y<1.08)c=vec3(.02,.02,.02);if(p.z>0.&&abs(p.x)<.08&&p.y>1.08)c=vec3(.02,.04,.13);','c=vec3(.05,.17,.66);if(p.y<-.6)c=vec3(.02,.04,.13);',()=>[badge(flat(star(.16,.55,6),.05,GOLD,0,0,0,gold),.42,1.78),[box(.3,.2,.06,GOLD,0,1.01,1.27,.04,gold),'hop']])],
 hand:['확성기',()=>hand(at(cyl(.1,.36,.6,0xfffaf0,0,.3,.2,{side:2}),1.3),at(cyl(.37,.37,.06,0xe5322f,0,.38,.5),1.3),box(.1,.3,.1,0x2b2624,0,.05,.05,.03))],
 foot:['경찰 구두',SHOE(0x15171f,0x24407e)]});
kit('ch','요리사',0xff9f2e,'bell','지글지글 보글보글! 오늘은 내가 요리사야!',{
 head:['높은 요리사 모자',()=>hat(cyl(.58,.56,.42,0xffffff,0,.16,0),...ringOf(8,a=>ball(.33,0xffffff,Math.sin(a)*.42,.62,Math.cos(a)*.42)),ball(.45,0xffffff,0,.82,0))],
 neck:['빨간 스카프',()=>hop(...ringOf(22,a=>ball(.14,0xe5322f,Math.sin(a)*.8,2.26-Math.max(0,Math.cos(a))*.1,Math.cos(a)*.7+.1)),...S2.map(s=>at(ball(.16,0xe5322f,s*.14,1.98,1),0,0,s*.5,[.7,1.5,.5])))],
 top:['하얀 요리사 옷',suit('c=vec3(.95,.96,1.);if(p.y<.95){float k=mod(floor(atan(p.x,p.z)*6.)+floor(p.y*7.),2.);c=k<.5?vec3(.1,.12,.2):vec3(.9,.92,.95);}','c=vec3(.95,.96,1.);if(p.y<-.6)c=vec3(.8,.03,.05);',()=>S2.flatMap(s=>[1.25,1.5,1.75].map(y=>[ball(.06,0x2b2624,s*.22,y,1.18-(y-1.25)*.25),'hop'])))],
 hand:['달걀 프라이팬',()=>hand(cyl(.05,.05,.7,0x2b2624,0,.15,0),at(cyl(.42,.36,.1,0x33302e,0,.85,0),1.2),at(ball(.3,0xffffff,0,.86,.08),1.2,0,0,[1,.2,.9]),ball(.12,0xffb703,0,.88,.13,[1,1,.6]))],
 foot:['요리사 신발',SHOE(0x2b2624,0xfffaf0)]});
kit('dr','의사',0x4cc9f0,'bell','아픈 친구는 여기로 오세요! 나는 의사 선생님이야!',{
 head:['반짝 머리 거울',()=>hop(at(ring(.6,.06,0x2b2624,.02,3.5,.1),1.35),disc(.2,.05,0xdfe6ee,0,3.62,.66,st),disc(.05,.07,0x2b2624,0,3.62,.66),twinkle(.1,3.72,.75,.13))],
 neck:['청진기',()=>hop(tube([[-.62,2.35,.3],[-.5,2.05,.85],[-.2,1.75,1.08],[0,1.6,1.15],[.2,1.75,1.08],[.5,2.05,.85],[.62,2.35,.3]],.045,0x2b2624),tube([[0,1.6,1.15],[0,1.42,1.24]],.045,0x2b2624),disc(.14,.08,0xdfe6ee,0,1.3,1.3,st))],
 top:['의사 가운',suit('c=vec3(.95,.97,1.);if(p.z>0.&&p.y>1.15&&abs(p.x)<(p.y-1.15)*.35)c=vec3(.15,.6,.75);if(p.z>0.&&abs(p.x)<.02)c=vec3(.6,.7,.8);if(p.y<.5)c=vec3(.1,.4,.55);','c=vec3(.95,.97,1.);',()=>[badge(grp(box(.24,.08,.05,0xe5322f,0,0,0,.01),box(.08,.24,.05,0xe5322f,0,0,0,.01)),.45,1.72)])],
 hand:['커다란 주사기',()=>hand(cyl(.15,.15,.65,0xd8f3ff,0,.5,0,{transparent:true,opacity:.6}),cyl(.13,.13,.35,0xff7fae,0,.62,0),cone(.05,.2,0xdfe6ee,0,.84,0,0,0,st),cyl(.015,.015,.3,0xdfe6ee,0,1.15,0,st),cyl(.04,.04,.3,0xfffaf0,0,.05,0),cyl(.16,.16,.05,0xfffaf0,0,-.1,0))],
 foot:['하얀 신발',SHOE(0xfffaf0,0x4cc9f0)]});
kit('sc','축구 선수',0xe5322f,'cheer','슛, 골인! 나는 골을 백 개 넣은 축구 선수야!',{
 head:['운동 머리띠',()=>hop(at(ring(.63,.09,0xfffaf0,.02,3.42,.12),1.45,0,0,[1,.95,1.6]),at(ring(.64,.04,0xe5322f,.02,3.42,.12),1.45,0,0,[1,.95,1.6]))],
 top:['빨간 축구복',suit(c(0xe02a2f)+'if(p.y<.95)c=vec3(.02,.06,.25);if(p.y>2.12)c=vec3(.95,.95,.95);if(p.z>0.&&p.y>1.){vec2 q=p.xy-vec2(0.,1.58);if((abs(q.y-.26)<.045||abs(q.y)<.045||(abs(q.y+.26)<.045))&&abs(q.x)<.2||(abs(q.x-.17)<.045&&q.y<.3&&q.y>-.3)||(abs(q.x+.17)<.045&&q.y>0.&&q.y<.3))c=vec3(1.,1.,.95);}','c=vec3(.7,.03,.04);if(p.y<-.34)c=vec3(.95,.95,.95);',null,.3,-.42)],
 pet:['축구공',()=>{const g=grp(ball(.36,0xffffff,0,0,0),...[[0,0,1],[0,.9,.4],[.86,.28,.4],[.53,-.73,.4],[-.53,-.73,.4],[-.86,.28,.4]].map(([x,y,z])=>{const m=flat([...Array(5)].map((_,i)=>[Math.sin(i*TAU/5)*.1,Math.cos(i*TAU/5)*.1]),.02,0x1c1816);const l=Math.hypot(x,y,z);m.position.set(x/l*.35,y/l*.35,z/l*.35);m.lookAt(x*9,y*9,z*9);return m}));g.position.set(1.35,.36,.95);return hop(g)}],
 foot:['축구화',SHOE(0x1c1816,0xffffff,x=>[0,1,2].map(i=>box(.2,.03,.04,0xffd23f,x,.18+i*.05,.56-i*.04,.01)))]});
kit('fm','농부',0x7cc04b,'drum','영차영차! 씨앗을 심으면 쑥쑥 자라지!',{
 head:['밀짚모자',()=>hat(...[1.05,.9,.75].map((r,i)=>at(ring(r,.085,i%2?0xe0b04e:0xefc566,0,.02+i*.015,0),PI/2)),cyl(.72,.72,.08,0xefc566,0,.05,0),dome(.58,.5,0xefc566),cyl(.6,.6,.13,0xe5322f,0,.12,0))],
 top:['체크 멜빵옷',suit('{float a=atan(p.x,p.z)*5.;bool x=fract(a)<.4,y=fract(p.y*4.)<.4;c=x&&y?vec3(.45,.01,.02):x||y?vec3(.75,.05,.05):vec3(.95,.75,.6);}if(p.y<1.25||(p.z>0.&&abs(p.x)<.5&&p.y<1.8)||abs(abs(p.x)-.42)<.09)c=vec3(.06,.18,.45);if(p.z>0.&&abs(p.x)<.25&&p.y>1.3&&p.y<1.6)c=vec3(.12,.3,.62);','c=fract(p.y*5.)<.4?vec3(.45,.01,.02):vec3(.85,.3,.25);',()=>S2.map(s=>[disc(.07,.05,GOLD,s*.42,1.74,1.04,gold),'hop']))],
 hand:['커다란 당근',()=>hand(cone(.22,.95,0xff8a1f,0,.75,0,PI),...[0,1,2,3].map(i=>at(ball(.13,0x3fae4a,Math.sin(i*1.6)*.1,.98,Math.cos(i*1.6)*.1),Math.cos(i*1.6)*.4,0,-Math.sin(i*1.6)*.4,[.45,2,.45])),...[.3,.5,.62].map(y=>ring(.05+y*.18,.012,0xd96a10,0,y,0).rotateX(PI/2)))],
 foot:['초록 장화',SHOE(0x2f7a3c,0x55b35c)]});
kit('pt','화가',0xb06ed0,'magic','쓱쓱싹싹! 온 세상을 예쁘게 색칠할 거야!',{
 head:['빨간 베레모',()=>hat(at(ball(.72,0xc8242f,.12,.1,0),0,0,-.14,[1.05,.36,1]),cyl(.03,.03,.16,0xc8242f,.16,.38,0))],
 face:['꼬부랑 콧수염',()=>hop(...S2.map(s=>tube([[s*.03,2.8,1.14],[s*.2,2.76,1.13],[s*.38,2.82,1.02],[s*.44,2.95,.95],[s*.36,2.98,.96]],.035,0x1c1816)))],
 top:['물감 튄 옷',suit('c=vec3(.95,.93,.88);'+[[0xe5322f,2.1,.27,.1],[0x2f7df0,2.7,.24,.5],[0xffc91f,1.7,.26,.8],[0x3fae5a,2.3,.2,.3],[0xb06ed0,1.9,.18,.65]].map(([h,n,r,o])=>`{vec2 g=vec2(atan(p.x,p.z)*${n}+${o},p.y*${n}-${o});vec2 f=fract(g)-.5;if(length(f)+.05*sin(f.x*40.)<${r})c=${C(h)};}`).join(''),'c=vec3(.95,.93,.88);if(length(fract(vec2(p.x*4.,p.y*4.))-.5)<.22)c=vec3(.1,.35,.9);if(p.y<-.62)c=vec3(.75,.03,.05);')],
 hand:['물감 팔레트',()=>hand(at(flat(oval(.48,.36),.05,0xd29a62,0,.55,0),0,0,.2),...[0xe5322f,0xffc91f,0x3fae5a,0x2f7df0,0xb06ed0].map((h,i)=>ball(.08,h,-.3+i*.15,.68-Math.abs(i-2)*.05,.06,[1,1,.5])),tube([[.1,.2,.1],[.35,.9,.14]],.025,0x8a5327),ball(.06,0x2f7df0,.38,.98,.14,[.8,1.5,.8]))],
 foot:['알록달록 신발',shoes('float r=floor(clamp((p.z+.3)*4.,0.,3.));c=r<1.?vec3(.9,.05,.08):r<2.?vec3(1.,.6,.03):r<3.?vec3(.08,.55,.2):vec3(.06,.3,.9);',()=>[])]});
kit('dt','탐정',0xa9743c,'bell','흠흠, 이 발자국은 바로… 내 거잖아!',{
 head:['탐정 모자',()=>hat(dome(.62,.62,0x9a6b3a),...S2.map(s=>at(ball(.42,0x7d5228,0,.04,s*.55,[1,.14,.8]),s*.35)),...S2.map(s=>at(ball(.25,0x8a5c30,s*.42,.42,0),0,0,s*.6,[.3,1.1,.8])),ball(.1,0xc8242f,0,.66,0),...[0,1,2].map(i=>at(ring(.61-i*.07,.015,0xc8242f,0,.12+i*.17,0),PI/2)))],
 face:['탐정 콧수염',()=>stache(0x5a3a1c,1.25)],
 top:['탐정 코트',suit(c(0xb98a50)+'if(p.z>0.&&p.y>1.5&&abs(p.x)<(p.y-1.5)*.5)c=vec3(.95,.92,.85);if(p.z>0.&&abs(p.x)<.05&&p.y>1.5)c=vec3(.5,.02,.03);if(p.z>0.&&abs(p.x)<.015&&p.y<1.5)c=vec3(.2,.1,.04);if(abs(p.y-1.08)<.07)c=vec3(.2,.1,.04);',c(0xb98a50)+'if(abs(p.y+.58)<.04)c=vec3(.2,.1,.04);',u=>[dress(u,c(0xb98a50)+'if(p.z>.3&&abs(p.x)<.05)c=vec3(.2,.1,.04);',{top:1.2,low:.5,w:1.42,n:5}),...S2.flatMap(s=>[1.3,1.55].map(y=>[ball(.055,0x4a2a14,s*.25,y,1.16),'hop']))])],
 hand:['돋보기',()=>hand(cyl(.06,.07,.5,0x5a3a1c,0,.15,0),ring(.32,.055,GOLD,0,.75,0),disc(.3,.03,0xd8f3ff,0,.75,0,{transparent:true,opacity:.45,roughness:.03}),twinkle(.12,.86,.08,.14))],
 foot:['탐정 구두',SHOE(0x4a2a14,0x8a5c30)]});
kit('ks','우리나라 임금님',0xc8102e,'drum','에헴! 세종대왕님처럼 한글을 사랑하는 임금님이다!',{
 head:['검은 임금님 모자',()=>hat(cyl(.6,.62,.3,0x1b1a22,0,.1,0),at(ball(.48,0x1b1a22,0,.42,-.16),0,0,0,[1,.85,.8]),...S2.map(s=>at(ball(.2,0x26242e,s*.3,.78,-.3),0,0,-s*.25,[.55,1.7,.25])))],
 face:['멋진 수염',()=>hop(...S2.map(s=>at(ball(.11,0x1c1816,s*.16,2.79,1.1,null,fz),0,0,s*-.5,[1.5,.45,.5])),at(cone(.13,.5,0x1c1816,0,2.36,.98,PI-.15,0,fz),PI-.15,0,0,[1,1,.5]))],
 top:['빨간 곤룡포',suit('c=vec3(.56,.01,.03);{float d=p.z>0.?distance(p.xy,vec2(0.,1.68)):9.;if(d<.36)c=vec3(.95,.5,.05);if(d<.31){float a=atan(p.y-1.68,p.x);c=abs(d-.17-.05*sin(a*3.+d*12.))<.05?vec3(1.,.68,.12):vec3(.62,.03,.03);}}if(p.y>2.14)c=vec3(.95,.93,.88);if(abs(p.y-1.12)<.07)c=vec3(.03,.06,.16);','c=vec3(.56,.01,.03);if(p.y<-.62)c=vec3(.95,.93,.88);if(distance(p.xy,vec2(0.,-.2))<.17)c=vec3(.95,.5,.05);',u=>[dress(u,'c=vec3(.56,.01,.03);if(p.y<.4)c=vec3(.95,.5,.05);',{top:1.16,low:.3,w:1.5,n:6}),[box(.34,.2,.06,0x7fc8a9,0,1.12,1.27,.03),'hop']])],
 hand:['한글 책',()=>low(box(.62,.8,.14,0x24407e,0,0,0,.03),box(.57,.74,.16,0xfff6e4,.03,0,0,.01),box(.16,.5,.02,0xfff6e4,-.14,.08,.09,.01),box(.1,.02,.02,0x1c1816,-.14,.24,.1,.004),box(.02,.1,.02,0x1c1816,-.1,.2,.1,.004),box(.02,.1,.02,0x1c1816,-.18,.06,.1,.004),box(.1,.02,.02,0x1c1816,-.14,.02,.1,.004))],
 foot:['임금님 신발',SHOE(0x1b1a22,0xfff6e4)]});
kit('sb','선비',0x6fa8c9,'bell','하늘 천 땅 지! 책 읽기를 좋아하는 선비야!',{
 head:['갓',()=>hat(cyl(1.15,1.15,.035,0x201f26,0,0,0,{transparent:true,opacity:.82}),at(ring(1.15,.025,0x111111,0,0,0),PI/2),cyl(.44,.52,.66,0x201f26,0,.34,0,{transparent:true,opacity:.92}),cyl(.535,.535,.08,0x111111,0,.07,0),...S2.map(s=>tube([[s*.6,0,.15],[s*.72,-.4,.35],[s*.5,-.95,.72]],.02,0x111111)),...S2.flatMap(s=>[0,1,2].map(i=>ball(.05,i%2?0xffb703:0xe5322f,s*(.68-i*.02),-.35-i*.12,.33+i*.08))))],
 face:['선비 수염',()=>hop(...S2.map(s=>at(ball(.1,0x2b2624,s*.17,2.78,1.1,null,fz),0,0,s*-.55,[1.5,.4,.5])),at(cone(.1,.36,0x2b2624,0,2.38,.98,PI-.15,0,fz),PI-.15,0,0,[1,1,.5]))],
 top:['하늘색 도포',suit('c=vec3(.5,.72,.86);if(p.z>0.&&p.y>1.3&&abs(p.x+(p.y-1.9)*.5)<.09)c=vec3(.97,.97,.95);if(p.y>2.12)c=vec3(.97,.97,.95);','c=vec3(.5,.72,.86);if(p.y<-.62)c=vec3(.97,.97,.95);',u=>[dress(u,'c=vec3(.5,.72,.86);if(p.y<.4)c=vec3(.97,.97,.95);',{top:1.4,low:.3,w:1.42,n:7}),[tube([[-.9,1.5,.7],[0,1.45,1.2],[.9,1.5,.7]],.04,0xb0203a),'hop'],...[0,1].map(i=>[cyl(.03,.05,.5,0xb0203a,.08+i*.14,1.15,1.28),'hop'])])],
 hand:['시원한 부채',()=>hand(...[...Array(7)].map((_,i)=>at(box(.035,.9,.03,0xd29a62,Math.sin((i-3)*.25)*.45,.1+Math.cos((i-3)*.25)*.45,0,.01),0,0,-(i-3)*.25)),flat([...[...Array(13)].map((_,i)=>[Math.sin((i-6)*.14)*.95,Math.cos((i-6)*.14)*.95]),...[...Array(13)].map((_,i)=>[Math.sin((6-i)*.14)*.4,Math.cos((6-i)*.14)*.4])],.02,0xfff6e4,0,.1,.02),ball(.09,0xe5322f,-.15,.78,.06,[1,1,.4]),tube([[-.3,.55,.06],[.05,.7,.06],[.3,.85,.06]],.02,0x3f7a4a))],
 foot:['고무신',shoes('c=vec3(.95,.95,.98);',x=>[at(cone(.08,.2,0xffffff,x,.12,.62,.9),.6)])]});
kit('nj','닌자',0x3a3f55,'whoosh','슈슈슉! 아무도 못 봤지? 방귀 소리는 들렸겠지만!',{
 head:['닌자 두건',()=>{const g=grp(hood(0x23263a),at(ring(.72,.085,0xc8242f,0,-.1,.06),1.42),box(.44,.2,.05,0xdfe6ee,0,-.03,.8,.03,st),...S2.map(s=>at(ball(.13,0xc8242f,.2+s*.1,-.02,-.86),.5,0,s*.5,[.6,2.3,.3])));g.position.set(0,3.42,.05);return hop(g)}],
 top:['까만 닌자 옷',suit('c=vec3(.03,.035,.07);if(p.z>0.&&p.y>1.1&&(abs(p.x-(p.y-1.55)*.55)<.05||(p.x<0.&&abs(p.x+(p.y-1.55)*.55)<.05)))c=vec3(.3,.33,.42);if(abs(p.y-1.06)<.1)c=vec3(.56,.02,.04);','c=vec3(.03,.035,.07);if(p.y<-.4)c=fract(p.y*9.)<.25?vec3(.3,.33,.42):vec3(.08,.09,.15);',()=>S2.map(s=>[at(ball(.1,0xc8242f,.1+s*.1,.86,1.24),0,0,s*.4,[.6,2.1,.4]),'hop']))],
 hand:['별 표창',()=>hand(at(flat(star(.45,.3,4),.06,0x9aa3b5,0,.6,0,st),0,0,.3),disc(.1,.1,0x23263a,0,.6,0),twinkle(.3,.85,.1,.14))],
 back:['등에 멘 칼',()=>hop(at(grp(box(.14,1.7,.1,0x1c1816,0,0,0,.03),box(.34,.07,.2,GOLD,0,.88,0,.02,gold),cyl(.06,.06,.5,0xc8242f,0,1.16,0)),0,0,.75).translateY(1.8).translateX(1.35).translateZ(-.85))],
 foot:['살금살금 신발',SHOE(0x15171f,0x3a3f55)]});
kit('kn','기사',0x8fa3c8,'drum','용감한 기사가 나가신다! 길을 비켜라!',{
 head:['은빛 투구',()=>{const g=grp(hood(0xb9c4d6,st),at(ring(.9,.07,GOLD,0,-.28,-.05,gold),1.5),at(box(.1,.9,.08,GOLD,0,.22,.5,.02,gold),-.95),...[0,1,2,3,4].map(i=>ball(.2-i*.015,0xe5322f,0,.62-i*.16,-.1-i*.24,[.6,1.2,1.1],fz)));g.position.set(0,3.4,0);return hop(g)}],
 top:['은빛 갑옷',suit('c=vec3(.5,.56,.68);{float r=fract(p.y*2.4);if(r<.07)c=vec3(.14,.17,.25);}if(p.z>0.&&abs(p.x)<.3&&p.y>1.05&&p.y<2.05){c=vec3(.03,.1,.5);if(abs(p.x)<.06||abs(p.y-1.65)<.06)c=vec3(.95,.5,.05);}if(abs(p.y-1.)<.06)c=vec3(.95,.5,.05);','c=vec3(.5,.56,.68);if(fract(p.y*4.)<.12)c=vec3(.14,.17,.25);',()=>[0,1].map(i=>[ball(.31,0xb9c4d6,0,.04,0,[1.05,.7,1.05],st),i]))],
 hand:['기사 칼',()=>hand(box(.16,1.3,.05,0xdfe6ee,0,.9,0,.02,st),cone(.11,.2,0xdfe6ee,0,1.53,0,0,0,st),box(.55,.1,.12,GOLD,0,.22,0,.03,gold),cyl(.06,.06,.3,0x24407e,0,.03,0),ball(.09,0xe5322f,0,-.16,0),twinkle(.1,1.4,.08,.14))],
 pet:['사자 방패',()=>{const g=grp(flat([[-.45,.5],[.45,.5],[.45,-.1],[0,-.65],[-.45,-.1]],.08,0xe5322f),flat([[-.5,.55],[.5,.55],[.5,-.12],[0,-.73],[-.5,-.12]],.04,GOLD,0,0,-.04,gold),ball(.24,0xc77a1e,0,.08,.08,[1,1,.3]),ball(.17,0xffc94d,0,.08,.14,[1,1,.4]),...S2.map(s=>ball(.025,0x1c1816,s*.06,.12,.21)),ball(.035,0x1c1816,0,.05,.22));g.position.set(-.05,-.78,.36);g.rotation.y=-.3;return[[g,0]]}],
 foot:['쇠 신발',shoes('c=fract(p.z*5.)<.14?vec3(.14,.17,.25):vec3(.5,.56,.68);',()=>[],{metalness:.5})]});
kit('cb','카우보이',0xc98443,'horse','이랴! 말아, 달려라! 나는 카우보이야!',{
 head:['카우보이모자',()=>hat(at(ball(1.1,0x8a5327,0,.02,0),0,0,0,[1,.07,.8]),...S2.map(s=>at(ball(.5,0x8a5327,s*.95,.14,0),0,0,s*.7,[.5,.12,1.2])),...S2.map(s=>ball(.42,0x9a5f33,s*.16,.34,0,[.9,1,1.05])),cyl(.55,.57,.12,0x3a2014,0,.13,0),flat(star(.12),.04,GOLD,0,.14,.57,gold))],
 neck:['빨간 손수건',()=>hop(flat([[-.72,.18],[.72,.18],[0,-.5]],.05,0xd21f26,0,2.1,.96).rotateX(-.3),...[[-.35,2.13],[0,2.1],[.35,2.13],[-.15,1.93],[.15,1.93]].map(([x,y])=>ball(.045,0xffffff,x,y,1.06+(2.1-y)*.3,[1,1,.5])))],
 top:['가죽 조끼',suit('c=vec3(.85,.75,.55);if(p.y<.95)c=vec3(.08,.2,.45);if(p.y>.95&&abs(p.x)>.3-(p.y-1.)*.02){c=vec3(.25,.1,.035);if(p.y<1.2&&fract(atan(p.x,p.z)*8.)<.5)c=vec3(.42,.19,.07);}if(p.y>.9&&p.y<1.04)c=vec3(.1,.04,.015);','c=vec3(.85,.75,.55);if(p.y<-.62)c=vec3(.25,.1,.035);',()=>[badge(flat(star(.17),.05,GOLD,0,0,0,gold),.5,1.72),[box(.4,.26,.06,GOLD,0,.97,1.27,.08,gold),'hop']])],
 hand:['빙빙 밧줄',()=>hand(...[0,1,2].map(i=>at(ring(.4-i*.03,.045,0xd9b36c,.02*i,.5+i*.05,i*.06),.15*i)),tube([[0,.1,0],[.2,-.3,.1],[.1,-.6,.2]],.04,0xd9b36c))],
 foot:['박차 장화',SHOE(0x5a3216,0xa9743c,x=>[flat(star(.1),.03,GOLD,x,.2,.58,gold)])]});

/* ── 웃긴 음식들 ── */
kit('bb','딸기',0xff4d6d,'pop','새콤달콤! 나는 뱃살 통통 딸기야! 먹으면 안 돼!',{
 head:['딸기 꼭지',()=>hat(...ringOf(7,a=>at(ball(.3,0x3fae4a,Math.sin(a)*.42,.02,Math.cos(a)*.42),Math.cos(a)*.35,0,-Math.sin(a)*.35,[a%3.14>.7&&a%3.14<2.4?1.5:.6,.22,a%3.14>.7&&a%3.14<2.4?.6:1.5])),tube([[0,0,0],[.03,.3,0],[.16,.52,0]],.07,0x2f8a3e))],
 top:['딸기 옷',suit('c=vec3(.85,.03,.06);'+DOTS(0xffe08a,'3.4','.1')+'if(p.y>2.02+.08*sin(atan(p.x,p.z)*9.))c=vec3(.1,.5,.1);','c=vec3(.85,.03,.06);')],
 hand:['생크림 포크',()=>hand(cyl(.045,.05,.9,0xdfe6ee,0,.25,0,st),box(.3,.08,.05,0xdfe6ee,0,.72,0,.02,st),...[-1,0,1].map(i=>box(.05,.35,.04,0xdfe6ee,i*.12,.9,0,.01,st)),ball(.2,0xfffaf0,0,1.05,.03),ball(.13,0xff4d6d,0,1.24,.03))],
 foot:['초록 잎 신발',SHOE(0x3fae4a,0x7fd06a)]});
kit('wm','수박',0x3fae4a,'pop','쩍! 시원한 수박이 왔어요! 씨는 퉤퉤퉤!',{
 head:['수박 모자',()=>{const g=grp(mesh(new THREE.SphereGeometry(.9,32,16,0,TAU,0,1.45),0x2f8a3e,0,0,0,{side:2}),...ringOf(9,a=>tube([[0,.91,0],[Math.sin(a)*.5,.77,Math.cos(a)*.5],[Math.sin(a+.1)*.82,.42,Math.cos(a+.1)*.82],[Math.sin(a)*.91,.12,Math.cos(a)*.91]],.04,0x14502a)),tube([[0,.88,0],[.08,1.1,0],[.25,1.12,.05]],.05,0x7a8a3a));g.position.set(0,3.02,-.02);g.rotation.x=-.14;return hop(g)}],
 top:['수박 속살 옷',suit('c=vec3(.03,.3,.07);if(fract(atan(p.x,p.z)*2.2+.08*sin(p.y*14.))<.35)c=vec3(.01,.12,.03);if(p.z>0.){float d=length((p.xy-vec2(0.,1.3))*vec2(1.1,.95));if(d<.95)c=vec3(.85,.95,.7);if(d<.86){c=vec3(.9,.06,.1);vec2 g=vec2(p.x*4.2,p.y*3.6);g.x+=.5*mod(floor(g.y),2.);if(length((fract(g)-.5)*vec2(1.6,1.))<.16)c=vec3(.03,.015,.01);}}','c=vec3(.03,.3,.07);if(fract(p.y*5.+.3*sin(p.x*20.))<.35)c=vec3(.01,.12,.03);')],
 hand:['수박바',()=>hand(box(.1,.4,.05,0xe8c48a,0,.1,0,.02),flat([[-.3,1.25],[.3,1.25],[.16,.3],[-.16,.3]],.14,0xff3f55),box(.66,.16,.19,0x2f8a3e,0,1.3,0,.05),...[[-.1,1],[.1,.85],[-.04,.65],[.08,.5]].map(([x,y])=>ball(.035,0x2b1712,x,y,.11,[.7,1.2,.5])))],
 foot:['수박 신발',shoes('c=fract(p.z*4.)<.4?vec3(.01,.12,.03):vec3(.03,.35,.08);',()=>[])]});
kit('bn','바나나',0xffd93b,'pop','쭉쭉! 껍질을 벗기면 바나나 등장! 미끄러지지 마!',{
 head:['바나나 껍질 모자',()=>hat(...ringOf(5,(a)=>tube([[0,.62,0],[Math.sin(a)*.34,.5,Math.cos(a)*.34],[Math.sin(a)*.72,.1,Math.cos(a)*.72],[Math.sin(a)*.95,-.28,Math.cos(a)*.95]],.15,0xffd93b)),cyl(.1,.14,.32,0x9a7a2a,0,.78,0),ball(.1,0x5a3a1c,0,.95,0))],
 top:['바나나 옷',suit('c=vec3(1.,.64,.03);if(p.z>0.&&p.y>1.15+.5*abs(p.x))c=vec3(1.,.93,.68);if(fract(atan(p.x,p.z)*.95)<.03)c=vec3(.55,.3,.02);if(p.y<.42)c=vec3(.25,.13,.02);','c=vec3(1.,.64,.03);if(p.y<-.62)c=vec3(.25,.13,.02);')],
 hand:['바나나 전화기',()=>hand(tube([[-.1,.05,0],[.1,.3,0],[.14,.6,0],[.02,.92,0]],.13,0xffd93b),ball(.08,0x5a3a1c,-.14,0,0),ball(.08,0x8fa040,0,.98,0))],
 foot:['노랑 신발',SHOE(0xffc91f,0xfff3c4)]});
kit('pz','피자',0xff9f2e,'pop','쭈우욱! 치즈가 늘어나는 피자 돼지야!',{
 head:['피자 조각 모자',()=>hat(at(grp(flat([[-.62,.55],[.62,.55],[0,-.65]],.1,0xffc94d),at(cyl(.12,.12,1.3,0xc98443,0,.58,0),0,0,PI/2),...[[-.22,.3],[.25,.25],[0,-.08]].map(([x,y])=>disc(.13,.07,0xc8372d,x,y,.07)),ball(.06,0x3f9a4e,.02,.3,.08),...[[-.4,.35],[.1,-.3],[.34,.48]].map(([x,y],i)=>tube([[x,y,.06],[x,y-.1,.12],[x,y-.3-i*.06,.13]],.04,0xffe08a))),-.25).translateY(.55))],
 top:['치즈 피자 옷',suit('c=vec3(1.,.55,.08);{float n=sin(p.x*9.)+sin(p.y*8.+p.x*3.);if(n>1.)c=vec3(1.,.75,.25);}'+DOTS(0xc8372d,'2.1','.27')+DOTS(0x3f9a4e,'3.3','.07')+'if(p.y>2.08||p.y<.5)c=vec3(.6,.28,.07);','c=vec3(.6,.28,.07);')],
 back:['피자 상자',()=>hop(at(grp(box(1.5,1.5,.18,0xe8c48a,0,0,0,.03),box(1.5,.04,.2,0xc98443,0,0,0,.01),ring(.4,.05,0xc8372d,0,.2,-.1),ball(.1,0xc8372d,0,.2,-.1,[1,1,.4])),0,0,.3).translateY(1.7).translateX(.45).translateZ(-.95))],
 foot:['토마토 신발',SHOE(0xd8262b,0x3fae4a)]});
kit('ic','아이스크림',0xffa3c4,'bell','머리 위에 아이스크림이 철퍼덕! 아이, 차가워!',{
 head:['거꾸로 아이스크림',()=>hat(...ringOf(10,a=>ball(.2,0xffa3c4,Math.sin(a)*.56,-.03-.05*Math.sin(a*3),Math.cos(a)*.56)),ball(.66,0xffa3c4,0,.14,0,[1,.75,1]),cone(.5,1.05,0xd99a55,0,.42,0,.05,.12),...[.56,.76,.96].map(y=>at(ring(.5*(1.47-y)/1.05,.02,0xa86a3c,0,y,0),PI/2)),...[0x4cc9f0,0xffd23f,0x7ae582,0xffffff].flatMap((h,j)=>[0,1,2].map(i=>at(ball(.05,h,Math.sin(i*2+j)*.56,.22,Math.cos(i*2+j)*.56),0,0,i,[1.8,.7,.7]))))],
 top:['녹는 딸기 아이스크림 옷',gown('c=vec3(1.,.93,.82);if(p.y>1.45+.16*sin(atan(p.x,p.z)*7.))c=vec3(1.,.38,.55);','c=vec3(1.,.38,.55);',u=>[dress(u,'c=vec3(.75,.42,.15);vec2 g=abs(fract(vec2(atan(p.x,p.z)*3.+p.y*3.,atan(p.x,p.z)*3.-p.y*3.))-.5);if(g.x<.08||g.y<.08)c=vec3(.45,.2,.06);if(p.y>1.05+.1*sin(atan(p.x,p.z)*9.))c=vec3(1.,.93,.82);',{n:4})])],
 hand:['막대 사탕',()=>hand(cyl(.035,.035,1,0xfffaf0,0,.3,0),disc(.36,.13,0xff4d6d,0,1,0),...[0,1,2].map(i=>tube([...Array(8)].map((_,j)=>{const a=i*2.1+j*.3,r=j*.048;return[Math.sin(a)*r,1+Math.cos(a)*r,.09]}),.035,0xffffff)))],
 foot:['크림 구두',SHOE(0xffa3c4,0xffffff,x=>[ball(.11,0xd8262b,x,.36,.45)])]});
kit('dn2','도넛',0xff7fae,'pop','동글동글! 가운데로 얼굴이 쏙! 도넛 왕이다!',{
 head:['커다란 도넛 머리띠',()=>hop(at(ring(1.02,.3,0xd99a55,0,3.0,.02),0),at(ring(1.02,.28,0xff7fae,0,3.0,.09),0),...ringOf(22,(a,i)=>at(ball(.06,[0xffd23f,0x4cc9f0,0xffffff,0x7ae582][i%4],Math.sin(a)*(1.02+(i%3-1)*.12),3+Math.cos(a)*(1.02+(i%3-1)*.12),.37),0,0,i,[2,.6,.6])))],
 top:['초코 도넛 옷',suit('c=vec3(.72,.38,.13);if(p.y>1.05+.14*sin(atan(p.x,p.z)*6.)){c=vec3(.16,.05,.02);'+DOTS(0xff7fae,'4.1','.13')+DOTS(0xffd23f,'2.9','.1')+'}','c=vec3(.16,.05,.02);if(p.y<-.5)c=vec3(.72,.38,.13);')],
 hand:['우유 한 잔',()=>low(cyl(.26,.22,.55,0xe8f8ff,0,0,0,{transparent:true,opacity:.45}),cyl(.23,.2,.42,0xffffff,0,-.04,0),at(cyl(.03,.03,.7,0xe5322f,.08,.25,0),0,0,-.25))],
 foot:['설탕 신발',SHOE(0xff7fae,0xd99a55)]});

/* ── 동물과 곤충 ── */
kit('pg','펭귄',0x4a5f8a,'bird','뒤뚱뒤뚱! 얼음 나라에서 온 펭귄이야!',{
 head:['펭귄 머리 모자',()=>{const g=grp(hood(0x26304a),...S2.flatMap(s=>[ball(.14,0xffffff,s*.28,.2,.52),ball(.07,0x111111,s*.27,.21,.64)]),at(cone(.16,.32,0xff9f2e,0,.06,.72),1.5));g.position.set(0,3.45,.02);return hop(g)}],
 neck:['파란 목도리',()=>hop(...ringOf(28,(a,i)=>ball(.16,(i>>1)%2?0x4cc9f0:0xffffff,Math.sin(a)*.8,2.27-Math.max(0,Math.cos(a))*.1,Math.cos(a)*.7+.1,null,fz)),...[0,1,2,3].map(i=>box(.28,.17,.12,i%2?0xffffff:0x4cc9f0,-.4,2.05-i*.155,.96+i*.06,.05,fz)))],
 top:['펭귄 옷',suit('c=vec3(.02,.035,.09);if(p.z>0.&&length((p.xy-vec2(0.,1.2))*vec2(1.25,.85))<.9)c=vec3(.97,.97,1.);','c=vec3(.02,.035,.09);',()=>[0,1].map(i=>[at(ball(.22,0x26304a,(i?1:-1)*.08,-.95,.06),0,0,0,[.9,1.5,.5]),i]))],
 hand:['물고기 간식',()=>hand(ball(.26,0x7ec8e3,0,.65,0,[.7,1.5,.5]),at(cone(.2,.3,0x5aa9d0,0,.12,0),0,0,0,[1,1,.4]),ball(.05,0xffffff,.06,.86,.1),ball(.028,0x111111,.065,.86,.145))],
 foot:['펭귄 발',shoes('c=vec3(1.,.4,.03);',x=>[-1,0,1].map(q=>ball(.09,0xff9f2e,x+q*.17,.1,.64,[1,.7,1.3])))]});
kit('lb','무당벌레',0xe5322f,'buzz','꼬물꼬물! 점이 몇 개인지 세어 볼래?',{
 head:['무당벌레 더듬이',()=>{const g=grp(hood(0x1c1816),...S2.flatMap(s=>[tube([[s*.25,.35,.1],[s*.35,.7,.15],[s*.6,.85,.2]],.04,0x1c1816),ball(.1,0xe5322f,s*.62,.87,.2),ball(.16,0xffffff,s*.42,.18,.6,[1,1,.6])]));g.position.set(0,3.45,.02);return hop(g)}],
 top:['까만 배 옷',suit('c=vec3(.025,.02,.025);'+BELLY(0xffb0a0)+'if(p.z>0.&&length((p.xy-vec2(0.,1.25))*vec2(1.25,.95))<.86&&fract(p.y*3.2)<.1)c=vec3(.8,.3,.25);','c=vec3(.025,.02,.025);')],
 back:['점박이 등딱지',()=>hop(...S2.map(s=>at(ball(1.02,0xe5322f,s*.42,1.45,-.42),.1,s*.12,s*-.08,[.72,1.05,.85])),...S2.flatMap(s=>[[.35,2.05,-1.02],[.82,1.6,-.98],[.42,1.35,-1.24],[.75,.95,-.98]].map(([x,y,z])=>ball(.19,0x1c1816,s*x,y,z,[1,1,.45]))))],
 hand:['나뭇잎',()=>hand(cyl(.03,.03,.5,0x2f8a3e,0,.05,0),flat(oval(.3,.48),.04,0x55b35c,0,.7,0),box(.03,.85,.03,0x2f8a3e,0,.68,.04,.01))],
 foot:['무당벌레 신발',shoes('c=vec3(.75,.03,.05);if(length(fract(vec2(p.x*4.,p.z*4.))-.5)<.22)c=vec3(.03,.02,.02);',()=>[])]});
kit('bf','나비',0xff9ec4,'magic','팔랑팔랑! 꽃밭으로 날아가는 나비야!',{
 head:['나비 더듬이 꽃띠',()=>hop(...ringOf(12,(a,i)=>grp(...ringOf(5,b=>ball(.07,[0xff7fae,0xffd23f,0xffffff,0xb06ed0][i%4],Math.sin(a)*.62+Math.sin(b)*.07,3.5+Math.cos(b)*.07,Math.cos(a)*.56+.1)))),...S2.flatMap(s=>[tube([[s*.15,3.6,.16],[s*.25,4,.2],[s*.5,4.15,.25],[s*.52,4.02,.26]],.03,0x5a3a7a),ball(.07,0xffd23f,s*.5,3.98,.26)]))],
 top:['꽃무늬 옷',gown('c=vec3(.75,.5,.95);'+DOTS(0xffffff,'3.1','.2')+DOTS(0xffc91f,'3.1','.08'),'c=vec3(.75,.5,.95);',u=>[dress(u,'c=mix(vec3(1.,.35,.6),vec3(.6,.35,.95),smoothstep(.3,1.3,p.y));'+DOTS(0xffffff,'3.1','.14'),{n:10})])],
 back:['커다란 나비 날개',()=>hop(...S2.flatMap(s=>[[1.25,2.55,.72,1,-.75,0xff7fae],[1.05,1.25,.5,.7,-2.1,0xffb347]].flatMap(([x,y,w,h,r,k])=>[at(flat(oval(w,h),.05,0x4a2a6a,s*x,y,-.85),0,0,s*r),at(flat(oval(w*.84,h*.86),.07,k,s*x,y,-.85),0,0,s*r),at(flat(oval(w*.4,h*.45),.1,0xfff3a8,s*(x+.08),y+(y>2?.1:-.06),-.85),0,0,s*r)])))],
 foot:['꽃 구두',SHOE(0xb06ed0,0xffd1e6,x=>ringOf(5,a=>ball(.06,0xffffff,x+Math.sin(a)*.08,.3+Math.cos(a)*.08,.5)))]});
kit('sk','상어',0x5b8fb9,'roar','뚜루루루! 아니, 크앙! 나는 배고픈 상어다!',{
 head:['상어 머리 모자',()=>{const g=grp(hood(0x5b8fb9),at(cone(.55,.75,0x5b8fb9,0,.1,.38,1.15),1.15,0,0,[1,1,.75]),...S2.flatMap(s=>[ball(.1,0xffffff,s*.42,.24,.6),ball(.055,0x111111,s*.43,.25,.69)]),...[...Array(9)].map((_,i)=>{const a=(i-4)*.24;return cone(.075,.2,0xffffff,Math.sin(a)*.88,-.3,Math.cos(a)*.86,PI+.1)}));g.position.set(0,3.45,.02);return hop(g)}],
 top:['상어 옷',suit('c=vec3(.1,.27,.48);'+BELLY(0xf0f6fa,'1.1')+'if(p.z>0.&&p.y<2.1&&p.y>1.6&&abs(abs(p.x)-.92)<.1&&fract(p.y*7.)<.35)c=vec3(.03,.1,.2);','c=vec3(.1,.27,.48);')],
 back:['상어 지느러미',()=>hop(at(flat([[0,-.5],[1,-.35],[1.15,.35],[.55,.15],[0,.6]],.12,0x4a7da6,0,1.8,-.75),0,PI/2),at(flat([[0,0],[.9,.75],[.62,0],[.9,-.6]],.1,0x4a7da6,0,.8,-.85),0,PI/2))],
 hand:['물고기 뼈',()=>hand(cyl(.04,.04,.9,0xfffaf0,0,.5,0),...[0,1,2].map(i=>box(.45-i*.1,.06,.05,0xfffaf0,0,.65-i*.2,0,.02)),ball(.18,0xfffaf0,0,1.02,0,[1,1,.6]),ball(.04,0x111111,.05,1.05,.1),cone(.16,.2,0xfffaf0,0,0,0))],
 foot:['파도 신발',SHOE(0x2f6f9f,0xd8f3ff)]});

/* ── 상상 속 친구들 ── */
kit('wc','귀여운 마녀',0x8a4fd0,'magic','이히히히! 빗자루를 타고 하늘을 날아 볼까?',{
 head:['보라 마녀 모자',()=>hat(cyl(1.05,1.05,.06,0x4a2380,0,0,0),lathe([[.58,0],[.48,.4],[.3,.85],[.1,1.2],[.03,1.3]],0x4a2380),at(cone(.1,.4,0x4a2380,.03,1.22,0),0,0,1.1),cyl(.58,.6,.16,0xff8a1f,0,.1,0),box(.26,.22,.08,GOLD,0,.1,.6,.04,gold))],
 top:['호박 마녀 옷',gown('c=vec3(.13,.03,.3);if(p.z>0.&&abs(p.x)<.2){c=vec3(1.,.35,.03);if(fract(p.y*5.)<.18)c=vec3(.13,.03,.3);}','c=vec3(.13,.03,.3);if(p.y<-.22)c=vec3(1.,.35,.03);',u=>[dress(u,'c=fract(atan(p.x,p.z)*2.55)<.5?vec3(.13,.03,.3):vec3(1.,.35,.03);if(p.y<.44)c=vec3(.04,.01,.1);',{n:16})])],
 hand:['하늘을 나는 빗자루',()=>hand(cyl(.045,.05,1.7,0x8a5327,0,.45,0),at(cone(.3,.75,0xd9a94e,0,1.25,0,0,0,fz),0),cyl(.1,.12,.12,0xff8a1f,0,1.3,0))],
 pet:['까만 고양이',()=>{const g=grp(ball(.28,0x1c1a24,0,.28,0,[1,1.05,.95]),ball(.22,0x1c1a24,0,.68,.06),...S2.flatMap(s=>[cone(.08,.17,0x1c1a24,s*.12,.82,.05,0,-s*.2),ball(.05,0xffd23f,s*.08,.71,.25,null,glow(0xffa800,.4)),ball(.022,0x111111,s*.08,.71,.298)]),ball(.025,0xff7fae,0,.64,.275),tube([[0,.15,-.25],[.3,.2,-.35],[.38,.6,-.35]],.05,0x1c1a24));g.position.set(1.5,0,.8);return hop(g)}],
 foot:['뾰족 구두',SHOE(0x1c1a24,0xff8a1f,x=>[cone(.11,.35,0x1c1a24,x,.1,.55,1.15)])]});
kit('rb','깡통 로봇',0x9aa3b5,'robot','삐리삐리! 저는 깡통 로봇입니다! 뱃살도 쇠입니다!',{
 head:['로봇 머리',()=>hop(box(1.5,.5,1.1,0x9aa3b5,0,3.72,.05,.1,st),...S2.map(s=>at(cyl(.2,.2,.18,0xe5322f,s*.86,3.3,.1),0,0,PI/2)),cyl(.03,.03,.4,0xdfe6ee,0,4.1,.05,st),ball(.11,0xff3f3f,0,4.34,.05,null,glow(0xff2020)),...[-.4,-.2,0,.2,.4].map((x,i)=>ball(.06,[0xff5a5a,0xffd23f,0x55d66a][i%3],x,3.74,.62,null,glow([0xff2020,0xffa800,0x20c040][i%3],.5))))],
 top:['깡통 몸',suit('c=vec3(.36,.4,.5);if(fract(p.y*1.7)<.03||fract(atan(p.x,p.z)*1.28)<.025)c=vec3(.08,.1,.15);if(p.z>0.&&abs(p.x)<.42&&p.y>1.3&&p.y<1.95){c=vec3(.02,.06,.1);if(abs(p.y-1.62-.14*sin(p.x*16.))<.03)c=vec3(.1,1.,.3);}','c=fract(p.y*5.5)<.35?vec3(.1,.12,.18):vec3(.36,.4,.5);',()=>[...[-.3,0,.3].map((x,i)=>[disc(.08,.08,[0xe5322f,0xffd23f,0x2f7df0][i],x,1.1,1.27),'hop'])])],
 hand:['집게 손',()=>low(cyl(.16,.18,.2,0x555b66,0,.2,0),...S2.map(s=>tube([[s*.08,.12,0],[s*.3,-.08,0],[s*.28,-.35,0],[s*.08,-.46,0]],.07,0xffb703)))],
 foot:['로봇 발',shoes('c=vec3(.36,.4,.5);if(p.y<.1)c=vec3(.05,.06,.09);if(abs(p.y-.2)<.03)c=vec3(1.,.5,.03);',()=>[],{metalness:.5})]});
kit('al','외계인',0x7ae582,'robot','삐꾸삐꾸! 나는 별에서 온 외계인! 한글을 배우러 왔다!',{
 head:['외계인 눈 세 개',()=>hop(...[-1,0,1].flatMap(s=>[tube([[s*.25,3.5,.1],[s*.4,3.85,.14],[s*.55,4.05+(s?0:.25),.2]],.05,0x55c95f),ball(.2,0xffffff,s*.57,4.15+(s?0:.25),.22),ball(.1,0x3a1f6a,s*.57,4.16+(s?0:.25),.37)]),at(ring(.6,.06,0xb06ed0,.02,3.46,.12),1.42))],
 top:['반짝 우주 옷',suit('c=vec3(.25,.08,.5);if(p.z>0.&&abs(p.x)<(p.y-.9)*.5)c=vec3(.15,.8,.3);'+DOTS(0xa6f5b0,'2.3','.08')+'if(abs(p.y-1.02)<.06)c=vec3(.9,.9,.1);','c=vec3(.15,.8,.3);if(fract(p.y*5.)<.3)c=vec3(.25,.08,.5);',()=>[[ball(.15,0xff7fae,0,1.02,1.24,[1,1,.5],glow(0xff3080,.5)),'hop']])],
 hand:['뿅뿅 광선총',()=>hand(box(.13,.4,.13,0xb06ed0,0,.05,0,.04),at(ball(.2,0x7ae582,0,.35,.08),0,0,0,[.8,.8,1.6]),...[.38,.5,.6].map((z,i)=>ring(.15-i*.03,.03,0xffd23f,0,.35,z)),ball(.08,0xff5a5a,0,.35,.72,null,glow(0xff2020)))],
 pet:['꼬마 비행접시',()=>{const g=grp(ball(.5,0xc9d2de,0,0,0,[1.1,.25,1.1],st),ball(.27,0xa6f5d0,0,.1,0,[1,.9,1],{transparent:true,opacity:.6,roughness:.05}),ball(.13,0x55c95f,0,.13,0),...S2.map(s=>ball(.03,0x111111,s*.05,.16,.12)),...ringOf(8,(a,i)=>ball(.05,i%2?0xffd23f:0xff5a5a,Math.sin(a)*.5,-.01,Math.cos(a)*.5,null,glow(i%2?0xffa800:0xff2020,.7))));g.position.set(1.55,3.2,.1);g.rotation.z=.2;return hop(g)}],
 foot:['끈적 발',shoes('c=vec3(.15,.7,.25);',x=>[-1,0,1].map(q=>ball(.1,0x7ae582,x+q*.17,.12,.62)))]});
kit('tr2','크리스마스트리',0x2f9a4e,'bell','반짝반짝! 나는 걸어 다니는 크리스마스트리야!',{
 head:['반짝 왕별',()=>hat(cone(.62,.8,0x2f8a3e,0,0,0),flat(star(.42,.45),.1,0xffd23f,0,1.05,0,glow(0xffa800,.5)),...ringOf(8,(a,i)=>ball(.08,[0xe5322f,0xffd23f,0x4cc9f0][i%3],Math.sin(a)*.5,.16,Math.cos(a)*.5,null,{roughness:.15})),twinkle(.2,1.3,.15,.2))],
 top:['트리 옷',gown('c=vec3(.03,.28,.08);if(abs(p.y-1.75-.08*sin(atan(p.x,p.z)*5.))<.045)c=vec3(.95,.55,.05);','c=vec3(.03,.28,.08);if(p.y<-.22)c=vec3(.95,.97,1.);',u=>[...[[1.95,1.35,1.3],[1.5,.85,1.5],[1.05,.38,1.68]].map(([t,l,w],i)=>[skin(sheet([[.95+i*.06,t],[w*.88,(t+l)/2],[w,l]],{n:12}),u,`c=vec3(.04,.33,.1);if(p.y<${(l+.07).toFixed(2)})c=vec3(.93,.97,1.);`),'hop']),...ringOf(15,(a,i)=>{const r=[1.3,1.5,1.68][i%3],y=[1.42,.92,.46][i%3];return[ball(.1,[0xe5322f,0xffd23f,0x4cc9f0,0xff7fae][i%4],Math.sin(a)*(r+.04),y,Math.cos(a)*(r+.04)*.92+.2,null,{roughness:.12}),'hop']})])],
 hand:['지팡이 사탕',()=>hand(...[...Array(16)].map((_,i)=>{const a=(i-9)/6*PI;return ball(.08,i%4<2?0xe5322f:0xffffff,i<9?0:.17-Math.cos(a)*.17,i<9?i*.11:.99+Math.sin(a)*.17,0)}))],
 foot:['선물 신발',shoes('c=abs(p.z-.25)<.07?vec3(1.,.6,.05):vec3(.75,.03,.05);',x=>S2.map(q=>at(ball(.1,0xffd23f,x+q*.1,.33,.38),0,0,q*.35,[1,.7,.5])))]});
kit('sn','눈사람',0xa8dcf5,'bell','꽁꽁! 안아 주면 녹아 버릴지도 몰라!',{
 head:['마술사 모자',()=>hat(cyl(.85,.85,.06,0x23263a,0,0,0),cyl(.56,.52,.8,0x23263a,0,.42,0),cyl(.55,.55,.15,0xe5322f,0,.12,0),at(ball(.12,0x3fae4a,.35,.16,.44),0,0,.5,[1.6,.7,.5]),ball(.07,0xe5322f,.22,.14,.52))],
 face:['당근 코',()=>hop(cone(.13,.62,0xff8a1f,0,2.99,1.08,1.5))],
 top:['눈덩이 옷',suit('c=vec3(.93,.96,1.);if(fract(sin(dot(floor(p*26.),vec3(12.9,78.2,37.7)))*437.5)>.965)c=vec3(.55,.8,1.);','c=vec3(.93,.96,1.);',()=>btn(0x1c1816,1.2,1.5,1.8))],
 neck:['초록 목도리',()=>hop(...ringOf(28,(a,i)=>ball(.16,(i>>1)%2?0x3fae4a:0xe5322f,Math.sin(a)*.8,2.27-Math.max(0,Math.cos(a))*.1,Math.cos(a)*.7+.1,null,fz)),...[0,1,2,3].map(i=>box(.28,.17,.12,i%2?0xe5322f:0x3fae4a,.42,2.05-i*.155,.96+i*.05,.05,fz)))],
 hand:['나뭇가지 손',()=>hand(tube([[0,-.2,0],[.04,.3,0],[0,.9,.04]],.05,0x6b3f1f),tube([[.03,.45,0],[.25,.7,0]],.035,0x6b3f1f),tube([[.02,.6,0],[-.2,.9,0]],.035,0x6b3f1f))],
 foot:['눈 신발',SHOE(0xffffff,0xa8dcf5)]});
kit('ph','파라오',0xf5b51f,'drum','나는 피라미드의 주인, 파라오다! 미라도 내 친구지!',{
 head:['황금 줄무늬 두건',()=>{const g=grp(hood(0xf5b51f,gold),...[...Array(7)].map((_,i)=>at(ring(.95*Math.sin(.25+i*.17),.035,0x24407e,0,-.5+.95*Math.cos(.25+i*.17),-.07),PI/2)),...S2.flatMap(s=>[0,1,2,3,4].map(i=>at(box(.34,.2,.16,i%2?0x24407e:0xf5b51f,s*(.86+i*.02),-.62-i*.19,.15+i*.05,.04),0,s*.3))),tube([[0,.15,.72],[0,.35,.86],[.02,.5,.8],[0,.58,.9]],.06,GOLD,gold),ball(.09,GOLD,0,.6,.93,[1,.8,1.3],gold));g.position.set(0,3.45,.02);return hop(g)}],
 neck:['보석 목걸이',()=>hop(...[0,1,2].flatMap(r=>[...Array(13+r*2)].map((_,i)=>{const a=((i/(12+r*2))*2-1)*1.5,q=.74+r*.11;return ball(.075,[0x24407e,0xf5b51f,0xe5322f][r],Math.sin(a)*q,2.3-Math.cos(a)*(.3+r*.16),Math.cos(a)*(.84+r*.07)+.14,null,{roughness:.15})})))],
 top:['하얀 파라오 옷',suit('c=vec3(.95,.93,.85);if(p.y<.45||abs(p.y-1.12)<.08)c=vec3(.95,.5,.04);if(p.z>0.&&abs(p.x)<.22&&p.y<1.05){c=vec3(.04,.1,.4);if(fract(p.y*5.)<.3)c=vec3(.95,.5,.04);}','c=vec3(.95,.93,.85);if(p.y<-.5)c=vec3(.95,.5,.04);')],
 hand:['황금 지팡이',()=>hand(...[...Array(12)].map((_,i)=>cyl(.055,.055,.15,i%2?0x24407e:GOLD,0,-.3+i*.14,0,gold)),tube([[0,1.35,0],[.02,1.6,0],[.18,1.72,0],[.34,1.58,0],[.3,1.4,0]],.055,GOLD,gold))],
 foot:['황금 샌들',shoes('c=fract(p.z*4.5)<.35?vec3(.95,.5,.04):vec3(.05,.12,.42);',()=>[],{metalness:.5})]});
kit('rk','록 스타',0xb0203a,'rock','쟈쟈쟝! 오늘 밤 무대의 주인공은 바로 나!',{
 head:['번개 머리',()=>hop(...[-3,-2,-1,0,1,2,3].map(i=>cone(.16,.85-Math.abs(i)*.08,i%2?0xff4f9a:0xffd23f,i*.13,3.48-Math.abs(i)*.05,.05,-.1,-i*.26)),...[-2,-1,0,1,2].map(i=>cone(.15,.7,0xff4f9a,i*.15,3.46,-.2,-.5,-i*.28)))],
 face:['별 선글라스',()=>hop(...S2.flatMap(s=>[flat(star(.33,.5),.05,0xffd23f,s*.31+.02,3.17,.82),flat(star(.24,.5),.07,0x1c1a24,s*.31+.02,3.17,.83,{roughness:.05}),tube([[s*.58,3.2,.82],[s*.74,3.24,.5],[s*.82,3.26,.1]],.03,0xffd23f)]))],
 top:['가죽 재킷',suit('c=vec3(.025,.022,.03);if(p.y<.95)c=vec3(.08,.16,.38);if(p.z>0.&&p.y>.95&&abs(p.x)<.28)c=vec3(.95,.95,.95);if(p.z>0.&&abs(abs(p.x)-.3)<.025&&p.y>.95)c=vec3(.7,.7,.75);if(p.y>.95&&p.y<1.07&&abs(p.x)>.28)c=vec3(.3,.3,.34);','c=vec3(.025,.022,.03);if(abs(p.y+.55)<.05)c=vec3(.7,.7,.75);',()=>[[flat([[-.1,.3],[.12,.3],[.02,.06],[.14,.06],[-.1,-.32],[-.01,-.02],[-.13,-.02]],.03,0xffd23f,0,1.55,1.13),'hop'],...[0,1].flatMap(i=>[-1,0,1].map(q=>[cone(.05,.13,0xdfe6ee,q*.13,.2-Math.abs(q)*.05,.05,0,-q*.4,st),i]))])],
 back:['번개 기타',()=>hop(at(grp(flat([[0,.45],[.5,.7],[.28,.1],[.55,-.55],[0,-.3],[-.55,-.55],[-.28,.1],[-.5,.7]],.14,0xe5322f),box(.14,1.5,.1,0x8a5327,0,1.15,-.03,.02),box(.24,.32,.12,0x1c1816,0,1.98,-.03,.03),box(.3,.08,.05,0xdfe6ee,0,0,-.11,.01,st),box(.3,.08,.05,0xdfe6ee,0,.2,-.11,.01,st)),0,0,-.7).translateY(1.25).translateZ(-.95).translateX(-.3))],
 foot:['반짝 부츠',shoes('c=vec3(.7,.03,.2);float gl=fract(sin(dot(floor(p*34.),vec3(12.9,78.2,37.7)))*43758.5);c+=step(.88,gl)*.8;if(p.y<.08)c=vec3(.03,.03,.03);',()=>[],{roughness:.15})]});
kit('bl','발레리나',0xffb3d6,'magic','빙그르르! 뱃살도 춤추는 발레리나야!',{
 head:['올림머리와 꽃',()=>hop(ball(.3,0x6b3f22,0,3.78,-.05,[1,.9,1],fz),at(ring(.26,.06,0xff8fc4,0,3.6,-.03),PI/2),...ringOf(6,a=>ball(.08,0xffffff,.28+Math.sin(a)*.1,3.68+Math.cos(a)*.1,.2)),ball(.06,0xffd23f,.28,3.68,.25),...[-2,-1,0,1,2].map(i=>gem(.05,0xffb3d6,i*.14,3.52-Math.abs(i)*.03,.5,[1,1.4,.8])))],
 top:['튀튀 치마',gown('c=vec3(1.,.55,.75);if(p.z>0.&&abs(abs(p.x)-(p.y-1.1)*.25)<.025)c=vec3(1.,.95,.98);if(p.y>2.13)c=vec3(1.,.95,.98);','c=vec3(1.,.55,.75);',u=>[0,1,2].map(i=>{const m=skin(sheet([[1.08,1.28-i*.06],[1.5,1.16-i*.1],[1.95-i*.12,1.06-i*.14]],{n:22-i*3}),u,i==1?'c=vec3(1.,.8,.9);':'c=vec3(1.,.62,.8);');return[m,'hop']}).concat([[flat(star(.13),.04,0xffe08a,0,1.72,1.1,gold),'hop']]))],
 hand:['리본 막대',()=>hand(cyl(.035,.035,.8,0xffffff,0,.3,0),tube([...Array(24)].map((_,i)=>[.05+Math.sin(i*.7)*.18+i*.022,.72+i*.028-Math.cos(i*.7)*.12,Math.cos(i*.7)*.15]),.04,0xff4f9a))],
 foot:['토슈즈',shoes('c=vec3(1.,.6,.78);',x=>[...S2.map(q=>at(ball(.11,0xff8fc4,x+q*.1,.31,.4),0,0,q*.35,[1,.7,.5]))],{roughness:.15})]});
kit('iq','얼음 여왕',0x7fd8ff,'magic','사르르! 온 세상을 반짝반짝 얼려 볼까?',{
 head:['얼음 왕관',()=>hop(...[-4,-3,-2,-1,0,1,2,3,4].map(i=>{const a=i*.33,h=.75-Math.abs(i)*.11;return at(mesh(new THREE.OctahedronGeometry(1,0),0xa8ecff,Math.sin(a)*.58,3.48+h*.5,Math.cos(a)*.46+.1,{roughness:.04,emissive:0x3090d0,emissiveIntensity:.35,flatShading:true}),0,0,-a*.35,[.085,h*.62,.085])}),at(ring(.58,.045,0xdfe6ee,0,3.45,.1),1.5,0,0,[1,.85,1]),twinkle(.1,4.15,.62,.18),twinkle(-.35,3.9,.55,.12))],
 neck:['눈꽃 목걸이',()=>hop(...chain(0x9be8ff,15,.06),...[0,1,2].map(i=>at(box(.34,.045,.05,0xffffff,0,1.72,1.1,.02),0,0,i*PI/3)),gem(.08,0x4cc9f0,0,1.72,1.16))],
 top:['얼음 드레스',gown('c=mix(vec3(.3,.7,1.),vec3(.85,.97,1.),smoothstep(1.,2.2,p.y));float gl=fract(sin(dot(floor(p*30.),vec3(12.9,78.2,37.7)))*43758.5);c+=step(.95,gl)*.5;','c=vec3(.8,.95,1.);if(p.y<-.24)c=vec3(.3,.7,1.);',u=>[dress(u,'c=mix(vec3(.9,.98,1.),vec3(.2,.55,.95),smoothstep(.35,1.35,p.y));float gl=fract(sin(dot(floor(p*30.),vec3(12.9,78.2,37.7)))*43758.5);c+=step(.94,gl)*.6;',{w:1.68,n:12})])],
 back:['눈보라 망토',()=>hop(...cape('c=gl_FrontFacing?vec3(.35,.7,1.):vec3(.85,.96,1.);',0xffffff),...S2.map(s=>ball(.12,0xffffff,s*.7,2.24,.42,null,fz)))],
 hand:['눈꽃 지팡이',()=>hand(cyl(.04,.045,1.3,0xbfefff,0,.35,0,{roughness:.08}),...[0,1,2].map(i=>at(box(.75,.08,.07,0xffffff,0,1.25,0,.03),0,0,i*PI/3)),...ringOf(6,a=>at(box(.24,.06,.06,0xa8ecff,Math.sin(a)*.26,1.25+Math.cos(a)*.26,0,.02),0,0,-a)),gem(.1,0x4cc9f0,0,1.25,.06),twinkle(.28,1.5,.1,.16))],
 foot:['유리 구두',shoes('c=vec3(.6,.88,1.);',x=>[gem(.08,0x4cc9f0,x,.3,.5,[1,1,1])],{roughness:.04})]});
kit('cl','광대',0xffd23f,'horse','빵빵! 내 코를 누르면 웃음이 나와요!',{
 head:['무지개 곱슬머리',()=>hop(...[...Array(34)].map((_,i)=>{const a=i*2.4,q=Math.sqrt(i/34);return ball(.24,[0xe5322f,0xffb703,0x3fae5a,0x2f7df0,0xb06ed0][i%5],Math.sin(a)*q*.85,3.72-q*q*.45,Math.min(.35,Math.cos(a)*q*.75)-.02,null,fz)}),at(cone(.24,.55,0xffd23f,.2,3.9,.1),0,0,-.2),ball(.1,0xe5322f,.32,4.46,.1,null,fz))],
 face:['빨간 코',()=>hop(ball(.2,0xe5322f,0,2.99,1.16,null,{roughness:.15}),...S2.map(s=>flat(star(.1,.45),.03,0x2f7df0,s*.55,2.85,.86)))],
 top:['땡땡이 광대 옷',suit('c=p.x<0.?vec3(1.,.68,.05):vec3(.1,.35,.9);'+DOTS(0xffffff,'2.4','.2'),'c=fract(p.y*4.)<.5?vec3(.85,.05,.08):vec3(1.,.95,.9);',()=>[...ringOf(20,(a,i)=>[ball(.17,i%2?0xffffff:0xe5322f,Math.sin(a)*.86,2.24-Math.max(0,Math.cos(a))*.1,Math.cos(a)*.74+.1),'hop']),...[1.2,1.55].map(y=>[ball(.14,0xe5322f,0,y,1.2,null,fz),'hop'])])],
 hand:['풍선 세 개',()=>hand(...[[-.3,1.7,0xe5322f],[.3,1.75,0x2f7df0],[0,2.1,0xffd23f]].flatMap(([x,y,k])=>[tube([[0,0,0],[x*.4,y*.5,0],[x,y-.3,0]],.012,0xffffff),ball(.26,k,x,y,0,[1,1.2,1],{roughness:.12})]))],
 foot:['왕발 신발',shoes('c=vec3(.85,.05,.08);',x=>[ball(.3,0xe5322f,x,.16,.72,[1,.6,1]),ball(.08,0xffd23f,x,.36,.66)])]});
kit('mr','황금 마법사',0xffb703,'magic','뿅! 모든 글자를 아는 한글 대마법사다!',{
 head:['황금 별 모자',()=>hat(cyl(.95,.95,.06,0xf5b51f,0,0,0,gold),lathe([[.56,0],[.44,.5],[.24,1.1],[.03,1.7]],0xf5b51f,0,0,0,gold),...[[.05,.5,.46],[-.25,.3,.48],[.12,.95,.3]].map(([x,y,z])=>flat(star(.14),.04,0xe5322f,x,y,z)),ball(.15,0xfff3a8,0,1.75,0,null,glow(0xffb000)),twinkle(.2,1.9,.1,.2))],
 face:['긴 은빛 수염',()=>hop(...[-2,-1,0,1,2].map(i=>at(cone(.17,1.15-Math.abs(i)*.2,0xe8ecf4,i*.16,2.6,1.05-Math.abs(i)*.08,PI-.16,i*.08,fz),PI-.16,0,i*.08,[1,1,.6])),...S2.map(s=>at(ball(.14,0xe8ecf4,s*.18,2.8,1.1,null,fz),0,0,s*-.4,[1.6,.6,.6])))],
 top:['한글 마법 옷',suit('c=vec3(.3,.02,.1);if(p.y<.5||p.y>2.1)c=vec3(1.,.55,.04);{vec2 g=vec2(atan(p.x,p.z)*2.8,p.y*2.6);vec2 f=fract(g)-.5;float t=mod(floor(g.x)+floor(g.y),3.);bool k=t<1.?(abs(f.y-.18)<.06&&abs(f.x)<.22||abs(f.x-.17)<.06&&f.y<.2&&f.y>-.25):t<2.?(abs(f.x+.17)<.06&&f.y>-.24&&f.y<.24||abs(f.y+.18)<.06&&abs(f.x)<.22):(abs(length(f)-.17)<.055);if(k)c=vec3(1.,.55,.04);}','c=vec3(.3,.02,.1);if(p.y<-.56)c=vec3(1.,.55,.04);')],
 back:['별빛 망토',()=>hop(...cape('c=gl_FrontFacing?vec3(1.,.5,.05):vec3(.3,.02,.1);',GOLD))],
 hand:['한글 요술봉',()=>hand(cyl(.05,.05,1.2,0x8a5327,0,.35,0),box(.5,.5,.16,0xfff6e4,0,1.2,0,.05),box(.28,.06,.05,0xe5322f,0,1.33,.09,.01),box(.06,.28,.05,0xe5322f,.11,1.2,.09,.01),twinkle(.32,1.5,.14,.2))],
 foot:['황금 신발',shoes('c=vec3(1.,.55,.05);',()=>[],{metalness:.6,roughness:.15})]});
// 상자 겉모습 [나무 색, 안쪽 무늬 색, 무늬]. 상자마다 돌아가며 쓴다
export const SKINS=[[0x9a5a2c,0x6d3c1b,''],[0xff8fb8,0xffffff,'heart'],[0x3a86c8,0xffd23f,'star'],[0xd21f26,0xffffff,'dot'],[0x3fae5a,0xfff3a8,'dot'],[0x6a3fb0,0xffd23f,'star'],[0xdfe6ee,0x7fd8ff,'gem'],[0x2b2a3a,0xffb703,'star'],[0xffb703,0xe5322f,'heart'],[0x2aa79b,0xffffff,'gem'],[0xee8a2c,0x5a2a10,'stripe'],[0xf4b8d8,0xb06ed0,'stripe']];
export {star};
