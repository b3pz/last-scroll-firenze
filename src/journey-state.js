import {fruitPositions} from './street-world.js?v=34';
// The story clock advances at narrative milestones, independently of reading time.
export const freshJourney=()=>({version:1,teresa:'',nico:'',vision:'',ending:'',collecting:false,fruit:0,position:{x:0,z:-3,yaw:0,pitch:-.03}});
export const completedStreet=s=>!!(s.teresa&&s.nico);
export const journeyTime=s=>s.ending?'00:00':s.vision?'23:48':completedStreet(s)?'23:40':s.teresa||s.nico?'23:25':'23:15';
export function applyChoice(s,kind,value){
 const allowed={teresa:['help','listen','film','pass','repair'],nico:['lend','wait','pass'],vision:['drawing','screens','leave'],ending:['call','arrive','feed']};
 if(!allowed[kind]?.includes(value))return false;
 if(kind==='vision'&&!completedStreet(s))return false;
 if(kind==='ending'&&!completedStreet(s))return false;
 s[kind]=value;return true;
}
export function endingFor(s){
 if(s.ending==='feed')return {title:'Ancora un video',text:'A mezzanotte il feed continua a scorrere. Sara lascia il tuo posto libero ancora un po’. Il suo ultimo messaggio resta senza risposta.'};
 if(s.ending==='call')return {title:'La voce di Sara',text:'La chiami mentre sali le scale. «Sono qui», dici. Sara apre prima che tu suoni. Il ponte di cartone è al centro della tavola.'};
 if(['help','listen','repair'].includes(s.teresa)&&['lend','wait'].includes(s.nico))
  return {title:'Qui, adesso',text:'Sara ti apre. Le racconti di Teresa e di Nico, e lei ti mostra il ponte di papà. Ti siedi e ascolti le voci intorno alla tavola.'};
 return {title:'La porta aperta',text:'Bussi. Sara apre e sorride. «Pensavo non venissi più». Ti fa spazio a tavola. Il telefono vibra ancora, nella tua tasca.'};
}
export function streetTargets(s){
 const a=[
  {id:'teresa',label:'Teresa',p:[-.75,1.22,6],range:2.5},
  {id:'nico',label:'Nico',p:[-.85,1.25,14],range:2.5}
 ];
 if(s.collecting){for(const [i,[x,z]] of fruitPositions.entries())if(!(s.fruit&(1<<i)))a.push({id:'fruit'+i,label:'Arancia '+(i+1),p:[x,.18,z],range:1.55});}
 if(completedStreet(s))a.push({id:'vision',label:'L’orologio',p:[1.9,2.05,20],range:3.2},
  {id:'sara',label:'Casa di Sara',p:[-2.9,1.25,27],range:4.1});
 return a.filter(t=>!(t.id==='teresa'&&(s.teresa||s.collecting))&&!(t.id==='nico'&&s.nico));
}
