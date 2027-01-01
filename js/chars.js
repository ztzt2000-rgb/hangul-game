// 캐릭터: 몸 모양은 모두 같아서 옷이 다 맞는다. 머리 모양과 색(data/<이름>.js), 꼬리, 울음소리만 다르다
import * as THREE from 'three';
import {G,load,mesh,grp,ball,tube,at} from './models.js?v=1798801679';
const wag=(pts,r,c,tip)=>()=>grp(tube(pts,r,c),...(tip?[ball(r*1.25,tip,...pts.at(-1))]:[]));
// c: 몸 색, hair: 머리털 색, lid: 눈꺼풀 색, arm: [팔, 손] 색, cry: 울음소리 음 [시작, 끝, 길이, 모양]
export const CHARS={
 pig:{n:'뱃살 돼지',lid:0xf0a08e,arm:[0xf0a08e,0x6b463c],hair:0x5a3524},
 dog:{n:'점박이 강아지',lid:0xd9a066,arm:[0xd9a066,0xfbeedb],hair:0x6e4324,cry:[[420,210,.12,'sawtooth'],[440,220,.12,'sawtooth',.2]],tail:wag([[0,1.2,-.8],[.05,1.5,-1.1],[.15,1.85,-1.15]],.1,0xd9a066,0xfbeedb)},
 cat:{n:'줄무늬 고양이',lid:0x9aa3b5,arm:[0x9aa3b5,0xf4f4f8],hair:0x59627a,cry:[[620,980,.18,'triangle'],[980,520,.3,'triangle',.18]],tail:wag([[0,.9,-.8],[.3,.9,-1.2],[.55,1.35,-1.25],[.45,1.8,-1.2]],.09,0x9aa3b5,0xf4f4f8)},
 rabbit:{n:'뻐드렁니 토끼',lid:0xf3e6e4,arm:[0xf7f1ee,0xf3dfe0],hair:0xd8b9b4,cry:[[900,1300,.08,'sine'],[1000,1400,.08,'sine',.12]],tail:()=>ball(.24,0xffffff,0,.95,-.95)},
 bear:{n:'먹보 곰',lid:0x8d5a34,arm:[0x8d5a34,0x5c3820],hair:0x4a2b16,cry:[[150,80,.5,'sawtooth']],tail:()=>ball(.17,0x8d5a34,0,1,-.85)},
 panda:{n:'졸린 판다',lid:0x2c2b31,arm:[0x2c2b31,0x2c2b31],hair:0x2c2b31,cry:[[260,190,.25,'triangle'],[240,170,.3,'triangle',.28]],tail:()=>ball(.17,0xf8f6f1,0,1,-.85)},
 tiger:{n:'방귀쟁이 호랑이',lid:0xf39a35,arm:[0xf39a35,0xfff3df],hair:0x2f1c12,cry:[[210,70,.6,'sawtooth']],tail:wag([[0,.9,-.8],[-.3,.8,-1.2],[-.6,1.2,-1.3],[-.55,1.7,-1.25]],.1,0xf39a35,0x2f1c12)},
 lion:{n:'곱슬 사자',lid:0xe9b04e,arm:[0xe9b04e,0xfbe6bd],hair:0x8a3f16,cry:[[190,60,.8,'sawtooth']],tail:wag([[0,.9,-.8],[.3,.7,-1.2],[.6,1.1,-1.3],[.6,1.55,-1.25]],.07,0xe9b04e,0xa4521f)},
 elephant:{n:'콧물 코끼리',lid:0x8fa3b8,arm:[0x8fa3b8,0xe9e4da],hair:0x5b6c7f,cry:[[420,760,.25,'sawtooth'],[760,600,.35,'sawtooth',.24]],tail:wag([[0,1.3,-.8],[.05,1,-1.05],[.02,.7,-1.05]],.05,0x8fa3b8,0x5b6c7f)},
 monkey:{n:'장난꾸러기 원숭이',lid:0xf0c79a,arm:[0x7a4b2b,0xf0c79a],hair:0x4b2b16,cry:[[700,1000,.09,'triangle'],[750,1050,.09,'triangle',.13],[800,1150,.12,'triangle',.26]],tail:wag([[0,.9,-.8],[.4,.7,-1.2],[.85,1,-1.3],[.8,1.5,-1.3],[.5,1.45,-1.3]],.08,0x7a4b2b)},
 fox:{n:'꾀돌이 여우',lid:0xe8752c,arm:[0xe8752c,0x3a2118],hair:0x9c4514,cry:[[800,500,.16,'triangle'],[850,520,.16,'triangle',.22]],tail:()=>grp(at(ball(.3,0xe8752c,.3,1,-1.15),.5,0,-.5,[1,1.9,1]),at(ball(.2,0xfff4e6,.58,1.48,-1.3),.5,0,-.5,[1,1.4,1]))},
 frog:{n:'왕눈이 개구리',lid:0x63b84a,arm:[0x63b84a,0x3f8f35],hair:0x2f6d28,cry:[[170,130,.13,'square'],[180,140,.16,'square',.18]]},
 chick:{n:'아기 병아리',lid:0xffd84a,arm:[0xffd84a,0xffb52e],hair:0xe89a1c,cry:[[1700,2300,.06,'sine'],[1750,2400,.06,'sine',.11],[1700,2300,.07,'sine',.22]],tail:()=>at(ball(.22,0xffc22e,0,1.15,-.95),-.7,0,0,[1.2,.5,1.3])}
};
/* 팔은 돼지 팔을 색만 바꿔 쓴다 */
function armOf(k){if(k=='pig')return G.pigarm;if(G[k+'arm'])return G[k+'arm'];const g=G.pigarm.clone(),s=G.pigarm.attributes.color.array,o=new Float32Array(s.length),[a,b]=CHARS[k].arm.map(c=>new THREE.Color(c)),A=new THREE.Color(0xf0a08e).r,B=new THREE.Color(0x6b463c).r,q=new THREE.Color();
  for(let i=0;i<s.length;i+=3){q.copy(b).lerp(a,Math.min(1,Math.max(0,(s[i]-B)/(A-B)))).toArray(o,i)}g.setAttribute('color',new THREE.BufferAttribute(o,3));return G[k+'arm']=g}
export async function become(pig,k,still=()=>1){const c=CHARS[k];G[k]??=await load(k);if(!still())return false;pig.ch=k;pig.hair=c.hair;pig.body.geometry=G[k];pig.arms.forEach(a=>a.geometry=armOf(k));pig.eyes.forEach((e,i)=>e.userData.l.material=mesh(G.pigarm,i&&k=='pig'?0xe89482:c.lid).material);
  pig.hop.remove(pig.tail);pig.tail=k=='pig'?pig.tail0:c.tail?.()||grp();pig.hop.add(pig.tail);return true}
