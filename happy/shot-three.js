const h=W().__h,r=W().__r,{K,D}=r,rd=GM_.rounds[0],N=['You','Leo','Mehak','Ana'],S=['Fastest so far','','',''];
const list=[0,1,2,3].map(s=>h.read({...rd.mine,s,say:''}));
h.end({room:rd.room,list,res:[{s:0,ms:9000,plus:0,win:true},{s:1,ms:12000,plus:0},{s:2,ms:21000,plus:0},{s:3,ms:38000,plus:0}],hunts:[],name:s=>N[s],me:0,wins:{},laugh:{},laughs:[],next:'Now I hide mine',again:()=>{},up:()=>{},go:()=>{}});
await until(()=>K.page==='tw-dhen'&&K.pg.querySelector('.hd-rw'));await wait(600);
[...K.pg.querySelectorAll('.hd-rw')].forEach((e,i)=>{e.querySelector('b').textContent=N[i];const m=e.querySelector('small');m.textContent=S[i];if(!S[i])m.remove();if(i){e.querySelector('canvas').remove();e.style.paddingLeft='20px';e.style.minHeight='58px'}else m.textContent='\u201CI was the lamp.\u201D'});
[...K.pg.querySelectorAll('.hd-av')].forEach(e=>e.remove());K.btns([r.btn('Now I hide mine',()=>{},'main')]);r.say('You found her in 9 seconds. Nobody was faster!',6e5);await wait(2500);return errs