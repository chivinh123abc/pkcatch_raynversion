import {useEffect} from 'react';
import {useGameStore} from '../store/useGameStore';
import {adventureGiftEffects} from '../utils/adventureGiftEffects';
import {levelEvolutions} from '../game/domain/evolution';

export function EvolutionPresentation(){
 const state=useGameStore(),request=state.evolutionPresentation;
 useEffect(()=>{
  if(request||!state.evolutionQueue.length||state.fieldPresentation||state.capturePresentation||state.trainerPresentation||state.combatEffect||state.sidebarExpPopups||state.newCatchCard||state.healPresentation)return;
  const uid=state.evolutionQueue[0],pool=[...state.party,...state.pcBox],mon=pool.find(m=>m.uid===uid),edge=mon&&levelEvolutions(mon,pool)[0];
  if(edge)state.beginEvolution(uid,edge.to);else useGameStore.setState(s=>({evolutionQueue:s.evolutionQueue.filter(id=>id!==uid)}));
 },[state,request]);
 useEffect(()=>{
  if(!request)return;
  const controller=new AbortController(),effects=adventureGiftEffects(controller.signal),key=request.key;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){state.commitEvolution(key);state.finishEvolution(key);return()=>effects.dispose();}
  void effects.evolve(request.from,request.to,request.shiny,()=>useGameStore.getState().commitEvolution(key)).then(()=>{
   if(!controller.signal.aborted)useGameStore.getState().finishEvolution(key);
  }).catch(error=>{if(!controller.signal.aborted){console.warn('Evolution presentation failed:',error);useGameStore.getState().finishEvolution(key);}});
  return()=>{controller.abort();effects.dispose();};
 },[request?.key]);
 return null;
}
