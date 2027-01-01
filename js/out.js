/* 갤럭시 같은 안드로이드의 카카오톡 안에서 열린 창은 휴대폰 음성 기능이 없고 기록도 자주 지워진다는 말이 있다. 그래서 휴대폰의 진짜 브라우저로 넘긴다. 아이폰은 카카오톡 안에서도 소리가 나므로 그대로 둔다. */
const ua=navigator.userAgent,AND=/android/i.test(ua),KAKAO=/kakaotalk/i.test(ua),WEB=/\.github\.io$/.test(location.hostname)||!!window.__web;
export const inApp=WEB&&AND&&(KAKAO||(/; wv\)|NAVER\(|Instagram|FBA[NV]|\bLine\//.test(ua)&&!window.speechSynthesis));
const home=()=>location.origin+location.pathname;
/* 기록은 주소의 # 뒤에 싣는다. # 뒤는 인터넷으로 나가지 않는다 */
export const toHash=c=>c.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const fromHash=h=>{const m=/^#r=([\w.-]+)$/.exec(h);return m?m[1].replace(/-/g,'+').replace(/_/g,'/'):''};
const jump=u=>window.__jump?window.__jump(u):location.href=u;
export async function leave(code){const box=document.querySelector('#out');box.hidden=false;let c='';try{c=toHash(await code())}catch{c=null}
  const lost=c==null||c.length>12000;if(lost)c='';const url=home()+(c?'#r='+c:'');let n=0;
  const kakao=()=>jump('kakaotalk://web/openExternal?url='+encodeURIComponent(url)),intent=()=>jump('intent://'+url.replace(/^https?:\/\//,'')+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end');
  const open=()=>KAKAO&&!(n++%2)?kakao():intent();
  box.querySelector('p').textContent='휴대폰 브라우저에서 하면 기록이 더 잘 남아요.'+(lost?' 지금 기록은 옮길 수 없어요.':c?' 지금까지 한 기록도 함께 옮겨요.':'');
  box.querySelector('.go').onclick=()=>{open();box.querySelector('small').hidden=false};box.querySelector('.stay').onclick=()=>box.hidden=true;
  if(KAKAO)open()}
/* 기록을 한 군데 더 둔다. 한쪽이 지워져도 다른 쪽에서 되살린다 */
const DB=new Promise(r=>{try{const q=indexedDB.open('hangul-card',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}});
export const keep=async o=>{try{(await DB)?.transaction('s','readwrite').objectStore('s').put(o,'game')}catch{}};
export const kept=()=>Promise.race([DB.then(d=>d&&new Promise(r=>{const q=d.transaction('s').objectStore('s').get('game');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})).catch(()=>null),new Promise(r=>setTimeout(r,1500,null))]);
