(function(){
const DATA=[
'🧴 قنينة ماء,🥤 كوب بلاستيك,🛍️ كيس نايلون,🧴 قنينة شامبو,🧃 قنينة لبن بلاستيك,🪥 فرشة أسنان,🪣 سطل بلاستيك,🧽 علبة سائل الجلي,🍶 قنينة زيت بلاستيك,🥛 سطل لبن فارغ,🪮 مشط بلاستيك,🧸 لعبة بلاستيك مكسورة,🖊️ قلم بلاستيك فارغ,🥡 ماعون سفري بلاستيك,🧺 سلة بلاستيك مكسورة,🪑 كرسي بلاستيك مكسور,🧼 علبة صابون سائل,💊 غطاء قنينة بلاستيك',
'🥫 علبة فاصولياء,🥤 علبة مشروب غازي,🥄 ملعقة حديد,🔑 مفتاح قديم,🐟 علبة تونة,🍅 علبة معجون طماطة,🍳 طاوة قديمة,🫖 قوري معدن,📎 مشبك ورق حديد,🔩 برغي,⛓️ سلسلة حديد,🪛 مفك مكسور,🔨 رأس چاكوج,🍴 شوكة قديمة,🔒 قفل خربان,🪙 غطاء قنينة معدني,📌 مسامير,🥘 قدر ألمنيوم قديم',
'📰 جريدة,📦 صندوق كرتون,📒 دفتر قديم,📚 كتاب ممزق,✉️ ظرف رسالة,📄 ورقة امتحان,🗞️ مجلة قديمة,📅 تقويم السنة الماضية,🛒 كيس ورقي,🥚 طبقة بيض كرتون,👟 كارتونة حذاء,🧻 لفّة كرتون فارغة,🎫 تذكرة قديمة,🗺️ خارطة ورقية,🎨 ورقة رسم,🧾 قائمة حساب ورقية,📁 ملف ورق,🎁 ورق هدايا عادي',
'🍌 قشر موز,🍞 خبز يابس,🍉 قشر رقي,🍎 لبّ تفاحة,🍊 قشر برتقال,🥒 قشر خيار,🥔 قشر بطاطا,🍅 طماطة تالفة,🧅 قشر بصل,🥚 قشر بيض,🍚 بقايا تمن,🍆 قشر باذنجان,🌴 نوى تمر,🍋 ليمونة معصورة,🥬 ورق خس ذابل,🍈 قشر بطيخ,🥕 رأس جزرة,🫖 تفل الشاي'
].flatMap((g,k)=>g.split(',').map(s=>{const i=s.indexOf(' ');return[s.slice(0,i),s.slice(i+1),k]}));
const PRIZES=['🌟 نجمة الفرز','🏅 وسام الهمّة','🌴 سعفة ذهبية','🚀 صاروخ النظافة','🦸 بطل الحي','💎 جوهرة البيئة','👑 ملك الفرز','🏆 كأس لَمّة'];
function keep(){try{localStorage.setItem('lamma2',JSON.stringify(S))}catch(e){}}
function mix(){return[...DATA].sort(()=>Math.random()-.5)}
newGame=function(){G={q:mix(),score:0,streak:0,msg:'يلّا نفرز! اللعبة ما تخلص',busy:0,fx:'drop',win:0}};
game=function(){
 if(!G)newGame();
 const total=S.total||0;
 if(G.win){const n=total/10-1;
  el('div','🎉✨🎊','item drop');el('h2',PRIZES[n%PRIZES.length]);
  el('p','عفية! صار عندك '+total+' جواب صحيح','say');
  btn('أكمل اللعب',()=>{G.win=0;G.fx='drop';draw()},'go');return}
 if(!G.q.length)G.q=mix();
 const it=G.q[0];
 el('div','المستوى '+(Math.floor(total/10)+1)+'، النقاط '+G.score+(G.streak>1?' 🔥'+G.streak:''),'box');
 el('div','🟢'.repeat(total%10)+'⚪'.repeat(10-total%10));
 const x=el('div',it[0],'item '+G.fx);el('h2',it[1]);
 const m=el('p',G.msg,'say');m.setAttribute('role','status');
 const grid=el('div','','bins');
 BINS.forEach((bin,k)=>{const t=btn(bin[0],()=>{
  if(G.busy)return;
  if(k==it[2]){G.busy=1;G.streak++;G.score+=10+(G.streak>2?5:0);S.total=(S.total||0)+1;S.best=Math.max(S.best||0,G.score);keep();
   x.className='item fly';m.textContent=['صحيح! 👏','عفية عليك! 🌟','هِمّة فرحانة! 🌴','ممتاز! 💪'][S.total%4];
   const g=G;setTimeout(()=>{if(G!=g)return;g.q.shift();g.busy=0;g.fx='drop';g.msg='وهذا وين نخليه؟';g.win=S.total%10==0;if(tab=='game')draw()},700)}
  else{G.streak=0;G.score=Math.max(0,G.score-2);G.msg=m.textContent='قريب! فكّر من شنو مصنوع';x.className='item';void x.offsetWidth;x.className='item shake'}
 },'',grid);t.style.background=bin[1];t.style.borderColor=bin[1];t.style.color='#fff'});
 el('div','مجموع الصحيح: '+total+'، أفضل نتيجة: '+(S.best||0),'box');
};
G=null;
})();
