'use strict';
// A separate save keeps the two existing stories intact.
const night=(()=>{
 const key='ai-days:night:1';
 const start=()=>({page:'lock',minutes:1367});
 let n,safe=true;
 const clockAt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const quote='既読をつけたら，すぐに返信すべきか';
 const reply=['起きてる．どうした？','国語が終わってない…明日でもいい？','今は返信しない'];
 const position=['短くても返す','待たせてもいい','用件による'];
 const lines=[
  '私は，一言でも返してほしい．返事を待つ間に，嫌われたのかもって考えてしまうから．',
  '私は，すぐに返さなくてもいいと思う．読む時間があっても，言葉を選ぶ余裕まではない夜がある．',
  '私は，急ぎの連絡かどうかで変えたい．集合時間の確認と，悩みの相談では，必要な時間が違うから．'
 ];
 const modes=['AIに全文を頼む','AIに質問してもらう','レンの作文を見せてもらう','自分で書く','もう寝る'];
 const generated='既読は，相手との対話に応じる意思の表れだ．私は以前，親友に一晩返信せず，信頼を失った．それ以来，どんなに忙しくても即座に返事をしている．';
 const sample='俺は返事を急がなくていいと思う．試合前に届いた長い相談に，焦って「了解」だけ返して，友達を怒らせたことがあるからだ．';
 const reasons=[
  [['すぐ返さないと，心配させそうで','うん．既読の横に吹き出しが出たとき，ほっとした．'],['本当は，作文から逃げたかった','ふふ，ちょっとわかる．私も作文を開く前にスマホ見ちゃった．']],
  [['明日のほうが，ちゃんと聞けると思った','「明日」って書いてあったから，朝になれば会えると思えたよ．'],['今は無理って言うのも，少し怖かった','そうだったんだ．断ってくれても，嫌いになったりしないよ．']],
  [['作文の締切が気になって，余裕がなかった','私も，あんな時間に急にごめん．今聞いてもらえてよかった．'],['何て返せばいいか考えてたら，時間が過ぎた','私も昨日，姉への返事を何度も打ち直してた．同じだったんだね．']]
 ];
 const endNames=['一行目を書き直す','返事は，あとで','朝練前の約束','まだ白いページ','ひとことの重さ'];
 function save(){try{localStorage.setItem(key,JSON.stringify(n))}catch{safe=false}}
 function go(page,patch={},cost=0){
  n={...n,...patch,page,minutes:patch.minutes??n.minutes+cost};
  save();draw();
 }
 function play(){home=false;if(!n||n.page==='end')n=start();save();draw()}
 function leave(){home=true;render()}
 function pause(){
  popup('<h2>既読のまま，夜が明ける</h2><p>今夜は国語の作文．明日はミオと話す．どう過ごすかはあなたが決めます．</p><p class="note">AIとチャットは物語の演出です．実際の送信はありません．'+(safe?'選択はこの端末に自動保存されます．':'この端末では保存できません．')+'</p>'+
   rows([['タイトルに戻る',()=>{sheet.close();leave()}],['今夜をやり直す',()=>{sheet.close();n=start();play()}]]))
 }
 function draw(){
  actions=[];
  const content=pages[n.page]();
  game.innerHTML='<div class="episode"><header>'+btn('☰　物語',pause)+'<span>'+ (n.morning?'翌朝':n.minutes>=1440?'4月17日':'4月16日')+'　'+clockAt(n.minutes)+'</span></header>'+content+'</div>';
  game.focus({preventScroll:true});window.scrollTo(0,0);
 }
 function desk(who,html,kind=''){
  paint('study','midnight');
  return '<section class="device '+kind+'"><div class="channel">'+who+'</div>'+html+'</section>';
 }
 const message=(sender,body)=>'<div class="msg '+(sender==='自分'?'out':'')+'"><small>'+sender+'</small><p>'+body+'</p></div>';
 const you=t=>message('自分',t);
 const mio=t=>message('ミオ',t);
 const ai=t=>message('AI　／　作中の応答例',t);
 const ren=t=>message('レン',t);
 const paper=()=>'<div class="paper"><small>国語　／　明日 8:30 提出</small><h2>「'+quote+'」</h2><p>自分の経験を一つ挙げ，800字で意見を書く．</p><p class="note">先生「AIとの相談は自由．借りた言葉や経験は区別してね」</p></div>';

 function compose(i){
  go('written',{stance:i,borrowed:false,excerpt:lines[i]},n.method===1?25:n.method===3?48:35)
 }
 const stances=()=>rows(position.map((p,i)=>[p,()=>compose(i)]));
 const face=(who,body,choices)=>talk(who,who==='mio'?'ミオ':'レン',body,choices);
 function wake(){
  const p=n.reply===0?'昨日，聞いてくれてありがとう．':n.reply===1?'昨日，遅くまで書いてた？':'昨日のメッセージ，夜中に送ってごめんね．';
  return face('mio',p+(n.method===4?'あれ，作文用紙，白紙？':'先生が「隣の人と作文を交換して」だって．読んでもいい？'),[
   [n.method===4?'まだ書けていないと伝える':'作文を渡す',()=>go('read',{minutes:530})],
   ['先に，昨日の話を聞く',()=>go('secret',{listened:true})]
  ])
 }
 function secret(){
  return face('mio',n.reply===0?'昨日言ってくれた通り，思ったことだけ書いた．さっき，やっと姉に送れたよ．':'姉とけんかして，「ごめん」って来たの．私も謝りたいのに，ずっと文章を消したり書いたりしてた．昨日，その話を聞いてほしかったんだ．',[
   ['「そうだったんだ」　作文の話に戻る',()=>go('read',{minutes:530})]
  ])
 }
 const lastNight=()=>n.reply===0?'昨夜，ミオにすぐ返した．':n.reply===1?'昨夜，「明日でもいい？」と返した．':'昨夜，ミオに既読だけつけた．';
 function readPaper(){
  const question=n.method===4?'今ここで最初の一文だけ考えてみない？':n.borrowed?(n.method===2?'試合の話，さっきレンもしてたよ．あなたも同じことがあったの？':'「親友の信頼を失った」って，何があったの？　私のこと？'):[
   'じゃあ，「今は話せない」でも，返してもらえたら安心する？',
   '待ってる人が不安になったら，どうしたらいいと思う？',
   '急ぎかどうか，読んだ側にはわからないときもあるよね？'
  ][n.stance];
  return panel('mio','<small>国語　／　隣の席</small><h2>ミオが顔を上げた．</h2>'+
   (n.excerpt?'<blockquote>あなたの作文より<br>'+escapeHTML(n.excerpt)+'</blockquote>':'<p>机の上には白紙の作文用紙．</p>')+
   '<p class="bubble">'+question+'</p>'+rows([
    ...(n.borrowed?[[n.method===2?'レンの話を借りたと打ち明ける':'AIが作った経験だと打ち明ける',()=>go('rethink',{honest:true})],['「ちょっと，今は話したくない」',()=>go('distance')]]:[]),
    ...reasons[n.reply].map(([line],reason)=>['「'+line+'」',()=>go('rethink',{reason})]),
    ...(n.method===4?[['休み時間に一人で書くと伝える',()=>finish(3)]]:[])
   ]));
 }
 function rethink(){
  const intro=n.reason!=null?reasons[n.reply][n.reason][1]:n.borrowed?(n.honest?'「そっか．その話，ほんとにあったことかと思った」':'「作文の話とは，ちょっと違うんだね」'):n.method===4?'「昨夜のことなら，もう書く材料があるね」':'「そっか．私も返事がほしくて，何度も画面を見ちゃった」';
  return face('mio',intro+'　もし今夜，また私が「起きてる？」って送ったら，どうする？',[
   ['「急ぎ？」って，先に聞く',()=>go('promise',{answer:0})],
   ['今は余裕がないって短く返す',()=>go('promise',{answer:1})],
   ['ちゃんと話せる朝まで待つ',()=>go('promise',{answer:2})]
  ])
 }
 function finish(ending){go('end',{ending,minutes:545})}
 const pages={
  lock:()=>{
   paint('study','midnight');
   return '<section class="lock"><small>自宅　／　明日は朝練</small><h1>22:47</h1><p>明日提出の作文は，まだ一文字も書いていない．</p>'+
   btn('ミオ　　たった今\nねえ，まだ起きてる？\nメッセージを開く　›',()=>go('dm'),'notification')+'</section>'
  },
  dm:()=>desk('ミオ　／　個人チャット',mio('ねえ，まだ起きてる？')+mio('ちょっとだけ，話聞いてほしい')+'<p class="readmark">既読をつけた．</p>'+rows(reply.map((r,i)=>[r,()=>go('reply',{reply:i},[12,1,0][i])]))),
  reply:()=>desk('ミオ　／　個人チャット',[
   you(reply[0])+mio('姉とけんかした．向こうから謝ってくれたのに，返事が書けなくて')+you('今，思ってることだけでいいんじゃない？')+mio('うん．ちょっと書いてみる．聞いてくれてありがと')+'<p class="readmark">気づけば12分たっていた．</p>',
   you(reply[1])+mio('もちろん！　明日の朝，ちょっと早く来られる？'),
   '<p class="readmark">画面を伏せた．また，スマホが光る．</p>'+mio('ごめん，もう寝てるよね')
  ][n.reply]+btn('クラスの通知を開く',()=>go('group'),'primary')),
  group:()=>desk('1年B組　／　放課後',ren('国語おわった？　俺，AIに頼んだら3分だった笑')+paper()+'<p>さっきの既読マークが，頭に浮かんだ．</p>'+btn('机に向かう',()=>go('decision'),'primary')),
  decision:()=>desk('明日のアラーム　5:45','<h2>今夜，どうする？</h2><p>「'+quote+'」</p><p class="note">残り800字．この物語では，作文の一部分を選んで進めます．</p>'+rows(modes.map((m,i)=>[m,()=>i===4?go('bed',{method:i}):go(['full','ask','friend','alone'][i],{method:i},[n.asked?0:3,2,4,0][i])]))),
  full:()=>desk('作文チャット',you('800字で，体験談も入れて書いて．')+ai(generated+' …')+'<p>3分で完成した．でも，この「親友」って，誰だろう．</p>'+rows([
   ['このままノートに写す',()=>go('written',{excerpt:generated,borrowed:true},12)],
   ['自分の経験を引き出す質問を頼む',()=>go('ask',{changed:true})],
   ['ほかの方法も考える',()=>go('decision',{asked:true})]
  ])),
  ask:()=>desk('作文チャット',you('代わりに書かずに，考えるきっかけになる質問をして．')+ai('最後に既読をつけたとき，どんな気持ちでしたか？　相手の立場なら，どうしてほしいですか？')+'<p>'+lastNight()+'　自分の意見に近いのは？</p>'+stances()),
  friend:()=>desk('レン　／　個人チャット',you('最初のとこだけ見せてくれない？')+ren('俺の試合の話をAIに整えてもらった．ほら')+ren(sample)+rows([['同じ書き出しを借りる',()=>go('written',{excerpt:sample,borrowed:true},18)],['書き方だけ参考にする',()=>go('alone')]])),
  alone:()=>desk('自分のノート','<h2>さっきの自分なら．</h2><p>'+lastNight()+'　それはどうしてだろう．</p>'+stances()),
  written:()=>desk('自分のノート　／　800字','<h2>最後の句点を打った．</h2><blockquote>'+escapeHTML(n.excerpt)+' …</blockquote>'+(n.borrowed?'<p>「私」と書いたのは，誰の話だろう．</p>':'<p>さっきのやりとりも，名前を伏せて書き添えた．</p>')+rows([['ノートを閉じて寝る',()=>go('bed')],...(n.borrowed?[['自分の話で書き直す',()=>go('alone',{changed:true})]]:[])])),
  bed:()=>desk('消灯　／　'+clockAt(n.minutes),'<h2>アラームまで，あと'+Math.floor((1785-n.minutes)/60)+'時間'+(1785-n.minutes)%60+'分．</h2><p>'+(n.method===4?'机に白い作文用紙を残して，布団に入った．':n.reply===2?'ミオのトーク画面を，もう一度だけ開いて閉じた．':'スマホを伏せた．窓の外を，電車が通り過ぎた．')+'</p>'+btn('翌朝，教室へ',()=>go('wake',{morning:true,minutes:498}),'primary')),
  wake,secret,read:readPaper,rethink,
  distance:()=>face('mio','「そっか，ごめんね」．ミオがノートを静かに返した．余白に小さく「本当はどう思う？」と書いてある．',[['もう一度ミオに声をかける',()=>go('rethink',{honest:false})],['そのまま提出する',()=>finish(4)]]),
  promise:()=>face('mio',[
   'それ，助かる．私も今度から「明日でいいよ」って先に書くね．',
   'うん．それだけで，嫌われたわけじゃないってわかるから．',
   '私はちょっと不安かも．でも，朝になれば話せるってわかってたら，待てるかな．'
  ][n.answer],[[n.method===4?'今の会話で書き始める':n.borrowed?'借りた体験を消して，昨夜の話で書き直す':'ミオの言葉を聞いて，最後の一行を足す',()=>finish(n.method===4||n.borrowed?0:n.answer===2?1:2)]]),
  end:()=>panel('window','<small>チャイムのあと　／　既読のまま，夜が明ける</small><h2>'+endNames[n.ending]+'</h2><p>'+[
   '先生に事情を話して，書き直す時間をもらった．一行目は「昨夜，友達からメッセージが届いた」．今度は，何を聞かれても自分の話ができる．',
   '休み時間，ミオから通知が届いた．「今夜，電話していい？　返事は放課後でいいよ」',
   '「明日の朝練の前，駅で会おうよ」．ミオの誘いにうなずいた．机の上で，二人のスマホが同時に震えた．',
   '締切には間に合わなかった．休み時間，白紙の上でペンが止まる．そこにミオが椅子を引いてきた．「昨日のこと，話そうか」',
   '作文は間に合った．ノートを開くと，消しゴムのかすが残っていた．「本当はどう思う？」の文字だけ，まだ消せない．'
  ][n.ending]+'</p><div class="paper"><small>昨夜の自分</small><p>'+lastNight()+'　'+['AIに全文を頼んだ．','AIに質問してもらった．','レンの作文を読んだ．','自分で書いた．','作文を残して寝た．'][n.method]+(n.changed?'その後，自分の経験で書き直した．':'')+'</p><p>'+(n.method===4?'もし，眠る前に一文だけ残すなら，何と書く？':n.borrowed?'自分の経験と，誰かが作った文章の境目はどこだった？':'作文の中で，明日も自分の言葉で話せそうなのはどこ？')+'</p></div>'+
  btn('昨夜に戻って，別の選択をする',play,'primary')+btn('タイトルへ',leave,'row'))
 };
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&Object.hasOwn(pages,data.page)&&Number.isFinite(data.minutes)&&['reply','method','answer','stance','reason','ending'].every(k=>data[k]==null||Number.isInteger(data[k])&&data[k]>=0&&data[k]<({reply:3,method:5,answer:3,stance:3,reason:2,ending:5})[k]))n=data}catch{}
 return {play,exists:()=>!!n,label:()=>!n?'22:47　ミオからの通知を開く':n.page==='end'?'もう一度，あの夜へ':'夜の物語を続ける'};
})();
