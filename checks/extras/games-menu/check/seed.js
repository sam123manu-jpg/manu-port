const LG="en";
const day=n=>new Date(Date.now()-n*864e5).toISOString(),ymd=day(0).slice(0,10),K=['p8o3d2y7p1c5dhtk','u9uhd2','t2T7tcTit5'];
const part=(i,j)=>({id:'g'+i+j,g:'g'+i+j,k:K[(i+j)%3],m:K[(i+j)%3].slice(4,6),r:'red',v:['w2','p1','w5'][j%3],line:j?'':'I saw these and thought of you.',at:day(i+j*9),days:3,day:ymd}),N=['Mia','Leo','Grandma Rosa'];
const GIFT={u:null,at:0,off:0,em:1,sh0:1,q:[],news:[{id:'n1',f:'f1',name:'Leo',what:'grow',k:K[0],r:'red',v:'w2',at:day(0)}],come:[{id:'c1',f:'f0',name:'Mia',k:K[0],r:'sun',v:'w0',line:'Happy to have you in my life.',at:day(0),quiet:false}],
 spots:N.map((n,i)=>({id:'s'+i,f:'f'+i,name:n,link:true,parts:[0,1].map(j=>part(i,j)),at:day(i)})),gave:[{id:'v1',to:'f1',name:'Leo',k:K[1],r:'red',v:'w5',line:'',at:day(1),got:day(0),code:null}],pages:[{id:'p1',f:'f0',name:'Mia',m:'p8',r:'red',line:'For you.',at:day(20)}],
 shelf:[{id:'m1',f:null,name:'Yours',k:K[2],r:'sky',v:'p1',line:'',at:day(1),mine:1},...N.map((n,i)=>[0,1].map(j=>({...part(i,j),f:'f'+i,name:n,link:true}))).flat()]};
const cab={v:5,been:3,big:9,sw:1,flow:{tip:255,dt:1,vase:{d:ymd,k:K[1],r:'red',v:'p1'},dry:[{d:'2026-12-20',k:K[2],r:'',v:''}]},book:[['2026-12-22','tom',['cream','chilli']]],jig:{done:[{p:{s:'b',k:'berries'},o:'P',n:24,w:1}]}};
module.exports=(o={})=>({'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'1','happy.cnt.off':'1','happy.lang':'"en"','happy.ember.cabin':JSON.stringify({...cab,...o.cab}),...(o.nog?{}:{'happy.gift':JSON.stringify(GIFT)}),...o.more});
