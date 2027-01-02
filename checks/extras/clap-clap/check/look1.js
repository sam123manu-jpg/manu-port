(async()=>{const X=await require('./lib-clap.js')(process.argv[2],process.argv[3]);const w=await X.K.world(3,{bare:1,names:['Mia','Leo','Ana']});
const a=await X.phone(w,w.A,'Manu',{dev:process.env.DEV||'phone'});await a.T(()=>happyTwo.go());await a.w(1500);await a.sh('games');if(!await a.on('Clap Clap')&&await a.on('Start something new'))await a.tap('Start something new');await a.tap('Clap Clap');await a.w(500);await a.sh('signs');await a.tap('Play');await a.w(300);await a.sh('home');
await a.tap('Climb with Ember');await a.w(300);await a.sh('mountain');await a.tap('Start climbing');await a.w(300);await a.sh('ember');
for(const s of[0,0,4]){await a.sign(s);await a.w(300);await a.sh('clap');await a.w(560);await a.sh('open');await a.w(1000);await a.sh('after')}
console.log('over',await a.over());await X.done('looked')})().catch(e=>{console.log('STOP',String(e.message).slice(0,600));process.exit(1)});
