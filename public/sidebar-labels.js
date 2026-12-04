// Overflow labels and the main title share the same reveal/return interaction.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),nav=document.querySelector('#lists');let states=[];
 function measure(label){const inner=label.querySelector('.list-name-inner,.title-inner');const overflow=(inner?.scrollWidth||label.scrollWidth)>label.clientWidth+1;label.dataset.overflow=String(overflow);if(label.id==='title'){if(overflow)label.tabIndex=0;else label.removeAttribute('tabindex');if(overflow&&reduced.matches)label.title=inner.textContent;else label.removeAttribute('title')}}
 const observer=new ResizeObserver(entries=>{for(const {target} of entries)measure(target)});
 function cleanup(){for(const state of states){clearTimeout(state.timer);state.animation?.cancel();delete state.label.dataset.scrolled;}states=[];observer.disconnect()}
 function bind(label,inner,hoverTarget,focusTarget,speed,fade){
  if(!label||!inner)return;
  const state={label,inner,animation:null,timer:null};states.push(state);observer.observe(label);measure(label);
  const reset=()=>{clearTimeout(state.timer);const position=getComputedStyle(inner).transform;state.animation?.cancel();delete label.dataset.scrolled;if(!reduced.matches&&position!=='none')state.animation=inner.animate([{transform:position},{transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});};
  const start=()=>{clearTimeout(state.timer);state.timer=setTimeout(()=>{measure(label);const overflow=inner.scrollWidth-label.clientWidth;if(overflow<2||reduced.matches)return;const position=getComputedStyle(inner).transform;state.animation?.cancel();label.dataset.scrolled='true';const distance=overflow+fade;state.animation=inner.animate([{transform:position==='none'?'translateX(0)':position},{transform:`translateX(${-distance}px)`}],{duration:Math.max(900,distance/speed*1000),easing:'linear',fill:'forwards'});},350)};
  hoverTarget.onpointerenter=start;hoverTarget.onpointerleave=reset;focusTarget.onfocus=start;focusTarget.onblur=reset;
 }
 function attach(){cleanup();for(const row of nav.querySelectorAll('.list-row'))bind(row.querySelector('.list-text'),row.querySelector('.list-name-inner'),row,row.querySelector('.list-button'),34,20);
  const title=document.querySelector('#title');bind(title,title.querySelector('.title-inner'),title,title,46,30);
 }
 new MutationObserver(attach).observe(nav,{childList:true});new MutationObserver(attach).observe(document.querySelector('.title-inner'),{childList:true,characterData:true,subtree:true});nav.addEventListener('list-labels-change',attach);attach();document.fonts?.ready.then(()=>{for(const s of states)measure(s.label)});reduced.addEventListener('change',attach);
})();
