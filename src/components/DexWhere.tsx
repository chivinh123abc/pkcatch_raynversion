import reference from '../data/dexPresentationReference.json';
import {useGameStore} from '../store/useGameStore';
import {useState} from 'react';
import {ALL_CHAPTERS,chapterIcon} from '../data/chaptersData';
import {chapterUnlocked} from '../game/data/chapterSelectors';
type Row={chapter:number|null;unlockChapter:number|null;title:string;heading:string;hint:string;detail:string;icon?:string;star:boolean;locked:boolean};
type Source={summary:string;overview:string;rows:Row[];fallback?:string};
const entries=reference.locations as Record<string,{missing:Source;owned:Source;open:Source}>;
export function DexWhere({id,onPreview}:{id:number;onPreview?:(chapterId:string)=>void}){
 const state=useGameStore(),owned=new Set([...state.party,...state.pcBox].map(m=>m.speciesId));
 const [expanded,setExpanded]=useState(!owned.has(id));
 const zone=reference.zones.find(z=>z.id===id);
 const ready=!!zone&&(zone.cond.kind==='league'?state.completedChapters.includes('kanto-14'):zone.ids.every(n=>owned.has(n)));
 const entry=entries[id],source=zone?(owned.has(id)?entry.owned:ready?entry.open:entry.missing):entry.missing;
 const unlocked=(index:number)=>chapterUnlocked(`kanto-${index+1}`,state);
 const locked=(row:Row)=>zone?!owned.has(id)&&!ready:row.chapter!==null?!unlocked(row.chapter):row.locked;
 const groupLocked=source.rows.length>0&&source.rows.every(row=>row.unlockChapter!==null&&!unlocked(row.unlockChapter));
 return <details className="dc-sec dc-fold dex-find" open={expanded} onToggle={e=>setExpanded(e.currentTarget.open)} data-fold="Where to find it"><summary><h4>Where to find it</h4><span className="dc-tot" dangerouslySetInnerHTML={{__html:source.summary}}/><i className="dc-chev">▸</i></summary><div className="dex-where">
  {source.rows.length?<details className={`dex-where-reg${groupLocked?' lk':''}`} open><summary><b>{groupLocked&&<img className="lock-ic" src="/assets/ui/padlock.svg" alt=""/>}Kanto</b><small dangerouslySetInnerHTML={{__html:source.overview}}/><i className="chev">▾</i></summary><ul>{source.rows.map((base,index)=>{const row=!zone&&base.chapter!==null&&unlocked(base.chapter)?entry.open.rows[index]||base:base,chapter=row.chapter!==null?ALL_CHAPTERS.find(c=>c.id===`kanto-${row.chapter+1}`):undefined;const preview=chapter&&onPreview ? ()=>onPreview(chapter.id) : undefined;return <li key={index} className={locked(row)?'lk':''} data-ch={row.chapter??undefined} title={row.title} role={preview?'button':undefined} tabIndex={preview?0:undefined} onClick={preview} onKeyDown={event=>{if(preview&&(event.key==='Enter'||event.key===' ')){event.preventDefault();preview();}}}>
   <i className="bd">{chapter?<img src={chapterIcon(chapter)} alt=""/>:row.icon?<img src={row.icon} alt=""/>:row.star?<span className="ac-star">★</span>:null}</i><b>{locked(row)&&<img className="lock-ic" src="/assets/ui/padlock.svg" alt=""/>}{row.heading}</b><span dangerouslySetInnerHTML={{__html:row.hint}}/><small dangerouslySetInnerHTML={{__html:row.detail}}/>
  </li>;})}</ul></details>:<div dangerouslySetInnerHTML={{__html:source.fallback||''}}/>}
 </div></details>;
}
