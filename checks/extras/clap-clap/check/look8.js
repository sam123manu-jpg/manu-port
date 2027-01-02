/* the last breath between two phones: a deadly hit that does not end it */
process.env.HEALTH??='2';process.env.CHANCE??='1';
(async()=>{const X=await require('./lib-clap.js')(process.argv[2],process.argv[3],'lbr');const w=await X.K.world(1,{bare:1,names:['Mia']});
const[a,m]=await Promise.all([X.phone(w,w.A,'Manu'),X.phone(w,w.P[0],'Mia',{dev:'s'})]);for(const x of[a,m])await x.T(()=>happyRing.tip('clap'));
await a.T(()=>happyTwo.go());await a.w(900);await a.tap('Clap Clap');await a.tap('Play a friend');await a.tap('Mia');await X.is('lobby',a.at,'clb');await m.T(()=>happyRing.look());await m.T(()=>happyTwo.go(happyRing.games[0].id));await X.is('asked',m.at,'cas');await m.tap('I’m in');await X.is('duel',m.at,'cdl');await X.is('duel a',a.at,'cdl');
const ms=()=>a.g().then(g=>{const q=g.rounds[0].ms[0];return[q.ha,q.hb].sort().join()});await X.up(2,a,m);await Promise.all([a.sign(4),m.sign(0)]);
await X.is('both phones show it',async()=>!!(await a.T(()=>!!document.querySelector('.cl-big.lb')))&&!!(await m.T(()=>!!document.querySelector('.cl-big.lb'))),true,9000);await a.w(350);await a.sh('breath');await m.sh('breath');console.log((await m.text()).slice(0,200));await X.is('1 health is left',ms,'1,2');
await X.is('she has four charges',()=>m.T(()=>[...document.querySelectorAll('.cl-n')].pop().textContent),'4');await m.w(1500);await m.sh('after');
/* only once in a duel: the next deadly hit ends it */await X.up(2,a,m);await Promise.all([a.sign(4),m.sign(0)]);await X.is('the next one ends it',a.at,'cen');await X.done('the last breath works')})().catch(e=>{console.log('STOP',String(e.message).slice(0,700));process.exit(1)});
