// A living point mesh: coherent travelling waves plus a damped, immediate pointer response.
(() => {
  const canvas=document.querySelector('#ambient'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer={x:-1000,y:-1000,dx:0,dy:0,inside:false};
  let width=0,height=0,points=[],frame=0,previous=0,time=0;
  let seed=729;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function resize(){
    width=innerWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(8000000/(width*height)));
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    seed=729;points=[];
    const gap=Math.max(width<700?25:18,Math.sqrt(width*height/6500));
    for(let y=-gap*2;y<height+gap*2;y+=gap){
      for(let x=-gap*2;x<width+gap*2;x+=gap){
        points.push({homeX:x,homeY:y,x,y,vx:0,vy:0,r:.55+random()*.32,
          phase:random()*6.283,depth:.6+random()*.4,noise:Array.from({length:8},()=>random()*2-1)});
      }
    }
    if(reduced.matches)paint(0);
  }
  function paint(dt){
    ctx.clearRect(0,0,width,height);
    const light=document.body.classList.contains('light'),t=reduced.matches?0:time;
    const shell=document.querySelector('.window-shell').getBoundingClientRect();
    const step=dt/16.667;
    for(const p of points){
      const u=p.homeX,v=p.homeY;
      // Shared low-frequency fields preserve mesh continuity instead of shaking each dot.
      const a=u*.005+v*.003-t*.7,b=u*.002-v*.007+t*.48;
      const wave=Math.sin(a),cross=Math.sin(b),ridge=Math.cos(a*.65+b*.55+t*.17);
      let targetX=u+wave*7+cross*3;
      let targetY=v+cross*8+ridge*5;
      const dx=targetX-pointer.x,dy=targetY-pointer.y,dist=Math.hypot(dx,dy);
      const influence=reduced.matches?0:Math.exp(-(dist*dist)/(155*155));
      // Input acts on every frame at the current cursor position, with no spawning delay.
      targetX+=dx/Math.max(dist,28)*influence*25+pointer.dx*influence*.7;
      targetY+=dy/Math.max(dist,28)*influence*25+pointer.dy*influence*.7;
      if(reduced.matches){p.x=targetX;p.y=targetY;}
      else{
        const damping=Math.pow(.76,step);
        p.vx=(p.vx+(targetX-p.x)*.025*step)*damping;
        p.vy=(p.vy+(targetY-p.y)*.025*step)*damping;
        p.x+=p.vx*step;p.y+=p.vy*step;
      }
      if(p.x>shell.left+3&&p.x<shell.right-3&&p.y>shell.top+3&&p.y<shell.bottom-3)continue;
      const shimmer=.5+.5*Math.sin(t*.28+p.phase);
      const morph=influence*(.25+shimmer*.45);
      const radius=p.r+influence*(.65+p.depth*.35);
      const hue=218+u/Math.max(width,1)*125+wave*13;
      const alpha=(light?.3:.4)+p.depth*.13+ridge*.055+influence*.2;
      ctx.fillStyle=`hsla(${hue},${light?58:52}%,${light?43:69}%,${alpha})`;
      ctx.beginPath();
      if(morph<.08){ctx.arc(p.x,p.y,radius,0,Math.PI*2);}
      else{
        // Small rounded local imperfections, without angular three-lobed silhouettes.
        const vertices=p.noise.map((n,i)=>{
          const angle=i/8*Math.PI*2;
          const n2=p.noise[(i+1)%8],blend=.5+.5*Math.sin(t*.55+p.phase);
          const radiusAtAngle=radius*(1+morph*(n*(1-blend)+n2*blend)*.24);
          return{x:p.x+Math.cos(angle)*radiusAtAngle,y:p.y+Math.sin(angle)*radiusAtAngle};
        });
        ctx.moveTo((vertices[7].x+vertices[0].x)/2,(vertices[7].y+vertices[0].y)/2);
        for(let i=0;i<8;i++){const a=vertices[i],b=vertices[(i+1)%8];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}
        ctx.closePath();
      }
      ctx.fill();
    }
  }
  function tick(stamp){
    const dt=previous?Math.min(stamp-previous,35):16.667;previous=stamp;time+=dt/1000;
    paint(dt);const decay=Math.exp(-dt/180);pointer.dx*=decay;pointer.dy*=decay;
    frame=requestAnimationFrame(tick);
  }
  function start(){cancelAnimationFrame(frame);previous=0;if(!document.hidden&&!reduced.matches&&!window.FormLayout?.media.matches)frame=requestAnimationFrame(tick);else paint(0);}
  addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType==='touch')return;
    pointer.dx=pointer.inside?clamp(e.clientX-pointer.x,-25,25):0;
    pointer.dy=pointer.inside?clamp(e.clientY-pointer.y,-25,25):0;
    pointer.x=e.clientX;pointer.y=e.clientY;pointer.inside=true;
  },{passive:true});
  addEventListener('pointerout',e=>{if(!e.relatedTarget){pointer.inside=false;pointer.x=pointer.y=-1000;}});
  addEventListener('resize',resize);document.addEventListener('visibilitychange',start);
  reduced.addEventListener('change',start);window.FormLayout?.media.addEventListener('change',start);
  new MutationObserver(()=>{if(reduced.matches)paint(0);}).observe(document.body,{attributes:true,attributeFilter:['class']});
  resize();start();
})();
