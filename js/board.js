/* 개선사항 게시판: 로그인 없이 누구나 쓰고 읽는 댓글과 답글. 글은 Firestore의 posts에 {x 내용, n 별명, re 답글을 단 글의 id, t 서버 시각}으로 쌓인다.
   글의 id는 쓴 사람의 기기에만 남는 열쇠 k의 SHA-256이다. 지울 때 k를 함께 보내면 규칙이 맞춰 보고 내용을 비우게 해 준다(지운 글은 x가 빈 채로 남는다). 고치기는 없다. */
import {FIREBASE} from './config.js?v=1798800803';
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const MAX=500,GAP=10000,SEEN='hangul-board-seen',MINE='hangul-board-mine',KEYS='hangul-board-keys',get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const base=FIREBASE.host||'https://firestore.googleapis.com',root=`projects/${FIREBASE.projectId}/databases/(default)/documents`;
/* 관리자 로그인: Firebase 구글 로그인. 누가 관리자인지는 firestore.rules만 안다. 로그인해 둔 기기에서만 로그인 도구를 내려받는다 */
const ADMIN='hangul-board-admin',SDK='https://www.gstatic.com/firebasejs/13.5.1/';let user=null,kit=null,boss=false;
const auth=()=>kit??=Promise.all([import(FIREBASE.sdk||SDK+'firebase-app.js'),import(FIREBASE.sdk||SDK+'firebase-auth.js')]).then(([a,b])=>({...b,at:b.getAuth(a.initializeApp({apiKey:FIREBASE.apiKey,projectId:FIREBASE.projectId,authDomain:FIREBASE.projectId+'.firebaseapp.com'}))})).catch(e=>{kit=null;throw e});
const req=async(path,body)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(`${base}/v1/${root}${path}?key=${encodeURIComponent(FIREBASE.apiKey)}`,{method:body?'POST':'GET',signal:c.signal,headers:user?{Authorization:'Bearer '+await user.getIdToken()}:{},body:body&&JSON.stringify(body)});if(!r.ok)throw Object.assign(Error(r.status),{status:r.status});return await r.json()}finally{clearTimeout(t)}};
const call=(m,body)=>req(':'+m,body),none=p=>req(p).catch(e=>{if(e.status==404)return{};throw e});
const isAdmin=()=>none('/admin/me').then(()=>true,e=>{if(e.status==403)return false;throw e});
const locked=async()=>!!(await none('/board/state')).fields?.lock?.booleanValue;
const setLock=v=>call('commit',{writes:[{update:{name:`${root}/board/state`,fields:{lock:{booleanValue:v}}}}]});
const drop=ids=>call('commit',{writes:ids.map(i=>({delete:`${root}/posts/${i}`}))});
const str=f=>typeof f?.stringValue=='string'?f.stringValue:'';
const BAD=/씨발|ㅅㅂ|병신|ㅂㅅ|개새끼|좆|지랄|fuck/i,PRIV=/01\d[-. ]?\d{3,4}[-. ]?\d{4}|\S+@\S+\.\S+/;
const read=async()=>(await call('runQuery',{structuredQuery:{from:[{collectionId:'posts'}],orderBy:[{field:{fieldPath:'t'},direction:'DESCENDING'}],limit:300}})).filter(r=>r.document).map(({document:d})=>({id:d.name.split('/').pop(),x:str(d.fields.x),n:str(d.fields.n),re:str(d.fields.re),t:Date.parse(d.fields.t?.timestampValue)||0})).filter(m=>boss||!BAD.test(m.x+m.n)&&!PRIV.test(m.x+' '+m.n));
const write=(id,m)=>call('commit',{writes:[{update:{name:`${root}/posts/${id}`,fields:{x:{stringValue:m.x},n:{stringValue:m.n},re:{stringValue:m.re}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]});
const keys=()=>{try{return JSON.parse(get(KEYS))||{}}catch{return{}}};
const make=async()=>{const hex=a=>[...new Uint8Array(a)].map(b=>b.toString(16).padStart(2,'0')).join(''),k=hex(crypto.getRandomValues(new Uint8Array(16)));return{k,id:hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)))}};
const wipe=(id,k)=>call('commit',{writes:[{update:{name:`${root}/posts/${id}`,fields:{x:{stringValue:''},n:{stringValue:''},k:{stringValue:k}}},updateMask:{fieldPaths:['x','n','k']},currentDocument:{exists:true}}]});
const when=t=>{const s=(Date.now()-t)/1000;if(s<60)return'방금';if(s<3600)return`${s/60|0}분 전`;if(s<86400)return`${s/3600|0}시간 전`;const d=new Date(t);return`${d.getMonth()+1}월 ${d.getDate()}일`};

