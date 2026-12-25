/* node names.js <happy folder> : names of pictures, flowers and kinds in the cabin must be the same in every language.
   A word card such as 'stars' once had the same spelling as the picture "stars": make.py translated both, and the picture was gone in seven languages (25 Dec 2026). */
const fs=require('fs'),N=process.argv[2],rd=l=>fs.readFileSync(`${N}/ember/${l}cabin.js`,'utf8'),en=rd('');let bad=0;
const pics=fs.readdirSync(N+'/img/cabin').map(f=>f.match(/^jig-pic-(\w+)\.webp$/)).filter(Boolean).map(m=>m[1]);
const cnt=(s,k)=>['"','\'','`'].reduce((a,q)=>a+s.split(q+k+q).length-1,0);
/* names = picture names + every key that stands before a list or an object in quotes, + all quoted parts of img('...') */
const names=new Set(pics);for(const m of en.matchAll(/\[["']([a-z][a-z0-9-]{2,})["'],/g))names.add(m[1]);for(const m of en.matchAll(/(?:===?|!==?|case )["']([a-z][a-z0-9-]{2,})["']/g))names.add(m[1]);
for(const l of['hi','es','pt','br','de','fr','ar']){const s=rd(l+'/');for(const k of names){const a=cnt(en,k),b=cnt(s,k);if(a!==b){bad++;console.log(`BAD  ${l}: '${k}' stands ${a} times in English, ${b} times here`)}}
 for(const m of new Set([...en.matchAll(/img\(["']([\w-]+)["']/g)].map(x=>x[1])))if(!s.includes(m)){bad++;console.log(`BAD  ${l}: picture ${m} is gone`)}}
console.log(bad?bad+' BAD: names in the code were translated. Give the text its own spelling':`names of ${pics.length} pictures and ${names.size-pics.length} other things are the same in every language`);process.exit(bad?1:0)
