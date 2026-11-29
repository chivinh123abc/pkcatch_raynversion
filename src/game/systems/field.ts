import {gameplaySpeed} from '../domain/presentationTiming';
import type {GameState} from '../domain/GameState';
import type {SystemContext} from './context';

/** A field transition is complete only after its visual sequence acknowledges its key. */
export function createFieldActions({set,get,runtime}:SystemContext):Pick<GameState,'beginFieldPresentation'|'finishFieldPresentation'>{
  return {
    beginFieldPresentation:(kind,options)=>{
      if(get().fieldPresentation||runtime.hasOperation('combat')||runtime.hasOperation('capture')||runtime.hasOperation('field'))return;
      const state=get(),ally=state.party[state.activePartyIndex];if(!ally){get().advanceStep();return;}
      const key=runtime.beginOperation('field',{watchdogMs:30000,complete:()=>{
        if(get().fieldPresentation?.key!==key)return;
        set({fieldPresentation:null,allyRecalling:false,allySendingOut:false,enemyRecalling:false,trainerOnField:false});
        if(options?.complete)options.complete();
        else if(kind==='entry'||kind==='actor-send'){runtime.busy=false;runtime.setPhase('battle');runtime.lockFor(325/gameplaySpeed(get().gameSpeed));}
        else get().advanceStep();
      }});
      set({fieldPresentation:{key,speed:gameplaySpeed(state.gameSpeed),kind,allyUid:ally.uid,enemyUid:state.enemy?.uid??null,actors:options?.actors},...(kind==='entry'?{trainerOnField:true}:{}),newCatchCard:null});
      runtime.setPhase(kind==='entry'||kind==='actor-send'?'intro':'recall');
    },
    finishFieldPresentation:key=>{runtime.finish('field',key);},
  };
}
