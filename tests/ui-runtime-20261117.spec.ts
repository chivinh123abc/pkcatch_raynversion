import {test,expect,Page} from '@playwright/test';
import fs from 'node:fs/promises';
const native=JSON.parse(await fs.readFile('docs/ui-runtime-2026-11-17-evidence/reference.json','utf8'));
const out='docs/ui-runtime-2026-11-17-evidence';
async function fixture(page:Page,width=1440){
 await page.setViewportSize({width,height:width===390?844:900});await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async()=>{
  const {useGameStore:s}=await import('/src/store/useGameStore.ts'),{createPokemonInstance}=await import('/src/game/domain/pokemon.ts'),{RARITY_TEST_MARKER}=await import('/src/game/runtime/rarityTestSave.ts');
  const mon=(id:number,i:number,shiny=false)=>({...createPokemonInstance(id,5,shiny,s.runtime),uid:`ui-motion-${i}`,caughtAt:Date.now()});
  s.getState().loadStepNode(1);s.setState({starterChosen:true,isBattling:false,autoCatch:false,newCatchCard:null,pendingTeam:null,party:[4,7,25,16,19,130].map((id,i)=>mon(id,i)),pcBox:Array.from({length:50},(_,i)=>mon(i===0?94:149,i+6,i===0)),buddy:{uid:null,ko:0},pokedexCaught:[4,7,25,16,19,130,94,149],pokedexSeen:[4,7,25,16,19,130,94,149],teamReviewedUids:[],dexNotifiedSpecies:[]});
  localStorage.setItem(RARITY_TEST_MARKER,'done');(window as any).__uiRuntime=s;
 });
 await expect(page.locator('.onboarding-root')).toHaveCount(0);
}
for(const width of [1440,390])test(`title layout and native idle match the reference at ${width}px`,async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:width===390?844:900});await page.goto('/',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('button',{name:'New game',exact:true})).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);await expect(page.locator('.ti-menu')).toHaveCSS('opacity','1');
 await expect(page.locator('.title-walker img').first()).toHaveJSProperty('naturalWidth',68,{timeout:30000});
 const reference=width===1440?native.title:native.titleMobile;
 const geometry=await page.evaluate(selectors=>Object.fromEntries(selectors.map(sel=>{const el=document.querySelector(sel)!;return[sel,el.getBoundingClientRect().toJSON()];})),['.ti-main','.ti-logo','.ti-menu','.ti-row','.ti-legal']);
 await fs.writeFile(`${out}/local-title-geometry-${width}.json`,JSON.stringify(geometry,null,2));
 for(const [sel,rect]of Object.entries(geometry))for(const key of ['x','y','width','height'])expect(Math.abs((rect as any)[key]-reference[sel].rect[key]),`${sel} ${key}`).toBeLessThan(3);
 for(const sel of ['.ti-go','.ti-how-btn','.ti-discord','.ti-google'])for(const key of ['font-family','font-size','font-weight','background-color','border-top-left-radius','box-shadow','outline-style'])await expect(page.locator(sel)).toHaveCSS(key,native.title[sel].style[key]||'none');
 for(const part of ['before','after']){
  const actual=await page.locator('.ti-go').evaluate((el,part)=>Object.fromEntries(['mask-composite','mask-position','background-image','clip-path'].map(k=>[k,getComputedStyle(el,`::${part}`).getPropertyValue(k)])),part);
  for(const [key,value]of Object.entries(actual))expect(value,`title button ::${part} ${key}`).toBe(native.title['.ti-go'][part][key]);
 }
 const sprite=page.locator('.title-walker img').first();await expect(sprite).toHaveCSS('animation-name','pen-idle');await expect(sprite).toHaveCSS('animation-duration','2.4s');
 await expect(page.locator('.title-walker')).toHaveCount(width===1440?30:14);
 await page.screenshot({path:`${out}/local-title-${width}.png`});
});
test('notification hop and staggered idle stay mounted across background updates',async({page})=>{
 test.setTimeout(90000);await fixture(page);
 for(const [label,key]of [['Team/PC','team'],['Pokédex','pokedex']]){
  const badge=page.getByRole('button',{name:label,exact:true}).locator('.sidebar-collection-unread'),reference=native.notifications[`#tabs [data-screen=${key}] .new`].style;
  for(const prop of ['animation-name','animation-duration','animation-delay','background-color','box-shadow'])await expect(badge).toHaveCSS(prop,reference[prop]);
 }
 const badge=await page.getByRole('button',{name:'Pokédex',exact:true}).locator('.sidebar-collection-unread').elementHandle();
 await page.evaluate(()=>{const s=(window as any).__uiRuntime;s.setState({pokedexCaught:[...s.getState().pokedexCaught,1]});});
 expect(await page.getByRole('button',{name:'Pokédex',exact:true}).locator('.sidebar-collection-unread').evaluate((el,old)=>el===old,badge)).toBe(true);
 await expect(page.locator('.battle-mon.ally .battle-sprite')).toHaveCSS('animation-name','pen-idle');
 await expect(page.locator('#team-rail .rail-entry').nth(1).locator('.sprbox img')).toHaveCSS('animation-delay','-0.4s');
 await page.getByRole('button',{name:'Team/PC',exact:true}).click();await expect(page.locator('#team-slots .slot:nth-child(3) .replica-sprite img')).toHaveCSS('animation-delay','-0.8s');
 await expect(page.getByRole('button',{name:'Team/PC',exact:true}).locator('.sidebar-collection-unread')).toHaveCount(0);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('#team-slots .replica-sprite img').first()).toHaveCSS('animation-name','none');
});
test('mouse PC drag persists a planned swap and deploys it at the Center',async({page})=>{
 test.setTimeout(90000);await fixture(page);await page.getByRole('button',{name:'Team/PC',exact:true}).click();
 await page.getByRole('button',{name:'PC Gengar, level 5',exact:true}).dragTo(page.getByRole('button',{name:'Team Charmander, level 5',exact:true}));
 await expect(page.getByRole('button',{name:'Team Gengar, level 5',exact:true})).toBeVisible();await expect(page.locator('.replica-inspect')).toHaveCount(0);
 expect(await page.evaluate(()=>{const s=(window as any).__uiRuntime;s.getState().saveGame(true);return {field:s.getState().party[0].speciesId,planned:s.getState().pendingTeam.partyUids[0]};})).toEqual({field:4,planned:'ui-motion-6'});
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByRole('button',{name:'Team/PC',exact:true}).click();await expect(page.getByRole('button',{name:'Team Gengar, level 5',exact:true})).toBeVisible();
 await page.evaluate(async()=>{const {useGameStore:s}=await import('/src/store/useGameStore.ts');s.setState({isBattling:false});s.getState().loadStepNode(6);const key=s.getState().healPresentation!.key;s.getState().finishHealPresentation(key);});
 await page.getByRole('button',{name:'Resume current adventure',exact:true}).click();
 await expect(page.locator('#team-rail .tr-row').first()).toHaveAttribute('aria-label',/^Gengar,/);
 await page.getByRole('button',{name:/^Gengar, level 5,/}).click();await expect(page.locator('.battle-mon.ally .battle-sprite')).toHaveAttribute('alt','Gengar');
});
test('a held touch drag swaps a PC Pokemon into the compact team',async({page,context})=>{
 test.setTimeout(90000);await fixture(page,390);await page.getByRole('button',{name:'Team/PC',exact:true}).click();
 await page.locator('.pc-cell').nth(18).scrollIntoViewIfNeeded();await expect(page.locator('#team-mini')).toHaveClass(/show/);
 await expect.poll(async()=>Math.round((await page.locator('#team-mini').boundingBox())!.y)).toBe(56);
 const source=page.locator('.pc-cell').nth(18),uid=await source.getAttribute('data-mon-drag'),from=(await source.boundingBox())!,to=(await page.locator('#team-mini .slot').first().boundingBox())!;
 const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const start={x:from.x+from.width/2,y:from.y+from.height/2},target={x:to.x+to.width/2,y:to.y+to.height/2+Math.round(Math.min(40,from.height*.6))};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...start,id:1}]});await page.waitForTimeout(280);
 for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(target.x-start.x)*i/8,y:start.y+(target.y-start.y)*i/8,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect(page.locator('#team-mini .slot').first()).toHaveAttribute('data-mon-drag',uid!);
 expect(await page.evaluate(()=>{const s=(window as any).__uiRuntime;return s.getState().party[0].speciesId;})).toBe(4);
 await expect(page.locator('.replica-inspect')).toHaveCount(0);
 const planned=await page.evaluate(()=>(window as any).__uiRuntime.getState().pendingTeam);
 const scrollSource=page.locator('.pc-cell').nth(25);await scrollSource.scrollIntoViewIfNeeded();const box=(await scrollSource.boundingBox())!,before=await page.evaluate(()=>scrollY);
 const point={x:box.x+box.width/2,y:box.y+box.height/2};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:point.x,y:point.y-80,id:2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect.poll(()=>page.evaluate(()=>scrollY)).not.toBe(before);
 expect(await page.evaluate(()=>(window as any).__uiRuntime.getState().pendingTeam)).toEqual(planned);
 await fs.writeFile(`${out}/touch-result.json`,JSON.stringify({heldSwap:true,fieldUnchanged:true,swipeScrolls:true,swipePreservesPlan:true},null,2));await cdp.detach();
});
