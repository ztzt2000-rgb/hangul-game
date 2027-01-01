/* 녹음해 둔 돼지 목소리. 휴대폰의 음성 기능이 없거나 말을 안 할 때 쓴다(카카오톡 안에서도 난다).
   말을 짧은 토막으로 나누고, 토막마다 미리 만들어 둔 소리를 이어서 튼다. 묶음 파일은 처음 쓸 때 받는다. */
const syl=t=>t.replace(/[^가-힣0-9]/g,'').length;
export function bits(text){const o=[];for(let s of text.split(/[.!?…]+/)){s=s.trim();if(!syl(s))continue;
  const c=s.split(/, ?/);for(let p of c.some(x=>syl(x)<=5)?c:[s]){p=p.trim();if(!syl(p))continue;
    const m=/^([가-힣]) (밑에 .+)$/.exec(p)||/^(.+) (샀다|벗었다|찾기|세트가 들어 있어|벽이 예뻐졌다)$/.exec(p)||/^(\S+에는) (.+)$/.exec(p);if(m&&!/^글자/.test(m[1]))o.push(m[1],m[2]);else o.push(p)}}return o}
let index=null,load=null;const packs={},BASE=new URL('../voice/',import.meta.url);
const ready=()=>load||=fetch(new URL('index.json'+new URL(import.meta.url).search,BASE)).then(r=>r.ok?r.json():Promise.reject()).then(j=>index=j).catch(()=>{load=null;return null});
const pack=n=>packs[n]||=fetch(new URL(`${n}.bin?${index.v}`,BASE)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(e=>{delete packs[n];throw e});
/* 미리 만들지 않은 수가 들어간 말은 수를 빼고 말한다 */
const find=b=>index.c[b]||index.c[b.replace(/골드 \d+개/,'골드').replace(/골드(가|를|) /,(m,j)=>`골드${j||'가'} `)]||null;
const cache=new Map();async function clip(ac,b){if(cache.has(b))return cache.get(b);const e=find(b);if(!e)return null;const a=await pack(e[0]),d=await new Promise((r,j)=>{const p=ac.decodeAudioData(a.slice(e[1],e[1]+e[2]),r,j);p?.catch?.(j)});if(cache.size>150)cache.delete(cache.keys().next().value);cache.set(b,d);return d}
export const warm=async t=>{if(await ready())for(const b of bits(t)){const e=find(b);if(e)pack(e[0]).catch(()=>{})}};
/* 끝까지 말하면 true. 한 토막이라도 없으면 말하지 않고 false */
let run=0,node=null;export const hush=()=>{run++;try{node?.stop()}catch{}node=null};
export async function play(ac,text,loose){hush();const my=run;if(!ac||!await ready())return false;const list=bits(text),miss=list.filter(b=>!find(b));if(miss.length){(window.__miss||=[]).push(...miss);if(!loose||miss.length==list.length)return false}
  let all;try{all=await Promise.all(list.map(b=>clip(ac,b)))}catch{return false}if(my!=run)return true;if(ac.state!='running'){ac.resume?.();await new Promise(r=>setTimeout(r,250));if(ac.state!='running')return false}
  let t=ac.currentTime+.04;const ns=[];for(const d of all){if(!d)continue;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=1;s.buffer=d;s.connect(g).connect(ac.destination);s.start(t);t+=d.duration+.16;ns.push(s)}
  node={stop:()=>ns.forEach(s=>{try{s.stop()}catch{}})};const wait=(t-ac.currentTime)*1000;await new Promise(r=>{const e=performance.now()+wait,k=setInterval(()=>{if(my!=run||performance.now()>=e){clearInterval(k);r()}},50)});return true}
