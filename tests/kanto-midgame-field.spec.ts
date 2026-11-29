import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
const out='docs/kanto-midgame-2026-11-19-evidence';
async function prepare(page:Page,checkpoint:any,speed:number){
 test.setTimeout(90000);
 await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),file='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&!url.pathname.includes('..')&&fs.existsSync(file))await route.fulfill({path:file});else await route.continue();});
 await page.addInitScript(save=>{if(!localStorage.getItem('midgame-fixture')){localStorage.setItem('pokecatch_save_v1',JSON.stringify(save));localStorage.setItem('pokecatch_reset_20261115_02','done');localStorage.setItem('pokecatch_rarity_test_20261116_04','done');localStorage.setItem('midgame-fixture','1');}},checkpoint.save);
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();
 await page.evaluate(async speed=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__mid=s;s.setState({gameSpeed:speed,autoCatch:true});s.runtime.random=()=>.1;},speed);
 await page.getByRole('button',{name:'Continue',exact:true}).click();
}
for(const speed of [1,2,3])test(`midgame Center heals an earned damaged team and advances once at x${speed}`,async({page})=>{
 const points=JSON.parse(fs.readFileSync(`${out}/starter-1-x${speed}-saves.json`,'utf8')),checkpoint=points.find(p=>p.label==='before-center'&&p.save.currentChapterId==='kanto-3'&&p.save.party.some(m=>m.currentHp<m.maxHp));expect(checkpoint).toBeTruthy();
 await prepare(page,checkpoint,speed);await expect(page.locator('.heal-fx')).toBeVisible();await expect(page.locator('.battle-stage')).toHaveCSS('background-image',/50-centre-pokemon/);
 await expect.poll(()=>page.evaluate(()=>(window as any).__mid.getState().currentStep),{timeout:20000}).toBe(checkpoint.save.currentStep+1);
 const result=await page.evaluate(()=>{const s=(window as any).__mid;s.setState({isBattling:false});const state=s.getState();return{step:state.currentStep,healing:state.healPulse,party:state.party.map(m=>({hp:m.currentHp,maxHp:m.maxHp,status:m.status})),watchdogs:s.runtime.events().filter(e=>e.event==='watchdog')};});
 expect(result.healing).toBe(false);expect(result.party.every(m=>m.hp===m.maxHp&&!m.status)).toBe(true);expect(result.watchdogs).toEqual([]);fs.writeFileSync(`${out}/browser-heal-x${speed}.json`,JSON.stringify(result,null,2));
});
for(const speed of [1,2,3])test(`earned midgame wild battle captures, advances and survives reload at x${speed}`,async({page})=>{
 const points=JSON.parse(fs.readFileSync(`${out}/starter-1-x${speed}-saves.json`,'utf8')),checkpoint=points.find(p=>p.label==='wild-kanto-4');await prepare(page,checkpoint,speed);
 await expect(page.locator('.capture-sequence')).toBeAttached({timeout:45000});
 await expect.poll(()=>page.evaluate(start=>{const s=(window as any).__mid.getState();return s.newCatchCard?'card':s.currentStep>start?'advanced':'pending';},checkpoint.save.currentStep),{timeout:20000}).not.toBe('pending');
 const card=await page.evaluate(()=>(window as any).__mid.getState().newCatchCard);
 if(card){const step=await page.evaluate(()=>(window as any).__mid.getState().currentStep);await page.waitForTimeout(350);expect(await page.evaluate(()=>(window as any).__mid.getState().currentStep)).toBe(step);await page.getByRole('button',{name:'Continue',exact:true}).click();}
 await expect.poll(()=>page.evaluate(()=>(window as any).__mid.getState().currentStep),{timeout:15000}).toBe(checkpoint.save.currentStep+1);
 const result=await page.evaluate(()=>{const s=(window as any).__mid;s.setState({isBattling:false});s.getState().saveGame(true);const state=s.getState();return{chapter:state.currentChapterId,step:state.currentStep,money:state.money,badges:state.badges,owned:[...state.party,...state.pcBox].map(m=>({uid:m.uid,id:m.speciesId,level:m.level,exp:m.exp})),watchdogs:s.runtime.events().filter(e=>e.event==='watchdog')};});
 expect(result.money).toBe(checkpoint.save.money);expect(result.watchdogs).toEqual([]);
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();
 const restored=await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');const state=s.getState();return{chapter:state.currentChapterId,step:state.currentStep,money:state.money,badges:state.badges,owned:[...state.party,...state.pcBox].map(m=>({uid:m.uid,id:m.speciesId,level:m.level,exp:m.exp}))};});
 const {watchdogs,...expected}=result;expect(restored).toEqual(expected);fs.writeFileSync(`${out}/browser-capture-x${speed}.json`,JSON.stringify({newCatch:!!card,result},null,2));
});
