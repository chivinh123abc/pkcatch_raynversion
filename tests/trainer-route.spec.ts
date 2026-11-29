import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const evidence='docs/trainer-route-2026-11-17-evidence';
const native=JSON.parse(await fs.readFile(`${evidence}/reference.json`,'utf8'));
for(const width of[1440,390])test(`route rail has native node, connector and cursor dimensions at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async()=>{const {useGameStore:s}=await import('/src/store/useGameStore.ts');s.setState({starterChosen:true,isBattling:false});s.getState().loadStepNode(1);});
 await page.evaluate(()=>document.fonts.ready);
 const rail=page.locator('.battle-timeline');
 for(const sel of['.tl-zone','.tl-count','.timeline','.tl-node.wild','.tl-node.fight','.tl-node.heal','.tl-node.gym','.tl-node.misc','.tl-link']){
  const expected=native[width][sel==='.timeline'?'#timeline':sel];if(!expected)continue;
  const el=rail.locator(sel).first();await expect(el).toBeAttached();
  for(const prop of['width','height','font-size'])if(sel!=='.timeline'||prop!=='width')await expect(el).toHaveCSS(prop,expected.style[prop]);
 }
 expect(Math.abs((await rail.boundingBox())!.width-native[width]['.tl-rail'].rect.width)).toBeLessThan(1);
 const box=(await rail.boundingBox())!,field=(await page.locator('.battle-stage').boundingBox())!;
 expect(box.height).toBe(native[width]['.tl-rail'].rect.height);
 expect(field.y-box.y-box.height).toBe(native[width]['#arena'].rect.y-native[width]['.tl-rail'].rect.y-native[width]['.tl-rail'].rect.height);
 await expect(rail.locator('.tl-link').first()).toHaveCSS('margin-left','0px');
 await expect(rail.locator('.tl-cursor')).toHaveClass(/frame/);
 await expect(rail.locator('.tl-cursor')).toHaveCSS('width','30px');
 await page.evaluate(async()=>{const {useGameStore:s}=await import('/src/store/useGameStore.ts');s.getState().loadStepNode(13);});
 await expect(rail.locator('.tl-cursor')).not.toHaveClass(/frame/);await expect(rail.locator('.tl-cursor')).toHaveCSS('width','14px');
 await rail.screenshot({path:`${evidence}/local-route-${width}.png`});
});
for(const speed of[1,2,3])test(`trainer victory returns, shows the result and leaves before advancing at x${speed}`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async speed=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__trainerRouteStore=s;s.setState({starterChosen:true,isBattling:false,autoCatch:false});s.getState().setGameSpeed(speed);s.getState().loadStepNode(13);const req=s.getState().trainerPresentation!;s.getState().finishTrainerIntro(req.key);s.getState().finishTrainerPresentation(req.key);},speed);
 await page.waitForFunction(()=>!(window as any).__trainerRouteStore.runtime.busy);
 const before=await page.evaluate(()=>{const s=(window as any).__trainerRouteStore,t=s.getState().activeTrainer;s.setState({activeTrainer:{...t,currentMonIndex:t.team.length-1},enemy:{...s.getState().enemy,currentHp:0}});const money=s.getState().money;s.getState().tickCombat();return{money,reward:t.rewardMoney};});
 await page.waitForFunction(()=>(window as any).__trainerRouteStore.getState().trainerPresentation?.stage==='victory');
 const key=await page.evaluate(()=>(window as any).__trainerRouteStore.getState().trainerPresentation.key);
 await expect(page.locator('.battle-opponent-trainer')).toBeVisible();
 const banner=page.locator('.trainer-result-banner');await expect(banner).toBeVisible();const shownAt=Date.now();
 await expect(banner).toContainText('You defeated');
 expect(await page.evaluate(()=>(window as any).__trainerRouteStore.getState().currentStep)).toBe(13);
 await page.evaluate(()=>{const s=(window as any).__trainerRouteStore;s.getState().tickCombat();});
 expect(await page.evaluate(()=>(window as any).__trainerRouteStore.getState().trainerPresentation.key)).toBe(key);
 if(speed===1)await page.locator('.battle-stage').screenshot({path:`${evidence}/local-trainer-victory.png`,animations:'allow'});
 await page.waitForFunction(()=>(window as any).__trainerRouteStore.getState().currentStep===14);
 const pace=speed===3?2.5:speed;expect(Date.now()-shownAt).toBeGreaterThan(900/pace+200+380/pace-100);
 await expect(page.locator('.trainer-result-banner,.battle-opponent-trainer')).toHaveCount(0);
 expect(await page.evaluate(()=>(window as any).__trainerRouteStore.getState().money)).toBe(before.money+before.reward);
 expect(errors).toEqual([]);
});
