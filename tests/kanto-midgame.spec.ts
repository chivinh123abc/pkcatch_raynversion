import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
const out='docs/kanto-midgame-2026-11-19-evidence';
async function assets(page:Page){await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),file='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&!url.pathname.includes('..')&&fs.existsSync(file))await route.fulfill({path:file});else await route.continue();});}
async function store(page:Page){await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__progression=s;});}

for(const speed of [1,2,3])for(const chapter of [3,4])test(`earned team defeats ${chapter===3?'Lt. Surge':'Erika'} with real FX at x${speed}`,async({page})=>{
 test.setTimeout(240000);await assets(page);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const label=chapter===3?'before-surge':'before-erika',points=JSON.parse(fs.readFileSync(`${out}/starter-1-x${speed}-saves.json`,'utf8')),checkpoint=points.filter(p=>p.label===label).at(-1);
 expect(checkpoint?.save.party.every(m=>m.level<=(chapter===3?30:38))).toBe(true);
 await page.addInitScript(save=>{if(!localStorage.getItem('progression-fixture-loaded')){localStorage.setItem('pokecatch_save_v1',JSON.stringify(save));localStorage.setItem('pokecatch_reset_20261115_02','done');localStorage.setItem('pokecatch_rarity_test_20261116_04','done');localStorage.setItem('progression-fixture-loaded','1');}},checkpoint.save);
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();await store(page);
 await page.evaluate(async({speed,draws})=>{const s=(window as any).__progression,{seededRandom}=await import('/src/game/runtime/GameplayRuntime.ts');const random=seededRandom(42);for(let i=0;i<draws;i++)random();s.runtime.random=random;s.setState({gameSpeed:speed});const moves:any[]=[],phases:any[]=[];(window as any).__progressionMoves=moves;(window as any).__progressionPhases=phases;let key=0,trainerKey='';s.subscribe(state=>{if(state.combatEffect&&state.combatEffect.key!==key){key=state.combatEffect.key;moves.push({at:performance.now(),...state.combatEffect});}const t=state.trainerPresentation,tag=t?.key+':'+t?.stage;if(t&&tag!==trainerKey){trainerKey=tag;phases.push({at:performance.now(),stage:t.stage});}});},{speed,draws:checkpoint.draws});
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__progression.getState().currentChapterId),{timeout:200000}).toBe(`kanto-${chapter+1}`);
 const result=await page.evaluate(()=>{const s=(window as any).__progression;s.setState({isBattling:false});const state=s.getState();state.saveGame(true);return{chapter:state.currentChapterId,money:state.money,badges:state.badges,completed:state.completedChapters,party:state.party.map(m=>({uid:m.uid,id:m.speciesId,level:m.level,hp:m.currentHp})),moves:(window as any).__progressionMoves,phases:(window as any).__progressionPhases,watchdogs:s.runtime.events().filter(e=>e.event==='watchdog')};});
 expect(result.badges.filter(b=>b===(chapter===3?'thunder-badge':'rainbow-badge'))).toHaveLength(1);expect(result.completed).toContain(`kanto-${chapter}`);expect(result.money-checkpoint.save.money).toBe(chapter===3?2160:2610);expect(result.moves.length).toBeGreaterThan(0);expect(result.phases.some(p=>p.stage==='victory')).toBe(true);expect(result.watchdogs).toEqual([]);expect(errors).toEqual([]);
 fs.writeFileSync(`${out}/browser-${chapter===3?'surge':'erika'}-x${speed}.json`,JSON.stringify(result,null,2));
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();await store(page);
 const restored=await page.evaluate(()=>{const state=(window as any).__progression.getState();return{chapter:state.currentChapterId,money:state.money,badges:state.badges};});
 expect(restored).toEqual({chapter:result.chapter,money:result.money,badges:result.badges});
});
