import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const out='docs/kanto-progression-2026-11-19-evidence';
for(const speed of [1,2,3])test(`earned damaged team heals in the Center and advances once at x${speed}`,async({page})=>{
 test.setTimeout(60000);
 const points=JSON.parse(fs.readFileSync(`${out}/center-starter-1-x${speed}-saves.json`,'utf8')),checkpoint=points.find(p=>p.label==='before-center'&&p.save.party.some(m=>m.currentHp<m.maxHp));
 expect(checkpoint).toBeTruthy();
 await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),file='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&fs.existsSync(file))await route.fulfill({path:file});else await route.continue();});
 await page.addInitScript(save=>{localStorage.setItem('pokecatch_save_v1',JSON.stringify(save));localStorage.setItem('pokecatch_reset_20261115_02','done');localStorage.setItem('pokecatch_rarity_test_20261116_04','done');},checkpoint.save);
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).waitFor();
 await page.evaluate(async speed=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__heal=s;s.setState({gameSpeed:speed});},speed);
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect(page.locator('.heal-fx')).toBeVisible();await expect(page.locator('.battle-stage')).toHaveCSS('background-image',/50-centre-pokemon/);
 const start=Date.now();await expect.poll(()=>page.evaluate(()=>(window as any).__heal.getState().currentStep),{timeout:20000}).toBe(checkpoint.save.currentStep+1);
 const result=await page.evaluate(()=>{const s=(window as any).__heal;s.setState({isBattling:false});const state=s.getState();return{step:state.currentStep,healing:state.healPulse,party:state.party.map(m=>({hp:m.currentHp,maxHp:m.maxHp,status:m.status})),watchdogs:s.runtime.events().filter(e=>e.event==='watchdog')};});
 expect(result.healing).toBe(false);expect(result.party.every(m=>m.hp===m.maxHp&&!m.status)).toBe(true);expect(result.watchdogs).toEqual([]);
 fs.writeFileSync(`${out}/browser-heal-x${speed}.json`,JSON.stringify({speed,elapsedMs:Date.now()-start,result},null,2));
});