export function setup({dialog:d,button,badge,moved,icon,say,SFX,hush}){
  if(!FIREBASE.projectId){if(moved)moved.hidden=false;return}button.hidden=false;
  let posts=[],draft='',nick=get('hangul-board-nick'),last=0,timer=0;
  const mine=()=>get(MINE).split(','),count=()=>{const n=posts.filter(m=>m.x&&m.t>(+get(SEEN)||0)&&!mine().includes(m.id)).length;badge.hidden=!n;badge.textContent=n>99?'99+':n};
  const btn=(c,t,f)=>{const b=el('button',c,t);b.type='button';b.onclick=()=>{SFX.tap();f(b)};return b};
  function open(){let re=null,busy=false,drawn='';
    const top=el('div','top'),x=el('textarea'),n=el('input'),st=el('p','state'),to=el('p','to'),who=el('span'),post=el('div','post'),box=el('div','list');
    st.setAttribute('role','status');x.id='boardText';n.id='boardNick';x.maxLength=MAX;x.rows=2;x.value=draft;n.maxLength=12;n.placeholder='별명';n.setAttribute('aria-label','별명');n.value=nick;
    const target=m=>{re=m;to.hidden=!m;who.textContent=m?`${m.n||'별명 없음'}에게 답글`:'';x.placeholder=m?'답글을 적어 주세요':'게임에 바라는 점을 적어 주세요';x.setAttribute('aria-label',x.placeholder);if(m){x.focus();to.scrollIntoView({block:'nearest'})}};
    to.append(who,btn('del','답글 그만',()=>target(null)));
    const upd=()=>{draft=x.value;nick=n.value;b.disabled=busy||x.disabled||!draft.trim()};x.oninput=()=>{st.textContent='';upd()};n.oninput=upd;
    const b=btn('btn g','올리기',async()=>{if(ear){ear.stop();return}const t=draft.trim(),k=nick.trim();if(busy||!t)return;
      const no=PRIV.test(t+' '+k)?'전화번호나 이메일은 올릴 수 없어요.':BAD.test(t+k)?'고운 말로 바꿔 적어 주세요.':Date.now()-last<GAP?'조금만 쉬었다가 올려 주세요.':'';if(no){SFX.no();st.textContent=no;return}
      busy=true;x.disabled=n.disabled=true;st.textContent='올리는 중이에요.';upd();const m={x:t,n:k,re:re?.id||''};let ok=0,id;
      try{const key=await make();id=key.id;put(KEYS,JSON.stringify({...keys(),[id]:key.k}));await write(id,m);ok=1}catch{}
      busy=false;x.disabled=n.disabled=false;if(ok!=1)locked().then(v=>{lock=v;bar();shut();if(v&&!boss)st.textContent='지금은 글쓰기를 잠가 두었어요.'},()=>{});
      if(ok){last=Date.now();put('hangul-board-nick',k);put(MINE,[...mine(),id].slice(-50).join());posts.unshift({...m,id,t:last});x.value='';target(null);st.textContent='올렸어요!';SFX.yay();say('글을 올렸어! 고마워!',0);list()}
      else{SFX.no();st.textContent='올리지 못했어요. 글은 그대로 있으니 인터넷을 확인하고 다시 눌러 주세요.'}upd()});
    /* 말로 쓰기: 브라우저의 음성 인식. 없는 브라우저에서는 단추를 감춘다 */
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let ear=null;
    const mic=btn('btn o','말로 쓰기',()=>{if(ear){ear.stop();return}quiet();hush();const was=x.value.trim(),r=ear=new SR();r.lang='ko-KR';r.interimResults=true;r.continuous=false;let bad='';
      const end=()=>{if(ear!=r)return;ear=null;mic.textContent='말로 쓰기';mic.classList.remove('on');x.readOnly=false;st.textContent=bad||(x.value.trim()!=was?'다 적었어요. 맞는지 보고 올리기를 눌러 주세요.':'잘 못 들었어요. 다시 눌러 주세요.');upd()};
      r.onresult=e=>{if(ear!=r)return;x.value=[was,[...e.results].map(q=>q[0].transcript).join('').trim()].filter(Boolean).join(' ').slice(0,MAX);x.scrollTop=x.scrollHeight;upd()};
      r.onerror=e=>{bad={'not-allowed':'마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용해 주세요.','service-not-allowed':'마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용해 주세요.','audio-capture':'마이크를 찾지 못했어요.',network:'인터넷을 확인하고 다시 눌러 주세요.'}[e.error]||''};
      r.onend=end;mic.textContent='멈추기';mic.classList.add('on');x.readOnly=true;st.textContent='듣고 있어요. 말해 주세요!';try{r.start()}catch{end()}});
    mic.hidden=!SR;d.addEventListener('close',()=>{const r=ear;ear=null;r?.abort()},{once:true});
    /* 되돌릴 수 없는 일은 두 번 눌러야 한다 */
    const twice=(t,ask,go,fail)=>{let sure=0;const off=b=>{sure=0;b.disabled=false;b.textContent=t;b.classList.remove('sure')};return btn('del',t,async b=>{if(!sure){sure=1;b.textContent=ask;b.classList.add('sure');setTimeout(()=>b.disabled||off(b),4000);return}
      b.disabled=true;b.textContent='잠시만요';try{await go();off(b)}catch{SFX.no();st.textContent=fail;off(b)}})};
    /* 관리자 줄: 로그인, 글쓰기 잠그기, 로그아웃 */
    const foot=el('div','foot');let lock=false;
    const shut=()=>{x.disabled=n.disabled=mic.disabled=lock&&!boss;if(lock&&!boss)x.placeholder='지금은 글쓰기를 잠가 두었어요';upd()};
    const bar=()=>{foot.replaceChildren(...boss?[el('span','','관리자로 보는 중'),btn('del',lock?'글쓰기 열기':'글쓰기 잠그기',async b=>{b.disabled=true;try{await setLock(!lock);lock=!lock;st.textContent=lock?'이제 다른 사람은 글을 못 써요.':'이제 누구나 글을 쓸 수 있어요.'}catch{SFX.no();st.textContent='바꾸지 못했어요. 다시 눌러 주세요.'}bar()}),btn('del','로그아웃',async()=>{put(ADMIN,'');boss=false;user=null;st.textContent='로그아웃했어요.';bar();shut();try{const k=await auth();await k.signOut(k.at)}catch{}pull(1)})]
      :[btn('del','관리자',async b=>{b.disabled=true;b.textContent='잠시만요';try{const k=await auth();foot.replaceChildren(btn('del','구글 계정으로 로그인',async()=>{try{const g=new k.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});await enter((await k.signInWithPopup(k.at,g)).user)}catch(e){if(!/popup-closed|cancelled/.test(e.code||'')){SFX.no();st.textContent='로그인하지 못했어요. 다시 눌러 주세요.'}}}))}catch{SFX.no();st.textContent='인터넷을 확인하고 다시 눌러 주세요.';bar()}})])};
    const enter=async u=>{user=u;if(await isAdmin()){boss=true;put(ADMIN,'1');st.textContent='관리자로 들어왔어요.'}else{user=null;put(ADMIN,'');const k=await auth();await k.signOut(k.at);SFX.no();st.textContent='관리자 계정이 아니에요.'}bar();shut();pull(1)};
    /* 댓글 읽어 주기: 긴 글은 문장마다 끊어 읽는다(한 번에 길게 읽으면 중간에 끊기는 브라우저가 있다) */
    let reading=null;const quiet=()=>{reading?.classList.remove('on');reading=null};
    const read1=async(b,m)=>{if(ear)return;if(reading==b){quiet();hush();return}quiet();hush();reading=b;b.classList.add('on');for(const t of m.x.match(/[^.!?\n]{1,80}[.!?\n]*|[.!?\n]+/g)||[])if(/[\p{L}\p{N}]/u.test(t)&&!await say(t.trim(),0))break;if(reading==b)quiet()};
    const item=(m,r)=>{const e=el('article',m==r?'':'re'),h=el('div','h');h.append(el('b','',m.n||'별명 없음'),el('span','',when(m.t)),...(m.x?[btn('del','답글',()=>target({...m,id:r.id}))]:[]));if(!m.x){h.firstChild.textContent='';e.append(h,el('p','gone','지운 글이에요.'));return e}
      const k=keys()[m.id];if(k||boss)h.append(twice('지우기','정말 지울까요?',async()=>{
        if(boss){await drop([m.id]);posts=posts.filter(q=>q.id!=m.id)}else{await wipe(m.id,k);posts=posts.map(q=>q.id==m.id?{...q,x:'',n:''}:q)}
        if(re?.id==m.id)target(null);st.textContent='지웠어요.';list()},'지우지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'));
      const ic=el('img'),sp=btn('ear','',b=>read1(b,m));ic.src=icon('say');ic.alt='';sp.append(ic);sp.setAttribute('aria-label','댓글 읽어 주기');h.prepend(sp);
      e.append(h,el('p','',m.x));return e};
    const sig=()=>posts.map(m=>m.id+(m.x?'':'-')).join();
    const list=()=>{const by=new Map(posts.map(m=>[m.id,m]));/* 관리자가 지운 글에 답글이 남아 있으면 빈 자리를 세워 답글을 모아 둔다 */posts.forEach(m=>{if(m.re&&m.x&&!by.has(m.re))by.set(m.re,{id:m.re,x:'',n:'',re:'',t:m.t})});const up=m=>{let r=m,i=0;while(r.re&&by.has(r.re)&&i++<9)r=by.get(r.re);return r},kids=new Map();posts.forEach(m=>{const r=up(m);if(r!=m&&m.x)kids.set(r.id,[...kids.get(r.id)||[],m])});drawn=sig();
      const roots=[...by.values()].filter(m=>up(m)==m&&(m.x||kids.has(m.id)));box.replaceChildren(...roots.sort((p,q)=>q.t-p.t).flatMap(r=>[r,...(kids.get(r.id)||[]).sort((p,q)=>p.t-q.t)].map(m=>item(m,r))));if(!roots.length)box.append(el('p','none','아직 글이 없어요. 첫 글을 써 주세요!'))};
    /* 열어 둔 동안 20초마다 새 글을 가져온다. 바뀐 것이 없으면 다시 그리지 않는다 */
    const pull=async first=>{try{const a=await read();if(!box.isConnected||busy)return;const ids=new Set(a.map(m=>m.id));posts=[...posts.filter(m=>!ids.has(m.id)&&Date.now()-m.t<30000&&mine().includes(m.id)),...a];if(first||drawn!=sig())list();put(SEEN,Math.max(+get(SEEN)||0,...posts.map(m=>m.t)));count();if(st.dataset.net){st.textContent='';delete st.dataset.net}}catch{if(box.isConnected&&first){if(!posts.length)box.replaceChildren();st.dataset.net=1;st.textContent='글을 가져오지 못했어요. 인터넷을 확인해 주세요.'}}};
    top.append(el('h2','','개선사항 게시판'),btn('btn b','닫기',()=>d.close()));post.append(n,mic,b);d.replaceChildren(top,to,x,post,el('p','note','누구나 볼 수 있어요. 이름, 전화번호, 주소는 적지 마세요.'),st,box,foot);bar();locked().then(v=>{lock=v;bar();shut()},()=>{});
    if(get(ADMIN)&&!user)auth().then(async k=>{await k.at.authStateReady();if(k.at.currentUser)await enter(k.at.currentUser)}).catch(()=>{});
    target(null);upd();if(posts.length)list();else box.append(el('p','none','글을 가져오는 중이에요.'));
    d.showModal();d.scrollTop=0;pull(1);clearInterval(timer);timer=setInterval(()=>document.hidden||pull(),20000)}
  button.onclick=()=>{SFX.tap();if(document.querySelector('dialog[open]'))return;open();say('개선사항 게시판이야! 바라는 점을 적고 올리기를 눌러 줘. 답글도 쓸 수 있어.')};
  /* 휴대폰 글자판이 올라오며 밀린 화면을 제자리로 */
  const home=()=>setTimeout(()=>{if(!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))scrollTo(0,0)},150);d.addEventListener('focusout',home);d.addEventListener('close',()=>{clearInterval(timer);hush();home()});
  read().then(a=>{posts=a;count()},()=>{});
}
