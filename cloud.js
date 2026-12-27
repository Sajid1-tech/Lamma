import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import {getAuth,signInAnonymously,signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import {getFirestore,collection,doc,setDoc,updateDoc,deleteDoc,query,where,onSnapshot,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';

const cfg={apiKey:"AIzaSyCxtLldLd9jmJnhcq7uPfDf4mYu7Auk5AE",authDomain:"lamma0.firebaseapp.com",projectId:"lamma0",storageBucket:"lamma0.firebasestorage.app",messagingSenderId:"106235424881",appId:"1:106235424881:web:bf18318ccbee1741776bd0"};
const TEACHER='73FhPYlacBVTWbir6eISLWSfgtg2';
/* نسختان منفصلتان: دخول المعلّم لا يمسح حساب العائلة على نفس الموبايل */
const fApp=initializeApp(cfg), tApp=initializeApp(cfg,'teacher');
const fAuth=getAuth(fApp), fdb=getFirestore(fApp), tAuth=getAuth(tApp), tdb=getFirestore(tApp);
let me=null, mode='', wait=[], stop=null, err='';
const weights={}, original=window.draw, localSave=window.save;
const keep=()=>{try{localStorage.setItem('lamma2',JSON.stringify(S))}catch(e){}};
const fail=()=>{alert('ما وصل الطلب. تأكد من الإنترنت وحاول مرة ثانية')};

function upload(){
  if(!me)return;
  S.bags.filter(b=>!b.id&&!b.ok).forEach(b=>{
    const ref=doc(collection(fdb,'bags'));b.id=ref.id;
    setDoc(ref,{uid:me,fam:S.fam,member:S.m[b.who].n,type:b.t.includes('🧴')?'plastic':'metal',ok:false,at:serverTimestamp()}).catch(fail);
  });
  keep();
}
window.save=()=>{upload();localSave()};

onAuthStateChanged(fAuth,u=>{
  if(!u){signInAnonymously(fAuth).catch(fail);return}
  me=u.uid;upload();
  onSnapshot(query(collection(fdb,'bags'),where('uid','==',me)),snap=>{
    const before=S.bags.filter(b=>b.ok).length;
    S.bags=snap.docs.map(d=>{const x=d.data();return{id:d.id,t:x.type=='plastic'?'🧴 كيس قناني بلاستيك':'🥫 كيس علب معدنية',who:Math.max(0,S.m.findIndex(m=>m.n==x.member)),ok:x.ok?1:0,kg:x.kg,at:x.at?x.at.toMillis():Date.now()}});
    if(S.bags.filter(b=>b.ok).length>before)say='وصل الكيس، وكبرتُ بهمّتكم!';
    keep();
    if(!mode&&(tab=='home'||tab=='fam'))draw();
  });
});

onAuthStateChanged(tAuth,u=>{
  if(stop){stop();stop=null}
  if(!u||u.uid!=TEACHER){if(mode=='teacher')mode='';draw();return}
  mode='teacher';
  stop=onSnapshot(query(collection(tdb,'bags'),where('ok','==',false)),s=>{wait=s.docs.map(d=>({id:d.id,...d.data()}));draw()},fail);
  draw();
});

function login(){
  el('h2','دخول المعلّم');
  const m=input('الإيميل'),p=input('كلمة السر');
  m.maxLength=60;m.type='email';p.maxLength=60;p.type='password';
  el('p',err);
  btn('دخول',()=>signInWithEmailAndPassword(tAuth,m.value.trim(),p.value).then(()=>{err=''}).catch(()=>{err='الإيميل أو كلمة السر غير صحيحة';draw()}),'go');
  btn('رجوع',()=>{mode='';err='';tab='home';draw()});
}
function teacher(){
  el('h2','أكياس بانتظار التأكيد: '+wait.length);
  wait.forEach(b=>{
    const d=el('div','','box');
    el('div',(b.type=='plastic'?'🧴 قناني بلاستيك':'🥫 علب معدنية')+'، '+b.member+' من '+b.fam,'',d);
    const w=input('الوزن بالكيلو',d);w.type='number';w.value=weights[b.id]||'';w.oninput=()=>{weights[b.id]=w.value};
    btn('أكّد الاستلام',()=>{const k=+w.value;if(k>0&&k<=20)updateDoc(doc(tdb,'bags',b.id),{ok:true,kg:k}).catch(fail);else{w.value='';w.placeholder='اكتب وزناً من 0 إلى 20'}},'go',d);
    btn('ارفض الكيس',()=>deleteDoc(doc(tdb,'bags',b.id)).catch(fail),'',d);
  });
  btn('خروج المعلّم',()=>{mode='';tab='home';signOut(tAuth)});
}
window.draw=()=>{
  if(mode){app.replaceChildren();el('h1','🌴 لَمّة');mode=='teacher'?teacher():login();return}
  original();
  const ready=S.fam&&S.started;
  if(ready&&tab=='check'){while(app.children.length>2)app.lastChild.remove();el('p','المعلّم يؤكد الأكياس من حسابه','say')}
  if(!ready||tab=='check')btn('دخول المعلّم',()=>{mode='login';draw()});
};
draw();

/* زر تثبيت التطبيق */
if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone){
  let ask=null;
  const b=document.createElement('button');
  b.textContent='📲 ثبّت التطبيق';b.className='go';
  b.style.cssText='display:block;width:calc(100% - 32px);max-width:408px;margin:8px auto 16px';
  b.onclick=async()=>{
    if(ask){ask.prompt();await ask.userChoice;ask=null;return}
    alert(/iphone|ipad/i.test(navigator.userAgent)?'افتح الرابط في Safari، اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»':'افتح قائمة المتصفح ⋮ ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»');
  };
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
  addEventListener('appinstalled',()=>b.remove());
  document.body.append(b);
}

/* أصوات لمّة */
;(function () {
  let ac;

  function play(notes, type = 'sine', step = 0.12) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      notes.forEach((f, i) => {
        const t = ac.currentTime + i * step;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.2, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + step * 1.8);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + step * 2);
      });
    } catch (e) {}
  }

  const tap     = () => play([500], 'sine', 0.05);
  const palm    = () => play([660, 880, 990, 1320], 'triangle', 0.09);
  const correct = () => play([660, 990]);
  const wrong   = () => play([260, 200], 'triangle', 0.15);
  const bag     = () => play([440, 554, 659]);
  const win     = () => play([523, 659, 784, 1047, 784, 1047], 'triangle');

  document.addEventListener('click', e => {
    if (e.target.closest('.palm')) return palm();
    const b = e.target.closest('button');
    if (!b) return;

    if (b.closest('.bins')) {
      const item = document.querySelector('.item');
      if (item && item.classList.contains('fly')) {
        correct();
        setTimeout(() => {
          const won = [...document.querySelectorAll('button')]
            .some(x => x.textContent === 'أكمل اللعب');
          if (won) win();
        }, 850);
      } else if (item && item.classList.contains('shake')) wrong();
      return;
    }

    const t = b.textContent;
    if (t.startsWith('🧴 كيس') || t.startsWith('🥫 كيس')) return bag();
    if (t === 'أكّد الاستلام') {
      const w = b.parentElement.querySelector('input');
      const k = w ? +w.value : 0;
      return k > 0 && k <= 20 ? win() : wrong();
    }
    tap();
  });
})();

