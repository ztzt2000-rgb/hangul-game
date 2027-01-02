/* 우리 집: 방 일곱 개와 마당. 벽·문·창문·바닥을 만들고, 어디를 걸을 수 있는지, 지금 어느 방이 보이는지 알려 준다.
   x는 오른쪽, z는 앞(마당 쪽). 방 순서는 바꾸지 말 것(S.paper가 이 번호를 쓴다) */
import * as THREE from 'three';
import {V,ITEMS,mat,mesh,grp,box,ball,cyl,rboxG} from './models.js?v=1798891256';
export const HT=4.2,ROOMS=[
 {n:'거실',x0:-7,x1:7,z0:-4,z1:5,c:0xf3dfb9,f:'wood',at:[0,3.5,0]},
 {n:'침실',x0:-15,x1:-4,z0:-13,z1:-4,c:0xd9d2f0,f:'carpet',at:[-5.6,-5.2,.75]},
 {n:'부엌',x0:4.5,x1:15,z0:-13,z1:-4,c:0xffe3b0,f:'check',at:[6,-5.2,-.75]},
 {n:'욕실',x0:-4,x1:1,z0:-13,z1:-4,c:0xbfe6ee,f:'tile',at:[-1.5,-4.9,0]},
 {n:'화장실',x0:1,x1:4.5,z0:-13,z1:-4,c:0xcdeccd,f:'mint',at:[2.6,-4.9,0]},
 {n:'공부방',x0:-15,x1:-7,z0:-4,z1:5,c:0xcfe2c0,f:'oak',at:[-8,1,1.35]},
 {n:'놀이방',x0:7,x1:15,z0:-4,z1:5,c:0xffd3dc,f:'foam',at:[8,1,-1.35]},
 {n:'마당',x0:-15,x1:15,z0:5,z1:17,at:[0,6.6,Math.PI]}];
const YARD=7,OUT=-1,D=(a,b,ax,at,c,w=2)=>({a,b,ax,at,c,w,y0:0,y1:2.9,door:1}),N=(a,b,ax,at,c,w,y0=1.15,y1=3.1)=>({a,b,ax,at,c,w,y0,y1});
export const PORTS=[D(0,1,'z',-4,-5.5),D(0,3,'z',-4,-1.5,1.9),D(0,4,'z',-4,2.6,1.9),D(0,2,'z',-4,5.75),D(0,5,'x',-7,1),D(0,6,'x',7,1),D(0,YARD,'z',5,0,2.6),
 N(0,YARD,'z',5,-4.2,2.8),N(0,YARD,'z',5,4.2,2.8),N(5,YARD,'z',5,-11,3.2),N(6,YARD,'z',5,11,3.2),N(1,OUT,'z',-13,-9.5,3.4),N(1,OUT,'x',-15,-8.5,2.8),N(2,OUT,'z',-13,9.75,3.2),N(2,OUT,'x',15,-8.5,2.8),N(3,OUT,'z',-13,-1.5,1.6,2.1,3.3),N(4,OUT,'z',-13,2.75,1.1,2.1,3.3),N(5,OUT,'x',-15,.5,2.8),N(6,OUT,'x',15,.5,2.8)];
const SIDE=r=>[['z',r.z0,1,r.x0,r.x1],['z',r.z1,-1,r.x0,r.x1],['x',r.x0,1,r.z0,r.z1],['x',r.x1,-1,r.z0,r.z1]]; // [축, 자리, 안쪽 방향, 시작, 끝]
export const roomAt=(x,z)=>{let b=0,q=1e9;ROOMS.forEach((r,i)=>{const d=Math.max(r.x0-x,x-r.x1,0)+Math.max(r.z0-z,z-r.z1,0);if(d<q-1e-6){q=d;b=i}});return b};
/* 똑같은 재질끼리 한 덩어리로 합쳐서 휴대폰에서도 가볍게 그린다 */
export function fuse(root){root.updateMatrixWorld(true);const by=new Map(),v=V(),nm=new THREE.Matrix3();root.traverse(m=>{if(m.isMesh&&m.visible){const k=m.material.uuid+(m.castShadow?1:0);by.has(k)||by.set(k,[m.material,m.castShadow,[]]);by.get(k)[2].push(m)}});
  return[...by.values()].map(([mt,cast,L])=>{let n=0,q=0;for(const m of L){const g=m.geometry;n+=g.attributes.position.count;q+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(n*3),Nn=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint32Array(q);let o=0,i0=0;
    for(const m of L){const g=m.geometry,p=g.attributes.position,a=g.attributes.normal,u=g.attributes.uv,M=m.matrixWorld,flip=M.determinant()<0;nm.getNormalMatrix(M);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M).toArray(P,(o+i)*3);v.fromBufferAttribute(a,i).applyMatrix3(nm).normalize().toArray(Nn,(o+i)*3);if(u){U[(o+i)*2]=u.getX(i);U[(o+i)*2+1]=u.getY(i)}}
      const c=g.index?g.index.count:p.count;for(let i=0;i<c;i++){const j=flip?(i%3==1?i+1:i%3==2?i-1:i):i;I[i0+i]=o+(g.index?g.index.getX(j):j)}o+=p.count;i0+=c}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setIndex(new THREE.BufferAttribute(I,1));return{G,mt,cast}})}
