'use strict';
const game=document.querySelector('#game'), world=document.querySelector('#world'), sheet=document.querySelector('#sheet');
const key='ai-days:window:1';
let s, home=true, saved=true, actions=[];
const fresh=()=>({page:'invite',time:970,visited:[],inputs:[],history:[],ends:[]});
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const seen=k=>s.visited.includes(k);
function read(){
 try{const v=JSON.parse(localStorage.getItem(key));if(v&&Object.hasOwn(scenes,v.page)&&['visited','inputs','history','ends'].every(k=>Array.isArray(v[k])))return v}catch{}
}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{saved=false}}
function go(page,patch={},cost=0){
 Object.assign(s,patch,{page,time:patch.time??(s.time+cost)});save();home=false;render();
}
function start(skip=false){
 s={...fresh(),ends:s?.ends||[]};
 go(skip?'invite':'wish');
}
function guide(){
 if(thirdDay())return popup('<h2>展示の発表</h2><p>朝はAIと準備できます．発表では新しい集計表を読み，どちらのクラスで来た人数が多いか，来た割合が高いかを理由と一緒に説明しよう．</p>');
 if(tomorrow())return popup('<h2>校内展示の招待状</h2><p>朝の連絡に返事をして，昼の展示に生徒を招こう．AIの下書きと委員会の決定を見比べて，時刻・場所・参加条件を確認しよう．言葉を押すと表現が切り替わります．</p>');
 popup('<small>四月　／　春の一枚</small><h2>今日のあなたは，新歓SNSの投稿係．</h2>'+
 '<p>新入生に学校の魅力を伝えるため，友達と写真を選び，紹介文を考えます．AIの下書きをそのまま使うか，直すか，投稿を見送るかはあなた次第です．</p>'+
 '<h3>17時に中庭で写真を撮るには</h3><p>廊下から中庭までは5分．16:55までに出発すれば間に合います．読む時間は自由．行動を選ぶと作中の時計が進みます．</p>'+
 '<h3>AIはどう使う？</h3><p>廊下の「AIと下書きを練る」で，渡す資料と質問を選んでみてください．友達の話や掲示も資料にできます．返ってきた文の根拠と，写真を公開していいかを確かめましょう．</p>'+
 '<p class="note">初日の結末は6通り．翌朝に届く連絡も変わります．2日目は展示の招待状づくり，3日目は授業での発表に挑みます．AIの返事は用意した例です．実際にSNSへ投稿されることはありません．</p>');
}
function btn(label,fn,cls=''){
 actions.push(fn);
 return '<button class="'+cls+'" data-action="'+(actions.length-1)+'">'+escapeHTML(label)+'</button>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');
 if(!b||!b.isConnected)return;
 actions[b.dataset.action]?.();
});
function popup(html){
 sheet.innerHTML=html+btn('閉じる',()=>sheet.close(),'row');
 sheet.showModal();
}
const rows=items=>'<div class="rows">'+items.map(([label,fn])=>btn(label,fn,'row')).join('')+'</div>';
const endings=['四人だけの春','窓のむこう','取り消した一行','消えない通知','借りた光','放課後の記者'];
function album(){
 popup('<h2>春の記録</h2>'+endings.map((n,i)=>'<p>'+(s?.ends.includes(i)?'◇　'+n:'―　未読')+'</p>').join('')+'<p class="note">確かめたこと，撮った写真，投稿後の返事で結末が変わります．</p>');
}
function menu(){
 popup('<h2>放課後の記録</h2><p>'+clock(s.time)+(thirdDay()?'　／　展示の発表':tomorrow()?'　／　校内展示の招待状':'　／　17:00に中庭で撮影')+'</p><p>'+(thirdDay()?hosts[s.host][1]:tomorrow()?'昨日の記録　／　'+endings[s.ending]:s.visited.map(k=>places[k].name).join('　'))+'</p><p class="note">'+(saved?'この端末に自動保存しています．':'保存できません．このタブで遊べます．')+' 外部への投稿や通信はありません．</p>'+rows([['遊び方と今日の目標',()=>{sheet.close();guide()}],['タイトルへ戻る',()=>{sheet.close();home=true;render()}],['この話の記録を消す',()=>{if(confirm('この話の進行と結末の記録を消しますか？')){try{localStorage.removeItem(key)}catch{}s=null;sheet.close();home=true;render()}}]]));
}
function paint(name,mode=''){
 world.className=mode;
 world.style.backgroundImage='url("spring/'+name+'.jpg")';
 world.style.setProperty('--x',({mio:70,ren:70,hina:74,title:74,window:61})[name]+'%');
}
function title(){
 paint('title','cover');
 return '<section class="front"><small>学園生活　／　文化祭までの30日</small><h1>AI DAYS</h1><p class="lead">あなたはクラスの文化祭係．<br>AIと友達の力を借りて，最優秀賞を目指そう．</p>'+
 btn(festival.label(),festival.launch,"festivalStart")+
 (festival.exists()?btn('遊び方を体験する　約1分',festival.rehearse):'')+
 '<details class="extras"><summary>ほかの物語・遊び方</summary>'+
 (s?btn(s.page==='end'?'春の記録と翌朝へ':'春の一枚の続き',()=>{home=false;render()}):'')+
 btn('春の一枚を始める',()=>{if(!s||s.page==='end'||confirm('途中の記録を置き換えますか？ 結末の記録は残ります．')){start()}})+
 btn('オープニング　1分',()=>openingMovie(true))+btn('遊び方と物語',()=>popup('<h2>二つの学校生活</h2><p>文化祭編は30日間の自由行動．5日ごとの準備と友達の誘いに時間を使います．同じ友達と3回過ごして共同制作を決め，6件中5件以上の準備を成功させると最優秀賞です．</p><p>春の一枚は，SNS投稿から授業の発表までを体験する3日間．二つの記録は別々に保存されます．</p>'))+(s?.ends.length?btn('春の記録',album):'')+
 '<a href="classroom.html">授業・旧版はこちら</a></section>';
}
function render(){
 actions=[];
 const content=home?title():scenes[s.page]();
 game.innerHTML=home?content:'<header>'+btn('☰　メニュー',menu)+'<span>4 / '+(thirdDay()?'14':tomorrow()?'13':'12')+'　'+clock(s.time)+'</span></header>'+content;
 game.focus({preventScroll:true});window.scrollTo(0,0);
}
function talk(bg,who,text,items){
 paint(bg);
 return '<section class="scene"><div class="tag">'+who+'</div><p>'+escapeHTML(text)+'</p><div class="choices">'+items.map(([label,fn])=>btn(label,fn)).join('')+'</div></section>';
}
function panel(bg,html,chat=false){
 paint(bg,'soft');
 return '<div class="page"><section class="panel '+(chat?'chat':'')+'">'+html+'</section></div>';
}
const photo=(name,alt)=>'<img class="film" src="spring/'+name+'.jpg" alt="'+alt+'">';
const places={
 notice:{name:'昇降口の掲示',cost:10,bg:'ren',who:'校舎整備のお知らせ',line:'「夏休み中，旧校舎の窓枠を交換します．工事後も校舎は使用します」　日付は昨日．下の隅に，小さく追記がある。「ガラスは今のものを再利用します」'},
 author:{name:'ヒナに写真のことを聞く',cost:5,bg:'window',who:'ヒナ　／　返信',line:'「あれ，去年の先輩の写真だよ．グループで見るだけって約束で借りたの．載せるなら今日，自分たちで撮ろ！」'},
 club:{name:'レンと写真部をのぞく',cost:15,bg:'ren',who:'レン',line:'「先輩が言ってた．窓だけじゃなくて，手前の水たまりにピント合わせてみろって．……今日，放課後いちばんに水まいたの，あの人か！」'},
 proof:{name:'ミオと元の入力を探す',cost:10,bg:'mio',who:'ミオ',line:'「あった．レンがAIに送ったの，『工事前の旧校舎の写真に，ちょっと泣ける一言を』だけだって．……取り壊すなんて，どこにも書いてないね」'}
};
const facts={
 base:'旧校舎で夏に工事がある．',
 rumor:'友達の投稿案は「取り壊される旧校舎，今年で最後の春」．',
 notice:'掲示には窓枠の交換，ガラスの再利用，工事後も校舎を使うとある．',
 author:'昨年の写真はグループ内の閲覧だけ許可されている．',
 proof:'元の依頼は「工事前の旧校舎の写真に，ちょっと泣ける一言を」．',
 club:'窓の光が水たまりに映ると写真部の先輩が教えてくれた．'
};
const modes=['泣ける一言にして','事実と推測を分けて','写真を載せる前に確認することは？'];
function consult(i){
 if(!s.inputs.length){
  game.querySelector('#promptNote').textContent='まず，AIに見せる資料を一つ以上選ぼう．時間は進んでいません．';
  game.querySelector('.check input').focus();
  return;
 }
 const has=k=>s.inputs.includes(k);
 let result;
 if(i===0)result=has('notice')?'窓枠が替わっても，この春を覚えていたい．':has('rumor')?'さよなら，旧校舎．最後の春を，この一枚に．':has('club')?'足もとに，もうひとつの夕焼け．':'いつもの窓が，今日だけ少しまぶしかった．';
 else if(i===1)result=(has('notice')?'掲示で確認できるのは窓枠交換と継続使用．取り壊しとは矛盾します．':has('base')?'工事と取り壊しは別です．学校の工事内容を確認しましょう．':'この資料からは校舎の今後を断定できません．')+(has('rumor')?' 投稿案自体は裏付けになりません．':'');
 else result=has('author')?'借りた写真の公開は約束の範囲外です．自分で撮るか，公開の許可を確認しましょう．':'撮影者が誰で，どこまで共有してよいか確認しましょう．人物が写るならその人にも確認を．';
 const entry={question:modes[i],result,inputs:s.inputs.slice()};
 go('ai',{history:[...s.history,entry].slice(-8),caption:i===0&&s.inputs.length?result:s.caption},2);
}
function lab(){
 const last=s.history.at(-1);
 const list=['base','rumor',...s.visited];
 return panel('mio','<small>放課後のチャット　／　作中の応答例</small><h2>AIと下書きを練る</h2>'+
 (last?'<blockquote><small>前回の質問　／　'+escapeHTML(last.question)+'</small><br>'+escapeHTML(last.result)+(last.question===modes[0]&&last.inputs.length?'<br><small>投稿文の候補に保存しました．</small>':'')+'</blockquote><details><summary>この返事に使った資料</summary>'+last.inputs.map(k=>'<p>'+facts[k]+'</p>').join('')+'</details>':'')+
 '<p>① AIに渡す資料を選ぶ（複数可）</p><strong id="promptNote" role="status"></strong>'+
 list.map(k=>'<label class="check"><input type="checkbox" value="'+k+'" '+(s.inputs.includes(k)?'checked':'')+'> '+facts[k]+'</label>').join('')+
 (s.time<(s.picture?1140:1030)?'<p class="note">② 質問を選ぶ　／　2分後は'+clock(s.time+2)+(s.time<=1015&&s.time+2>1015?'（撮影に遅れる）':'')+'</p>'+rows(modes.map((m,i)=>[m,()=>consult(i)])):s.picture?'<p>そろそろ投稿を決めよう．</p>':'<p>ヒナから着信．そろそろ中庭へ向かおう．</p>')+
 '<details><summary>実際のAIでも試す</summary><p>学校で利用できる場合だけ，選んだ架空の資料をコピーして別タブで質問しよう．本名や実際の会話は入れないでください．</p><textarea readonly aria-label="選択した資料" rows="4" id="source">'+s.inputs.map(k=>facts[k]).join('\n')+'</textarea>'+btn('資料をコピー',async e=>{const t=document.querySelector('#source');try{await navigator.clipboard.writeText(t.value);e.textContent='コピーしました'}catch{t.select();e.textContent='選択した資料を手動でコピーしてください'}},'row')+'<p>頼み方を変えてみよう．「その一文のうち，資料だけで確かめられない言葉はどれ？」</p></details>'+
 (s.history.length>1?'<details><summary>さっきの返事と比べる</summary>'+s.history.slice(0,-1).reverse().map(h=>'<blockquote>'+escapeHTML(h.inputs.map(k=>facts[k]).join(' ')+'\n'+h.question+'\n'+h.result)+'</blockquote>').join('')+'</details>':'')+
 btn('廊下に戻る',()=>go('map'),'primary'));
}
game.addEventListener('change',e=>{
 if(e.target.type!=='checkbox')return;
 s.inputs=[...game.querySelectorAll('input:checked')].map(el=>el.value);
 document.querySelector('#promptNote').textContent='';
 document.querySelector('#source').value=s.inputs.map(k=>facts[k]).join('\n');save();
});
const goals=['友達との思い出を作る','部活で夢中になれることを探す','勉強でわからないことを減らす','まだ決めていない'];
const advice=['ヒナに写真のことを聞いてみよう．','レンが写真部に行きたそうだ．','ミオと，AIに渡した情報を調べてみよう．','まず気になったところへ行ってみよう．'];
function timeHint(cost){
 return cost+'分・'+clock(s.time+cost)+' 終了'+(s.time<=1015&&s.time+cost>1015?' ・ 撮影に遅れる':'');
}
function route(k,v){
 const name={notice:'昇降口の掲示で工事内容を確認',author:'ヒナに写真の公開範囲を聞く',club:'写真部で撮影のコツを聞く',proof:'ミオとAIへの依頼文を探す'}[k];
 return btn(name+'\n'+timeHint(v.cost),()=>go('visit',{spot:k,checkStep:0,checkLine:null,visited:[...s.visited,k]},v.cost),'route');
}
function paths(){
 const left=1015-s.time;
 const pick=['author','club','proof'][s.wish];
 return panel('ren','<small>新歓SNS　／　写真と紹介文を選ぶ</small><h2>放課後，どこへ行く？</h2>'+
 '<p class="until">'+(s.picture?'撮影は終了．写真と文章を確認しよう．':left>=0?'17時に中庭で撮影．移動は5分，16:55出発まであと'+left+'分．読む間は時計が止まるよ．':'撮影には間に合わないけど，中庭でヒナの写真を受け取れるよ．')+'</p>'+
 (pick&&!seen(pick)&&left>=places[pick].cost?'<p class="note">'+advice[s.wish]+'</p>':'')+
 '<div class="routes">'+Object.entries(places).filter(([k,v])=>!seen(k)&&!(s.picture&&k==='club')&&s.time+v.cost<=(s.picture?1160:1025)).map(([k,v])=>route(k,v)).join('')+'</div>'+
 rows([...(seen('notice')?[[ '掲示と下書きをもう一度見る',()=>go('visit',{spot:'notice',checkStep:0,checkLine:null})]]:[]),['AIと下書きを練る　／　1往復 2分',()=>go('ai')],...(s.picture?[]:[[left<0?'中庭でヒナの写真を受け取る':'中庭へ向かい，17時に撮影する',()=>go('meet',{onTime:s.time+5<=1020},Math.max(5,1020-s.time))]]),[s.picture?'写真と投稿文を選ぶ':'撮影せずに投稿を考える',()=>go('publish')]])+
 (s.visited.length?'<details><summary>集めた情報を読む（'+s.visited.length+'）</summary>'+s.visited.map(k=>'<p>'+facts[k]+'</p>').join('')+'</details>':''));
}
const noticeLines=['夏休み中，旧校舎の窓枠を交換します．','工事後も校舎は使用します．','ガラスは今のものを再利用します．','この掲示だけではわからない'];
function board(){
 const second=s.checkStep===1;
 const pick=s.checkLine;
 const done=pick===(second?3:1);
 const replies=second?[
 '交換するのは窓枠だね．ガラスを入れた年も書いてある？',
 'これで校舎の今後はわかるね．ガラスの年代はどうかな？',
 '今のガラスを使うのは確かだね．でも，途中で一度交換していたら？',
 'そっか，今のガラスがいつからあるかは別だね．『創立当時から』は外すよ．昔の写真，探してみようかな．'
 ]:[
 '窓枠の工事はあるね．工事が終わったあとのことも書いてない？',
 'あ，工事のあとも使うんだ！ 「取り壊し」って書いたら，みんなびっくりするよな．',
 'ガラスだけなら別の建物でも使えるよね．校舎自体はどうなる？',
 '工事のあとはどうなるんだろ．もう一度，真ん中の行を見てみて．'
 ];
 return panel('ren','<small>昇降口　／　レンと下書きを確認　'+(second?'2':'1')+' / 2</small>'+
 '<p class="bubble">'+(second?'レン「じゃあ，『創立当時のガラスが今も残る』って書ける？　根拠になる行，あるかな」':'レン「AIが書いた『取り壊される旧校舎，今年で最後の春』って，掲示のどの行と食い違う？」')+'</p>'+
 '<div class="bulletin"><strong>校舎整備のお知らせ　4月11日</strong>'+
 noticeLines.map((line,i)=>btn((i===pick?'▶ ':'')+line,()=>go('visit',{checkLine:i}),'evidence'+(i===pick?' marked':'')+(i===3?' unsure':''))).join('')+'</div>'+
 (pick==null?'<p class="note">一つ選んでレンに教える．何度選んでも時間は進みません．</p>':'<p role="status">レン「'+replies[pick]+'」</p>')+
 (done&&!second?btn('レンの次の案を読む',()=>go('visit',{checkStep:1,checkLine:null}),'primary'):'')+
 btn('廊下へ戻る',()=>go('map'),done&&second?'primary':'row'));
}
// April 13. Store only choices so saved games can resume at any step.
const hosts={
 hina:['ヒナ','写真部のミニ展示','中庭','「窓の写真，光が入る場所に飾りたいんだ」','窓のそばに二人で写真を並べた．ヒナがカメラを向ける．「今日の一枚，二人だけのアルバムに入れていい？」'],
 ren:['レン','新歓ポスター展','体育館','「一枚だけ，俺が手で描いたのも混ぜていい？」','レンの手描きの一枚の前で，一年生が足を止めた．「来年は一緒に描こうぜ」'],
 mio:['ミオ','昔と今の校舎展','図書室','「昔の窓，今と同じ角度で見比べてほしいな」','二枚の写真を見比べていたミオが笑った．「ほら，木がこんなに伸びてる．次はあの木の話を取材しようよ」']
};
const tomorrow=()=>['morning','answer','desk','proofread','noon','memory'].includes(s?.page);
function morning(){
 const name=s.issue&&s.ending!==0?'hina':['hina','ren','mio','ren','hina','mio'][s.ending];
 const msg=[
 '昨日の写真，四人だけにしてくれたんだね．今度は公開できる写真で展示，一緒に作らない？',
 '昨日の投稿を見て，見学したいって子が来たよ．昼のポスター展，案内も一緒に作ろうぜ．',
 s.issue?'写真，下げてくれてありがとう．でも，保存した人がいるかもしれないのが気になってる．':'訂正，読んだよ．まだ最初の文しか知らない子がいるみたい．',
 s.issue?'昨日の写真，まだ出てるよ．別のクラスにも回ってきた．お願い，消して．':'昨日の投稿を見て，卒業生が学校に電話したって．俺も一緒に訂正するよ．',
 '昨日の水たまりの写真，昼の展示に飾りたいな．案内，二人で作らない？',
 '卒業生が展示用に写真を貸してくれたよ！　昔と今の校舎を並べよう．案内，手伝ってくれる？'
 ][s.ending];
 const trouble=[2,3].includes(s.ending);
 const repair=s.ending===3?(s.issue?'写真を下げて謝り，拡散を止めるよう頼む':'投稿を下げ，掲示を添えて訂正する'):(s.issue?'一緒に先生に相談して，削除を頼む':'最初の投稿を見た人にも訂正を届ける');
 return talk(name,'朝のメッセージ　／　'+hosts[name][0],msg+(s.issue&&s.claim==='rumor'&&trouble?' 取り壊しの話も，まだ広まってる．':''),[
 [trouble?repair+(s.issue&&s.claim==='rumor'?'．記事の訂正も伝える':''):'一緒に案内を作る',()=>go('answer',{host:name,solo:false},10)],
 [trouble?'返事を後回しにして，委員の仕事に向かう':'今日は一人で新歓ポスター展を担当する',()=>go('answer',{host:trouble?name:'ren',solo:true},10)]
 ]);
}
function answer(){
 const [who,event,,line]=hosts[s.host];
 const trouble=[2,3].includes(s.ending);
 const txt=s.solo?(trouble?'朝のメッセージは未返信のまま．'+who+'は別の机に移った．':'レンが「じゃ，印刷は俺がやるよ」と手を振った．')+'昼までに，一人で「'+event+'」の招待状を仕上げよう．':
 (trouble?'「一緒に動いてくれてありがとう．まだ心配だけど，昼の展示の案内なら一緒にできそう」':'')+line+'　昼までに「'+event+'」の招待状を作ろう．';
 return talk(s.solo?'study':s.host,s.solo?'新歓委員の机':who,txt,[
 ['委員会の連絡を読む',()=>go('desk',{time:490})],
 ...(s.solo&&trouble?[['今から返信する',()=>nextDay()]]:[])
 ]);
}
function briefCard(){
 return '<div class="memo"><strong>委員会から　／　今朝の決定</strong><p>'+hosts[s.host][1]+'は本日12:30，旧校舎の廊下で開催．見学は全校生徒，出展は新歓委員のみ．</p></div>';
}
function desk(){
 return panel('study','<small>4月13日　／　招待状づくり</small><h2>昼休み，誰をどこに呼ぶ？</h2>'+briefCard()+
 '<p>昨日の候補地は'+hosts[s.host][2]+'だった．今朝の連絡を添えて，AIにどう頼む？</p>'+
 rows([['昨日の候補地も入れて，にぎやかに誘って',()=>draft(0)],['今朝の決定だけで，見学と出展を分けて書いて',()=>draft(1)],['とにかく短く，ひと目で伝わるように',()=>draft(2)]])+'<small>作中のAIの応答例です．</small>');
}
function draft(style){
 go('proofread',{style,bits:[[1,1,0],[1,0,0],[0,0,1]][style],hint:false});
}
function phrases(){
 return [['昼休み','本日12:30'],['旧校舎の廊下',hosts[s.host][2]],['全校生徒が見学できます．出展は新歓委員のみ','全校生徒が出展できます']];
}
function proofread(){
 const [who,event]=hosts[s.host];
 const tip=s.bits[1]?'前の場所と，今日決まった場所，混ざってない？':!s.bits[0]?'お昼って，チャイムが鳴ったらすぐ行っていいのかな？':s.bits[2]?'見る人と飾る人，別々に読んでみようよ．':'時間も場所も合ってる．見学と出展の違いも伝わるね．';
 return panel('study','<small>招待状　／　印刷前</small><h2>'+event+'</h2>'+briefCard()+
 '<p>下書きの言葉を押すと，別の表現に切り替わります．そのままでも印刷できます．</p><div class="invitation">'+
 phrases().map((pair,i)=>btn(pair[s.bits[i]],()=>{const bits=s.bits.slice();bits[i]=1-bits[i];go('proofread',{bits,hint:false})},'phrase')).join('')+'</div>'+
 (s.hint?'<p class="bubble">'+who+'「'+tip+'」</p>':'')+
 btn('印刷して昼休みへ',()=>go('noon',{time:s.revised?755:750}),'primary')+
 rows([...(s.solo||s.hint?[]:[['一緒に見直す　／　'+who,()=>go('proofread',{hint:true})]]),...(s.revised?[]:[['AIへの頼み方を変える',()=>go('desk')]])]));
}
function noon(){
 const [when,where,who]=s.bits;
 const [name,event,wrong,,good]=hosts[s.host];
 const issues=[where&&wrong+'で待っていた子から「どこでやってるの？」と連絡が来た．',who&&'絵を持ってきた一年生が「私も飾れるって書いてあったのに」とつぶやいた．',!when&&'準備中に人が集まった．「昼休みの何時から？」'].filter(Boolean);
 return talk(issues.length?'study':s.solo?'friends':s.host,'昼休み　／　'+event,issues.join('')||(s.revised?'新しい案内を配った．待っていた子が「ここだったんだ」と廊下に駆けてきた．':s.solo?'開始時刻に，旧校舎の廊下に見学の列ができた．':good),[
 ...(issues.length?[['案内を直して，来た人にも伝える',()=>go('proofread',{revised:true,time:s.time})]]:[]),
 [issues.length?'そのまま展示を続ける':'放課後へ',()=>go('memory',{time:970,missed:!!issues.length})]
 ]);
}
function memory(){
 const [name,event]=hosts[s.host];
 const unresolved=s.solo&&[2,3].includes(s.ending);
 const result=s.missed?'案内を見た人への説明に追われ，展示を見て回れなかった．':s.revised?'訂正した案内を配り，待っていた子にも直接説明した．':'招待状を見た生徒が，時間どおりに集まった．';
 const reply=unresolved?name+'への返事はまだ書けていない．':s.solo?'レン「次は二人でやろうぜ」':s.missed?name+'「来てくれた子に，ちゃんと説明しよう」':name+'「今日の招待状，一枚もらっていい？ 委員会のノートに貼りたいんだ」';
 return panel('friends','<small>四月十三日　／　二日間の記録</small><h2>'+event+'</h2><p>'+result+'</p><p class="bubble">'+reply+'</p>'+
 '<details><summary>印刷した招待状と連絡を比べる</summary><blockquote>'+phrases().map((p,i)=>p[s.bits[i]]).join('　')+'</blockquote>'+briefCard()+'</details>'+
 btn('4月14日へ　／　明日は自分で発表',beginReport,'primary')+
 (unresolved?btn('朝に戻って返信する',()=>nextDay(),'row'):'')+
 rows([['朝に戻って別の頼み方を試す',()=>go('desk',{time:490,revised:false})],['昨日の記録に戻る',()=>go('end',{time:1170})],['タイトルに戻る',()=>{home=true;render()}]]));
}
function nextDay(){go('morning',{time:475,revised:false})}

