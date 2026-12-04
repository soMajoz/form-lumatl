(() => {
 const query='(max-width:700px), (max-width:950px) and (max-height:500px), (pointer:coarse) and (max-width:1024px)';
 const media=matchMedia(query);window.FormLayout={query,media};
 const drawer=document.querySelector('#mobile-sidebar'),side=document.querySelector('.sidebar'),app=document.querySelector('.app'),toggle=document.querySelector('.mobile-nav-toggle'),closeButton=document.querySelector('.sidebar-close');
 toggle.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';closeButton.innerHTML=window.FormIcons.x;
 function close(){document.dispatchEvent(new Event('form:navigation-close'));if(drawer.open)drawer.close();toggle.setAttribute('aria-expanded','false')}
 function layout(){const scroll=document.querySelector('#lists').scrollTop;close();if(media.matches){drawer.append(side);drawer.append(document.querySelector('#list-menu'))}else{app.prepend(side);document.body.append(document.querySelector('#list-menu'))}document.querySelector('#lists').scrollTop=scroll;document.dispatchEvent(new Event('form:layout'))}
 toggle.onclick=()=>{drawer.showModal();toggle.setAttribute('aria-expanded','true');closeButton.focus()};closeButton.onclick=close;
 drawer.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));
 drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
 document.addEventListener('form:list-saved',e=>{if(e.detail.created)close()});
 let focusFrame;
 function revealFocusedField(){
  if(!media.matches)return;const v=window.visualViewport;if(v?.scale&&Math.abs(v.scale-1)>.05)return;
  const active=document.activeElement;
  if(active===document.querySelector('#list-name')&&document.querySelector('#list-dialog').open){
   const scroller=document.querySelector('.editor-body'),box=scroller.getBoundingClientRect(),r=active.getBoundingClientRect();
   const delta=r.bottom>box.bottom-4?r.bottom-box.bottom+4:r.top<box.top+4?r.top-box.top-4:0;
   if(Math.abs(delta)>1)scroller.scrollTop+=delta;return;
  }
  if(active!==document.querySelector('#task-name')||document.querySelector('dialog[open]'))return;
  const r=document.querySelector('#task-form').getBoundingClientRect(),top=(v?.offsetTop||0)+68,bottom=(v?.offsetTop||0)+(v?.height||innerHeight)-16;
  const delta=r.bottom>bottom?r.bottom-bottom:r.top<top?r.top-top:0;
  if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
 }
 function viewport(){const v=window.visualViewport;document.documentElement.style.setProperty('--usable-height',(v?.height||innerHeight)+'px');document.documentElement.style.setProperty('--visual-top',(v?.offsetTop||0)+'px');document.documentElement.toggleAttribute('data-short-viewport',(v?.height||innerHeight)<360);cancelAnimationFrame(focusFrame);focusFrame=requestAnimationFrame(revealFocusedField)}
 document.addEventListener('focusin',e=>{if(['task-name','list-name'].includes(e.target.id))viewport()});
 window.FormNavigation={close};media.addEventListener('change',layout);window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);addEventListener('resize',viewport);viewport();layout();
})();
