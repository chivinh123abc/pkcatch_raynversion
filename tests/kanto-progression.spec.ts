import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
import {chooseStarter} from './helpers/onboarding';
const out='docs/kanto-progression-2026-11-19-evidence';
async function assets(page:Page){await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),file='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&!url.pathname.includes('..')&&fs.existsSync(file))await route.fulfill({path:file});else await route.continue();});}
async function store(page:Page){await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__progression=s;});}

for(const speed of [1,2,3])for(const chapter of [1,2])test(`earned team defeats ${chapter===1?'Brock':'Misty'} with real FX at x${speed}`,async({page})=>{
 test.setTimeout(150000);await assets(page);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const label=chapter===1?'before-brock':'before-misty',points=JSON.parse(fs.readFileSync(`${out}/starter-1-x${speed}-saves.json`,'utf8')),checkpoint=points.filter(p=>p.label===label).at(-1);
 expect(checkpoint?.save.party.every(m=>m.level<=(chapter===1?20:24))).toBe(true);
 await page.addInitScript(save=>{if(!localStorage.getItem('progression-fixture-loaded')){localStorage.setItem('pokecatch_save_v1',JSON.stringify(save));localStorage.setItem('pokecatch_reset_20261115_02','done');localStorage.setItem('pokecatch_rarity_test_20261116_04','done');localStorage.setItem('progression-fixture-loaded','1');}},checkpoint.save);
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();await store(page);
 await page.evaluate(async({speed,draws})=>{const s=(window as any).__progression,{seededRandom}=await import('/src/game/runtime/GameplayRuntime.ts');const random=seededRandom(42);for(let i=0;i<draws;i++)random();s.runtime.random=random;s.setState({gameSpeed:speed});const moves:any[]=[],phases:any[]=[];(window as any).__progressionMoves=moves;(window as any).__progressionPhases=phases;let key=0,trainerKey='';s.subscribe(state=>{if(state.combatEffect&&state.combatEffect.key!==key){key=state.combatEffect.key;moves.push({at:performance.now(),...state.combatEffect});}const t=state.trainerPresentation,tag=t?.key+':'+t?.stage;if(t&&tag!==trainerKey){trainerKey=tag;phases.push({at:performance.now(),stage:t.stage});}});},{speed,draws:checkpoint.draws});
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__progression.getState().currentChapterId),{timeout:125000}).toBe(`kanto-${chapter+1}`);
 const result=await page.evaluate(()=>{const s=(window as any).__progression;s.setState({isBattling:false});const state=s.getState();state.saveGame(true);return{chapter:state.currentChapterId,money:state.money,badges:state.badges,completed:state.completedChapters,party:state.party.map(m=>({uid:m.uid,id:m.speciesId,level:m.level,hp:m.currentHp})),moves:(window as any).__progressionMoves,phases:(window as any).__progressionPhases,watchdogs:s.runtime.events().filter(e=>e.event==='watchdog')};});
 expect(result.badges.filter(b=>b===(chapter===1?'boulder-badge':'cascade-badge'))).toHaveLength(1);expect(result.completed).toContain(`kanto-${chapter}`);expect(result.moves.length).toBeGreaterThan(0);expect(result.phases.some(p=>p.stage==='victory')).toBe(true);expect(result.watchdogs).toEqual([]);expect(errors).toEqual([]);
 fs.writeFileSync(`${out}/browser-${chapter===1?'brock':'misty'}-x${speed}.json`,JSON.stringify(result,null,2));
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();await store(page);
 const restored=await page.evaluate(()=>{const state=(window as any).__progression.getState();return{chapter:state.currentChapterId,money:state.money,badges:state.badges};});
 expect(restored).toEqual({chapter:result.chapter,money:result.money,badges:result.badges});
});

for(const speed of [1,2,3])test(`fresh Lv5 wild battle and new capture preserve their Continue gate at x${speed}`,async({page})=>{
 test.setTimeout(90000);await assets(page);await page.goto('/',{waitUntil:'domcontentloaded'});await chooseStarter(page,'Bulbasaur');await store(page);
 await page.evaluate(speed=>{const s=(window as any).__progression;s.runtime.random=()=>.1;s.setState({gameSpeed:speed,autoCatch:true,isBattling:true});},speed);
 await expect(page.getByRole('button',{name:'Continue',exact:true})).toBeVisible({timeout:60000});
 const before=await page.evaluate(()=>{const s=(window as any).__progression.getState();return{step:s.currentStep,card:s.newCatchCard,party:s.party.map(m=>({id:m.speciesId,level:m.level})),hp:s.enemy?.currentHp};});
 expect(before.party.length).toBe(2);expect(before.hp).toBe(0);expect(before.card).not.toBeNull();
 await page.waitForTimeout(450);expect(await page.evaluate(()=>(window as any).__progression.getState().currentStep)).toBe(before.step);
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__progression.getState().currentStep)).toBe(before.step+1);
 fs.writeFileSync(`${out}/browser-capture-x${speed}.json`,JSON.stringify(before,null,2));
});
