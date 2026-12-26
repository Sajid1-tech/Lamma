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
