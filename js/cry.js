/* 진짜 동물 울음소리. 정답을 맞히면 가끔(네 번에 한 번쯤, 늦어도 여섯 번 안에) 지금 캐릭터의 소리를 낸다. 출처는 cry/README.md */
const BASE=new URL('../cry/',import.meta.url),got={};let n=0;
const clip=(ac,k)=>got[k]||=fetch(new URL(k+'.mp3',BASE)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((y,x)=>{const p=ac.decodeAudioData(b,y,x);p?.catch?.(x)})).catch(()=>{delete got[k];return null});
export async function cry(ac,k){if(!ac)return 0;const d=await Promise.race([clip(ac,k),new Promise(r=>setTimeout(r,1200))]);if(!d||ac.state!='running')return 0;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.9;s.buffer=d;s.connect(g).connect(ac.destination);s.start();await new Promise(r=>setTimeout(r,d.duration*1000+100));return 1}
/* 가끔만. 소리를 냈으면 끝난 뒤에 true */
export async function sometimes(ac,k){n++;if(ac)clip(ac,k);if(n<2||n<6&&Math.random()>.3)return 0;n=0;await new Promise(r=>setTimeout(r,500));return cry(ac,k)}
