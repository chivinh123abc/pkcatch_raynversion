import type {PokemonInstance} from '../../types/game';

export interface PendingTeam {partyUids:string[];pcUids:string[]}
type OwnedState={party:PokemonInstance[];pcBox:PokemonInstance[];pendingTeam?:PendingTeam|null;activePartyIndex?:number};
/** Native S.team is the planned roster; the road roster keeps battling until a Center. */
export function selectedRoster(state:OwnedState) {
 if(!state.pendingTeam)return {party:state.party,pcBox:state.pcBox};
 const owned=[...state.party,...state.pcBox],byUid=new Map(owned.map(m=>[m.uid,m]));
 const party=state.pendingTeam.partyUids.map(uid=>byUid.get(uid)).filter((m):m is PokemonInstance=>!!m);
 const selected=new Set(party.map(m=>m.uid));
 const pcIds=[...new Set([...state.pendingTeam.pcUids,...owned.map(m=>m.uid)])].filter(uid=>!selected.has(uid));
 return {party,pcBox:pcIds.map(uid=>byUid.get(uid)).filter((m):m is PokemonInstance=>!!m)};
}
export function teamSelectionPatch(state:OwnedState,party:PokemonInstance[],pcBox:PokemonInstance[],queue:boolean) {
 const same=party.length===state.party.length&&party.every((m,i)=>m.uid===state.party[i].uid);
 if(queue&&!same)return {pendingTeam:{partyUids:party.map(m=>m.uid),pcUids:pcBox.map(m=>m.uid)}};
 const activeUid=state.party[state.activePartyIndex||0]?.uid,index=party.findIndex(m=>m.uid===activeUid&&m.currentHp>0);
 return {party,pcBox,pendingTeam:null,activePartyIndex:index>=0?index:Math.max(0,party.findIndex(m=>m.currentHp>0))};
}
export function applyPendingTeam(state:OwnedState) {
 const next=selectedRoster(state);
 return {...next,pendingTeam:null,activePartyIndex:0};
}
export function restorePendingTeam(value:unknown,state:OwnedState):PendingTeam|null {
 if(!value||typeof value!=='object')return null;
 const pending=value as PendingTeam;
 if(!Array.isArray(pending.partyUids)||!Array.isArray(pending.pcUids)||pending.partyUids.length>6)return null;
 const owned=new Set([...state.party,...state.pcBox].map(m=>m.uid));
 const partyUids=[...new Set(pending.partyUids.filter(uid=>typeof uid==='string'&&owned.has(uid)))];
 const pcUids=[...new Set(pending.pcUids.filter(uid=>typeof uid==='string'&&owned.has(uid)&&!partyUids.includes(uid)))];
 return {partyUids,pcUids};
}
/** Newly caught/gifted Pokemon can fill a planned slot, preserving the current road roster. */
export function receiveOwnedPokemon(state:OwnedState,mon:PokemonInstance) {
 const selected=selectedRoster(state),destination=selected.party.length<6?'party' as const:'pc' as const;
 const joinRoad=destination==='party'&&state.party.length<6;
 const party=joinRoad?[...state.party,mon]:state.party,pcBox=joinRoad?state.pcBox:[...state.pcBox,mon];
 const pendingTeam=state.pendingTeam?{partyUids:destination==='party'?[...selected.party.map(m=>m.uid),mon.uid]:selected.party.map(m=>m.uid),pcUids:destination==='pc'?[...selected.pcBox.map(m=>m.uid),mon.uid]:selected.pcBox.map(m=>m.uid)}:null;
 return {party,pcBox,pendingTeam,destination};
}
