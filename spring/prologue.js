'use strict';
// Time in seconds. Image anchors keep the faces in frame on narrow screens.
const cuts=[
 [0,'arrival',50,'四月　入学の日','この坂を上ったら，高校生活が始まる．'],
 [6,'ren',69,'レン','「俺，レン！　新歓の係，いっしょだよな？」'],
 [11,'mio',67,'ミオ','「ミオです．学校のこと，私たちもまだ知らないのにね」'],
 [16,'hina',73,'ヒナ','「私，写真撮るよ．みんなの最初の一枚，残したいな」'],
 [22,'study',50,'その夜','わからない問題も，友達に送る一言も，\n最近は，まずAIに聞いてみる．'],
 [29,'window',60,'春の一枚　／　グループに届いた下書き','「取り壊される旧校舎，今年で最後の春」'],
 [35,'mio',67,'ミオ','「待って．最後って，誰が言ってたの？」'],
 [40,'study',50,'レン','「えっ……俺，AIに何て頼んだっけ」'],
 [45,'friends',51,'そして，文化祭まで30日','「今年の最優秀賞，うちのクラスで取ろうよ」'],
 [51,'title',65,'放課後，90分．','誰と過ごそう．何をAIに任せよう．'],
 [56,'arrival',50,'AI DAYS','文化祭までの30日']
];
const movieFlag='ai-days:prologue:1';
function watched(){try{return !!localStorage.getItem(movieFlag)}catch{return false}}
function openingMovie(replay=false){
 const duration=replay?60:12;
 const scenes=replay?cuts:[
  [0,'friends',50,'文化祭まで30日','「今年の最優秀賞，うちのクラスで取ろうよ」'],
  [4,'ren',69,'同じクラスのレン','「会場の予約，頼める？　AIに聞いてみようか」'],
  [8,'hina',73,'写真部のヒナ','「今日の放課後，一緒に写真も撮りたいな」']
 ];
 const box=document.createElement('dialog');
 box.className='cinema';
 box.setAttribute('aria-label','AI DAYS　オープニング');
 box.innerHTML='<div class="stills"></div><div class="petals" aria-hidden="true"></div><div class="sub" aria-live="polite"><b></b><p></p></div><div class="controls"><button class="pause">一時停止</button><button class="sound">音を出す</button><span>0:00</span><button class="skip">'+(replay?'タイトルへ':'スキップ')+'　›</button></div><progress max="'+duration+'" value="0"></progress>';
 document.body.append(box);box.showModal();
 const q=k=>box.querySelector(k);
 const song=new Audio('spring/music.mp3');
 song.volume=.45;
 const frames=scenes.map(([t,file,x],i)=>{
  let img=new Image();img.alt='';img.style.objectPosition=x+'% 38%';
  img.src='spring/'+file+'.jpg';img.style.setProperty('--duration',((scenes[i+1]?.[0]||duration)-t+1)+'s');
  if(file==='study')img.className='closeup';
  q('.stills').append(img);return img;
 });
 for(let i=0;i<12;i++){
  const petal=document.createElement('i');
  petal.style.cssText='left:'+((i*37)%100)+'%;animation-delay:-'+i*1.3+'s;animation-duration:'+(9+i%5)+'s';
  q('.petals').append(petal);
 }
 let at=0,last=performance.now(),paused=false,sound=false,closed=false,current=-1;
 function playAudio(){
  if(!sound||closed||paused)return;
  if(song.readyState)song.currentTime=at;
  song.play().catch(()=>{if(!paused&&!closed&&sound){sound=false;q('.sound').textContent='音を再試行'}});
 }
 song.onloadedmetadata=()=>{if(!closed&&sound)song.currentTime=at};
 function finish(){
  if(closed)return;
  closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',visibility);
  song.pause();song.onloadedmetadata=null;box.close();box.remove();
  try{localStorage.setItem(movieFlag,'1')}catch{}
  if(!replay)render();
 }
 function pause(){
  paused=!paused;last=performance.now();box.classList.toggle('paused',paused);
  q('.pause').textContent=paused?'再生':'一時停止';if(paused)song.pause();else playAudio();
 }
 function visibility(){if(document.hidden&&!paused)pause()}
 document.addEventListener('visibilitychange',visibility);
 q('.pause').onclick=pause;
 q('.skip').onclick=finish;
 q('.sound').onclick=()=>{
  sound=!sound;q('.sound').textContent=sound?'消音':'音を出す';
  if(sound)playAudio();else song.pause();
 };
 box.oncancel=e=>{e.preventDefault();finish()};
 function tick(){
  if(paused||closed)return;
  const now=performance.now();at+=(now-last)/1000;last=now;
  if(at>=duration)return finish();
  q('progress').value=at;q('.controls span').textContent='0:'+String(Math.floor(at)).padStart(2,'0');
  if(at>duration-3)song.volume=Math.max(0,.45*(duration-at)/3);
  let i=scenes.length-1;while(i>0&&scenes[i][0]>at)i--;
  if(i===current)return;
  if(current>=0)frames[current].classList.remove('on');
  current=i;frames[i].classList.add('on');
  q('.sub b').textContent=scenes[i][3];q('.sub p').textContent=scenes[i][4];
  box.classList.toggle('outdoor',['arrival','friends','title','window','hina'].includes(scenes[i][1]));
  box.classList.toggle('final',replay&&i===scenes.length-1);
 }
 const timer=setInterval(tick,80);tick();
}
