const h=W().__h,r=W().__r,{K,D}=r,rd=GM_.rounds[0],E={...h.read(rd.mine),s:0};
h.hunt({room:rd.room,seats:[0],name:()=>'Manu',all:60000,was:null,up:()=>{},start:async()=>({gone:0,list:[E]}),keep:()=>{},go:()=>{}});
await until(()=>K.page==='tw-dhhu'&&K.pg._t);await wait(900);const P=K.pg;P.querySelector('.hd-tk').remove();
const f=D('div','tw-pa hd-sa',P),t_=D('textarea','',f);t_.rows=1;t_.placeholder='Your first name';const n=D('small','',f);n.textContent='So Manu knows who found her.';
const B=K.box(),w=Math.min(B.W-36,400);f.style.left=(B.W-w)/2+'px';f.style.width=w+'px';f.style.top=(B.H-Math.max(96,K.bt.offsetHeight)-B.SA[2]-f.offsetHeight-20)+'px';
r.say('Manu hid her here, and she lasted 41 seconds. Can you find her faster?',6e5);await wait(2500);return errs