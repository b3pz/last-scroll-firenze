// Narrative state for the first-person adventure.
const spot=(id,label,x,y,d,kind='inspect',to='')=>({id,label,x,y,d,kind,to});
const option=(label,to,requires='',flag='')=>({label,to,requires,flag});
export const rooms={
 home:{scene:'casa',chapter:0,time:'23:00',title:'Un minuto ancora',text:'È la Vigilia, il primo Natale senza papà. Sara mi aspetta per il brindisi di mezzanotte. Casa sua è a pochi minuti. Mi siedo sul divano e apro il telefono.',
  spots:[spot('phone','Telefono',.85,.62,.65,'phone'),spot('photo','Fotografia',.85,.52,.65),spot('coat','Porta e cappotto',.10,.55,.65),spot('clock','Finestra',.84,.27,.5)],
 choices:[option('Segui la voce','presence','video')]},
 presence:{scene:'casa',chapter:1,time:'23:10',title:'Il Tempo alla finestra',text:'La stanza si ferma. Nel riflesso della finestra appare una figura. «Mi chiamo il Tempo, se ti serve un nome.»',
  actors:[['presenza','indica',.72,.80,.52]],spots:[spot('tempo','Parla con il Tempo',.72,.47,.7,'talk'),spot('photo','Foto di famiglia',.85,.52,.65),spot('cartone','Pezzo di cartone',.70,.69,.65),spot('phone','Telefono',.85,.62,.65,'phone')],
  choices:[option('Segui il Tempo in cucina','memory','presenceReady')]},
 memory:{scene:'cucina',chapter:2,time:'23:20',title:'Il ponte di papà',text:'La cucina torna quella dell’infanzia. Papà prepara il cartone. Sara bambina disegna il ponte. «Se ognuno tiene un pezzo, forse riusciamo a farlo stare in piedi.»',
  actors:[['padre','ride',.79,.78,.47],['sara_bambina','disegna',.62,.76,.30],['lapo_bambino','arco',.48,.77,.30]],
  spots:[spot('bridge','Costruisci il ponte',.60,.55,.75,'bridge'),spot('father','Parla con papà',.79,.41,.65,'talk'),spot('drawing','Disegno di Sara',.48,.59,.65)],
  choices:[option('Esci sul Lungarno','street','bridgeDone')]},
 street:{scene:'lungarno',chapter:3,time:'23:35',title:'Firenze scorre',text:'Il vento mi sfiora il viso. Teresa perde alcune arance. Più avanti Nico aspetta davanti a un portone. Posso avvicinarmi a entrambi.',
  actors:[['teresa','attesa',.67,.82,.39]],spots:[spot('teresa','Avvicinati a Teresa',.67,.60,.72,'go','teresa'),spot('nico','Portone di Nico',.32,.56,.7,'go','nico'),spot('phone','Telefono',.50,.85,.55,'phone')],
  choices:[option('Prosegui in Piazza della Signoria','future')]},
 teresa:{scene:'lungarno',chapter:3,time:'23:35',title:'«Mi dà una mano?»',text:'Teresa cerca di tenere ferme le borse. «Mio marito mi aspetta. Le arance sono per dopo cena.»',
  actors:[['teresa','parla',.67,.86,.54]],spots:[],choices:[option('Raccogli le arance','fruit'),option('Chiedi come sta','teresaTalk'),option('Filma la scena','film'),option('Torna al Lungarno','street')]},
 teresaTalk:{scene:'lungarno',chapter:3,time:'23:35',title:'Una voce vicino',text:'«Dopo un incidente cammina con il bastone. Stasera volevo fargli trovare tutto pronto.» Teresa si ferma ad ascoltarmi.',
  actors:[['teresa','parla',.67,.86,.54]],spots:[],choices:[option('Raccogli le arance','fruit'),option('Salutala','street','','listened')]},
 film:{scene:'lungarno',chapter:3,time:'23:35',title:'«Per favore, lasci perdere.»',text:'Teresa si copre il viso. Il telefono mi chiede se voglio pubblicare il video.',
  actors:[['teresa','attesa',.67,.86,.54]],spots:[],choices:[option('Interrompi e aiuta','fruit','','recorded'),option('Pubblica','published','','published'),option('Torna al Lungarno','street','','recorded')]},
 published:{scene:'lungarno',chapter:3,time:'23:35',title:'Il video è online',text:'Arrivano cuori. Teresa si allontana con le borse. Posso ancora chiederle scusa.',
  actors:[['teresa','cammina',.75,.87,.47]],spots:[],choices:[option('Chiedi scusa e aiuta','fruit','','apologized'),option('Torna al Lungarno','street')]},
 fruit:{scene:'arance',chapter:3,time:'23:35',title:'Le arance',text:'Tre arance sono cadute vicino alla borsa. Selezionale e mettile nella borsa.',
  spots:[spot('collect','Raccogli le arance',.55,.65,.6,'fruit')],choices:[option('Saluta Teresa','street','helped')]},
 nico:{scene:'portone',chapter:3,time:'23:35',title:'Il portone chiuso',text:'Nico stringe un sacchetto di dolci. «Il citofono non va e il telefono è scarico. Mia sorella mi aspetta.»',
  actors:[['nico','attesa',.70,.86,.52]],spots:[],choices:[option('Presta il telefono','nicoCall'),option('Aspetta con lui','nicoWait','','waited'),option('Torna al Lungarno','street')]},
 nicoCall:{scene:'portone',chapter:3,time:'23:35',title:'Il numero di sua sorella',text:'Nico detta il numero. Avvia la chiamata sul telefono.',
  actors:[['nico','numero',.70,.86,.52]],spots:[spot('callNico','Chiama la sorella di Nico',.52,.68,.65,'call')],choices:[option('Restituisci il telefono','street','lent')]},
 nicoWait:{scene:'portone',chapter:3,time:'23:35',title:'Un minuto insieme',text:'Un vicino apre il portone. «Pensavo di dover aspettare ancora», dice Nico. «Questi sono i dolci preferiti di mia sorella.»',
  actors:[['nico','dolci',.70,.86,.52]],spots:[],choices:[option('Torna al Lungarno','street')]},
 future:{scene:'futuro',chapter:4,time:'23:50',title:'Il futuro che nessuno guarda',text:'La piazza è la stessa, molti anni dopo. Una madre guarda il telefono mentre suo figlio le mostra un disegno. Il Tempo sussurra «Guarda chi aspetta».',
  spots:[spot('mother','La madre',.81,.38,.72,'observe'),spot('child','Il disegno',.65,.60,.72,'observe'),spot('clock','L’orologio',.45,.21,.65,'observe')],
  choices:[option('Guarda il disegno','futureAnswer','observed','drawing'),option('Guarda gli schermi','futureAnswer','observed','screens')]},
 futureAnswer:{scene:'futuro',chapter:4,time:'23:50',title:'«Quanto tempo hai?»',text:'Il bambino piega il foglio. Riconosco gli archi del ponte. Il Tempo mi chiede quanto tempo ho per chi mi è vicino.',
  spots:[],choices:[option('Non me ne ero accorto','empty','','noticed'),option('Anche io faccio così','empty','','admitted'),option('Resta in silenzio','empty','','silent')]},
 empty:{scene:'casaFutura',chapter:4,time:'23:55',title:'La sedia vuota',text:'Casa mia, tra molti anni. La sedia vicino alla finestra è vuota. Nella chat di Sara i messaggi sono sempre più distanti. È un futuro possibile.',
  spots:[spot('chair','Sedia vuota',.72,.57,.65),spot('futureChat','Chat di Sara',.53,.70,.65,'phone')],
  choices:[option('Torna al presente','return')]},
 return:{scene:'casa',chapter:5,time:'23:59',title:'Prima di mezzanotte',text:'L’orologio riparte. Sara chiama. Ho ancora il tempo di scegliere come trascorrere questa notte.',
  spots:[spot('callSara','Rispondi a Sara',.85,.62,.65,'call'),spot('coat','Cappotto',.10,.55,.65)],
  choices:[option('Raggiungi Sara','endingHome','answeredSara'),option('Esci sul Lungarno','endingStreet'),option('Torna al feed','endingFeed')]},
 endingHome:{scene:'cena',chapter:5,time:'00:00',title:'La porta aperta',text:'Sara mi apre. «Pensavo non venissi più.» Prendo il posto vicino a lei per il brindisi.',spots:[],choices:[]},
 endingStreet:{scene:'lungarno',chapter:5,time:'00:00',title:'Una mano',text:'Torno sul Lungarno e scrivo a Sara che arriverò più tardi. Firenze ha ancora una voce.',spots:[],choices:[]},
 endingFeed:{scene:'casa',chapter:5,time:'00:00',title:'Ancora un video',text:'Le campane suonano. Il feed mostra la stanza da dietro il divano. Il pollice ricomincia a scorrere.',spots:[],choices:[]}
};
export const inspectText={
 photo:'Sara ha un pennarello in mano. Papà sorride. Ricordo il giorno in cui abbiamo costruito il ponte.',
 coat:'Il cappotto è pronto, con le chiavi nella tasca. Casa di Sara è a pochi minuti.',
 clock:'Fuori passano due persone con un pacchetto. Si fermano a ridere. La luce resta immobile quando il Tempo arriva.',
 cartone:'Sul cartone c’è ancora una macchia di colla. Papà non aveva fotografato quel pomeriggio.',
 drawing:'Sara ha disegnato due archi storti e un piccolo fiume blu.',
 chair:'La sedia è vuota. È un futuro possibile, fatto di anni di messaggi rimasti senza risposta.'
};
export const feedPosts=[
 ['@firenze.luci','Le luci della piazza','Un giro per Firenze alla Vigilia.','feed/ponte.jpg'],
 ['@insieme.ora','Una cena per tutti','La mensa cerca volontari per la serata.','feed/tavola.jpg'],
 ['@lungarno.live','Una scena sul Lungarno','Una persona ha perso la spesa. Il video continua.','scenes/lungarno.jpg'],
 ['@00:00','Un video di te','La stanza è ripresa da dietro il divano.','scenes/casa.jpg']
];
export const conversations={
 tempo:[
  ['Perché proprio me?','«Perché hai ancora una persona che ti aspetta.»'],
  ['Hai mandato tu il video?','«Volevo che guardassi fuori dal telefono.»'],
  ['Posso andare via?','«La porta è lì. Prima di aprirla, guarda cosa hai lasciato sul tavolo.»']],
 father:[
  ['Perché lo ricordo così bene?','«Perché eravamo qui, tutti e tre.»'],
  ['Ti manca Sara quando non viene?','«Mi piace quando mi racconta la sua giornata. Le cose piccole, soprattutto.»'],
  ['Posso restare ancora un po’?','«Un altro momento sì. Poi tua sorella ti aspetta.»']]
};
export const initial=()=>({node:'home',flags:{},seen:{},bridge:[],sign:'',fruit:[],observed:[],reply:'',callReply:'',history:[]});
export function allowed(s,req){
 if(!req)return true;
 if(req==='presenceReady')return !!s.flags.tempoAsked&&['photo','cartone','phone'].filter(k=>s.seen[k]).length>=2;
 if(req==='observed')return s.observed.length===3;
 if(req==='answeredSara')return !!s.callReply;
 return !!s.flags[req];
}
export function transition(state,event){
 const s=structuredClone(state);
 const mark=k=>{s.flags[k]=true;};
 if(event.type==='back'){
  const p=s.history.pop();return p?{...p,history:s.history}:s;
 }
 if(event.type==='go'){
  const room=rooms[s.node],choice=room.choices.find(c=>c.to===event.to);
  const spot=room.spots.find(p=>p.kind==='go'&&p.to===event.to);
  if(!rooms[event.to]||(!choice&&!spot)||choice&&!allowed(s,choice.requires))return state;
  const {history,...snapshot}=s;s.history=[...history,snapshot].slice(-50);
  if(choice?.flag)mark(choice.flag);s.node=event.to;return s;
 }
 if(event.type==='inspect'){s.seen[event.id]=true;return s;}
 if(event.type==='talk'){mark(event.id+'Asked');return s;}
 if(event.type==='video'){mark('video');return s;}
 if(event.type==='watch'){mark('watched');return s;}
 if(event.type==='reply'){s.reply=event.value;return s;}
 if(event.type==='bridge'){
  const order=['base','archi','corrimano'];
  if(event.id===order[s.bridge.length])s.bridge.push(event.id);
  return s;
 }
 if(event.type==='sign'&&s.bridge.length===3){s.sign=event.value;mark('bridgeDone');return s;}
 if(event.type==='fruit'&&!s.fruit.includes(event.id)&&['1','2','3'].includes(event.id)){
  s.fruit.push(event.id);if(s.fruit.length===3)mark('helped');return s;
 }
 if(event.type==='observe'&&!s.observed.includes(event.id)&&['mother','child','clock'].includes(event.id)){s.observed.push(event.id);return s;}
 if(event.type==='call'&&event.id==='nico'){mark('lent');return s;}
 if(event.type==='call'&&event.id==='sara'){s.callReply=event.value;return s;}
 return state;
}
export function endingText(s){
 if(s.node==='endingHome'){
  if(s.flags.helped&&s.flags.lent)return {title:'Qui, adesso',text:'Sul tavolo ritrovo il ponte con il cartello «'+s.sign+'». Racconto a Sara di Teresa e Nico. Lei tiene fermo un lato mentre sistemo l’altro. «Buon Natale, Lapo.»'};
  return {title:'La porta aperta',text:'Sara mi apre. «Pensavo non venissi più.» Le chiedo scusa e mi siedo accanto a lei per il brindisi.'};
 }
 if(s.node==='endingStreet'){
  const teresa=s.flags.helped?'Teresa mi saluta per nome.':s.flags.published?'Teresa mi riconosce. Le chiedo scusa e le offro una mano.':'Mi fermo ad ascoltare le persone che passano.';
  const nico=s.flags.lent?'Nico mi ringrazia ancora per la chiamata.':s.flags.waited?'Nico è già rientrato con i suoi dolci.':'';
  return {title:'Una mano',text:teresa+' '+nico+' Avviso Sara che arriverò più tardi.'};
 }
 return {title:'Ancora un video',text:'Alle 00:00 il telefono illumina la stanza vuota. Nel feed compare la stessa immagine da cui tutto è cominciato.'};
}
