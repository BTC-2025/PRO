const $=s=>document.querySelector(s), scene=$('#scene'),stage=$('main'),gate=$('#gate'),music=$('audio'),sound=$('#sound'),footer=$('footer'),mist=$('#mist');
let index=-1,busy=false,muted=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function audio(on){sound.classList.toggle('on',on);sound.setAttribute('aria-pressed',on);if(on){music.volume=.32;music.play().catch(()=>audio(false))}else music.pause()}
sound.onclick=()=>{muted=sound.classList.contains('on');audio(!muted)};
for(let i=0;i<52;i++){let b=document.createElement('b');b.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*114+'%;animation-delay:-'+Math.random()*12+'s';$('#stars').append(b)}
function preload(name){let im=new Image();im.src=name+'.webp';return im.decode().catch(()=>{})}
// Each row is one camera setup. Subsequent lines play on the same shot.
const shots=[
[2,'bg_saec_gate','S.A. Engineering College · MBA 2021–23','',50,'R|Swathine, namma college gate nyabagam irukka?','S|Eppadi marakkum? Rendu varusham inga dhaane!'],
[3,'bg_classroom_corridor','MBA · 2021–23','',42,'S|Un class endha side, Ravi?','R|Idho, un class-ku pakkathu class dhaan!','T|En classmate-oda friend moolama dhaan unna therinjikitten.'],
[3,'bg_food_street','College pakkathula','',32,'S|Food street polaama?','R|Polaam. Ellaaraiyum koopidalaam!'],
[4,'bg_rakki_theatre','Ambattur · Rakki Theatre','tickets',50,'R|Ellaarum vandhutaangala?','S|Anju perum inga dhaan irukkom. Vaa!'],
[5,'bg_mall_giftshop','Red Hills · 3 March 2024','gift',50,'S|Vaishnavi birthday-ku enna gift vaangina?','R|Nee open panni paaren!'],
[5,'bg_mall_giftshop','Vaishnavi birthday','braid',50,'S|Dei Ravi… savuri mudiya?!','R|Paathadhum sirippaale, adhukku dhaan!','S|Nalla vela, naan vera gift vaangitten!'],
[6,'bg_sivan_temple','Thamaraipakkam · 5 May 2024','',50,'R|MBA mudinju, innaikku namma rendu per mattum.','S|Mudhala Sivan kovil. Appuram padam, okay?'],
[7,'bg_cinema_hall','Mall cinema · 5 May','screen',50,'S|Enna padam paakalam?','R|Dhanush padam… Naane Varuvean!'],
[8,'dominos','Domino’s · 5 May','pizza',69,'R|Onion pizza vaangitten. Saapdu!','S|Nee mudhalla taste panni paaru.','R|Idhu nallave illa… vera vaangiralaama?'],
[9,'stall','Mall veliya · 5 May','coffee',37,'R|Karupatti coffee kudikkariya?','S|Enakku vendaam, nee kudi.'],
[10,'room','Instagram · Messages','dm',60,'T|Insta-la romba kammi per dhaan. Unna kooda unfollow pannitten.','R|Ippo thirumba follow pannitten.','S|Enna, naan dhaan message pannanuma?'],
[10,'bg_manali_story','Manali · Story reply','dm',55,'S|Enna Ravi, shirt podaama story potrukka?','T|En Manali story-ku un reply… innum nyabagam irukku.'],
[11,'desk','19 December 2026 · Birthday','alone',65,'T|Innaikku enakku 26 vayasu. Idhuvaraikkum business dhaan en focus.','T|Adhukkaaga evlo sacrifice pannirukken…','T|Aana love? Idhuvaraikkum yaar melayum vandhadhe illa.'],
[12,'desk','20 December 2026','call',70,''],
[12,'bg_thiruninravur_temple','20 December · Phone call','',50,'S|Enna panra? Saaptiya?','R|Nee enga irukka?','S|Naan Thiruninravur kovil-la irukken.','S|Appavum thambiyum irumudi vaangi Sabarimala poraanga.','S|Nee indha ooru dhaane? Unnaala vara mudiyuma… variya?','R|Seri, varen.'],
[13,'street','Thiruninravur · Kovil vaasal','',65,'S|Nee Vellore polaya?','S|Enna, ivlo height-ah valandhutta?','R|Naan indha height-la dhaan irukken!','R|Nethu enakku birthday.','S|Aiyyo, sorry! Enakku theriyaadhu. Romba guilt-ah irukku.'],
[13,'bg_thiruninravur_temple','Kovil vaasal','',53,'S|Vaa, appa, amma, thambi ellaarum inga dhaan irukkaanga.','R|Seri, vaa. Pesittu varalaam.'],
[14,'road','Thiruninravur','',61,'S|Vaa, road cross pannalaam.'],
[14,'hero_hand_hold','Thiruninravur','hold',50,'T|Nee en kaiya pidicha.','T|Andha oru second-la enakku enna aachunnu solla theriyala.'],
[15,'ps4','Perambur Srinivasa · PS4','drinks',50,'R|Enakku coffee. Unakku?','S|Watermelon juice.','S|Kelambalaama? Un birthday theriyama pochu… innum guilt-ah irukku.','T|Appuram rendu perum avanga avanga vazhiya poittom.'],
[16,'room','20 December · Andha rathiri','dm',75,'S|Thanks for coming, Ravi.','S|Innum enakku guilt-ah irukku…','T|Adhukku apram oru thadava trip pathi pesinom. Avlodhaan.'],
[17,'lake','20 December 2026','',68,'T|Namma pesuradhu ninnuduchu. Aana andha nimisham thirumba thirumba nyabagam vandhuchu.','R|26 vayasula, mudhal muraiya…','R|Swathine, en first love nee dhaan.'],
[18,'lake','Balaji & Swathine','',63,'R|Business-kaaga evlo risk venumnaalum eduppen.','R|Ippo unakkaagavum evlo risk venumnaalum eduppen.'],
[18,'hero_hand_hold','Andha oru nimisham','hold',50,'T|Annaikku road cross panna en kaiya pidicha…','T|Phone-la nee enna ketta, “Variya?”'],
[18,'lake','Balaji & Swathine','end',68,'R|Ippo naan kekkuren…','Swathine,|life long en kooda variya?']
];
const beats=shots.flatMap(([n,bg,where,cast,x,...lines],shot)=>lines.map((line,k)=>({n,bg,where,cast,x,line,k,shot})));
let old=null,lockUntil=0;
const query=new URLSearchParams(location.search), startAt=query.has('dec20')?12:Number(query.get('scene')),preview=beats.some(b=>b.n===startAt);
const isPair=a=>a.includes(',')||a==='r';
const props=['gift','braid','pizza','coffee','drinks'];
function warm(i){
 for(let a of beats.slice(i,i+4)) [a.bg,...portraits(a),...(isPair(a.cast)||props.includes(a.cast)?a.cast.split(','):[])].forEach(preload)
}
warm(0);
function art(a){
 const c=a.cast;
 if(isPair(c))return '<div class="cast '+(c==='r'?'solo':'')+'">'+c.split(',').map((p,j)=>'<div class="player"><img src="'+p+'.webp" alt="'+(j?'Swathine':'Balaji Ravi')+'"></div>').join('')+'</div>';
 if(props.includes(c))return '<img class="prop '+c+'" src="'+c+'.webp" alt="'+c+'">';
 if(c==='screen')return '<div class="movie">Naane Varuvean</div>';
 if(c==='call')return '<div class="handset"><div class="caller"><div class="avatar"></div>Swathine<small>Incoming call</small><button aria-label="Answer call">☎</button></div></div>';
 if(c==='tickets')return '<div class="tickets">'+Array.from({length:5},(_,j)=>'<i style="--i:'+(j-2)+'">RAKKI<b>0'+(j+1)+'</b>ADMIT ONE</i>').join('')+'</div>';
 return '';
}
function portraits(a){
 if(a.cast==='call'||a.cast==='hold')return [];
 return [a.n===4?'blue':'r',a.cast==='alone'?null:a.n<=3?'suit':a.n<=5?'navy':a.n<=10?'pink':'s'].filter(Boolean)
}
function speak(t,a){
 const panel=t.querySelector('.words'),[who,line]=a.line.split('|');
 const names=portraits(a);
 if(!names.length)return;
 const end=who==='Swathine,',left=who!=='S',thought=who==='T';
 t.classList.add('comic');
 t.dataset.voice=left?'r':'s';
 t.dataset.mode=a.cast;
 t.classList.toggle('promise',end);
 if(!t.querySelector('.duo')){
 const faces=names.map((name,i)=>'<div class="person '+(i?'girl':'boy')+'"><img class="pic-'+name+'" src="'+name+'.webp" alt="'+(i?'Swathine':'Balaji Ravi')+'"></div>').join('');
 t.querySelector('.shade').insertAdjacentHTML('afterend','<div class="duo">'+faces+'</div>');
 }
 if(end)return;
 const prev=shots[a.shot][4+a.k],echo=a.k>0&&prev.startsWith(left?'S|':'R|')&&!thought;
 function balloon(side,words,faded){
 return '<div class="balloon '+side+(faded?' echo':'')+(thought?' thought':'')+'"><b>'+(side==='him'?'Ravi':'Swathine')+(thought?' · Manasula':a.cast==='dm'?' · DM':'')+'</b>'+words+'</div>'
 }
 panel.innerHTML=(echo?balloon(left?'her':'him',prev.slice(2),true):'')+balloon(left?'him':'her',line,false);
}
function paint(a){
 let same=old?.bg===a.bg;
 if(!same||old.cast==='call'||a.cast==='call'||old.n!==a.n){
 const prev=scene.lastElementChild;
 if(old&&prev){prev.classList.add('past');setTimeout(()=>prev.remove(),740)}
 if(!old){scene.replaceChildren();scene.className='film'}
 scene.insertAdjacentHTML('beforeend','<div class="take" data-id="'+a.bg+'"><div class="view"><div class="bg" style="background-image:url('+a.bg+'.webp);background-position:'+a.x+'% 50%"></div><div class="art">'+art(a)+'</div></div><div class="shade"></div><div class="words"></div></div>');
 }else if(a.cast!==old.cast)scene.lastElementChild.querySelector('.art').innerHTML=art(a);
 const t=scene.lastElementChild;
 t.classList.toggle('table',props.includes(a.cast));
 t.querySelector('.view').style.transform='scale('+(1+Math.min(a.k*.032,.12))+')';
 const [p,q]=a.line.split('|'),final=a.cast==='end',dm=a.cast==='dm'&&q;
 let html=final&&q?'<div class="ask">'+p+'<em>'+q+'</em></div>':dm?'<div class="bubble"><small>Swathine</small>'+q+'</div>':a.line?'<div class="sub '+(a.cast==='hold'&&!a.k?'pause':'')+'">'+(q?'<small>'+(p==='S'?'Swathine':'Ravi')+'</small>':'')+(q||p)+'</div>':'';
 t.querySelector('.words').innerHTML=html; speak(t,a);
 $('.brand').textContent=a.where||'Then & Now';
 $('#stars').style.opacity=a.bg==='lake'||a.bg==='bg_cinema_hall'?1:0;
 music.volume=a.cast==='hold'?0:a.n>=17?.38:.22;
 if(a.cast==='call'){
 const phone=t.querySelector('.handset');
 import('../film/phone.js').then(m=>m.mount(phone)).catch(()=>phone.classList.add('fallback'));
 }
 if(a.n===11)import('../film/phone.js').catch(()=>{});
 
 if(a.cast==='hold'&&!a.k&&!reduce) lockUntil=performance.now()+1650;
 old=a;
}
async function advance(dir=1){
 if(busy||dir>0&&performance.now()<lockUntil)return;
 let i=index+dir; if(index<0&&preview)i=beats.findIndex(a=>a.n===startAt);
 if(i<0||i>=beats.length){location.assign(location.pathname);return}
 busy=true; if(preview&&index>=0&&!muted&&music.paused)audio(true);
 try{
 const a=beats[i]; if(index<0){$('#begin').hidden=true;if(!muted&&!preview)audio(true);
 if(!reduce&&!preview){scene.animate([{transform:'none'},{transform:'scale(1.55) translateY(-14%)'}],{duration:800});await mist.animate([{opacity:0},{opacity:1}],{duration:760,easing:'ease-in'}).finished;mist.animate([{opacity:1},{opacity:0}],{duration:1000,easing:'ease-in'})}}
 paint(a);index=i;footer.hidden=false;
 $('#count').textContent=String(a.n).padStart(2,'0')+' / 18';
 $('#next span').textContent=i===beats.length-1?'Replay':a.cast==='gift'&&a.k===1?'Open gift':a.cast==='call'?'Answer':'Next';
 $('#progress').style.width=((i+1)/beats.length*100)+'%';
 warm(i+1);
 }finally{setTimeout(()=>busy=false,reduce?0:180)}
}
if(preview)advance();
stage.onclick=()=>advance();$('#next').onclick=()=>advance();$('#back').onclick=()=>advance(-1);
onkeydown=e=>{if(e.repeat)return;if(e.key==='ArrowRight'||(['Enter',' '].includes(e.key)&&e.target.tagName!=='BUTTON'))advance();if(e.key==='ArrowLeft'&&index>=0)advance(-1)}