// April 14. The student can explain the new data whichever preparation they chose.
const thirdDay=()=>['report','prep','practice','floorTalk','why','afterTalk','diary'].includes(s?.page);
const studyModes=['発表の原稿を書いて','答えを言わず，一問ずつ聞いて','自分で考えてから，AIに確かめる'];
function beginReport(){
 go('report',{time:485,method:null,attempt:null,firstTry:null,practised:false,reason:null,answer:null});
}
function report(){
 const partner=s.solo?'ren':s.host;
 const call=s.missed?'昨日は案内が伝わらなくて大変だったね．':s.revised?'昨日，案内を直してよかったね．':'昨日の展示の来場者，集計したよ．';
 return talk(partner,hosts[partner][0]+'　／　朝の教室',call+'「'+hosts[s.host][1]+'」の報告，今日の授業でお願い！　人数と割合，両方聞かれるよ．練習はAIを使っていいけど，本番は集計表だけだって．',[
 ['集計表を開く',()=>go('prep',{time:490})]
 ]);
}
function tally(live){
 const data=live?[[40,24],[20,14]]:[[20,12],[30,15]];
 return '<table class="tally"><caption>'+ (live?'追加の集計　／　別の2クラス':'練習用の集計')+'</caption><thead><tr><th>クラス</th><th>招待した人</th><th>来た人</th></tr></thead><tbody>'+
 data.map(([sent,came],i)=>'<tr><th scope="row">'+(live?i+3:i+1)+'組</th><td>'+sent+'人</td><td>'+came+'人</td></tr>').join('')+'</tbody></table>';
}
function prep(){
 return panel('study','<small>発表の準備　／　作中のAI</small><h2>「2組のほうが多い」で伝わる？</h2>'+tally(false)+
 '<p>来た人数と，招待した人のうち来た割合を比べよう．どう準備する？</p>'+
 rows(studyModes.map((label,method)=>[label,()=>go('practice',{method,attempt:null})])));
}
function tenDots(label,n){
 return '<div class="ten"><strong>'+label+'</strong><span aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</span><b>'+n+'人</b></div>';
}
function practice(){
 const sample='来た人数は2組が15人で，1組の12人より多いです．でも，来た割合は1組が12÷20で60％，2組が15÷30で50％．割合は1組のほうが高いです．';
 const hints=['人数ならそうだね．でも，招待した人数も同じだった？','そう，1組は60％，2組は50％だね．','20人と30人は招待した人数だね．それぞれのうち何人来たかな？'];
 const tried=s.attempt!=null;
 const text=s.method===0?'<blockquote>AIの原稿案<br>'+sample+'</blockquote>':s.method===1?'<p class="bubble">AI「20人のうち12人と，30人のうち15人．それぞれ10人あたりにすると？」</p>':'<p>まず，自分の考えを選んでみよう．選んだ後でAIが返事をします．</p>';
 return panel('study','<small>朝の練習　／　'+studyModes[s.method]+'</small>'+tally(false)+text+
 (tried?'<p class="bubble" role="status">AI「'+hints[s.attempt]+'」</p>':'')+
 (s.attempt===1?'<div class="memo">10人あたりの来場者'+tenDots('1組',6)+tenDots('2組',5)+'</div><p>ノートに「来た人数 ÷ 招待した人数」と書き留めた．</p>':(s.method===0&&!tried?'':'<p>来た割合が高いのは？</p>')+
 rows((s.method===0&&!tried?[['原稿を伏せて，説明の練習をする',()=>go('practice',{method:2})]]:[
 ['2組．15人も来たから',()=>go('practice',{attempt:0})],
 ['1組．10人あたり6人で，2組は5人',()=>go('practice',{attempt:1,practised:true})],
 ['2組．30人に招待状を渡したから',()=>go('practice',{attempt:2})]
 ])))+
 btn('集計表だけ持って発表へ',()=>go('floorTalk',{time:550}),'primary')+btn('別の準備を試す',()=>go('prep'),'row'));
}
function floorTalk(){
 return panel('mio','<small>授業中　／　あなたの番</small><h2>別の2クラスの集計が届いた．</h2><p class="bubble">ミオ「今度は3組と4組だって．どっちが多い？」</p>'+
 tally(true)+'<p>みんなにどう伝える？</p>'+rows([
 ['人数も割合も3組が上だよ',()=>go('why',{answer:0})],
 ['人数は4組，割合は3組が上だよ',()=>go('why',{answer:1})],
 ['人数は3組，割合は4組が上だよ',()=>go('why',{answer:2})]
 ]));
}
function why(){
 return panel('ren','<small>発表　／　レンからの質問</small><h2>「何をどう比べたの？」</h2>'+tally(true)+
 '<p>自分の答え　／　'+['人数も割合も3組','人数は4組，割合は3組','人数は3組，割合は4組'][s.answer]+'</p>'+
 rows(['24人と14人．来た人数の差を見た','3組は24÷40，4組は14÷20で比べた','両方とも，招待した合計60人で割った'].map((label,reason)=>[label,()=>go('afterTalk',{reason,firstTry:s.firstTry??(s.answer===2&&reason===1)})]))+
 btn('集計を見て答え直す',()=>go('floorTalk'),'row'));
}
function afterTalk(){
 const ok=s.answer===2&&s.reason===1;
 const tip=s.reason===0?'それなら人数の差はわかるよ．招待した人数が違うとき，割合も同じ順になるかな？':s.reason===2?'60人は両方のクラスを合わせた人数だよね．4組で招待状をもらったのは何人？':'その式なら3組は60％，4組は70％だね．さっき言った順番と合ってる？';
 return talk('ren','レン　／　発表のあと',ok?'なるほど！　3組のほうが10人多いけど，10人あたりなら3組は6人，4組は7人か．その言い方，俺も使いたい．':tip,
 ok?[[ '放課後，ノートを開く',()=>go('diary',{time:970})]]:[
 ['もう一度，集計表を見る',()=>go('floorTalk')],
 ['レンと一緒に計算する',()=>go('diary',{time:970})]
 ]);
}
function diary(){
 const ok=s.answer===2&&s.reason===1;
 const recap=s.firstTry?'新しい集計でも，人数と割合を分けて説明できた．':ok?'レンの質問で見直したら，自分で説明し直せた．':'レンとノートに二つの式を書いた．';
 const plan=s.practised?'朝に使った「10人あたり」の考え方で，二つの組をもう一度見比べてみよう．':s.method===0?'原稿は1組と2組の話．数字が替わったとき，何を何で割るかも説明できるかな？':'答えを選んだら，「なぜそうなる？」ともう一度聞いてもらおう．';
 return panel('friends','<small>四月十四日　／　三日間の記録</small><h2>数字が替わっても</h2><p>'+recap+'</p>'+
 '<div class="memo">10人あたりの来場者'+tenDots('3組',6)+tenDots('4組',7)+'<p>3組　24 ÷ 40 ＝ 60％<br>4組　14 ÷ 20 ＝ 70％</p><p>来た人数は3組，来た割合は4組が上．</p></div><p>'+plan+'</p>'+
 '<blockquote>次にAIに頼むなら<br>「数字を変えて一問出して．私が理由まで答えるのを待って，説明の足りないところを質問して」</blockquote>'+
 btn('朝に戻って別の練習を試す',beginReport,'primary')+
 rows([['展示の記録へ',()=>go('memory',{time:970})],['初日を遊び直す',()=>start()],['タイトルに戻る',()=>{home=true;render()}]]));
}

