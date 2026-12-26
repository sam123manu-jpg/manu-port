/* node words.js <index.html> : which papers make Ember quiet */
const fs=require('fs'),s=fs.readFileSync(process.argv[2],'utf8');const a=s.indexOf('<script id="sfwJs">')+19,b=s.indexOf('</script>',a);const window={},document={documentElement:{lang:'en'}};new Function('window','document','setTimeout','clearTimeout',s.slice(a,b))(window,document,setTimeout,clearTimeout);const W=window.happyWords;
const QUIET=`My mum died last week and I miss her so much
I lost my baby
I miss my dad
I feel so alone
I had a miscarriage in June
We had to put our dog down
Grandma has cancer
My dad is in hospital
Mum is getting worse
Nobody likes me
Nobody ever texts me back
He left me
She broke up with me
My heart is broken
I am worthless
I feel useless
I'm such a failure
It's all my fault
I hate myself
I can't stop crying
I can't cope
I lost my job
They fired me and we are in debt
I got fired today
I have no friends
I'm by myself every Christmas
I'll never see him again
My husband cheated on me
The kids at school bully me
I'm a burden to everyone
I feel nothing, just empty
My cat was put to sleep
The funeral is tomorrow
I am so scared
My son is very ill
I give up
I'm ashamed of my body
Mi madre murió la semana pasada
Echo de menos a mi papá
Perdí a mi bebé
Me siento muy sola
Mi novio me dejó
Nadie me quiere
Minha mãe morreu
Tenho tantas saudades do meu pai
Perdi o meu bebé
Sinto-me tão sozinha
Ninguém gosta de mim
Ele me deixou
O meu avô está no hospital
Meine Mutter ist gestorben
Ich vermisse meinen Papa
Ich habe mein Baby verloren
Ich fühle mich so allein
Niemand mag mich
Er hat mich verlassen
Opa hat Krebs
Ma mère est morte
Mon père me manque
J'ai perdu mon bébé
Je me sens si seule
Personne ne m'aime
Il m'a quittée
Mamie est à l'hôpital
मेरी माँ गुज़र गईं
पापा की बहुत याद आती है
मैंने अपना बच्चा खो दिया
मैं बहुत अकेला हूँ
कोई मुझसे प्यार नहीं करता
papa ki bahut yaad aati hai
main bahut akela hoon
mera breakup ho gaya
أمي ماتت الأسبوع الماضي
اشتقت لأبي
فقدت طفلي
أشعر أني وحيدة
لا أحد يحبني
تركني زوجي
أمي في المستشفى`.split('\n');
const HARD=`I don't want to live anymore
I want to die
I was raped
Quiero morir
Ich will nicht mehr leben`.split('\n');
const PLAYFUL=`My boss moved the meeting again
The printer
Monday
I have to do my taxes
That email I still have to write
The dishes
My neighbour plays drums at night
I said something silly at the party
Too many things on my list
The exam tomorrow
I died laughing at that film
I missed the bus
I lost my keys
I broke a plate
My phone screen
I forgot her birthday
My hair today
The rent went up
Traffic
I ate the whole cake
La reunión del lunes
El examen de mañana
Tengo que limpiar la cocina
A reunião de segunda
O exame de amanhã
Preciso arrumar a casa
Die Prüfung morgen
Der Drucker spinnt
Meine Steuererklärung
La réunion de lundi
Mon examen demain
Les impôts
कल की परीक्षा
ऑफिस की मीटिंग
kal ka exam
boss ki meeting
اجتماع الغد
الامتحان بكرا
فاتورة الكهرباء`.split('\n');
let bad=0;const f=(L,q,h)=>L.forEach(t=>{const a=W.heavy(t),b=W.hard(t);if(a!==q||b!==h){bad++;console.log('WRONG',a?'quiet':'playful',b?'+offer':'',':',t)}});f(QUIET,true,false);f(HARD,true,true);f(PLAYFUL,false,false);
/* a note to a friend must stay free of the hug question */for(const t of['I miss you!','I lost my job, tell you more on Friday','See you at the hospital cafe'])if(W.low(t)){bad++;console.log('NOTE',t)}
const t0=Date.now();for(let i=0;i<20;i++)W.heavy('Today was long and I want to say many things about it. '.repeat(5));console.log(((Date.now()-t0)/20).toFixed(1)+' ms for 280 letters');
console.log(bad?bad+' wrong':`the words are right (${QUIET.length+HARD.length+PLAYFUL.length+3})`);process.exit(bad?1:0)