const unfuse=L=>grp(...L.map(({G,mt,cast})=>{const m=mesh(G,mt);m.castShadow=cast;return m}));
const made={};
/* 가구 하나: 모양은 한 번만 만들고 함께 쓴다. size는 [가로, 높이, 깊이] */
export function piece(k){const c=made[k]??=(()=>{const L=fuse(ITEMS[k].f()),b=new THREE.Box3();L.forEach(l=>{l.G.computeBoundingBox();b.union(l.G.boundingBox)});return{L,b,size:b.getSize(V()).toArray()}})();const g=unfuse(c.L);g.userData.size=c.size;g.userData.b=c.b;return g}
export const sizeOf=k=>{piece(k);return made[k].size};

const tex=(w,f,px=256)=>{const q=document.createElement('canvas');q.width=q.height=px;const x=q.getContext('2d');f(x,px);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.userData={w};return t};
const sq=(cs,n,gap,line)=>(x,p)=>{const s=p/n;x.fillStyle=line;x.fillRect(0,0,p,p);for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=cs[(i+j*(cs.length>2?3:1))%cs.length];x.fillRect(i*s+gap,j*s+gap,s-gap*2,s-gap*2)}};
const plank=(cs,line)=>(x,p)=>{const s=p/4;for(let i=0;i<4;i++){x.fillStyle=cs[i%cs.length];x.fillRect(i*s,0,s,p);x.fillStyle=line;x.fillRect(i*s,0,2,p);x.fillRect(i*s,(i*97)%p,s,2)}};
const FL={wood:[2.8,plank(['#c98d55','#bf824b','#d29a62','#c48850'],'#9c6536')],oak:[2.4,plank(['#e3bd84','#d9b077','#e8c690','#dcb47c'],'#b98f5b')],carpet:[1.6,(x,p)=>{x.fillStyle='#c5b6e6';x.fillRect(0,0,p,p);x.fillStyle='#d6caf0';for(const[a,b]of[[.25,.25],[.75,.75]]){x.beginPath();x.arc(a*p,b*p,p*.1,0,7);x.fill()}}],check:[2,sq(['#fff6e4','#f7b267'],2,2,'#e7d3ae')],tile:[2,sq(['#ffffff','#8fd3e6'],4,3,'#d8eef3')],mint:[1.8,sq(['#ffffff','#9fdcb4'],4,3,'#dff3e4')],foam:[4,sq(['#ff8fa3','#ffd166','#7cc4e8','#8fd694'],4,2,'#fff6e4')]};
const sign=t=>{const q=document.createElement('canvas');q.width=320;q.height=128;const x=q.getContext('2d');x.fillStyle='#fff6e4';x.fillRect(0,0,320,128);x.fillStyle='#4a2c1d';x.font='88px Jua,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,160,70);const m=new THREE.CanvasTexture(q);m.colorSpace=THREE.SRGBColorSpace;return grp(mesh(rboxG(1.3,.56,.1,.05),0xe5484d),mesh(new THREE.PlaneGeometry(1.16,.44),new THREE.MeshStandardMaterial({map:m,roughness:.6}),0,0,.053))};

export function makeHouse(tree){const g=grp(),TR=mat(0xfffaf0,{name:'trim'}),EX=mat(0xffe9c9,{name:'shell'}),ext=grp();
  const slab=(G,ax,at,a,b,y0,y1,t,m)=>{if(b-a<.01||y1-y0<.01)return;const o=mesh(new THREE.BoxGeometry(ax=='z'?b-a:t,y1-y0,ax=='z'?t:b-a),m,ax=='z'?(a+b)/2:at,(y0+y1)/2,ax=='z'?at:(a+b)/2);o.castShadow=false;G.add(o)};
  const panel=(G,ax,at,a,b,ps,t,m,top=HT)=>{let c=a;for(const p of[...ps].sort((p,q)=>p.c-q.c)){slab(G,ax,at,c,p.c-p.w/2,0,top,t,m);slab(G,ax,at,p.c-p.w/2,p.c+p.w/2,0,p.y0,t,m);slab(G,ax,at,p.c-p.w/2,p.c+p.w/2,p.y1,top,t,m);c=p.c+p.w/2}slab(G,ax,at,c,b,0,top,t,m)};
  ROOMS.forEach((r,i)=>{r.g=grp();g.add(r.g);if(i==YARD)return;r.m=new THREE.MeshStandardMaterial({color:r.c,roughness:.75});const q=grp(),L=sq=>sq;
    for(const[ax,at,d,a,b]of SIDE(r)){const ps=PORTS.filter(p=>p.ax==ax&&Math.abs(p.at-at)<.01&&(p.a==i||p.b==i));panel(q,ax,at+d*.06,a,b,ps,.12,r.m);
      let c=a;for(const p of ps.filter(p=>p.door).sort((p,q)=>p.c-q.c)){slab(q,ax,at+d*.15,c,p.c-p.w/2-.12,0,.3,.07,TR);c=p.c+p.w/2+.12}slab(q,ax,at+d*.15,c,b,0,.3,.07,TR);slab(q,ax,at+d*.15,a,b,HT-.16,HT,.08,TR);
      if(!ROOMS.some((o,j)=>j!=i&&j!=YARD&&SIDE(o).some(s=>s[0]==ax&&s[1]==at&&s[2]==-d&&Math.min(s[4],b)-Math.max(s[3],a)>.1)))panel(ext,ax,at-d*.07,a-.14,b+.14,ps,.14,EX,HT+.1);
      for(const p of ps){if(p.door){const o=ROOMS[p.a==i?p.b:p.a],s=sign(o.n);s.position.set(ax=='z'?p.c:at+d*.19,3.35,ax=='z'?at+d*.19:p.c);s.rotation.y=ax=='z'?(d>0?0:Math.PI):d*Math.PI/2;q.add(s)}
        for(const e of[-1,1])slab(q,ax,at+d*.1,p.c+e*(p.w/2+.02)-.1,p.c+e*(p.w/2+.02)+.1,p.y0,p.y1+.1,.3,TR);slab(q,ax,at+d*.1,p.c-p.w/2-.12,p.c+p.w/2+.12,p.y1,p.y1+.18,.3,TR);
        if(!p.door){slab(q,ax,at+d*.14,p.c-p.w/2-.2,p.c+p.w/2+.2,p.y0-.12,p.y0,.5,TR);slab(q,ax,at,p.c-.04,p.c+.04,p.y0,p.y1,.08,TR);slab(q,ax,at,p.c-p.w/2,p.c+p.w/2,(p.y0+p.y1)/2-.04,(p.y0+p.y1)/2+.04,.08,TR)}}}
    const w=r.x1-r.x0,dp=r.z1-r.z0,cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,[u,f]=FL[r.f],t=tex(u,f);t.repeat.set(w/u,dp/u);const fl=mesh(new THREE.PlaneGeometry(w,dp),new THREE.MeshStandardMaterial({map:t,roughness:.7}),cx,0,cz);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
    const ce=mesh(new THREE.PlaneGeometry(w,dp),mat(0xfffdf8,{name:'ceil',emissive:0x6a6258,emissiveIntensity:.5}),cx,HT,cz);ce.rotation.x=Math.PI/2;ce.castShadow=ce.receiveShadow=false;
    const lamp=grp(cyl(.03,.03,.5,0xfffaf0,cx,HT-.25,cz),ball(.3,mat(0xfff3c4,{name:'bulb',emissive:0xffd98a,emissiveIntensity:.8}),cx,HT-.62,cz,[1,.8,1]));lamp.traverse(m=>m.castShadow=false);q.add(lamp);r.g.add(unfuse(fuse(q)),fl,ce)});
  /* 지붕, 굴뚝, 마당 옆 울타리, 징검다리 */
  const rs=new THREE.Shape();rs.moveTo(-10,0);rs.lineTo(10,0);rs.lineTo(0,4.6);rs.lineTo(-10,0);const rg=new THREE.ExtrudeGeometry(rs,{depth:31.4,bevelEnabled:false});rg.translate(0,0,-15.7);const rf=mesh(rg,0xe5484d,0,HT+.1,-4);rf.rotation.y=Math.PI/2;rf.castShadow=false;ext.add(rf,box(1.2,2.6,1.2,0xc9653f,7,HT+3.4,-1.5,.08),box(1.45,.25,1.45,0xfffaf0,7,HT+4.7,-1.5,.06));
  const sv=new THREE.Mesh(new THREE.CircleGeometry(.8,28));for(const[y,z]of[[HT+1.6,5.62]])ext.add(mesh(new THREE.CylinderGeometry(.75,.75,.12,30),0xfffaf0,0,y,z-1.2).rotateX(Math.PI/2));sv.geometry.dispose();
  for(const x of[-15.6,15.6]){for(let z=5.6;z<17.4;z+=.95)ext.add(box(.16,1.5,.34,0xfffaf0,x,.75,z,.07));for(const y of[.5,1.1])ext.add(box(.12,.2,12.2,0xfffaf0,x,y,11.4,.05))}
  for(let i=0;i<7;i++)ext.add(cyl(.62,.66,.1,0xd8cdb8,(i%2?.35:-.35),.0,6.2+i*1.5));ext.add(box(3.2,.14,1.3,0xd8cdb8,0,.02,5.75,.05));
  g.add(unfuse(fuse(ext)));if(tree)for(const[x,z,s]of[[-11,-19,2],[-4,-21,1.7],[4,-19.5,2.1],[12,-20,1.8],[-21,-9,1.9],[-21.5,0,2.1],[21,-8,2],[21.5,1,1.8]]){const t=tree();t.position.set(x,0,z);t.scale.setScalar(s);g.add(t)}
  return g}

/* ── 걷기와 보기 ── */
/* 눈길: (x,z)에서 (dx,dz)로 나아가며 지나가는 방을 see에 담고, 벽에 막히는 거리를 돌려준다 */
export function march(x,z,dx,dz,see,doors){let i=roomAt(x,z),t=0;for(let n=0;n<9;n++){see?.add(i);const r=ROOMS[i],X=x+dx*t,Z=z+dz*t,tx=Math.abs(dx)<1e-6?1e9:((dx>0?r.x1:r.x0)-X)/dx,tz=Math.abs(dz)<1e-6?1e9:((dz>0?r.z1:r.z0)-Z)/dz,ax=tx<tz?'x':'z',s=Math.max(0,Math.min(tx,tz)),px=X+dx*s,pz=Z+dz*s,at=ax=='x'?(dx>0?r.x1:r.x0):(dz>0?r.z1:r.z0),u=ax=='x'?pz:px;t+=s;
  const p=PORTS.find(p=>p.ax==ax&&Math.abs(p.at-at)<.01&&(p.a==i||p.b==i)&&Math.abs(u-p.c)<p.w/2&&(!doors||p.door));if(!p)return t;const o=p.a==i?p.b:p.a;if(o==OUT)return t;i=o;t+=1e-4}return t}
export function visible(x,z,yaw,half){const s=new Set([roomAt(x,z)]);if(half>=3){ROOMS.forEach((_,i)=>s.add(i));return s}for(let i=0;i<=72;i++){const a=yaw+(i/36-1)*half;march(x,z,-Math.sin(a),-Math.cos(a),s)}return s}
const M=.5;
export const free=(x,z,m=M)=>ROOMS.some(r=>x>=r.x0+m&&x<=r.x1-m&&z>=r.z0+m&&z<=r.z1-m)||PORTS.some(p=>p.door&&Math.abs((p.ax=='z'?x:z)-p.c)<=p.w/2-.38&&Math.abs((p.ax=='z'?z:x)-p.at)<=m+.05);
export const inside=(x,z,i,m=M)=>{const r=ROOMS[i];return[Math.max(r.x0+m,Math.min(r.x1-m,x)),Math.max(r.z0+m,Math.min(r.z1-m,z))]};
/* 문을 지나는 길. 모든 방은 거실과 이어져 있다 */
export function route(x,z,X,Z){const a=roomAt(x,z),b=roomAt(X,Z),o=[];if(a!=b)for(const i of[a,b])if(i!=0){const p=PORTS.find(p=>p.door&&p.b==i);o.push(p.ax=='z'?[p.c,p.at]:[p.at,p.c])}o.push([X,Z]);return o}
/* 벽에 거는 자리: 그 방의 벽에 닿는 곳. 문과 창문은 비켜 간다 */
export function onWall(i,O,d,wd=.6){const r=ROOMS[i];let best=null;for(const[ax,at,n,a,b]of SIDE(r)){const v=ax=='z'?d.z:d.x;if(v*n>=-1e-4)continue;const t=(at-(ax=='z'?O.z:O.x))/v;if(t<=0||best&&t>best.t)continue;best={t,ax,at,n,a,b}}if(!best)return null;const{t,ax,at,n,a,b}=best;let u=(ax=='z'?O.x+d.x*t:O.z+d.z*t),y=Math.max(.9,Math.min(3.6,O.y+d.y*t));const h=wd/2;u=Math.max(a+h+.15,Math.min(b-h-.15,u));
  for(const p of PORTS)if(p.ax==ax&&Math.abs(p.at-at)<.01&&(p.a==i||p.b==i)&&Math.abs(u-p.c)<p.w/2+h+.15){const e=p.w/2+h+.18,L=p.c-e,Rr=p.c+e;u=(Math.abs(u-L)<Math.abs(u-Rr)&&L>a+h||Rr>b-h)?L:Rr}
  return{x:ax=='z'?u:at+n*.24,z:ax=='z'?at+n*.24:u,y,r:ax=='z'?(n>0?0:Math.PI):n*Math.PI/2}}
/* 이사: 물건을 알맞은 방의 벽을 따라 차례로 놓는다. 자리가 없으면 상자에 남긴다 */
const near=(a,b,g)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+g&&Math.abs(a.z-b.z)<(a.d+b.d)/2+g;
export function arrange(list,done=[]){const B=done.slice(),W=[],out=[];for(const it of list){const{k,room}=it,[w,h,d]=sizeOf(k),wall=ITEMS[k].k=='wall';let ok=null;
  for(const i of[room,...(room==YARD?[]:[room==4?3:0,0,6,5,1])]){const r=ROOMS[i];if(wall){for(const[ax,at,n,a,b]of SIDE(r)){for(let u=a+w/2+.3;u<b-w/2&&!ok;u+=.5){const c={ax,at,i,u,w};if(PORTS.some(p=>p.ax==ax&&Math.abs(p.at-at)<.01&&(p.a==i||p.b==i)&&Math.abs(u-p.c)<(p.w+w)/2+.3)||W.some(q=>q.ax==ax&&q.at==at&&q.i==i&&Math.abs(q.u-u)<(q.w+w)/2+.3))continue;W.push(c);ok={x:ax=='z'?u:at+n*.24,z:ax=='z'?at+n*.24:u,y:2.7,r:ax=='z'?(n>0?0:Math.PI):n*Math.PI/2}}if(ok)break}if(ok)break;continue}
    const mid=[(r.x0+r.x1)/2,(r.z0+r.z1)/2],P=[];if(h<.25)P.push([mid[0],mid[1],0]);
    if(i==YARD)for(const z of[14.2,11,8])for(const x of[-4,4,-8,8,-12,12])P.push([x,z,Math.PI]);
    else for(const[ax,at,n,a,b]of SIDE(r)){const q=[];for(let u=a+w/2+.25;u<=b-w/2-.2;u+=.4)q.push(u);const c=(a+b)/2;q.sort((s,t)=>Math.abs(s-c)-Math.abs(t-c));for(const u of q){if(PORTS.some(p=>p.ax==ax&&Math.abs(p.at-at)<.01&&(p.a==i||p.b==i)&&(p.door||h>1.5)&&Math.abs(u-p.c)<(p.w+w)/2+.2))continue;P.push(ax=='z'?[u,at+n*(d/2+.2),n>0?0:Math.PI]:[at+n*(d/2+.2),u,n*Math.PI/2])}}
    for(const[x,z,t]of P){const s=Math.abs(Math.sin(t))>.5,c={x,z,w:s?d:w,d:s?w:d};if(h>=.25&&PORTS.some(p=>p.door&&(p.a==i||p.b==i)&&Math.abs((p.ax=='z'?x:z)-p.c)<(p.w+(p.ax=='z'?c.w:c.d))/2&&Math.abs((p.ax=='z'?z:x)-p.at)<1.4+(p.ax=='z'?c.d:c.w)/2))continue;if(h>=.25&&B.some(q=>near(q,c,.15)))continue;if(h>=.25)B.push(c);ok={x:+x.toFixed(2),z:+z.toFixed(2),y:0,r:t};break}if(ok)break}
  if(ok)out.push({k,...ok,...(it.u?{u:it.u}:{})})}return out}
