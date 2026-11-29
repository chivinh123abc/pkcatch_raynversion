import {useEffect,useRef,type RefObject} from 'react';
type Drop={uid:string;source:'team'|'pc';zone:'team'|'pc';index?:number;beforeUid?:string};
/** Native pointer drag: mouse threshold6px; touch holds260ms, scrolling8px cancels the hold. */
export function useCollectionDrag(root:RefObject<HTMLElement>,enabled:boolean,onDrop:(drop:Drop)=>void) {
 const action=useRef(onDrop);action.current=onDrop;
 useEffect(()=>{
  const host=root.current;if(!host||!enabled)return;
  let drag:null|{el:HTMLElement;uid:string;source:'team'|'pc';id:number;x:number;y:number;sx:number;sy:number;touch:boolean;hold:number;moved:boolean;lift:number;zone:Drop['zone']|null;index?:number;beforeUid?:string;lastX:number;lastY:number}=null;
  let scrollFrame=0,suppressClick=false,clickTimer=0;
  const cleanMarks=()=>host.querySelectorAll('.drop-over,.swap-out').forEach(el=>el.classList.remove('drop-over','swap-out'));
  const clean=()=>{if(!drag)return;clearTimeout(drag.hold);cancelAnimationFrame(scrollFrame);scrollFrame=0;
   drag.el.classList.remove('dragging','lifted','lift');drag.el.style.transform='';drag.el.style.pointerEvents='';drag.el.style.removeProperty('--lift');
   try{drag.el.releasePointerCapture(drag.id);}catch{}document.body.classList.remove('mon-sorting');cleanMarks();drag=null;};
  const inside=(rect:DOMRect,x:number,y:number)=>x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;
  const update=(x:number,y:number)=>{if(!drag)return;drag.lastX=x;drag.lastY=y;
   const mini=!!drag.el.closest('#team-mini'),dx=x-drag.x+(mini?0:scrollX-drag.sx),dy=y-drag.y+(mini?0:scrollY-drag.sy);
   if(drag.hold){if(Math.hypot(dx,dy)>8)clean();return;}
   if(!drag.moved){if(Math.hypot(dx,dy)<6)return;drag.moved=true;drag.el.classList.add('dragging');drag.el.style.pointerEvents='none';document.body.classList.add('mon-sorting');}
   drag.el.style.transform=`translate(${dx}px,${dy}px) scale(${drag.touch?1.12:1.05})`;
   if(drag.lift){drag.el.style.setProperty('--lift',`${drag.lift}px`);drag.el.classList.add('lift');}
   const compact=host.querySelector<HTMLElement>('#team-mini.show'),team=compact||host.querySelector<HTMLElement>('#team-slots'),pc=host.querySelector<HTMLElement>('#pc-grid'),targetY=y+drag.lift;
   cleanMarks();drag.zone=null;drag.index=undefined;drag.beforeUid=undefined;
   if(team&&inside(team.getBoundingClientRect(),x,targetY)){
    const slots=[...team.querySelectorAll<HTMLElement>('[data-team-slot]')];let distance=Infinity;
    for(const slot of slots){const rect=slot.getBoundingClientRect(),d=Math.hypot(rect.left+rect.width/2-x,rect.top+rect.height/2-targetY);
     if(d<distance){distance=d;drag.index=Number(slot.dataset.teamSlot);}}
    drag.zone='team';const slot=slots.find(el=>Number(el.dataset.teamSlot)===drag!.index);slot?.classList.add('drop-over');if(drag.source==='pc'&&slot?.classList.contains('filled'))slot.classList.add('swap-out');
   }else if(pc&&inside(pc.getBoundingClientRect(),x,targetY)){
    drag.zone='pc';drag.beforeUid=document.elementFromPoint(x,targetY)?.closest<HTMLElement>('.pc-cell')?.dataset.monDrag;
    if(drag.source==='team')pc.classList.add('drop-over');
   }
  };
  const scroll=()=>{if(!drag?.moved)return;const nav=innerWidth<=640?document.querySelector('.mobile-navigation')?.getBoundingClientRect().top:undefined,bottom=nav??innerHeight;
   const amount=Math.min(1,(drag.lastY-bottom+56)/56);if(amount>0){window.scrollBy(0,Math.round(amount*14));update(drag.lastX,drag.lastY);}scrollFrame=requestAnimationFrame(scroll);};
  const start=(event:PointerEvent)=>{if(event.button>0||drag)return;const el=(event.target as Element).closest<HTMLElement>('[data-mon-drag]');if(!el||!host.contains(el))return;
   drag={el,uid:el.dataset.monDrag!,source:el.dataset.monSource as 'team'|'pc',id:event.pointerId,x:event.clientX,y:event.clientY,sx:scrollX,sy:scrollY,touch:event.pointerType==='touch',hold:0,moved:false,lift:event.pointerType==='touch'?-Math.round(Math.min(40,el.offsetHeight*.6)):0,zone:null,lastX:event.clientX,lastY:event.clientY};
   const capture=()=>{try{el.setPointerCapture(event.pointerId);}catch{}};
   if(drag.touch)drag.hold=window.setTimeout(()=>{if(!drag)return;drag.hold=0;el.classList.add('lifted');capture();navigator.vibrate?.(12);},260);
   else{event.preventDefault();el.focus({preventScroll:true});capture();}
  };
  const move=(event:PointerEvent)=>{if(!drag||event.pointerId!==drag.id)return;update(event.clientX,event.clientY);if(drag?.moved){event.preventDefault();if(!scrollFrame)scrollFrame=requestAnimationFrame(scroll);}};
  const end=(event:PointerEvent)=>{if(!drag||event.pointerId!==drag.id)return;const request=drag.moved&&drag.zone?{uid:drag.uid,source:drag.source,zone:drag.zone,index:drag.index,beforeUid:drag.beforeUid}:null,moved=drag.moved;clean();
   if(moved){event.preventDefault();suppressClick=true;clearTimeout(clickTimer);clickTimer=window.setTimeout(()=>{suppressClick=false;},0);}
   if(request)action.current(request);
  };
  const cancel=()=>clean();
  const click=(event:MouseEvent)=>{if(suppressClick){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}};
  const preventNative=(event:DragEvent)=>event.preventDefault();
  const touchMove=(event:TouchEvent)=>{if(drag?.touch&&!drag.hold&&event.cancelable)event.preventDefault();};
  host.addEventListener('pointerdown',start);host.addEventListener('click',click,true);host.addEventListener('dragstart',preventNative);
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',cancel);
  document.addEventListener('touchmove',touchMove,{passive:false});
  return()=>{clean();clearTimeout(clickTimer);host.removeEventListener('pointerdown',start);host.removeEventListener('click',click,true);host.removeEventListener('dragstart',preventNative);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',cancel);document.removeEventListener('touchmove',touchMove);};
 },[root,enabled]);
}
