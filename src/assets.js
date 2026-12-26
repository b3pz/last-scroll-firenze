import {spriteCatalog} from './sprite-catalog.js?v=15';
const baseAssets=[
 ['characters','Lapo','lapo.png'],['characters','Sara','characters/sara.png'],
 ['characters','Teresa','signora.png'],['characters','Nico','characters/nico.png'],
 ['characters','La presenza','characters/presenza.png'],['characters','Papà e Lapo bambino','characters/padre-lapo.png'],
 ['objects','Telefono','objects/telefono.png'],['objects','Ponte di cartone','objects/ponte-cartone.png'],
 ['objects','Foto di famiglia','objects/foto.png'],['objects','Borse e arance','objects/borse.png'],
 ['objects','Sacchetto del dolce','objects/dolce.png'],['objects','Disegno del ponte','objects/disegno.png'],
 ['photos','Ponte Vecchio · feed','feed/ponte.jpg'],['photos','Tavola di Natale · feed','feed/tavola.jpg'],
 ['scenes','Casa di Lapo','casa.png'],['scenes','Lungarno','firenze.png'],
 ['scenes','La cucina di allora','ricordo.png'],['scenes','Piazza della Signoria','futuro.png'],['scenes','La cena','cena.jpg'],
 ['animations','Teresa · cammino','animations/teresa.png'],['animations','Nico · cammino','animations/nico.png'],
 ['animations','Sara · cammino','animations/sara.png'],['animations','Lapo · cammino','animations/lapo.png'],
 ['animations','Presenza · gesti','animations/presenza.png'],['animations','Papà e Lapo · gesti','animations/padre.png']
].map(([category,name,file])=>({category,name,path:'/assets/'+file}));
export const assets=[...baseAssets,...spriteCatalog];
export const sceneArt={
 room:'objects/foto.png',message:'characters/sara.png',visitor:'characters/presenza.png',
 craft:'characters/padre-lapo.png',father:'characters/padre-lapo.png',
 teresa:'signora.png',teresaHelp:'objects/borse.png',teresaTalk:'signora.png',teresaFilm:'signora.png',
 boy:'characters/nico.png',boyCall:'objects/dolce.png',boyWait:'characters/nico.png',
 drawing:'objects/disegno.png',return:'objects/telefono.png',endingCall:'characters/sara.png'
};
