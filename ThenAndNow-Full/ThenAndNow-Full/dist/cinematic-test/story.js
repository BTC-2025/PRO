const $=s=>document.querySelector(s), scene=$('#scene'),stage=$('main'),gate=$('#gate'),music=$('audio'),sound=$('#sound'),footer=$('footer'),mist=$('#mist');
let index=-1,busy=false,muted=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function audio(on){sound.classList.toggle('on',on);sound.setAttribute('aria-pressed',on);if(on){music.volume=.32;music.play().catch(()=>audio(false))}else music.pause()}
sound.onclick=()=>{muted=sound.classList.contains('on');audio(!muted)};
for(let i=0;i<52;i++){let b=document.createElement('b');b.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*114+'%;animation-delay:-'+Math.random()*12+'s';$('#stars').append(b)}
function preload(name){let im=new Image();im.src=name+'.webp';return im.decode().catch(()=>{})}
// Each row is one camera setup. Subsequent lines play on the same shot.
const shots=[
[2,'bg_saec_gate','S.A. Engineering College · 2021–23','',50,'MBA rendu varusham. Namma kadhai inga dhaan aarambichadhu.'],
[3,'bg_classroom_corridor','MBA · 2021–23','r,suit',42,'En class inga. Un class pakkathula.','En classmate-oda friend moolama dhaan unna theriyum.'],
[3,'bg_food_street','College pakkathula','',32,'Class mudinju food street ponaa, eppavum friends kooda dhaan.'],
[4,'bg_rakki_theatre','Ambattur · Rakki Theatre','tickets',50,'Andha naal padathukku namma anju perum ponom, nyabagam irukka?'],
[5,'bg_mall_giftshop','Red Hills · 3 March 2024','gift',50,'Vaishnavi birthday-ku rendu perum gift vaanga ponom. Naan enna vaanginen theriyuma?'],
[5,'bg_mall_giftshop','Vaishnavi birthday','braid',50,'R|Savuri mudi!','Nee vera gift vaangina. Naan sirikka vaikkanumnu adha vaanginen.'],
[6,'bg_sivan_temple','Thamaraipakkam · 5 May 2024','purple,pink',50,'MBA mudinju, annaikku namma rendu per mattum Sivan kovilukku ponom.'],
[7,'bg_cinema_hall','Mall cinema · 5 May','screen',50,'Kovil mudichittu straight-ah padathukku. Indha vaati rendu ticket dhaan.'],
[8,'dominos','Domino’s · 5 May','pizza',69,'Naan dhaan onion pizza vaanginen. Oru bite saaptuttu…','R|Idhu nallave illa… vera vaangiralaama?'],
[9,'stall','Mall veliya · 5 May','coffee',37,'Veliya vandhu naan mattum karupatti coffee kudichen. Nee edhuvum vaangala.'],
[10,'room','Instagram','dm',60,'Insta-la romba kammi per dhaan. Unnaiyum unfollow pannittu, message pannitu thirumba follow pannen.','S|Enna, naan dhaan message pannanuma?'],
[10,'bg_manali_story','Manali · Story reply','dm',55,'Manali-la shirt illaama naan potta story-ku un reply…','S|Enna, shirt podala?'],
[11,'desk','19 December 2026','',65,'Innaikku en birthday. Idhuvaraikkum en focus full-ah business dhaan.','Adhukkaaga evlo sacrifice pannirukkennu unakke theriyum.','26 vayasu aachu. Adhuvaraikkum yaaraiyum love pannadhe illa.'],
[12,'desk','20 December 2026','call',70,''],
[12,'bg_thiruninravur_temple','20 December · Phone call','',32,'S|Enna panra? Saaptiya?','S|Naan Thiruninravur kovil-la irukken.','S|Appavum thambiyum irumudi vaangi Sabarimala poraanga.','S|Nee indha ooru dhaane? Unnaala vara mudiyuma… variya?','R|Seri, varen.'],
[13,'street','Thiruninravur · Kovil vaasal','r',65,'S|Nee Vellore polaya?','S|Enna, ivlo height-ah valandhutta?','R|Naan indha height-la dhaan irukken!','R|Nethu enakku birthday.','S|Aiyyo, sorry! Enakku theriyaadhu. Romba guilt-ah irukku.'],
[13,'bg_thiruninravur_temple','Kovil vaasal','',53,'Un appa, amma, thambi kitta pesittu, namma rendu perum veliya vandhom.'],
[14,'road','Thiruninravur','',61,'Road cross panna porappo…'],
[14,'hero_hand_hold','','hold',50,'Nee en kaiya pidicha.','Andha oru second-la enakku enna aachunnu appo solla theriyala.'],
[15,'ps4','Perambur Srinivasa · PS4','drinks',50,'Enakku coffee. Unakku watermelon juice.','S|Sorry, un birthday enakku theriyama pochu. Innum guilt-ah irukku.','Appuram rendu perum avanga avanga vazhiya poittom.'],
[16,'room','20 December · Andha rathiri','dm',75,'S|Thanks for coming.','S|Innum enakku guilt-ah irukku…','Adhukku apram oru thadava trip pathi pesinom. Avlodhaan.'],
[17,'lake','20 December 2026','',68,'Namma pesuradhu ninnuduchu. Aana andha oru nimisham mattum thirumba thirumba nyabagam vandhuchu.','26 vayasula, mudhal muraiya…','Swathine, en first love nee dhaan.'],
[18,'lake','Balaji & Swathine','r,s',63,'R|Business-kaaga evlo risk venumnaalum eduppen.','R|Ippo unakkaagavum evlo risk venumnaalum eduppen.'],
[18,'hero_hand_hold','','',50,'Annaikku road cross panna en kaiya pidicha…','Phone-la nee enna ketta, “Variya?”'],
[18,'lake','','end',68,'Ippo naan kekkuren…','Swathine,|life long en kooda variya?']
];
const beats=shots.flatMap(([n,bg,where,cast,x,...lines],shot)=>lines.map((line,k)=>({n,bg,where,cast,x,line,k,shot})));
let old=null;
const isPair=a=>a.includes(',')||a==='r';
const props=['gift','braid','pizza','coffee','drinks'];
function warm(i){
 for(let a of beats.slice(i,i+4)) [a.bg,...(isPair(a.cast)||props.includes(a.cast)?a.cast.split(','):[])].forEach(preload)
}
warm(0);
function art(a){
 const c=a.cast;
 if(isPair(c))return '<div class="cast '+(c==='r'?'solo':'')+'">'+c.split(',').map((p,j)=>'<div class="player"><img src="'+p+'.webp" alt="'+(j?'Swathine':'Balaji Ravi')+'"></div>').join('')+'</div>';
 if(props.includes(c))return '<img class="prop '+c+'" src="'+c+'.webp" alt="'+c+'">';
 if(c==='screen')return '<div class="movie">Naane Varuvean</div>';
 if(c==='call')return '<div class="caller"><div class="avatar"></div>Swathine<small>Incoming call</small><button aria-label="Answer call">☎</button></div>';
 if(c==='tickets')return '<div class="tickets">'+Array.from({length:5},(_,j)=>'<i style="--i:'+(j-2)+'">RAKKI<b>0'+(j+1)+'</b>ADMIT ONE</i>').join('')+'</div>';
 return '';
}
function paint(a){
 let same=old?.bg===a.bg;
 if(!same){
 const prev=scene.querySelector('.take');
 if(prev){prev.classList.add('past');setTimeout(()=>prev.remove(),740)}
 if(!old){scene.replaceChildren();scene.className='film'}
 scene.insertAdjacentHTML('beforeend','<div class="take" data-id="'+a.bg+'"><div class="view"><div class="bg" style="background-image:url('+a.bg+'.webp);background-position:'+a.x+'% 50%"></div><div class="art">'+art(a)+'</div></div><div class="shade"></div><div class="words"></div></div>');
 }else if(a.cast!==old.cast)scene.lastElementChild.querySelector('.art').innerHTML=art(a);
 const t=scene.lastElementChild;
 t.classList.toggle('table',props.includes(a.cast));
 t.querySelector('.view').style.transform='scale('+(1+Math.min(a.k*.032,.12))+')';
 const [p,q]=a.line.split('|'),final=a.cast==='end',dm=a.cast==='dm'&&q;
 let html=final&&q?'<div class="ask">'+p+'<em>'+q+'</em></div>':dm?'<div class="bubble"><small>Swathine</small>'+q+'</div>':a.line?'<div class="sub '+(a.cast==='hold'&&!a.k?'pause':'')+'">'+(q?'<small>'+(p==='S'?'Swathine':'Ravi')+'</small>':'')+(q||p)+'</div>':'';
 t.querySelector('.words').innerHTML=html;
 $('.brand').textContent=a.where||'Then & Now';
 $('#stars').style.opacity=a.bg==='lake'||a.bg==='bg_cinema_hall'?1:0;
 music.volume=a.cast==='hold'?0:a.n>=17?.38:.22;
 old=a;
}
async function advance(dir=1){
 if(busy)return;
 let i=index+dir;
 if(i<0||i>=beats.length){location.reload();return}
 busy=true;
 try{
 const a=beats[i]; if(index<0){$('#begin').hidden=true;if(!muted)audio(true);
 if(!reduce){scene.animate([{transform:'none'},{transform:'scale(1.55) translateY(-14%)'}],{duration:800});await mist.animate([{opacity:0},{opacity:1}],{duration:760,easing:'ease-in'}).finished;mist.animate([{opacity:1},{opacity:0}],{duration:1000,easing:'ease-in'})}}
 paint(a);index=i;footer.hidden=false;
 $('#count').textContent=String(a.n).padStart(2,'0')+' / 18';
 $('#next span').textContent=i===beats.length-1?'Replay':a.cast==='gift'?'Open gift':a.cast==='call'?'Answer':'Next';
 $('#progress').style.width=((i+1)/beats.length*100)+'%';
 warm(i+1);
 }finally{setTimeout(()=>busy=false,reduce?0:180)}
}
stage.onclick=()=>advance();$('#next').onclick=()=>advance();$('#back').onclick=()=>advance(-1);
onkeydown=e=>{if(e.repeat)return;if(e.key==='ArrowRight'||(['Enter',' '].includes(e.key)&&e.target.tagName!=='BUTTON'))advance();if(e.key==='ArrowLeft'&&index>=0)advance(-1)}
