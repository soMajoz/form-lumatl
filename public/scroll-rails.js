// Native scrolling with independent, accessible rails: no gutter is added to the content.
(() => {
  const bindings=[];
  function attach(scroller,host,key,label){
    if(!scroller||!host)return;
    if(!scroller.id)scroller.id='scroll-region-'+key;
    scroller.classList.add('scroll-edge-fade');
    const rail=document.createElement('div'),thumb=document.createElement('div');
    rail.className='scroll-rail';rail.dataset.scrollTarget=key;rail.role='scrollbar';
    rail.setAttribute('aria-label',label);rail.setAttribute('aria-controls',scroller.id);
    rail.setAttribute('aria-orientation','vertical');rail.setAttribute('aria-valuemin','0');
    rail.tabIndex=0;thumb.className='scroll-thumb';rail.append(thumb);host.append(rail);
    let pointer=null,metrics={max:0,travel:0,thumb:24};
    function update(){
      const max=Math.max(0,scroller.scrollHeight-scroller.clientHeight);
      const available=scroller.clientHeight>0&&max>1;
      rail.hidden=!available;
      scroller.style.setProperty('--scroll-fade-top',available&&scroller.scrollTop>1?'18px':'0px');
      scroller.style.setProperty('--scroll-fade-bottom',available&&max-scroller.scrollTop>1?'22px':'0px');
      if(!available){pointer=null;rail.classList.remove('dragging');return}
      const track=rail.clientHeight;
      const thumbHeight=Math.min(track,Math.max(24,track*scroller.clientHeight/scroller.scrollHeight));
      const travel=Math.max(0,track-thumbHeight);
      metrics={max,travel,thumb:thumbHeight};
      thumb.style.height=thumbHeight+'px';
      thumb.style.transform=`translateY(${max?scroller.scrollTop/max*travel:0}px)`;
      rail.setAttribute('aria-valuemax',String(Math.round(max)));
      rail.setAttribute('aria-valuenow',String(Math.round(scroller.scrollTop)));
    }
    function jump(y){const rect=rail.getBoundingClientRect();const ratio=(y-rect.top-metrics.thumb/2)/Math.max(1,metrics.travel);scroller.scrollTop=Math.max(0,Math.min(metrics.max,ratio*metrics.max));update()}
    rail.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;e.preventDefault();rail.focus();update();
      const rect=thumb.getBoundingClientRect();
      if(e.clientY<rect.top||e.clientY>rect.bottom)jump(e.clientY);
      pointer={id:e.pointerId,y:e.clientY,scroll:scroller.scrollTop};
      rail.setPointerCapture(e.pointerId);rail.classList.add('dragging');
    });
    rail.addEventListener('pointermove',e=>{
      if(!pointer||pointer.id!==e.pointerId)return;
      scroller.scrollTop=pointer.scroll+(e.clientY-pointer.y)/Math.max(1,metrics.travel)*metrics.max;update();
    });
    const end=e=>{if(pointer?.id===e.pointerId){pointer=null;rail.classList.remove('dragging')}};
    rail.addEventListener('pointerup',end);rail.addEventListener('pointercancel',end);rail.addEventListener('lostpointercapture',end);
    rail.addEventListener('keydown',e=>{
      const page=scroller.clientHeight*.9;
      const moves={ArrowDown:40,ArrowUp:-40,PageDown:page,PageUp:-page,' ':e.shiftKey?-page:page};
      if(e.key==='Home'){e.preventDefault();scroller.scrollTop=0}
      else if(e.key==='End'){e.preventDefault();scroller.scrollTop=metrics.max}
      else if(e.key in moves){e.preventDefault();scroller.scrollTop+=moves[e.key]}
      else return;update();
    });
    rail.addEventListener('wheel',e=>{e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?scroller.clientHeight:1;scroller.scrollTop+=e.deltaY*unit;update()},{passive:false});
    scroller.addEventListener('scroll',update,{passive:true});
    const resize=new ResizeObserver(update);resize.observe(scroller);
    // Observe only content mutations, never the rail's own style/ARIA updates.
    let observedContent=null;const observeContent=()=>{const next=scroller.firstElementChild;if(next===observedContent)return;if(observedContent)resize.unobserve(observedContent);observedContent=next;if(next)resize.observe(next)};
    const mutations=new MutationObserver(()=>{observeContent();update()});
    mutations.observe(scroller,{childList:true,subtree:true,characterData:true});
    observeContent();
    if(key==='main')resize.observe(document.querySelector('#list-viewport'));
    if(key==='editor')resize.observe(document.querySelector('#icon-picker'));
    bindings.push(update);update();
  }
  attach(document.querySelector('#lists'),document.querySelector('.lists-scroll-shell'),'lists','Прокрутка списков');
  attach(document.querySelector('.main'),document.querySelector('.window-shell'),'main','Прокрутка задач');
  attach(document.querySelector('.editor-body'),document.querySelector('.editor-scroll-shell'),'editor','Прокрутка настроек списка');
  addEventListener('resize',()=>bindings.forEach(fn=>fn()));document.fonts?.ready.then(()=>bindings.forEach(fn=>fn()));
})();
