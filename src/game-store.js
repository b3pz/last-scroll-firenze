// QA sessions use tab-local storage and never overwrite a player's saved game.
function store(){return typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa')?sessionStorage:localStorage;}
export const gameStore={
 get(key){try{return store().getItem(key);}catch{return null;}},
 set(key,value){try{store().setItem(key,value);}catch{}},
 remove(key){try{store().removeItem(key);}catch{}}
};
