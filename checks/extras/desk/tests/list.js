/* node list.js <happy folder>   is every room of the app in Manu's list of features (desk/list.js), and nothing that is gone? 1 second, no browser */
const fs=require('fs'),path=require('path'),F=path.resolve(process.argv[2]||'');const s=fs.readFileSync(F+'/index.html','utf8'),bad=[];
global.window={};require(F+'/desk/list.js');const L=window.DESK_LIST,all=L.groups.flatMap(g=>g[1]),K=all.map(r=>r[0]),desk=fs.readFileSync(F+'/desk/desk.js','utf8');
const a=s.indexOf('/* every place: name, picture'),b=s.indexOf('\n];',a),rooms=[...s.slice(a,b).matchAll(/^ (?:\/\*[A-Z]+\*\/)?\['([a-z]+)','((?:[^'\\]|\\.)*)'/gm)].map(m=>[m[1],JSON.parse('"'+m[2].replace(/"/g,'\\"')+'"')]);
if(a<0||rooms.length<20)bad.push('the list of rooms in Find was not found: '+rooms.length);
const why=k=>`Add a line for it in desk/list.js (source: happy-web/extras/desk/), then Manu sees it on the Features page. Room: ${k}`;
for(const[k,n]of rooms){if(!K.includes(k))bad.push(`"${n}" is in Find, but not in the list of features. ${why(k)}`);else if(!desk.includes(`['${k}','${n}']`)&&!desk.includes(`${k}:'${n}'`))bad.push(`"${n}" has another name on the desk (${k})`)}
const known=[...rooms.map(r=>r[0]),'tour','tell','me',...(s.includes("/*TWO*/['two','Play with a friend'")?['two']:[]),...(s.includes('<!-- DRAW START')?['draw']:[]),...(s.includes("/*GIF*/['flw','Pick flowers'")?['flw','grd']:[]),...(s.includes("/*WTH*/['eve',")?['eve']:[])];for(const k of K)if(k[0]!=='~'&&!known.includes(k))bad.push(`${k} is in the list of features, but not in the app any more`);
if(new Set(K).size!==K.length)bad.push('a name stands twice');for(const k of K)if(!/^~?[a-z]{2,20}$/.test(k))bad.push('the database takes no mark for '+k);
for(const p of L.likes)if(!fs.existsSync(`${F}/desk/look-${p[1]}.webp`))bad.push('no picture for '+p[0]);
/* what Ember can learn stands in the app under TOP and in topics() */
const t=s.slice(s.indexOf("const TK='happy.ember.taste'"),s.indexOf('let taste=LS.get')),T=[...t.matchAll(/[{,\s]([a-z]+):\/\\b/g)].map(m=>m[1]).concat([...t.matchAll(/a\.push\('([a-z]+)'\)/g)].map(m=>m[1])),P=L.likes.map(x=>x[1]);
for(const k of new Set(T))if(!P.includes(k))bad.push(`Ember learns "${k}" now, but the Ember page of the desk does not say so`);for(const k of P)if(!T.includes(k))bad.push(`The Ember page says she learns "${k}", but the app does not`);
console.log(bad.length?bad.map(x=>'NO  '+x).join('\n'):`the list of features is right, ${rooms.length} rooms, ${K.length} lines`);process.exit(bad.length?1:0);
