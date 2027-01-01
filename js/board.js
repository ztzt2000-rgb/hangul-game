/* 개선사항 게시판: 로그인 없이 누구나 쓰고 읽는 댓글과 답글. 글은 Firestore의 posts에 {x 내용, n 별명, re 답글을 단 글의 id, t 서버 시각}으로 쌓인다.
   쓴 글은 고치거나 지울 수 없다. 지우는 것은 Firebase 콘솔에서 한다. */
import {FIREBASE} from './config.js';
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const MAX=500,GAP=10000,SEEN='hangul-board-seen',MINE='hangul-board-mine',get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const base=FIREBASE.host||'https://firestore.googleapis.com',root=`projects/${FIREBASE.projectId}/databases/(default)/documents`;
const call=async(m,body)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(`${base}/v1/${root}:${m}?key=${encodeURIComponent(FIREBASE.apiKey)}`,{method:'POST',signal:c.signal,body:JSON.stringify(body)});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}};
const str=f=>typeof f?.stringValue=='string'?f.stringValue:'';
const BAD=/씨발|ㅅㅂ|병신|ㅂㅅ|개새끼|좆|지랄|fuck/i,PRIV=/01\d[-. ]?\d{3,4}[-. ]?\d{4}|\S+@\S+\.\S+/;
const read=async()=>(await call('runQuery',{structuredQuery:{from:[{collectionId:'posts'}],orderBy:[{field:{fieldPath:'t'},direction:'DESCENDING'}],limit:300}})).filter(r=>r.document).map(({document:d})=>({id:d.name.split('/').pop(),x:str(d.fields.x),n:str(d.fields.n),re:str(d.fields.re),t:Date.parse(d.fields.t?.timestampValue)||0})).filter(m=>m.x&&!BAD.test(m.x+m.n)&&!PRIV.test(m.x+' '+m.n));
const write=(id,m)=>call('commit',{writes:[{update:{name:`${root}/posts/${id}`,fields:{x:{stringValue:m.x},n:{stringValue:m.n},re:{stringValue:m.re}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]});
const when=t=>{const s=(Date.now()-t)/1000;if(s<60)return'방금';if(s<3600)return`${s/60|0}분 전`;if(s<86400)return`${s/3600|0}시간 전`;const d=new Date(t);return`${d.getMonth()+1}월 ${d.getDate()}일`};

export function setup({dialog:d,button,badge,say,SFX,hush}){
  if(!FIREBASE.projectId)return;button.hidden=false;
  let posts=[],draft='',nick=get('hangul-board-nick'),last=0,timer=0;
  const mine=()=>get(MINE).split(','),count=()=>{const n=posts.filter(m=>m.t>(+get(SEEN)||0)&&!mine().includes(m.id)).length;badge.hidden=!n;badge.textContent=n>99?'99+':n};
  const btn=(c,t,f)=>{const b=el('button',c,t);b.type='button';b.onclick=()=>{SFX.tap();f(b)};return b};
  function open(){let re=null,busy=false,drawn='';
    const top=el('div','top'),x=el('textarea'),n=el('input'),st=el('p','state'),to=el('p','to'),who=el('span'),post=el('div','post'),box=el('div','list');
    st.setAttribute('role','status');x.id='boardText';n.id='boardNick';x.maxLength=MAX;x.rows=2;x.value=draft;n.maxLength=12;n.placeholder='별명';n.setAttribute('aria-label','별명');n.value=nick;
    const target=m=>{re=m;to.hidden=!m;who.textContent=m?`${m.n||'별명 없음'}에게 답글`:'';x.placeholder=m?'답글을 적어 주세요':'게임에 바라는 점을 적어 주세요';x.setAttribute('aria-label',x.placeholder);if(m){x.focus();to.scrollIntoView({block:'nearest'})}};
    to.append(who,btn('del','답글 그만',()=>target(null)));
    const upd=()=>{draft=x.value;nick=n.value;b.disabled=busy||!draft.trim()};x.oninput=()=>{st.textContent='';upd()};n.oninput=upd;
    const b=btn('btn g','올리기',async()=>{const t=draft.trim(),k=nick.trim();if(busy||!t)return;
      const no=PRIV.test(t+' '+k)?'전화번호나 이메일은 올릴 수 없어요.':BAD.test(t+k)?'고운 말로 바꿔 적어 주세요.':Date.now()-last<GAP?'조금만 쉬었다가 올려 주세요.':'';if(no){SFX.no();st.textContent=no;return}
      busy=true;x.disabled=n.disabled=true;st.textContent='올리는 중이에요.';upd();const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8),m={x:t,n:k,re:re?.id||''};let ok=0;
      try{await write(id,m);ok=1}catch{}
      busy=false;x.disabled=n.disabled=false;
      if(ok){last=Date.now();put('hangul-board-nick',k);put(MINE,[...mine(),id].slice(-50).join());posts.unshift({...m,id,t:last});x.value='';target(null);st.textContent='올렸어요!';SFX.yay();say('글을 올렸어! 고마워!',0);list()}
      else{SFX.no();st.textContent='올리지 못했어요. 글은 그대로 있으니 인터넷을 확인하고 다시 눌러 주세요.'}upd()});
    const item=(m,r)=>{const e=el('article',m==r?'':'re'),h=el('div','h');h.append(el('b','',m.n||'별명 없음'),el('span','',when(m.t)),btn('del','답글',()=>target({...m,id:r.id})));e.append(h,el('p','',m.x));return e};
    const list=()=>{const by=new Map(posts.map(m=>[m.id,m])),up=m=>{let r=m,i=0;while(r.re&&by.has(r.re)&&i++<9)r=by.get(r.re);return r},kids=new Map();posts.forEach(m=>{const r=up(m);if(r!=m)kids.set(r.id,[...kids.get(r.id)||[],m])});drawn=posts.map(m=>m.id).join();
      box.replaceChildren(...posts.filter(m=>up(m)==m).sort((p,q)=>q.t-p.t).flatMap(r=>[r,...(kids.get(r.id)||[]).sort((p,q)=>p.t-q.t)].map(m=>item(m,r))));if(!posts.length)box.append(el('p','none','아직 글이 없어요. 첫 글을 써 주세요!'))};
    /* 열어 둔 동안 20초마다 새 글을 가져온다. 바뀐 것이 없으면 다시 그리지 않는다 */
    const pull=async first=>{try{const a=await read();if(!box.isConnected||busy)return;const ids=new Set(a.map(m=>m.id));posts=[...posts.filter(m=>!ids.has(m.id)&&Date.now()-m.t<30000&&mine().includes(m.id)),...a];if(first||drawn!=posts.map(m=>m.id).join())list();put(SEEN,Math.max(+get(SEEN)||0,...posts.map(m=>m.t)));count();if(st.dataset.net){st.textContent='';delete st.dataset.net}}catch{if(box.isConnected&&first){if(!posts.length)box.replaceChildren();st.dataset.net=1;st.textContent='글을 가져오지 못했어요. 인터넷을 확인해 주세요.'}}};
    top.append(el('h2','','개선사항 게시판'),btn('btn b','닫기',()=>d.close()));post.append(n,b);d.replaceChildren(top,to,x,post,el('p','note','누구나 볼 수 있어요. 이름, 전화번호, 주소는 적지 마세요.'),st,box);target(null);upd();if(posts.length)list();else box.append(el('p','none','글을 가져오는 중이에요.'));
    d.showModal();d.scrollTop=0;pull(1);clearInterval(timer);timer=setInterval(()=>document.hidden||pull(),20000)}
  button.onclick=()=>{SFX.tap();if(document.querySelector('dialog[open]'))return;open();say('개선사항 게시판이야! 바라는 점을 적고 올리기를 눌러 줘. 답글도 쓸 수 있어.')};
  /* 휴대폰 글자판이 올라오며 밀린 화면을 제자리로 */
  const home=()=>setTimeout(()=>{if(!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))scrollTo(0,0)},150);d.addEventListener('focusout',home);d.addEventListener('close',()=>{clearInterval(timer);hush();home()});
  read().then(a=>{posts=a;count()},()=>{});
}
