// 달력: 날마다 어떤 단계와 놀이를 했는지 적어 두고(S.log) 보여 준다
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const key=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
export const MODES={w:['단어 찾기','문제'],t:['따라 쓰기','글자'],m:['글자 만들기','개'],b:['씻기','번'],h:['우리 집'],s:['가게']};
/* k: f 글자 찾기(단계별 문제 수) · c 깬 단계 · 나머지는 MODES */
export function note(S,k,stage){const L=S.log||={},d=L[key()]||={};if(k=='f')(d.f||={})[stage]=(d.f[stage]||0)+1;else if(k=='c')(d.c||=[]).includes(stage)||d.c.push(stage);else d[k]=(d[k]||0)+1;
  const a=Object.keys(L);if(a.length>800)a.sort((x,y)=>new Date(x.replace(/-/g,'/'))-new Date(y.replace(/-/g,'/'))).slice(0,a.length-800).forEach(x=>delete L[x])}
export function setup({dialog:d,button,S,icon,say,SFX,stepN,END,face,hush}){let y,m,pick;
  const nm=i=>+i>=END?'모두 섞어서':stepN(+i),has=e=>e&&Object.keys(e).length>0;
  const talk=k=>{const e=S().log?.[k],[,a,b]=k.split('-');if(!has(e))return`${a}월! ${b}일! 이날은 기록이 없어.`;return`${a}월! ${b}일! ${[...Object.keys(e.f||{}).map(i=>`글자 찾기! ${nm(i)}!`),...Object.keys(MODES).filter(q=>e[q]).map(q=>MODES[q][0]+'!')].join(' ')} 참 잘했어!`};
  function draw(){const L=S().log||{},now=new Date(),t=key(now),top=el('div','top'),h=el('h2','',`${y}년 ${m}월`),nav=(s,l)=>{const b=el('button','btn b'),i=el('img');i.src=icon('back');i.alt='';if(s>0)i.style.transform='scaleX(-1)';b.setAttribute('aria-label',l);b.append(i);b.onclick=()=>{SFX.tap();m+=s;if(m<1){m=12;y--}if(m>12){m=1;y++}pick=null;draw()};b.disabled=s>0&&y*12+m>=now.getFullYear()*12+now.getMonth()+1;return b};top.append(nav(-1,'앞 달'),h,nav(1,'다음 달'));
    const g=el('div','g');[...'일월화수목금토'].forEach((c,i)=>g.append(el('span',i?'':'su',c)));const off=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate();for(let i=0;i<off;i++)g.append(el('span'));
    for(let i=1;i<=n;i++){const k=[y,m,i].join('-'),e=L[k],b=el('button',(has(e)?'y':'')+(k==t?' td':'')+((off+i)%7==1?' su':''));b.append(el('b','',i));b.setAttribute('aria-label',`${m}월 ${i}일${has(e)?' 기록 있음':''}`);b.setAttribute('aria-pressed',pick==k);if(new Date(y,m-1,i)>now)b.disabled=true;if(has(e)){const f=el('img');f.src=face();f.alt='';b.append(f);if(e.c?.length)b.append(el('u','','완료'))}b.onclick=()=>{SFX.tap();pick=k;draw();say(talk(k))};g.append(b)}
    const x=el('div','d'),e=pick&&L[pick];if(!pick)x.append(el('p','','날짜를 누르면 그날 한 것이 나와요.'));else{const[,a,b]=pick.split('-');x.append(el('h3','',`${a}월 ${b}일`));if(!has(e))x.append(el('p','','이날은 기록이 없어요.'));else{const u=el('ul');(e.c||[]).forEach(i=>u.append(el('li','c',`${nm(i)} 완료!`)));Object.entries(e.f||{}).forEach(([i,c])=>u.append(el('li','',`글자 찾기 ${nm(i)} · ${c}문제`)));for(const[q,[a,c]]of Object.entries(MODES))if(e[q])u.append(el('li','',c?`${a} · ${e[q]}${c}`:a));x.append(u)}}
    const r=el('div','row'),c=el('button','btn b','닫기');c.onclick=()=>{SFX.tap();d.close()};r.append(c);d.replaceChildren(top,g,x,r)}
  d.addEventListener('close',hush);
  button.onclick=()=>{SFX.tap();const n=new Date();y=n.getFullYear();m=n.getMonth()+1;pick=key(n);draw();d.showModal();say('달력이야! 날짜를 누르면 그날 무엇을 했는지 볼 수 있어.')}}
