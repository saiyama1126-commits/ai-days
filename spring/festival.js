'use strict';
const festival=(()=>{
 const id='ai-days:festival:1';
 const people=['ミオ','レン','ヒナ'], faces=['mio','ren','hina'];
 const themes=['窓辺の写真館','放課後ラジオ','十年後の学校展'];
 const ideas=['窓から見える，一瞬の風景を集める．','校内の小さな物音をクイズにする．','未来の教室を模型と絵で想像する．'];
 const details=[
 ['朝と夕方の窓を並べる','窓の光を床に映す','来場者が撮影できる窓枠を作る'],
 ['雨音と拍手を聞き比べる','体育館の反響を録る','写真に合う音を選んでもらう'],
 ['十年前の校内新聞を飾る','未来の部室の模型を作る','未来の通学路を描く']
 ];
 // Each decision is checked against the primary material when the class uses it.
 const jobs=[
 ['会場を予約する','先生の連絡「体育館は工事中．1年生の企画は東棟の空き教室で」','昨年の案内を参考に，会場を書いて','体育館を予約する','東棟の空き教室を予約する','去年と今年の連絡を分けて．変更点はどこ？','工事中の体育館で荷物が止まり，みんなで東棟へ運び直した．','会場の鍵を受け取った．窓から運動場が見える．'],
 ['ポスターの写真を選ぶ','ヒナ「集合写真はクラス内だけね．私が撮った空の写真なら校外向けにも使っていいよ」','にぎやかさが伝わる写真を選んで','集合写真で校門を飾る','空の写真で校門を飾る','写真ごとに，誰に見せてよいか整理しよう．','印刷直前にヒナが止めた．「みんなに見せていいって言ってないよ」．刷り直しになった．','校門に青空のポスターが並んだ．ヒナが一枚，記念に撮った．'],
 ['当番表の相談をする','委員会「外部AIに氏名や連絡先を入力しないでください．必要なのは時間帯ごとの人数だけです」','効率のよい当番表の作り方を提案して','連絡先入りの名簿を渡す案','時間帯と人数だけ渡す案','当番の調整に本当に必要な情報は何かな？','先生が名簿を見て相談を中断．入力する前に，必要な項目だけで表を作り直した．','個人名は手元で割り当てた．部活の試合に出るレンも当番に入れた．'],
 ['予算を説明する','記録「材料は1組240円．8組分必要．予算は2,000円」','残金を計算して，短い報告文にして','残り180円と伝える','残り80円と伝える','240円を8倍した金額に，残金を足して確かめて．','レジで追加のテープが買えなかった．240×8＝1,920円．残りは80円だった．','残り80円．余っていたテープを隣のクラスに借りて，予算に収まった．'],
 ['感想を紹介する','試作品を見た10人のうち，回答者は5人．そのうち4人が「また来たい」．','数字を使って魅力を伝えて','見学者の8割がまた来たい！','回答した5人中4人がまた来たい！','答えなかった人の気持ちまでわかるかな？','「私，まだ答えてないよ」．回答者と見学者を混ぜた見出しを，全員で貼り替えた．','「5人の声も聞きたいね」．アンケート箱を出口にも置いた．'],
 ['開場を知らせる','実行委員「9時は準備開始．お客さんが入れるのは10時から」','短い招待メッセージを書いて','朝9時からお待ちしています','朝10時からお待ちしています','準備する人と来場する人の時刻を分けてみよう．','9時に来た家族に事情を話し，開場まで待ってもらった．','10時．扉を開けると，最初のお客さんが笑って手を振った．']
 ];
 // Location, invitation, two responses and their consequences.
 const outings=[
 [
 ['図書室','私，全問正解じゃないと落ち着かないんだ．宿題も最後にAIに聞いちゃう．','一緒に答えを隠して解く','同じ所で二人とも止まった．ミオが初めて声を出して笑った．','好きな本の話をする','交換した文庫本から，桜のしおりが落ちた．'],
 ['体育館','練習まであと少し．フリースロー，勝負しない？','先に3本決める','最後の一投がリングに弾かれた．レンが次の勝負を約束した．','パスを出す','一度だけ，二人の呼吸がぴったり合った．'],
 ['写真部','同じ窓でも，昨日と色が違うの．どっちを残す？','昨日の青','ヒナが青いフィルムを手帳に挟んでくれた．','今日の金色','シャッターを切る直前，窓に二人の影が重なった．']
 ],[
 ['駅前','テスト，一問落とした．家に帰りたくないな．','川沿いを遠回りする','夕方の橋を渡る頃には，ミオは次の休日の話をしていた．','温かい飲み物を買う','缶を両手で包んで，ミオが小さくありがとうと言った．'],
 ['教室','課題をAIにやってもらえば，あと30本シュート打てるんだけどな．','練習しながら問題を出し合う','答えを言うたびにボールが返ってくる．意外と忙しい．','今日は一緒に早く帰る','バスの最後列で二人とも眠ってしまった．'],
 ['写真部','AIが作った夕焼け，私のよりきれいかも．','その日何があったか聞く','「シャッターを切った後，雨が降ったの」．写真の裏にその話を書いた．','二枚を並べて見比べる','「こっちは電車の窓に私がいる」．ヒナが自分の写真を指した．']
 ],[
 ['図書室','古い校内新聞に，この学校の七不思議が載ってる！','一つ探しに行く','鳴るはずのないピアノの正体は，放送室の練習だった．','八つ目を考える','「消える宿題」．二人で吹き出して司書さんに注意された．'],
 ['体育館','試合のメンバー，俺の名前がなかった．','何も言わず隣に座る','床を拭く音だけがした．「明日も付き合ってくれる？」','一本だけ勝負する','レンのシュートがきれいに入った．「もう一本！」'],
 ['駅前','写真のコンテスト，応募しようか迷ってる．','タイトルを一緒に考える','二人で考えた「帰り道の青」を封筒に書いた．','写真を選ぶのを手伝う','最後に選んだのは，ピントが少し甘い一枚だった．']
 ],[
 ['教室','私，司会に立候補しようかな．失敗しそうだけど．','お客さん役になる','ミオは途中でかんだ．二度目は原稿を見ずに最後まで言えた．','一緒にマイクを持つ','「二人なら，沈黙も半分だね」．交代の合図を決めた．'],
 ['駅前','肉まん一個分しかない．次のバスまで20分．','半分ずつ食べる','「そっち大きくない？」．そう言って大きい方をくれた．','一本歩いて帰る','いつもバスで通り過ぎる小さな古本屋を見つけた．'],
 ['写真部','友達の顔が写った一枚，展示したいんだよね．','本人に見せに行く','本人が選んだのは横顔の一枚．展示用にもう一度撮った．','影だけで撮り直す','影が三つ並んだ．ヒナが「これ好き」とつぶやいた．']
 ],[
 ['図書室','AIの模範解答より，自分の説明のほうが短いんだ．','自分の言葉で聞かせてもらう','「わかりやすいよ」と言うと，ミオはノートに小さく丸をつけた．','お互いに質問する','説明できない所を一つずつ見つけて，付箋を交換した．'],
 ['体育館','今日，途中からだけど試合に出られた！','ハイタッチする','体育館に高い音が響いた．手のひらが少し痛い．','どんな試合だったか聞く','レンはボードに全員の動きを描いた．試合はたったの2分だったらしい．'],
 ['駅前','入賞しなかった．でも講評の一行，見て．','声に出して読む','「この人の帰り道を，もっと見たい」．ヒナは照れて下を向いた．','次の一枚を撮りに行く','商店街の消えかけたネオンが，雨の地面にもう一度灯った．']
 ],[
 ['教室','明日の最初の一言，自分で決めたよ．聞いてくれる？','客席から聞く','「私たちの放課後へようこそ」．もう声は震えていなかった．','録音係になる','録り直しは一度だけ．最初の方を二人で選んだ．'],
 ['体育館','明日は当番が終わったら，どこ行く？','屋台を全部回る','レンが校内図に，食べたい順に番号を振った．','中庭のライブを見る','二人で最後列からでも見える場所を探した．'],
 ['写真部','明日，最初の一枚は何にしよう．','開場前の教室','誰もいない机の上に，三十日分の手書きのメモが残っていた．','準備しているみんな','一人ずつ写真を見せて，アルバムに入れていいか聞いた．']
 ]];
 let f,kept=true;
 try{const data=JSON.parse(localStorage.getItem(id));if(data&&data.day>=1&&data.day<=30&&Array.isArray(data.book))f=data}catch{}
 const phase=()=>Math.floor((f.day-1)/5);
 const due=()=>phase()*5+5;
 const job=()=>jobs[phase()];
 const bond=i=>f.book.filter(x=>x.person===i).length;
 const invite=i=>outings[phase()][i];
 const missed=()=>f.history.filter(x=>!x.ok).length;
 function show(view,patch={}){
  Object.assign(f,patch,{view});
  if(!parked)try{localStorage.setItem(id,JSON.stringify(f));kept=true}catch{kept=false}
  draw();
 }
 function launch(){
  if(!f)f={day:1,left:90,book:[],history:[],view:'intro',wins:[]};
  home=false;show(f.view);
 }
 function restart(){
  if(f.view!=='final'&&!confirm('今の文化祭を最初からやり直しますか？ 春の記録と獲得した賞は残ります．'))return;
  f={day:1,left:90,book:[],history:[],view:'choose',wins:f.wins};show('choose');
 }
 function back(){home=true;render()}
 function draw(){
  actions=[];
  const content=views[f.view]();
  game.innerHTML='<header>'+ (parked?btn('練習を終了',leavePractice):btn('☰　手帳',journal))+'<span>文化祭編　'+(f.view==='final'?'本番':f.day+'日目')+'</span></header>'+content;
  game.focus({preventScroll:true});window.scrollTo(0,0)
 }
 function journal(){
  popup('<h2>文化祭の手帳</h2><p>30日で6つの準備を進めよう．5日ごとにクラスで確認．一度の失敗までなら，6つの準備と友達との共同制作で最優秀賞を狙えます．</p><p>毎日90分．余った時間は翌日に持ち越せません．AIの返事は作中の例です．</p><p>'+ (kept?'この端末に自動保存中':'保存できません．このタブで続けられます')+'</p>'+rows([['タイトルへ',()=>{sheet.close();back()}],['文化祭をやり直す',()=>{sheet.close();restart()}]]))
 }
 // A rehearsal uses a separate object. It never writes the player's save.
 let parked=null;
 function rehearse(){
  parked=f;
  f={day:1,left:90,book:[],history:[],view:'intro',wins:[]};
  home=false;draw();
 }
 function leavePractice(){
  f=parked;parked=null;back();
 }
 function meter(){
  return '<div class="minutes"><span>放課後の残り時間</span><strong>'+f.left+' 分</strong><progress aria-label="残り時間" max="90" value="'+f.left+'"></progress></div>';
 }
 function intro(){
  return talk('hina','文化祭の準備係になったあなたへ　／　ヒナ','会場の予約，お願いしてもいい？　それと今日，雨上がりの坂で一緒に写真を撮りたいんだ．撮影に60分かかるけど，間に合うかな？',[
   ['残り90分．会場を30分で決めよう',()=>show('request')],
   [parked?'練習を終える':'案内を飛ばして自由に遊ぶ',()=>parked?leavePractice():show('choose')]
  ]);
 }
 function request(){
  return panel('study','<small>最初の放課後　／　会場を決める</small><h2>撮影までに使えるのは30分</h2>'+meter()+
   '<p>自分で一から調べると90分．レンが去年の案内を持ってきた．</p><p class="bubble">レン「これをAIに見せて，会場の候補を出してもらおうよ」</p>'+
   btn('去年の案内をAIに見せる　−10分',()=>show('proposal',{left:80}),'primary')+
   '<p class="note">読んでいる間は時間が止まります．AIの返事はゲーム用の例です．</p>');
 }
 function proposal(){
  return panel('study','<small>会場を決める　／　AIからの返事</small><h2>「体育館」で予約する？</h2>'+meter()+
   '<blockquote>AI「昨年の会場は体育館です．今年も体育館でどうでしょう」</blockquote><p>ヒナとの撮影に60分．あと20分なら，先生からの連絡も読める．</p>'+
   rows([['今年の連絡と見比べる　−20分',()=>show('compare',{left:60})],['体育館で予約を出す　−0分',()=>show('bounce')]]));
 }
 function bounce(){
  return talk('ren','レン　／　予約が戻ってきた','「今年は使えません」って返ってきた．そうか，AIに見せたのは去年の案内だけだ．まだ20分あるよ！',[
   ['今年の連絡を開く　−20分',()=>show('compare',{left:60})]
  ]);
 }
 function compare(){
  return panel('mio','<small>会場を決める　／　残り60分</small><h2>どちらの会場で予約する？</h2><blockquote>去年の案内を見たAI　「体育館」</blockquote><div class="memo">今年の先生の連絡<p>体育館は工事中です．1年生は東棟の空き教室を使ってください．</p></div>'+
   (f.again?'<p role="status">体育館は工事中で，予約できなかった．先生が指定した教室を探そう．</p>':'')+
   rows([['体育館',()=>show('compare',{again:true})],['東棟の空き教室',()=>show('booked',{task:{option:1,method:0,fixed:true}})]]));
 }
 function booked(){
  return panel('hina','<small>予約完了　／　東棟の空き教室</small><h2>間に合った！</h2>'+meter()+
   '<p>AIに10分，先生の連絡の確認に20分．今年使える会場を選べた．</p><p class="bubble">ヒナ「今ならまだ水たまりに空が映ってるよ．行こう！」</p>'+
   btn('ヒナと写真を撮りに行く　−60分',()=>show('firstPhoto',{left:0,book:[{day:1,person:2,phase:0,date:true,special:false}]}),'primary'));
 }
 function firstPhoto(){
  return panel('arrival','<small>1日目　／　放課後の終わり</small><h2>雨上がりの坂道</h2>'+photo('arrival','二人で歩いた坂道')+
   '<p class="bubble">ヒナ「今日の一枚，手帳に残しておこう．また一緒に撮ろうね」</p>'+
   '<p>会場は5日目にクラスで確認します．ヒナとあと2回過ごすと，一緒に展示を作れます．</p>'+
   btn(parked?'練習を終えてタイトルへ':'2日目へ　クラスの企画を選ぶ',()=>parked?leavePractice():show('choose',{day:2,left:90}),'primary'));
 }
 function best(){
  const n=Math.max(...people.map((_,i)=>bond(i)));
  return n?people.find((_,i)=>bond(i)===n)+'とあと'+(3-n)+'回':'同じ友達と3回過ごす';
 }
 function hub(){
  const day=f.day,idx=phase(),limit=due(),ready=f.book.some(x=>x.special);
  const limited=day===dateDay()&&!f.book.some(x=>x.date&&x.phase===idx);
  const available=people.some((_,i)=>!f.book.some(x=>!x.date&&x.person===i&&x.phase===idx));
  const canMeet=f.left>=60&&(available||limited);
  const last=day===limit;
  const action=f.task?'図書室で見直す　20分':'準備を始める　10〜90分';
  const canWork=f.left>=(f.task?20:10);
  const verified=f.task&&(f.task.reviewed||f.task.fixed||f.task.method!==0);
  const next=last?'今日の確認に進む':'今日は帰る　／　翌日へ';
  const pending=!f.task?'まずは「'+job()[0]+'」を終わらせよう．':
    f.task.method===0&&!f.task.reviewed&&!f.task.fixed?'AIの案です．元の資料と見比べることができます．':
    'この案で準備は完了．'+(last?'今日の確認に進もう．':'確認の日まで友達と過ごせます．');
  return panel('friends','<div class="fest"><small>'+themes[f.theme]+'　／　文化祭まであと'+(31-day)+'日</small>'+
   '<h2>'+(!f.task?'今日の準備':!verified&&canWork?'この案で大丈夫？':canMeet?'誰と過ごそう？':last?'クラスで確認しよう':'次の放課後へ')+'</h2>'+meter()+
   '<div class="deadline"><small>準備 '+(idx+1)+' / 6　・　'+limit+'日目に確認</small><h3>'+job()[0]+'</h3>'+
   (f.task?'<p>今の案　「'+job()[f.task.option+3]+'」</p>':'')+
   '<p class="note">'+(canWork?pending:f.task?'この案で準備は完了．':'今日は時間が足りません．'+(last?'クラスに助けてもらおう．':'明日，準備しよう．'))+'</p>'+
   (canWork?(verified?'<details><summary>案を変更したいとき</summary>':'')+btn(action,()=>show(f.task?'review':'work'),f.task?'row':'primary')+(verified?'</details>':''):'')+'</div>'+
   (canMeet?btn('友達の誘いを見る　60分'+(limited?'　● 今日限定あり':''),()=>show('friendsList'),f.task?'primary':'row'):'')+
   btn(next,()=>advance(day),!canMeet&&(!canWork||f.task)?'primary':'row')+
   (!last&&f.task?btn(limit+'日目の確認まで進む',()=>show('skip'),'row'):'')+
   '<details><summary>最優秀賞までの進み具合</summary><p>準備の成功　'+(f.history.length-missed())+' / 5件必要（全6件）</p><p>共同制作　'+(ready?'達成！':best())+'</p></details>'+
   btn('写真とメッセージ　'+f.book.length+'件',()=>show('book'),'row')+'</div>');
 }
 function friendsList(){
  const i=phase();
  return panel('friends','<small>残り'+f.left+'分　／　ひとつの約束に60分</small><h2>誰と過ごす？</h2><p>同じ友達と3回過ごすと，共同制作が始まります．</p>'+
   (f.day===dateDay()&&!f.book.some(x=>x.date&&x.phase===i)?btn('今日限定　／　'+dates[i][0]+'　›\n'+dates[i][2],()=>show('outing'),'invite sunset'):'')+
   people.map((name,k)=>f.book.some(x=>!x.date&&x.person===k&&x.phase===i)?'':btn(name+'　／　'+invite(k)[0]+'　・　'+(bond(k)>=3?'共同制作中':bond(k)+' / 3回')+'\n'+invite(k)[1],()=>show('chat',{person:k}),'invite')).join('')+
   btn('放課後に戻る',()=>show('hub'),'row'));
 }
 function advance(day){
  if(day===due()){
   if(!f.task)return show('skip');
   return check();
  }
  show('hub',{day:day+1,left:90});
 }
 function check(){
  const ok=f.task?.option===1;
  show('result',{day:due(),left:0,history:[...f.history,{ok,method:f.task?.method??-1,option:f.task?.option??-1,fixed:f.task?.fixed||false}]});
 }
 function submit(option){
  const review=f.view==='review',cost=review?20:[10,40,90][f.method];
  show('hub',{task:{option,method:review?f.task.method:f.method,reviewed:review,fixed:review&&(f.task.fixed||option!==f.task.option)},left:f.left-cost});
 }
 function hang(choice){
  const i=f.person,special=bond(i)===2;
  const entry={day:f.day,person:i,phase:phase(),choice,special};
  show('moment',{book:[...f.book,entry],left:f.left-60});
 }
 function result(){
  const x=f.history.at(-1);
  return panel(x.ok?'friends':'study','<small>'+f.day+'日目　／　クラスで確認</small><h2>'+job()[0]+'</h2><div class="memo">'+(x.ok?'✓ 準備成功':'クラスでやり直し')+'　／　成功 '+(f.history.length-missed())+'件'+(x.option<0?'':'<p>選んだ案　「'+job()[3+x.option]+'」</p>')+'</div><p>'+(x.option<0?'準備が間に合わなかった．先生とクラスのみんなに手伝ってもらった．':job()[x.ok?7:6])+'</p>'+
  '<blockquote>'+job()[1]+'</blockquote><p>'+(x.fixed&&x.ok?'元の資料を見て案を直したのが役に立った．':x.method===0?'10分でできた案に，こんな聞き方も試せる．':'次に確かめるなら')+'</p><p class="bubble">'+job()[5]+'</p>'+
  btn(f.day===30?'文化祭の幕を開ける':'次の放課後へ',()=>f.day===30?finishFest():show('hub',{day:f.day+1,task:null,left:90}),'primary'));
 }
 const awards=['最優秀賞','企画賞','仲間と作った展示','手作りの文化祭'];
 function finishFest(){
  const special=f.book.some(x=>x.special),award=missed()<=1&&special?0:missed()<=1?1:special?2:3;
  show('final',{award,wins:[...new Set([...f.wins,award])]});
 }
 function book(){
  return panel('friends','<small>文化祭の手帳</small><h2>一緒に過ごした放課後</h2>'+people.map((name,i)=>'<p>'+name+'　'+bond(i)+'回　'+(bond(i)>=3?details[f.theme][i]:'')+'</p>').join('')+
  btn('戻る',()=>show(f.award==null?'hub':'final'),'primary')+
  f.book.slice().reverse().map(x=>x.date?'<details><summary>'+x.day+'日目　'+dates[x.phase][2]+'</summary>'+photo(dates[x.phase][4],dates[x.phase][2])+'<p>'+dates[x.phase][5]+'</p><p>'+dates[x.phase][0]+'「'+dates[x.phase][6]+'」</p></details>':'<details><summary>'+x.day+'日目　'+people[x.person]+'と'+outings[x.phase][x.person][0]+'</summary>'+photo(x.special?'friends':faces[x.person],people[x.person])+'<p>'+outings[x.phase][x.person][x.choice?5:3]+'</p></details>').join('')+
  f.history.map((x,i)=>'<details><summary>'+((i+1)*5)+'日目　'+jobs[i][0]+'</summary><p>'+(['AIに任せた','AIと相談した','自分で作った'][x.method]||'未提出')+(x.fixed?'・見直して変更':'')+'</p><p>'+(x.option<0?'みんなに手伝ってもらった．':jobs[i][x.ok?7:6])+'</p></details>').join(''));
 }
 const dates=[
  ['ヒナ','hina','雨上がりの坂道','今日だけ，坂の水たまりに空が二つあるよ．暗くなる前に来られる？','arrival','坂道の向こうを電車が通った瞬間，水面にも小さな電車が走った．','シャッター，そっちに任せてよかった．'],
  ['レン','ren','最後の一本','先輩の引退試合，あと一人だけ応援席に入れるって．','ren','残り三秒で同点．声がかれるまで応援した．','自分が出てない試合で泣いたの，初めてだ．'],
  ['ミオ','mio','一日だけの古本市','駅前の古本市，今日までなんだ．一冊ずつ選んで交換しない？','mio','開いた本から昔の切符が落ちた．日付はちょうど十年前の今日．','十年後も本を交換しようよ．'],
  ['ヒナ','hina','校庭の夕焼け','今日の空，すごい色．グラウンドまで走ろう！','hina','息を切らして到着した頃には，空は薄紫に変わっていた．','変わる前の色は，二人で覚えてよう．'],
  ['ミオ','mio','放送室の鍵','今日だけ放送室を借りられた．校内に一言，流してみない？','study','下校時刻の放送に「今日もおつかれさま」を足した．下の階から拍手が聞こえた．','あの拍手，録っておけばよかった．'],
  ['レン','ren','前夜のリハーサル','今日，中庭でライブの音合わせがあるって．聴きに行こう．','friends','誰もいない客席の真ん中で，二人だけ立ち上がった．','明日もここで聴こうな．']
 ];
 const dateDay=()=>due()-4;
 function outing(){
  const d=dates[phase()];
  return talk(d[1],d[0]+'　／　今日限定・60分',d[3]+(f.left<60?'　今日はもう時間が足りない．':''),
   [...(f.left>=60?[[d[2]+'へ行く',()=>{
    const person=faces.indexOf(d[1]);
    const entry={day:f.day,person,phase:phase(),date:true,special:bond(person)===2};
    show('souvenir',{left:f.left-60,book:[...f.book,entry]})
   }]]:[]),['いったん戻る',()=>show('hub')]]);
 }
 function souvenir(){
  const d=dates[phase()],x=f.book.at(-1);
  return panel(d[4],'<small>今日だけの一枚　／　'+d[0]+'</small><h2>'+d[2]+'</h2>'+photo(d[4],d[2])+'<p>'+d[5]+'</p><p class="bubble">'+d[0]+'「'+d[6]+'」</p>'+(x.special?'<p>共同制作が決まった．'+details[f.theme][x.person]+'．</p>':'')+btn('写真を手帳に残す',()=>show('hub'),'primary'));
 }

 const views={
  intro,request,proposal,bounce,compare,booked,firstPhoto,friendsList,outing,souvenir,
  choose:()=>panel('friends','<small>文化祭実行委員　／　企画会議</small><h2>「今年の最優秀賞，うちのクラスで取ろうよ」</h2><p>目標は二つ．6つの準備のうち5つを成功させること．もう一つは，同じ友達と3回過ごして一緒に展示を作ること．</p><h3>どの企画を提案する？</h3>'+themes.map((title,i)=>btn(title+'　›\n'+ideas[i],()=>show('hub',{theme:i}),'invite')).join('')+btn('タイトルへ',back,'row')),
  hub,book,result,
  skip:()=>talk('window','帰りのチャイム',f.task?'この区間の残りの誘いは見送ります．この案で'+due()+'日目の確認に進む？':'まだ準備できていない．このまま進むと，クラスのみんなに任せることになるよ．',[['放課後に戻る',()=>show('hub')],['このまま確認へ',check]]),
  work:()=>panel('study','<small>残り'+f.left+'分　／　放課後</small><h2>'+job()[0]+'</h2><p>今日はどう進める？　AIは作中の応答例です．</p>'+(f.day===dateDay()&&f.left===90?'<p class="note">今日限定の約束に行くには，60分残しておこう．</p>':'')+''+
   rows(['自宅でAIに案を任せる　10分','AIと資料を読みながら作る　40分','教室で自分で作る　90分'].flatMap((label,i)=>f.left>=[10,40,90][i]?[[label,()=>show('write',{method:i})]]:[]).concat([['放課後に戻る',()=>show('hub')]]))),
  write:()=>f.method===0?panel('study','<small>作中AI　／　10分</small><h2>'+job()[0]+'</h2><p>あなた「'+job()[2]+'」</p><blockquote>AIの提案　／　'+job()[3+(phase()%2)]+'</blockquote><p>あとで図書室で内容を見直せます．</p>'+btn('この案で進める',()=>submit(phase()%2),'primary')+btn('準備の方法を変える',()=>show('work'),'row')):edit(),
  review:edit,
  chat:()=>talk(faces[f.person],people[f.person]+'　／　'+invite(f.person)[0],invite(f.person)[1]+(f.left<60?'　今日はもう60分取れない．':''),[...(f.left>=60?[2,4].map((n,i)=>[invite(f.person)[n]+'　60分',()=>hang(i)]):[]),['今はやめておく',()=>show('hub')]]),
  moment:()=>talk(faces[f.person],people[f.person]+'と過ごした放課後',invite(f.person)[f.book.at(-1).choice?5:3]+(f.book.at(-1).special?'　「ねえ，展示も一緒にやろうよ」　共同制作が決まった．'+details[f.theme][f.person]+'．':''),[['手帳に残して戻る',()=>show('hub')]]),
  final:()=>panel('friends','<small>文化祭当日　／　'+themes[f.theme]+'</small><h2>'+awards[f.award]+'</h2>'+photo('friends','文化祭を終えた三人')+
   '<p>'+['窓辺に行列ができた．写真を撮り終えた家族が，もう一度列に並んだ．','最後の音が鳴ると，客席から一斉に答えが飛んできた．','模型の前で，小学生が「私もこの学校に通いたい」と言った．'][f.theme]+'</p>'+
   (f.book.some(x=>x.date)?'<p class="bubble">'+dates[f.book.filter(x=>x.date).at(-1).phase][0]+'「あの日の写真，あとで送るね」</p>':'')+
   f.book.filter(x=>x.special).map(x=>'<p>'+people[x.person]+'と決めた「'+details[f.theme][x.person]+'」が形になった．</p>').join('')+
   '<p>6つの準備のうち，そのまま使えたのは'+(6-missed())+'つ．'+(f.award===1?'次は同じ友達と3回過ごして，二人の企画を形にしよう．':missed()>1?'次は図書室で提出案を見直してみよう．':'みんなで記念写真を撮った．')+'</p><small>見た結末　'+f.wins.length+' / 4</small>'+rows([['思い出を開く',()=>show('book')],['別の文化祭を始める',restart],['タイトルに戻る',back]]))
 };
 function edit(){
  const j=job(),review=f.view==='review';
  return panel('study','<small>'+(review?'図書室　／　見直し 20分':f.method===1?'作中AIと相談　／　40分':'教室　／　90分')+'</small><h2>'+j[0]+'</h2>'+
   (review?'<p>今の案　「'+j[3+f.task.option]+'」</p>':'')+'<blockquote>'+j[1]+'</blockquote>'+
   (!review&&f.method===1?'<p class="bubble">AI「'+j[5]+'」</p>':'')+'<p>どちらで進める？</p>'+rows([...(phase()%3?[1,0]:[0,1]).map(i=>[j[3+i],()=>submit(i)]),['放課後に戻る',()=>show('hub')]]));
 }
 return {launch,rehearse,exists:()=>!!f,label:()=>!f?'最初の放課後を始める':f.view==='final'?'文化祭の結末を見る':'文化祭の続き　'+f.day+'日目'};
})();
