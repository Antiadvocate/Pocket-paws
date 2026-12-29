() => {
 const ok=(x,tag='')=>{if(!x)throw Error(tag+' '+phase+' '+JSON.stringify(game))}
 const chooseAction=(i=0)=>task.actions[i][1]()
 const set=(a,b,d=['skip','mix','boom','impl'])=>{
  mode=3;start();Object.assign(game,{t:0,hands:[a,b],deck:d});board()
 }
 const finishPreview=()=>{if(phase==='drawPeek')task.complete()}
 const drawAndWait=()=>{draw();finishPreview()}
 const use=(p=game.t)=>{play(p,[0]);if(phase==='reply')chooseAction();finishPreview()}
 const put=()=>{ok(phase==='insert');show=true;render();chooseAction()}
 const pick=(i=0)=>{ok(phase==='choose');task.onPick(i)}
 for(mode of [0,1,2,3]){
  start();ok(game.deck.length===[24,35,35,83][mode])
  ok(game.hands.every(h=>h.length===8&&h.includes('safe')))
  let i=0
  while(phase!=='won'&&i++<220){
   if(phase==='board')drawAndWait()
   else if(phase==='peek')chooseAction()
   else if(phase==='insert')put()
   else throw Error(phase)
  }
  ok(phase==='won')
 }
 for(let j=0;j<50;j++){
  start();let live=[...game.deck,...game.hands.flat()]
  ok(game.stash.length===6&&ids.every(k=>live.includes(k)))
  ok(live.filter(k=>k==='bark').length===2)
  ok(game.deck.includes('impl')&&game.deck.includes('boom'))
 }
 set(['attack'],['skip'],['see','mix','impl','boom']);use()
 drawAndWait();ok(game.t===1&&game.left===1&&phase==='board'&&game.fresh[1]===1)
 drawAndWait();ok(game.t===0&&game.fresh[1]===2)
 openHand(1);ok(focusIndex===2&&game.fresh[1]===-1)
 set(['attack','no'],['attack','no'])
 play(0,[0]);chooseAction(1);chooseAction();chooseAction(1);chooseAction();chooseAction()
 ok(game.left===2);use();ok(game.left===4&&game.t===0)
 set(['c0','wild'],['safe']);play(0,[0,1]);chooseAction();ok(game.hands[0][0]==='safe')
 set(['favor'],['c0']);use();pick();ok(game.hands[0][0]==='c0')
 set(['skip','skip','skip'],['safe']);play(0,[0,1,2]);chooseAction();document.querySelector('#want').value='safe';chooseAction();ok(game.hands[0][0]==='safe')
 for(let k of ['rev','super','bottom','five','alter','swap','bomb','share','bury','mix','see','skip','alter5']){
  set([k],['no']);use()
  if(phase==='future'){chooseAction();if(phase==='shared')chooseAction()}
  if(phase==='insert')put()
  if(phase==='peek')chooseAction()
  ok(phase==='board',k)
 }
 set(['safe','streak'],[],['impl','boom']);drawAndWait();ok(game.up);put()
 ok(game.deck[0]==='impl');game.t=0;drawAndWait();ok(phase==='won'&&viewer===1)
 set(['streak','safe'],['favor'],['boom','impl']);drawAndWait();ok(game.hands[0].includes('boom'));use();pick(0);put()
 ok(game.hands[1][0]==='streak'&&game.deck[0]==='boom'&&!game.hands[0].length)
 set(['bark'],['bark','safe']);use();ok(phase==='saved'&&game.hands[1].length===0&&game.deck.length===4)
 set(['bark','safe'],[]);use();ok(game.bark===0);game.hands[1].push('bark');game.t=1;use();ok(phase==='saved'&&viewer===0)
 set(['bark','bark'],[]);use();ok(phase==='won'&&viewer===0)
 set(['tower','skip'],['favor']);use();game.t=1;use();ok(game.stash.length===5&&game.hands[0][0]==='skip')
 set(['take','safe'],['bury'],['boom','impl']);use();game.t=1;ok(legal(1,['bury']));drawAndWait();chooseAction();ok(viewer===0);put();ok(game.t===0&&!game.take[1])
 set(['personal','target'],[]);use();ok(game.left===3);use();chooseAction();ok(game.left===5&&game.t===1)
 set(['pot','c0'],['c1']);use();pick();pick();ok(game.deck.slice(0,2).join()==='c1,c0')
 set(['garbage','c2'],['c3']);use();pick();pick();ok(game.deck.length===6&&game.deck.includes('c2')&&game.deck.includes('c3'))
 set(['mark','favor'],['c1']);use();ok(game.marks[1][0]===0);use();pick();ok(!game.marks[1].length)
 set(['curse'],['safe'],['boom','impl']);use();ok(game.blind[1]);game.t=1;drawAndWait();put();ok(!game.blind[1])
 set(['curse'],['skip']);use();game.t=1;openHand(1);chooseAction();chooseAction();ok(game.t===0&&game.blind[1])
 set([],['now']);use(1);ok(viewer===1&&phase==='future');chooseAction();ok(game.t===0)
 set(['swap'],[],['c1','c2','impl']);use();ok(game.deck.join()==='impl,c2,c1'&&game.log===title('swap'))
 set(['streak','boom','bomb'],[],['impl','c1']);play(0,[2]);chooseAction();ok(game.deck.length===2&&game.deck.includes('impl')&&!game.deck.includes('boom'))
}
