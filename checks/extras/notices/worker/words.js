/* the words of a notice. x: {lang, from, kinds, n}. English only until Manu has tried it. Never the words of the friend, never "your turn" */
const ONE = {
  gift: n => [`Flowers from ${n}`, 'Tap to put them in your window.'],
  seed: n => [`A seed from ${n}`, 'A new flower for your garden.'],
  note: n => [`A few words from ${n}`, 'Open them when you like.'],
  play: n => [`A new puzzle with ${n}`, 'One part of it is yours.'],
  draw: n => [`A paper with ${n}`, 'One part of it is yours to draw.'],
  guess: n => [`A drawing from ${n}`, 'What is it?'],
  laid: n => [`New pieces from ${n}`, 'Your puzzle has grown.'],
  played: n => [`Your puzzle with ${n} is finished`, 'Come and see the picture.'],
  drawn: n => [`Your drawing with ${n} is open`, 'Come and see what it became.'],
  knows: n => [`${n} knows your drawing`, 'It was a good one.'],
  here: n => [`${n} is here`, 'What you sent is with them now.']
};
const ORDER = ['here', 'gift', 'seed', 'note', 'played', 'drawn', 'play', 'draw', 'guess', 'knows', 'laid'];
export const words = x => { const n = x.from || 'a friend', k = ORDER.filter(o => x.kinds.includes(o)); let [t, b] = k.length === 1 || k[0] === 'here' ? ONE[k[0]](n) : [`News from ${n}`, 'A few things wait for you.']; if (k.length === 2 && k.includes('gift') && k.includes('play')) [t, b] = [`Flowers and a puzzle from ${n}`, 'Both wait for you.']; return { t: t[0].toUpperCase() + t.slice(1), b }; };