/* منع تحديد النص عند اللمس */
const css = document.createElement('style');
css.textContent = `
  body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
  input{-webkit-user-select:text;user-select:text}
`;
document.head.append(css);
/* العوائل المسجلة */
let fams=[], stopF=null, sent='';
function register(){
  const u=fAuth.currentUser;
  if(!u||!S.fam||!S.started)return;
  const key=u.uid+S.fam+'|'+S.m.length;
  if(key==sent)return;
  sent=key;
  setDoc(doc(fdb,'families',u.uid),{fam:S.fam,members:S.m.length,at:serverTimestamp()}).catch(()=>{sent=''});
}
setInterval(register,3000);

onAuthStateChanged(tAuth,u=>{
  if(stopF){stopF();stopF=null}
  fams=[];
  if(u&&u.uid==TEACHER)stopF=onSnapshot(collection(tdb,'families'),s=>{fams=s.docs.map(d=>d.data());if(mode=='teacher')draw()},()=>{});
});

const drawBase=window.draw;
window.draw=()=>{
  drawBase();
  if(mode=='teacher'){
    el('h2','العوائل المسجلة: '+fams.length);
    fams.forEach(f=>el('div','عائلة '+f.fam+'، الأفراد: '+f.members,'box'));
  }else if(!mode&&!(S.fam&&S.started)){
    el('p','اسم العائلة وعدد أفرادها يظهران للمعلّم');
  }
};
draw();
/* إظهار وحدة الوزن */
document.addEventListener('input',e=>{
  const i=e.target;
  if(mode!='teacher'||i.type!='number')return;
  let n=i.nextElementSibling;
  if(!n||n.className!='unit'){n=document.createElement('div');n.className='unit';i.after(n)}
  n.textContent=i.value?i.value+' كغم':'';
});
/* مجموع الوزن للعائلة */
const drawKg=window.draw;
window.draw=()=>{
  drawKg();
  if(mode||!(S.fam&&S.started)||(tab!='home'&&tab!='fam'))return;
  const t=S.bags.filter(b=>b.ok).reduce((s,b)=>s+(+b.kg||0),0);
  if(t)el('p','جمعتم '+Math.round(t*10)/10+' كغم 💪','say');
};
draw();
