import {RefObject,useLayoutEffect} from 'react';
import {useGameStore} from '../store/useGameStore';
import {nativeFieldFx} from '../game/presentation/nativeFieldFx';
import {FieldSequence} from '../game/presentation/FieldSequence';
import {createEffectLayer} from '../game/presentation/effectLayer';
import {CaptureFX} from '../utils/captureFxEngine';
import {fieldImages} from '../game/presentation/fieldImages';

export function FieldPresentation({arena,fx}:{arena:RefObject<HTMLDivElement>;fx:RefObject<HTMLDivElement>}){
  const {fieldPresentation:request,finishFieldPresentation,encounter}=useGameStore();
  useLayoutEffect(()=>{
    if(!request||!arena.current||!fx.current)return;
    const field=arena.current,layer=createEffectLayer(fx.current),sequence=new FieldSequence(),speed=request.speed;
    const ally=field.querySelector<HTMLElement>('.battle-mon.ally'),enemy=field.querySelector<HTMLElement>('.battle-mon.enemy');
    const allySprite=ally?.querySelector<HTMLImageElement>('.battle-sprite'),enemySprite=enemy?.querySelector<HTMLImageElement>('.battle-sprite');
    const ownedStyles=['opacity','filter','transform','scale','translate','transform-origin'];
    const originals=[ally,enemy,allySprite,enemySprite].filter(Boolean).map(el=>[el!,ownedStyles.map(key=>[key,el!.style.getPropertyValue(key)])] as const);
    let complete=false;const pageNodes=new Set<HTMLElement>(),externalDisposers=new Set<()=>void>();
    const stage=(name:string)=>{field.dataset.fieldStage=name;};
    const center=(element:Element)=>{const r=element.getBoundingClientRect(),a=field.getBoundingClientRect();return{x:r.left-a.left+r.width/2,y:r.top-a.top+r.height/2};};
    const origin=()=>{const at=useGameStore.getState().party.findIndex(m=>m.uid===request.allyUid),row=field.querySelectorAll('.tr-row')[at];return row?center(row):{x:0,y:field.clientHeight*.6};};
    const animateActor=(element:Element,frames:Keyframe[],options:KeyframeAnimationOptions)=>{
      // The shadow is a sibling of the sprite: let it disappear with absorption.
      if(element.matches('.battle-sprite')&&frames[frames.length-1]?.scale==='0 0'){
        const shadow=element.parentElement?.querySelector('.cb-shadow-pixel');
        if(shadow)sequence.animate(shadow,[{opacity:getComputedStyle(shadow).opacity},{opacity:0}],options);
      }
      return sequence.animate(element,frames,options);
    };
    const native=nativeFieldFx({arena:field,fx:layer.element,enemy,speed,shiny:useGameStore.getState().enemy?.isShiny,animate:animateActor,wait:sequence.wait,later:sequence.later,cancelled:()=>sequence.cancelled,own:(dispose:()=>void)=>externalDisposers.add(dispose)});
    if(request.kind==='entry'||request.kind==='actor-send'){if(ally)ally.style.opacity='0';if(enemySprite&&request.kind==='entry')enemySprite.style.opacity='0';}
    if(request.kind==='duplicate')field.querySelectorAll<HTMLElement>('.rail-xp').forEach(popup=>{popup.style.visibility='hidden';});
    const hero=()=>field.querySelector<HTMLElement>('.capture-trainer');
    const readyHero=async()=>{const h=hero(),image=h?.querySelector<HTMLImageElement>('img');if(image)await sequence.spriteReady(image);return h;};
    const duplicateReward=async()=>{
      if(!enemySprite)return;
      stage('duplicate');const point=center(enemySprite),pix=CaptureFX.pix(layer.element),green=pix.PAL.of('#c8ec3c'),amount=useGameStore.getState().duplicatePopup?.amount||0;
      pix.ring(point.x,point.y,46,360,green);pix.burst(point.x,point.y,12,2,{pal:green,round:true,grav:.04});pix.burst(point.x,point.y,8,1.8,{pal:pix.PAL.gold,grav:.03,drag:.93,max:600});
      for(let i=0;i<3;i++)sequence.later(()=>pix.star(point.x+(Math.random()-.5)*50,point.y-20-Math.random()*30),80+i*120);
      const popup=document.createElement('div');popup.className='xp-pop dup';popup.innerHTML=`<small class="dup-tag">Duplicate</small>${amount?`+${amount.toLocaleString()} <small>XP</small>`:'Max level'}`;Object.assign(popup.style,{left:`${point.x}px`,top:`${point.y}px`});layer.element.appendChild(popup);
      await sequence.animate(popup,[{transform:'translate(-50%, -50%) scale(0)'},{transform:'translate(-50%, -120%) scale(1.3)',offset:.6},{transform:'translate(-50%, -100%) scale(1)'}],{duration:360,easing:'ease-out',fill:'forwards'}).finished;
      await sequence.wait(450/speed);
      void sequence.animate(popup,[{transform:'translate(-50%, -100%) scale(1)',opacity:1},{transform:'translate(-50%, -90%) scale(1.25, .8)',opacity:1,offset:.3},{transform:'translate(-50%, -70%) scale(0)',opacity:0}],{duration:240,easing:'ease-in',fill:'forwards'}).finished.then(()=>popup.remove());
      await sequence.wait(120/speed);
      const state=useGameStore.getState(),targets=state.party.map((mon,index)=>({mon,row:field.querySelectorAll('.tr-row')[index]})).filter(t=>state.sidebarExpPopups?.[t.mon.uid]&&t.row);
      const pcAmount=Object.entries(state.sidebarExpPopups||{}).filter(([uid])=>!state.party.some(mon=>mon.uid===uid)).reduce((sum,[,gain])=>sum+gain.amount,0);
      const pageXp=(async()=>{
        const icon=document.querySelector<HTMLElement>('.game-sidebar [data-notification="team"] .ic'),bounds=icon?.getBoundingClientRect();if(!pcAmount||!bounds?.width||!icon)return;
        const area=field.getBoundingClientRect(),start={x:area.left+point.x,y:area.top+point.y},end={x:bounds.left+bounds.width/2,y:bounds.top+bounds.height/2},dx=end.x-start.x,dy=end.y-start.y;
        const add=(element:HTMLElement)=>{pageNodes.add(element);document.body.appendChild(element);};
        await Promise.all([0,1,2,3,4].map(async i=>{await sequence.wait(i*55/speed);const orb=document.createElement('div');orb.className='xp-ball xp-page';Object.assign(orb.style,{left:`${start.x+(Math.random()-.5)*24}px`,top:`${start.y+(Math.random()-.5)*16}px`});add(orb);const lift=40+Math.random()*50,drift=(Math.random()-.5)*60;
          await sequence.animate(orb,[{transform:'translate(-50%, -50%) scale(.3)',opacity:0},{transform:`translate(calc(-50% + ${dx*.45+drift}px), calc(-50% + ${dy*.45-lift}px)) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`,opacity:.9}],{duration:(520+i*30)/speed,easing:'ease-in',fill:'forwards'}).finished;orb.remove();pageNodes.delete(orb);}));
        const button=icon.closest('button');if(button)sequence.animate(button,[{transform:'none',filter:'none'},{transform:'scale(1.12)',filter:'brightness(1.5)',offset:.4},{transform:'none',filter:'none'}],{duration:320,easing:'ease-out'});
        const popup=document.createElement('div');popup.className='xp-pop xp-page';popup.innerHTML=`+${pcAmount.toLocaleString()} <small>XP</small>`;Object.assign(popup.style,{left:`${end.x}px`,top:`${bounds.top}px`});add(popup);
        await sequence.animate(popup,[{transform:'translate(-50%, -40%) scale(.3)',opacity:0},{transform:'translate(-50%, -110%) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%, -150%) scale(1)',opacity:1,offset:.75},{transform:'translate(-50%, -190%) scale(1)',opacity:0}],{duration:1100,easing:'ease-out',fill:'forwards'}).finished;popup.remove();pageNodes.delete(popup);
      })();
      void pageXp.catch(()=>{}); // Cleanup may cancel PC and rail flights in the same frame.
      await Promise.all(targets.map(async({row},index)=>{await sequence.wait(index*120/speed);const end=center(row),dx=end.x-point.x,dy=end.y-point.y;await Promise.all([0,1,2,3,4].map(async i=>{await sequence.wait(i*55/speed);const orb=document.createElement('div');orb.className='xp-ball';Object.assign(orb.style,{left:`${point.x+(Math.random()-.5)*24}px`,top:`${point.y+(Math.random()-.5)*16}px`});layer.element.appendChild(orb);const lift=40+Math.random()*50,drift=(Math.random()-.5)*60;await sequence.animate(orb,[{transform:'translate(-50%, -50%) scale(.3)',opacity:0},{transform:`translate(calc(-50% + ${dx*.45+drift}px), calc(-50% + ${dy*.45-lift}px)) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`,opacity:.9}],{duration:(420+i*30)/speed,easing:'ease-in',fill:'forwards'}).finished;orb.remove();}));pix.burst(end.x,end.y,8,1.4,{pal:green,round:true,grav:.04});const label=row.parentElement?.querySelector<HTMLElement>('.rail-xp');if(label){label.style.visibility='';label.style.animation='none';label.getBoundingClientRect();label.style.animation='';await sequence.wait(260+640/speed);}sequence.animate(row,[{transform:'scale(1.1, .92)',filter:'brightness(1.6)'},{transform:'scale(.97, 1.03)',offset:.5},{transform:'none',filter:'none'}],{duration:260,easing:'ease-out'});}));
      await pageXp;
    };
    const run=async()=>{
      await fieldImages(['/assets/items/poke-ball.png',`/assets/trainers/${useGameStore.getState().trainerSprite}.png`]);
      if(sequence.cancelled)return;
      if(allySprite)await sequence.spriteReady(allySprite);
      // A successfully captured sprite is deliberately hidden inside the ball.
      if(enemySprite){if(request.kind==='entry')await sequence.spriteReady(enemySprite);else await enemySprite.decode().catch(()=>{});}
      if(request.kind==='actor-recall'){
        stage('recall');await Promise.all((request.actors||['ally']).map(side=>{const actor=side==='ally'?ally:enemy;return actor?native.recall(actor,side==='ally'?origin():{x:field.clientWidth+30,y:field.clientHeight*.35}):Promise.resolve();}));
      }else if(request.kind==='actor-send'){
        stage('send');if(ally)await native.send(ally,origin(),useGameStore.getState().party.find(m=>m.uid===request.allyUid)?.isShiny);
      }else if(request.kind==='entry'){
        stage('transition');await native.transition(()=>{});if(sequence.cancelled)return;
        stage('pop');if(enemySprite)await native.pop();
        stage('send');const h=await readyHero(),image=h?.querySelector('img');if(image)sequence.animate(image,[{transform:'scaleX(-1)'},{transform:'scaleX(-1) translate(6px, 2px)',offset:.35},{transform:'scaleX(-1) translate(-10px, 0)',offset:.7},{transform:'scaleX(-1)'}],{duration:420/speed,easing:'ease-out'});
        const send=ally?native.send(ally,origin(),useGameStore.getState().party.find(m=>m.uid===request.allyUid)?.isShiny):Promise.resolve();
        const exit=(async()=>{await sequence.wait(180/speed);if(h)await sequence.animate(h,[{transform:'none',opacity:1},{transform:'translateX(-160%)',opacity:0}],{duration:420/speed,easing:'ease-in',fill:'forwards'}).finished;})();
        await Promise.all([send,exit]);await sequence.wait(400/speed);
      }else if(request.kind==='veiled'){
        stage('veil-fade');
        // Native fled/veiled uses a fixed 700ms fade, without the runOff or recall sequence.
        const wrap=enemySprite?.parentElement;
        if(wrap)await sequence.animate(wrap,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-30%) scale(1.15, .7)'}],{duration:700,fill:'forwards'}).finished;
      }else{
        if(request.kind==='fled'){
          const roll=useGameStore.getState().captureRoll;
          // CaptureFX.play already includes breakout, squash and runOff on failure.
          const escapedDuringCapture=roll?.enemyUid===request.enemyUid&&roll.success===false;
          if(enemySprite&&!escapedDuringCapture){stage('flee');enemySprite.getAnimations().forEach(a=>a.cancel());enemySprite.style.opacity='';enemySprite.style.visibility='';await native.flee();}
          if(enemy)enemy.style.opacity='0';
        }
        if(request.kind==='duplicate')await duplicateReward();
        if(request.kind!=='trainer'){stage('victory-hold');await sequence.wait(350/speed);}if(enemy)enemy.style.opacity='0';
        stage('recall');if(ally)await native.recall(ally,origin());
        stage('ready');const hadHero=!!hero();useGameStore.setState({trainerOnField:true});await sequence.wait(16);const h=await readyHero();if(h&&!hadHero)sequence.animate(h,[{transform:'translateX(-160%)',opacity:0},{transform:'translateX(6%) scale(1.05, .95)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520/speed,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
        await sequence.wait((400+325)/speed);
      }
      complete=true;if(!sequence.cancelled)finishFieldPresentation(request.key);
    };
    void run().catch(error=>{if(!sequence.cancelled){console.warn('Field presentation failed:',error);finishFieldPresentation(request.key);}});
    return()=>{sequence.cancel();layer.dispose();externalDisposers.forEach(dispose=>dispose());pageNodes.forEach(node=>node.remove());delete field.dataset.fieldStage;for(const[el,styles]of originals)if(el.isConnected)for(const[key,value]of styles)el.style.setProperty(key,value);if(complete&&(request.kind==='entry'||request.kind==='actor-send')){if(ally)ally.style.opacity='';if(enemy)enemy.style.opacity='';if(allySprite)allySprite.style.opacity='';if(enemySprite){enemySprite.style.opacity='';enemySprite.style.filter='';}}};
  },[request,encounter.encounterId,finishFieldPresentation]);
  return null;
}
