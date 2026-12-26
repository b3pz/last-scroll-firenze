// Screen-space first-person view model. The world camera never moves with the overlay.
export function bodyVisibility(pitch){
 const t=Math.max(0,Math.min(1,(-pitch-.52)/.48));
 return t*t*(3-2*t);
}
export function createLapoBody(parent){
 const layer=document.createElement('div');
 layer.className='lapo-viewmodel';
 layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<img class="lapo-body" src="/assets/lapo/corpo.png?v=33" alt=""><img class="lapo-hand" src="/assets/lapo/mano.png?v=33" alt="">';
 parent.append(layer);
 const body=layer.querySelector('.lapo-body'),hand=layer.querySelector('.lapo-hand');
 let animation=null,timer=0;
 function update(pitch,moving,time,hidden){
  const v=hidden?0:bodyVisibility(pitch);
  body.style.opacity=String(v);
  body.style.transform='translate3d(-50%,'+((1-v)*42+(moving?Math.sin(time*8)*1.1:0))+'%,0)';
 }
 function reach(screenX,screenY){
  clearTimeout(timer);
  hand.style.setProperty('--reach-x',Math.max(-24,Math.min(12,(screenX-.72)*40))+'vw');
  hand.style.setProperty('--reach-y',Math.max(-16,Math.min(10,(screenY-.55)*26))+'vh');
  hand.classList.remove('reaching');
  void hand.offsetWidth;
  hand.classList.add('reaching');
  timer=setTimeout(()=>hand.classList.remove('reaching'),460);
 }
 function destroy(){clearTimeout(timer);animation?.cancel();layer.remove();}
 return {update,reach,destroy};
}
