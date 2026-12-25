"""tr/NN.txt + extra.txt -> all/cabin-games.txt, patch-cab.json"""
import json,glob,re
s={t['i']:t['k'] for t in json.load(open('/tmp/g/num.json'))};out=['# The words of the games in Ember\'s cabin (ember/cabin.js: cooking, flowers, puzzle, garden). +|cabJs::English|hi|es|pt|br|de|fr|ar']
for f in sorted(glob.glob('/tmp/g/tr/[0-9]*.txt')):
    for l in open(f,encoding='utf8'):
        l=l.rstrip('\n')
        if not l:continue
        p=l.split('|')
        out.append('+|cabJs::'+s[int(p[0])].replace('|','¦')+'|'+'|'.join(p[1:]))
for l in open('/tmp/g/extra.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if l:out.append('+|cabJs::'+l[2:])
open('/tmp/r2/lang/all/cabin-games.txt','w',encoding='utf8').write('\n'.join(out)+'\n')
K=dict(
hi="पॉपी,पॉपी;डेज़ी,डेज़ी;कॉर्नफ़्लावर,कॉर्नफ़्लावर;बटरकप,बटरकप;गुलाबी कॉसमॉस,गुलाबी कॉसमॉस;लैवेंडर,लैवेंडर;रात का फूल,रात के फूल;पुदीना,पुदीना;चार पत्तियों वाला क्लोवर,चार पत्तियों वाले क्लोवर;सूरजमुखी,सूरजमुखी;ट्यूलिप,ट्यूलिप;बैंगनी ट्यूलिप,बैंगनी ट्यूलिप;गुलाबी लूपिन,गुलाबी लूपिन;पीला लूपिन,पीले लूपिन;ब्लूबेल,ब्लूबेल;थिसल,थिसल;गेंदा,गेंदे;फ़ॉरगेट-मी-नॉट,फ़ॉरगेट-मी-नॉट;लेस वाला फूल,लेस वाले फूल;जंगली गुलाब,जंगली गुलाब;पियोनी,पियोनी;गेहूँ,गेहूँ;नारंगी पॉपी,नारंगी पॉपी;लाल कॉर्नफ़्लावर,लाल कॉर्नफ़्लावर;सफ़ेद कॉसमॉस,सफ़ेद कॉसमॉस",
es="amapola,amapolas;margarita,margaritas;aciano,acianos;botón de oro,botones de oro;cosmos rosa,cosmos rosas;lavanda,lavanda;flor nocturna,flores nocturnas;menta,menta;trébol de cuatro hojas,tréboles de cuatro hojas;girasol,girasoles;tulipán,tulipanes;tulipán morado,tulipanes morados;lupino rosa,lupinos rosas;lupino amarillo,lupinos amarillos;campanilla,campanillas;cardo,cardos;caléndula,caléndulas;nomeolvides,nomeolvides;flor de encaje,flores de encaje;rosa silvestre,rosas silvestres;peonía,peonías;espiga de trigo,espigas de trigo;amapola naranja,amapolas naranjas;aciano rojo,acianos rojos;cosmos blanco,cosmos blancos",
pt="papoila,papoilas;margarida,margaridas;centáurea,centáureas;botão-de-ouro,botões-de-ouro;cosmos cor-de-rosa,cosmos cor-de-rosa;alfazema,alfazema;flor da noite,flores da noite;hortelã,hortelã;trevo de quatro folhas,trevos de quatro folhas;girassol,girassóis;tulipa,tulipas;tulipa roxa,tulipas roxas;lupino cor-de-rosa,lupinos cor-de-rosa;lupino amarelo,lupinos amarelos;campainha,campainhas;cardo,cardos;calêndula,calêndulas;não-me-esqueças,não-me-esqueças;flor-de-renda,flores-de-renda;rosa-brava,rosas-bravas;peónia,peónias;espiga de trigo,espigas de trigo;papoila cor de laranja,papoilas cor de laranja;centáurea vermelha,centáureas vermelhas;cosmos branco,cosmos brancos",
br="papoula,papoulas;margarida,margaridas;centáurea,centáureas;botão-de-ouro,botões-de-ouro;cosmos rosa,cosmos rosa;lavanda,lavanda;flor da noite,flores da noite;hortelã,hortelã;trevo de quatro folhas,trevos de quatro folhas;girassol,girassóis;tulipa,tulipas;tulipa roxa,tulipas roxas;lupino rosa,lupinos rosa;lupino amarelo,lupinos amarelos;campainha,campainhas;cardo,cardos;calêndula,calêndulas;não-me-esqueças,não-me-esqueças;flor-de-renda,flores-de-renda;rosa-silvestre,rosas-silvestres;peônia,peônias;espiga de trigo,espigas de trigo;papoula laranja,papoulas laranja;centáurea vermelha,centáureas vermelhas;cosmos branco,cosmos brancos",
de="Mohnblume,Mohnblumen;Gänseblümchen,Gänseblümchen;Kornblume,Kornblumen;Butterblume,Butterblumen;rosa Kosmee,rosa Kosmeen;Lavendel,Lavendel;Nachtblume,Nachtblumen;Minze,Minze;vierblättriges Kleeblatt,vierblättrige Kleeblätter;Sonnenblume,Sonnenblumen;Tulpe,Tulpen;lila Tulpe,lila Tulpen;rosa Lupine,rosa Lupinen;gelbe Lupine,gelbe Lupinen;Glockenblume,Glockenblumen;Distel,Disteln;Ringelblume,Ringelblumen;Vergissmeinnicht,Vergissmeinnicht;Spitzenblume,Spitzenblumen;Wildrose,Wildrosen;Pfingstrose,Pfingstrosen;Weizenähre,Weizenähren;orange Mohnblume,orange Mohnblumen;rote Kornblume,rote Kornblumen;weiße Kosmee,weiße Kosmeen",
fr="coquelicot,coquelicots;pâquerette,pâquerettes;bleuet,bleuets;bouton d’or,boutons d’or;cosmos rose,cosmos roses;lavande,lavande;fleur de nuit,fleurs de nuit;menthe,menthe;trèfle à quatre feuilles,trèfles à quatre feuilles;tournesol,tournesols;tulipe,tulipes;tulipe violette,tulipes violettes;lupin rose,lupins roses;lupin jaune,lupins jaunes;clochette,clochettes;chardon,chardons;souci,soucis;myosotis,myosotis;fleur de dentelle,fleurs de dentelle;rose sauvage,roses sauvages;pivoine,pivoines;épi de blé,épis de blé;pavot orange,pavots orange;bleuet rouge,bleuets rouges;cosmos blanc,cosmos blancs",
ar="شقائق النعمان,شقائق النعمان;أقحوان,أقحوان;قنطريون,قنطريون;حوذان,حوذان;كوزموس وردي,كوزموس وردي;خزامى,خزامى;زهرة الليل,زهرة الليل;نعناع,نعناع;برسيمة بأربع أوراق,برسيمة بأربع أوراق;دوّار الشمس,دوّار الشمس;توليب,توليب;توليب بنفسجي,توليب بنفسجي;ترمس وردي,ترمس وردي;ترمس أصفر,ترمس أصفر;جُريسة,جُريسات;زهرة شوك,أزهار شوك;قطيفة,قطيفة;زهرة لا تنسني,أزهار لا تنسني;زهرة الدانتيل,أزهار الدانتيل;ورد بري,ورد بري;فاوانيا,فاوانيا;سنابل قمح,سنابل قمح;شقائق نعمان برتقالية,شقائق نعمان برتقالية;قنطريون أحمر,قنطريون أحمر;كوزموس أبيض,كوزموس أبيض")
ORDER='pdcbolnmxutTiIehgfqryaPCO'
AN=",an=w=>(/^[aeiou]/.test(w)?'an ':'a ')+w;"
YN="k==='Yes'"
P={"about":"The games in Ember's cabin (ember/cabin.js, in <script id=\"cabJs\">). pre: before the texts are translated. What you answered is always kept in English, so the games still know it when you change the language. %L = the language.",
"pre":[
 [YN,"k===['Yes'][0]",3],
 ["a=>a==='Just a spoon'?'Just a spoon for you. I remember.':a+' would be good with this. You said so.'","a=>a==='Just a spoon'?'Just a spoon for you. I remember.':a==='Bread'?'Bread would be good with this. You said so.':'A cheese toastie would be good with this. You said so.'",1],
 ["if(z[3]&&m.ok)m[z[0]]=a;","if(z[3]&&m.ok)m[z[0]]={melt:['Soft and melted~Still firm~Both, one after the other'.split('~')],sweet:['Very sweet~A little~No sugar'.split('~')],bread:['Bread~A cheese toastie~Just a spoon'.split('~')],slurp:['With a slurp~Very neatly~With a fork'.split('~')],lemon:['Yes, lots~A little~No thank you'.split('~')]}[z[0]][0][z[2].indexOf(a)];",1],
 ["m[z[0]]=m.ok?a:undefined;","m[z[0]]=m.ok?'Edges first~The middle'.split('~')[z[2].indexOf(a)]:undefined;",1],
 ["const MON=['Jan','Feb','Mar','Apr','May','June','July','Aug','Sept','Oct','Nov','Dec'],dayT=","const dayT=",1],
 ["d+' '+MON[m-1]+(y===new Date().getFullYear()?'':' '+y)","new Date(y,m-1,d).toLocaleDateString(undefined,{day:'numeric',month:'short',...(y===new Date().getFullYear()?{}:{year:'numeric'})})",1],
 ["R.al.join(', ').replace(/, (?=[^,]*$)/,R.al.length>1?' and ':', ').replace(/(?!^)\\b[A-Z]/g,s=>s.toLowerCase())","R.al.map(x=>x.toLowerCase()).join(', ')",1],
 ["`some ${KD[k][1]}`:n===1?an(KD[k][1]):`${n} ${KD[k][2]}`","KD[k][1]:n+'\\u00a0'+KD[k][n===1?1:2]",1],
 [AN,";/*KDN*/",1]],
"all":[]}
for l,v in K.items():
    q=[x.split(',') for x in v.split(';')];assert len(q)==25,(l,len(q));assert len(ORDER)==25
    P[l]=[[";/*KDN*/",";"+json.dumps(dict(zip(ORDER,q)),ensure_ascii=False,separators=(',',':')).join(("Object.entries(",").forEach(([k,v])=>{KD[k][1]=v[0];KD[k][2]=v[1]});")),1]]
P['de']+=[["env(safe-area-inset-left)) + 92px)","env(safe-area-inset-left)) + 102px)",1],["R.al.map(x=>x.toLowerCase())","R.al",1],["n.map(x=>x.toLowerCase())","n",1]]
P['ar']+=[["R.al.map(x=>x.toLowerCase()).join(', ')","R.al.join('، ')",1],["n.map(x=>x.toLowerCase()).join(', ')","n.join('، ')",1],["n+'\\u00a0'+KD[k][n===1?1:2]","KD[k][n===1?1:2]+(n>1?' ('+n+')':'')",1],["p.slice(0,-1).join(', ')","p.slice(0,-1).join('، ')",1]]
P['ar'].append(["/* GARDEN CSS END */","/* GARDEN CSS END */\\n/* Arabic: the box stays left to right (things lie where the code puts them), the words do not */.ck *,.fw *,.jg *,.gd *,.ck-nm,.pet-say{unicode-bidi:plaintext}.ck .ck-rc,.ck-page,.ck .ck-st{direction:rtl;text-align:right}.ck .ck-rc{padding:6px 8px 6px 14px}.ck-p-real .ck-page h2,.ck-p-real .ck-page .ck-wi{text-align:right}.jg .jg-sw{direction:rtl}.emb-pet .fw .fw-gb{left:auto;right:18px}.emb-pet:is(.jg-on,.ck-side,.ck-paper) .pet-say{width:fit-content!important;text-align:right!important}@media(min-width:900px),(max-height:479px){.emb-pet.ck-on .pet-say{text-align:right!important}}",1])
DN="@media(max-width:359px){.ck .ck-dn{left:calc(50% + 26px);max-width:calc(100vw - 156px);font-size:14px}}"
for l in K:P[l].append(["/* COOK CSS END */",DN.replace('+ 26px','- 26px')+"/* COOK CSS END */" if l=='ar' else DN+"/* COOK CSS END */",1])
# "Zurueck" and "Retour" are longer than "Back": the paper strip moves a little to the right on a phone
for l,n in(('de',14),('fr',10)):P[l].append(["/* COOK CSS END */","@media(min-width:360px) and (max-width:520px){.ck .ck-dn{left:calc(50% + "+str(n)+"px)}}/* COOK CSS END */",1])
json.dump(P,open('/tmp/r2/lang/patch-cab.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