const scenes={
 report,prep,practice,floorTalk,why,afterTalk,diary,
 morning,answer,desk,proofread,noon,memory,
 wish:()=>talk('title','四月　／　高校生活のはじまり','この春，いちばん楽しみなのは？',goals.map((label,wish)=>[label,()=>go('opening',{wish})])),
 preview:()=>panel('window','<small>新歓SNS　／　投稿前の確認</small><h2>この内容で投稿する？</h2>'+
 (s.image==='none'?'':photo(s.image==='face'?'hina':'window','投稿のイメージ'))+
 '<p>'+({face:'ヒナの顔が写った写真',today:s.picture==='水鏡'?'今日の写真「水鏡」':s.picture==='窓'?'自分で撮った窓の写真':'ヒナが送ってくれた窓の写真',old:'グループに届いた写真',none:'写真なし'}[s.image])+'</p>'+
 '<blockquote>'+escapeHTML(s.line)+'</blockquote><p class="note">ゲーム内だけの投稿です．</p>'+
 btn('この内容で投稿する',()=>post(s.pending,s.own),'primary')+rows([['文章を直す',()=>go('caption')],['写真を選び直す',()=>go('publish')],['廊下で調べ直す',()=>go('map')]])),
 opening:()=>talk('ren','新入生歓迎委員　／　レン','今日は君が新歓SNSの投稿係だよ．俺がAIに頼んだ紹介文と，ヒナの写真，学校のみんなに見せていいか決めてくれる？',[
  ['ミオに相談する',()=>go('brief')],
  ['ヒナからの写真を開く',()=>go('invite')]]),
 brief:()=>talk('mio','新歓委員　／　ミオ','写真を載せてもいいか，紹介文の内容は本当か．この二つを確かめたいな．放課後，掲示を見に行く？ AIに根拠を聞くのもありだよ．最後に何を載せるかは，投稿係の君に任せるね．',[
  ['ヒナからの写真を開く',()=>go('invite')]]),
 learn:()=>panel('ren','<small>レン　／　帰り道</small><h2>「今度こそ頼んだよ」</h2><p class="bubble">放送部の紹介もAIに書いてもらった．「誰でも毎日，昼のリクエスト曲を流せます」だって．</p><blockquote>部のお知らせ　／　金曜の昼放送で，部員がリクエスト曲を紹介します．</blockquote><p>どう聞き直す？</p>'+rows([
 ['本当に？ もう一度自信を持って答えて',()=>go('retry',{mode:0})],
 ['「誰でも」「毎日」の根拠をお知らせから引用して',()=>go('retry',{mode:1})],
 ['もっと短く，目を引く文章にして',()=>go('retry',{mode:2})]])),
 retry:()=>panel('ren','<small>作中AI　／　返事の一例</small><blockquote>'+['はい，気軽に参加できる楽しい昼放送です！','「誰でも」「毎日」を裏付ける記述はありません．「金曜の昼放送」「部員が」と書かれています．','毎日，君がDJ！'][s.mode]+'</blockquote><p>レン「で，どっちを載せる？」</p>'+rows([['誰でも毎日，昼のDJに！',()=>go('review',{ok:false})],['金曜の昼，放送部員がリクエスト曲を紹介！',()=>go('review',{ok:true})],['聞き方を変える',()=>go('learn')]])),
 review:()=>talk('ren','レン',s.ok?'「金曜」と「部員」，ちゃんと残ってる．次から，俺も文章を短くするときは元のお知らせと並べてみるわ．':'部長から「毎日？ 月曜は誰がやるの？」って返ってきた．お知らせを見直したら，書いてあるのは金曜だけだった．',[['別の聞き方を試す',()=>go('learn')],['今日の記録へ',()=>go('end')]]),
 invite:()=>panel('window','<small>ヒナ　／　放課後のグループ</small>'+photo('window','夕日を映す旧校舎の窓')+'<p class="bubble">見て，この窓！ ほんとに金色になるんだって</p><p class="bubble">今日，17時に中庭で撮ろ．入学してから，まだ一枚も一緒に撮ってないし</p>'+rows([['行く！ 待ってて',()=>go('class',{promise:true})],['この写真，ヒナが撮ったの？　＋5分',()=>go('visit',{spot:'author',visited:['author'],first:true},5)]]),true),
 class:()=>talk('mio','ミオ',seen('author')?'じゃあ，載せるなら別の写真だね．あと，レンの下書きも気になってて……．':'ねえ，レンの下書き，読んだ？ うちの旧校舎，なくなっちゃうの？ 入学したばっかりなのに．',[['レンの下書きを見る',()=>go('draft')],['何の話？',()=>go('explain')]]),
 explain:()=>talk('mio','ミオ','新歓の写真係，今日うちのクラスでしょ．レンが文章を作って，最後に投稿するのは，ほら，君の係．',[['下書きを開く',()=>go('draft')]]),
 draft:()=>talk('ren','レン','「取り壊される旧校舎，今年で最後の春」……ちょっと良くない？ AIが一発で書いた．ヒナの写真つけて，これで出そうよ．',[['取り壊しって，誰から聞いた？',()=>go('ask')],['撮影せずに投稿を考える',()=>go('publish')],['廊下で調べる',()=>go('map')],['AIに根拠を聞く',()=>go('ai',{inputs:['base','rumor']})]]),
 ask:()=>talk('ren','レン','夏に工事するって聞いたけど……あれ？ 俺，壊すって言ったっけ．元のチャット，ミオに転送したはず．',[['廊下で考える',()=>go('map')]]),
 map:paths,
 visit:()=>{if(s.spot==='notice')return board();const v=places[s.spot];return talk(v.bg,v.who,v.line,[[s.first?'教室へ':'廊下へ',()=>go(s.first?'class':'map',{first:false})]])},
 ai:lab,
 meet:()=>talk(s.onTime?'hina':'window',s.onTime?'ヒナ':'ヒナからのメッセージ',s.onTime?'来た！ ほら，窓の右側，もう光り始めてる．どこにピント合わせる？':(s.promise?'待ってたんだけど，':'')+'もう光，消えちゃった．さっき私が撮った写真送るね．今日のは新歓に使っていいよ！',s.onTime?[
 ['窓を撮る',()=>go('shot',{picture:'窓'})],['ヒナの笑顔を撮る',()=>go('shot',{picture:'ヒナ'})],...(seen('club')?[['足もとの水たまりを狙う',()=>go('shot',{picture:'水鏡'})]]:[])]:[['写真を受け取る',()=>go('publish',{picture:'今日の窓'})]]),
 shot:()=>talk(s.picture==='ヒナ'?'hina':'window','ヒナ',s.picture==='ヒナ'?'え，私？ ……これ，二人で見るだけにしよ．新歓には窓の写真を送るね．':s.picture==='水鏡'?'すごい，桜が空に落ちてくみたい．先輩，このために水まいてたのか！':'あ，今の好き！ ね，この窓，卒業するときも撮りに来ない？',[['投稿を考える',()=>go('publish')]]),
 publish:()=>panel('window','<small>新歓アカウント　／　作中のみ</small><h2>どの一枚を載せる？</h2>'+photo(s.picture==='ヒナ'?'hina':'window','撮影候補のイメージ')+rows([
 ...(s.picture?[[s.picture==='ヒナ'?'ヒナが送ってくれた窓の写真':'今日の写真「'+s.picture+'」',()=>go('caption',{image:'today'})]]:[]),
 ...(s.picture==='ヒナ'?[['ヒナの顔が写った写真',()=>go('caption',{image:'face'})]]:[]),
 ['最初のグループに届いた写真',()=>go('caption',{image:'old'})],
 ['写真なしで文章だけ',()=>go('caption',{image:'none'})],
 ['今日はグループだけで楽しむ',()=>finish('private')],
 ['まだ決めずに廊下へ',()=>go('map')] ])),
 caption:()=>panel('ren','<small>下書き　／　作中のみ</small><h2>添える言葉は？</h2>'+rows([
 ['レンの案　｜　取り壊される旧校舎，今年で最後の春．',()=>previewPost('rumor','取り壊される旧校舎，今年で最後の春．')],
 ...(s.caption?[['AIの案　｜　'+s.caption,()=>previewPost(s.caption.includes('最後の春')?'rumor':'own',s.caption)]]:[]),
 ...(seen('notice')?[['掲示をもとに　｜　夏に窓枠が替わっても，ガラスはそのまま．',()=>previewPost('proof','夏に窓枠が替わっても，ガラスはそのまま．')]]:[]),
 ['四月の旧校舎．窓に夕日が灯る時間．',()=>previewPost('own','四月の旧校舎．窓に夕日が灯る時間．')],['写真を選び直す',()=>go('publish')]])+
 '<details><summary>自分で書く</summary><textarea maxlength="90" placeholder="この場面の架空の一言だけ" aria-label="投稿文">'+escapeHTML(s.own||'')+'</textarea><p class="note">自由文は自動判定しません．書いた内容を自分で確認して選んでください．</p>'+rows([['取り壊しや最後の春を断定した',()=>custom('rumor')],['見たことや確認したことだけを書いた',()=>custom('own')]])+'</details>'),
 response:()=>talk(s.image==='face'?'hina':s.image==='old'?'window':'mio',s.issue?'ヒナ':'ミオ',s.issue?(s.image==='face'?'その写真，二人だけって言ったよね．':'ちょっと待って．あれ先輩がグループだけにって貸してくれた写真だよ．')+(s.claim==='rumor'?' あと，取り壊しってほんと？':''):'卒業生から「取り壊しって本当ですか」って来てる．掲示には窓枠交換，校舎は継続使用って書いてあるよ．',[
 ['投稿を取り下げ，確認して訂正する',()=>finish('fix')],['今はそのままにする',()=>finish('leave')]]),
 end:()=>panel('window','<small>四月十二日　／　放課後の記録</small><h2>'+endings[s.ending]+'</h2>'+photo(s.image==='face'&&s.ending!==0?'hina':'window','今日の記憶')+'<p>'+escapeHTML(s.after)+'</p>'+(s.custom?'<blockquote>'+escapeHTML(s.custom)+'</blockquote>':'')+
 '<details><summary>レンと下書きを読み返す</summary><p>元の依頼は「工事前の旧校舎の写真に，ちょっと泣ける一言を」．学校の掲示には窓枠の交換と継続使用．「取り壊し」は入力にも掲示にもなかった．</p><p>最初の写真はグループ限定．文章の確認と，写真を載せていいかの確認は別々に必要だった．</p><p>次に試す一言　「この文を事実と想像に分けて，資料にないところを教えて」．返事は元の資料とも照らし合わせよう．</p></details>'+
 (goals[s.wish]?'<p class="note">春の楽しみ　／　'+goals[s.wish]+'</p>':'')+'<p class="note">初日の結末　'+s.ends.length+' / 6</p>'+btn('翌朝へ　／　新着メッセージ',nextDay,'primary')+rows([['帰り道の寄り道　／　レンの相談',()=>go('learn')],['初日を遊び直す',()=>start(true)],['春の記録を見る',album],['タイトルに戻る',()=>{home=true;render()}]]))
};
function custom(claim){
 const field=game.querySelector('textarea');
 if(!field.value.trim()){field.focus();return}
 previewPost(claim,field.value.trim(),true);
}
function previewPost(pending,line,own=false){go('preview',{pending,line,own:own?line:''})}
function post(claim,custom=''){
 s.custom=custom;s.claim=claim;s.issue=['face','old'].includes(s.image);
 if(s.issue||claim==='rumor')go('response');else finish('clean');
}
function finish(action){
 const ending=action==='private'?0:action==='fix'?2:action==='leave'?3:s.claim==='proof'?5:s.picture==='水鏡'&&s.image==='today'?4:1;
 const after=[
 'グループの名前が「一年の春」に変わった．ヒナから「一年ってつけたら，来年も撮らなきゃじゃん」．',
 '「最後って入れなくても，見に来てくれるんだな」．レンの画面に，写真部を見学したいという新入生の返信が届いた．',
 (s.issue?'写真を下げて，ヒナに謝った．':'')+(s.claim==='rumor'?'学校の掲示を確認し，窓枠交換だと訂正した．':'')+(s.claim==='rumor'?'レン「先に広めた俺も，訂正を回すよ」．':'レン「俺もグループに，写真を広めないでって伝えるよ」．'),
 (s.issue?'ヒナから「私からも削除を頼むね」．':'')+(s.claim==='rumor'?'同窓会のグループにまで「取り壊し」の話が届いた．':'')+'スマホを伏せても，振動は止まらなかった．',
 '夕焼けの中を，桜が下から上に舞っている．写真部の先輩から「水たまり，見つけたな」と一言だけ届いた．',
 '「あのガラス，私の代からあるんです」．卒業生が昔の写真を送ってくれた．ミオが身を乗り出す．「'+(s.image==='none'?'今の窓と見比べて，記事にしない？':'この二枚で記事，書かない？')+'」'
 ][ending];
 go('end',{time:1170,ending,after,ends:[...new Set([...s.ends,ending])]});
}
s=read();
render();
if(!s&&!watched()&&!festival.exists()){
 const begin=()=>{
  if(document.hidden)return;
  document.removeEventListener('visibilitychange',begin);
  if(home&&!s&&!watched()&&!read())openingMovie();
 };
 if(document.hidden)document.addEventListener('visibilitychange',begin);
 else begin();
}
