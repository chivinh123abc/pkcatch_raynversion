import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const out='docs/dex-candy-2026-11-17-evidence';
async function fixture(page,width=1440){
 test.setTimeout(Math.max(test.info().timeout,60000));
 await page.setViewportSize({width,height:900});await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts'),{createPokemonInstance}=await import('/src/game/domain/pokemon.ts');(window as any).__dexCandy=s;
  const make=(id,level,shiny=false,uid=id+'-'+shiny)=>({...createPokemonInstance(id,level,shiny,s.runtime),uid});
  const normal=make(4,5);normal.exp=Math.floor(normal.expToNextLevel*.35);
  s.getState().loadStepNode(1);s.setState({starterChosen:true,isBattling:false,autoCatch:false,pendingTeam:null,newCatchCard:null,party:[normal],pcBox:[make(4,8,true),make(144,15),make(130,100,true),make(19,5),make(6,5),make(6,5,true)],pokedexSeen:[4,6,19,130,144,145,150,11],pokedexCaught:[4,6,19,130,144],items:{'rare-candy':3,'exp-candy-s':2}});
 });await page.evaluate(()=>document.fonts.ready);
}
async function dex(page,name,id){await page.getByRole('button',{name:'Pokédex',exact:true}).click();await page.getByRole('searchbox',{name:'Search Pokédex'}).fill(name);await page.getByRole('button',{name:new RegExp(`Number ${id}, ${name},`)}).click();return page.getByRole('dialog').first();}
test('Rare Candy fills the EXP bar before changing the displayed level',async({page})=>{
 test.setTimeout(60000);
 await fixture(page);await page.getByRole('button',{name:'Team/PC',exact:true}).click();await page.getByRole('button',{name:'Team Charmander, level 5',exact:true}).click();
 const card=page.locator('.mon-card'),bar=card.locator('.xpbar>div');const before=await bar.evaluate(e=>parseFloat((e as HTMLElement).style.width));
 await card.getByRole('button',{name:'Use rare-candy',exact:true}).click();
 expect(await page.evaluate(()=>(window as any).__dexCandy.getState().party[0].level)).toBe(6);
 await expect(card.locator('.lvl')).toHaveText('Lv. 5');await expect.poll(()=>bar.evaluate(e=>parseFloat((e as HTMLElement).style.width))).toBeGreaterThan(before+5);
 await expect(card.locator('.lvl')).toHaveText('Lv. 6');await expect(bar).toHaveAttribute('style',/width: 0%/);
 await card.getByRole('button',{name:'Use rare-candy',exact:true}).click();await card.getByRole('button',{name:'Use rare-candy',exact:true}).click();await expect(card.locator('.lvl')).toHaveText('Lv. 8');expect(await page.evaluate(()=>(window as any).__dexCandy.getState().items['rare-candy'])).toBe(0);
});
for(const width of[1440,390,320])test(`all six stat tracks align at ${width}px`,async({page})=>{
 await fixture(page,width);await page.getByRole('button',{name:'Team/PC',exact:true}).click();await page.getByRole('button',{name:'PC Gyarados, level 100',exact:true}).click();
 await page.locator('.inspect-stats summary').click();const bars=await page.locator('.statbars .bar').evaluateAll(a=>a.map(e=>({x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right})));
 expect(bars).toHaveLength(6);expect(Math.max(...bars.map(b=>b.width))-Math.min(...bars.map(b=>b.width))).toBeLessThan(.1);expect(Math.max(...bars.map(b=>b.x))-Math.min(...bars.map(b=>b.x))).toBeLessThan(.1);expect(bars[0].width).toBeGreaterThan(60);
 await page.getByRole('dialog').screenshot({path:`${out}/local-stat-tracks-${width}.png`});
});
test('Dex shiny preview chooses the matching owned Pokemon and close has the native icon',async({page})=>{
 await fixture(page);const card=await dex(page,'Charmander',4);await expect(card.locator('.dc-mine')).toContainText('Lv. 5');expect(await card.locator('.dc-x-ic').evaluate(e=>e.getBoundingClientRect().width)).toBeGreaterThan(0);
 await card.getByRole('button',{name:'Shiny version',exact:true}).click();await expect(card.locator('.dc-hero .pokemon-art img')).toHaveAttribute('src',/gen5ani-shiny\/charmander.gif/);await expect(card.locator('.dc-mine')).toContainText('Lv. 8');
 const art=card.locator('.dc-hero .pokemon-art img');
 const asset=await page.request.get('/assets/pokemon/showdown/gen5ani-shiny/charmander.gif');expect(asset.status()).toBe(200);
 await expect.poll(()=>art.evaluate((img:HTMLImageElement)=>({loaded:img.complete&&img.naturalWidth>0,src:img.src})),{timeout:20000}).toMatchObject({loaded:true});
 await card.screenshot({path:`${out}/local-dex-shiny.png`});
 await card.locator('.dc-mine').click();await expect(card.locator('.mon-card')).toBeVisible();await expect(card.locator('.lvl')).toHaveText('Lv. 8');await expect(card.locator('.shiny-mk').first()).toBeVisible();
 await card.getByRole('button',{name:'Close Pokémon details'}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByRole('button',{name:'Shinies',exact:true}).click();await expect(page.locator('.replica-dex-art img').first()).toHaveAttribute('src',/pokemon\/shiny\/4.png/);await page.getByRole('button',{name:/Number 4, Charmander,/}).click();await expect(page.getByRole('button',{name:'Shiny version',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('dialog').locator('.dc-new')).toHaveCount(0);
});
test('Where to find opens the selected Progress preview without traveling',async({page})=>{
 await fixture(page);const card=await dex(page,'Charmander',4);await card.locator('.dex-find>summary').click();await expect(card.locator('.dex-where')).toContainText('Route 3');
 await card.screenshot({path:`${out}/local-dex-where.png`});
 const before=await page.evaluate(()=>{const s=(window as any).__dexCandy;return{id:s.runtime.encounterId,chapter:s.getState().currentChapterId,step:s.getState().currentStep};});
 const location=card.locator('.dex-where li[data-ch="1"]').first();await location.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Preview Cascade Badge',exact:true})).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>{const s=(window as any).__dexCandy;return{id:s.runtime.encounterId,chapter:s.getState().currentChapterId,step:s.getState().currentStep};})).toEqual(before);
});
test('PC rarity, number and name sorts keep species peers adjacent without separating shinies',async({page})=>{
 await fixture(page);await page.getByRole('button',{name:'Team/PC',exact:true}).click();
 for(const sort of['rarity','number','name']){await page.getByLabel('Sort PC',{exact:true}).selectOption(sort);const rows=await page.locator('.pc-cell').evaluateAll(a=>a.map(e=>e.getAttribute('aria-label')!.replace(/, level.*/,'')));const at=rows.map((x,i)=>x==='PC Charizard'?i:-1).filter(n=>n>=0);expect(at[1]-at[0]).toBe(1);}
});
test('only caught legendary species offer replay; the isolated renderer draws and cleans up',async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await fixture(page);let card=await dex(page,'Mewtwo',150);await expect(card.locator('.dc-intro')).toHaveCount(0);await card.locator('.dc-x').click();
 card=await dex(page,'Articuno',144);await card.locator('.dc-intro').click();const replay=page.getByRole('dialog',{name:'Legendary appearance',exact:true});await expect(replay).toBeVisible();await expect(page.locator('iframe')).toHaveCount(0);
 await expect.poll(()=>page.locator('.native-intro-player').evaluate(e=>{const img=e.shadowRoot?.querySelector('#mon') as HTMLImageElement;return !!img?.complete&&img.naturalWidth>0;}),{timeout:20000}).toBe(true);
 await page.waitForTimeout(500);await replay.screenshot({path:`${out}/local-articuno-replay.png`});await page.keyboard.press('Escape');await expect(replay).toHaveCount(0);await expect(card.locator('.dc-mine')).toBeVisible();await page.waitForTimeout(300);expect(errors).toEqual([]);
});
for(const[id,name]of[[145,'Zapdos'],[146,'Moltres'],[150,'Mewtwo'],[151,'Mew']]as const)test(`${name} replay loads its local sprite and closes without late errors`,async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await fixture(page);
 await page.evaluate(async id=>{const{createPokemonInstance}=await import('/src/game/domain/pokemon.ts'),s=(window as any).__dexCandy,m=createPokemonInstance(id,15,false,s.runtime);s.setState({pcBox:[...s.getState().pcBox,m],pokedexCaught:[...new Set([...s.getState().pokedexCaught,id])],pokedexSeen:[...new Set([...s.getState().pokedexSeen,id])]});},id);
 const card=await dex(page,name,id);await card.locator('.dc-intro').click();const replay=page.getByRole('dialog',{name:'Legendary appearance',exact:true});await expect(replay).toBeVisible();
 await expect.poll(()=>page.locator('.native-intro-player').evaluate(e=>{const img=e.shadowRoot?.querySelector('#mon') as HTMLImageElement;return !!img?.complete&&img.naturalWidth>0;}),{timeout:20000}).toBe(true);
 await page.waitForTimeout(600);await expect(replay).toBeVisible();await replay.screenshot({path:`${out}/local-replay-${id}.png`});await page.keyboard.press('Escape');await expect(replay).toHaveCount(0);await page.waitForTimeout(250);expect(errors).toEqual([]);
});
for(const key of['artikodin','electhor','sulfura','mewtwo','mew'])test(`the native ${key} renderer reaches its own completion without the overlay watchdog`,async({page})=>{
 test.setTimeout(90000);await fixture(page);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/TypeError|ReferenceError|RangeError|Cannot|InvalidStateError/.test(m.text()))errors.push(m.text());});
 await page.evaluate(async key=>{const{runLegendIntro}=await import('/src/game/presentation/legendIntroReference.ts'),{getPokemonArtUrl}=await import('/src/data/pokemonData.ts');const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:640px;height:360px;z-index:9999';document.body.appendChild(host);(window as any).__naturalIntroResult=null;(window as any).__stopNaturalIntro=runLegendIntro(host,{params:`player=1&mon=${key}&ver=full&title=Legendary+Pok%C3%A9mon`,sprite:id=>getPokemonArtUrl(id,false),onDone:result=>{(window as any).__naturalIntroResult=result;}});},key);
 await page.waitForFunction(()=>(window as any).__naturalIntroResult==='done',undefined,{timeout:38000});expect(errors).toEqual([]);await page.evaluate(()=>(window as any).__stopNaturalIntro());
});
for(const[id,name,delay]of[[144,'Articuno',5000],[150,'Mewtwo',3000]]as const)test(`${name} can close in the middle of its cinematic without rejected animation promises`,async({page})=>{
 test.setTimeout(90000);await fixture(page);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/TypeError|ReferenceError|RangeError|Cannot|InvalidStateError/.test(m.text()))errors.push(m.text());});
 if(id===150)await page.evaluate(async()=>{const{createPokemonInstance}=await import('/src/game/domain/pokemon.ts'),s=(window as any).__dexCandy;s.setState({pcBox:[...s.getState().pcBox,createPokemonInstance(150,15,false,s.runtime)],pokedexCaught:[...s.getState().pokedexCaught,150]});});
 const card=await dex(page,name,id);await card.locator('.dc-intro').click();await expect(page.getByRole('dialog',{name:'Legendary appearance'})).toBeVisible();await page.waitForTimeout(delay);await expect(page.getByRole('dialog',{name:'Legendary appearance'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog',{name:'Legendary appearance'})).toHaveCount(0);await page.waitForTimeout(600);expect(errors).toEqual([]);
});

for(const width of [1440,390])test('Dex shiny control matches native pointer and keyboard states at '+width+'px',async({page})=>{
 await fixture(page,width);const card=await dex(page,'Charmander',4),button=card.locator('.dc-shiny');
 const css=fs.readFileSync('scratch/live-update-2026-11-18/app.fba7bd13f9.css','utf8');expect(createHash('sha256').update(css).digest('hex')).toBe('fba7bd13f9a9668e3f91affd6bf6531a1c8c641eef8a71d0179af21374ac9e33');
 await page.evaluate(css=>{const f=document.createElement('iframe');f.id='native-shiny-fixture';f.style.cssText='position:fixed;left:-2000px;top:0;width:500px;height:500px';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write('<!doctype html><html class="px"><head><style>'+css+'</style></head><body><div class="dexcard"><div class="dc-hero"><button class="btn small outline dc-shiny"><i class="shiny-mk"></i></button></div></div></body></html>');d.close();},css);
 const sample=async(native=false)=>page.evaluate(native=>{const d=native?(document.querySelector('#native-shiny-fixture') as HTMLIFrameElement).contentDocument:document,e=d.querySelector('.dc-shiny'),i=e.querySelector('i'),w=d.defaultView,b=w.getComputedStyle(e),ic=w.getComputedStyle(i);const pseudo=(name)=>{const c=w.getComputedStyle(e,name);return{content:c.content,background:c.backgroundColor,backgroundImage:c.backgroundImage,mask:c.maskImage,maskComposite:c.maskComposite,clip:c.clipPath,inset:c.inset,zIndex:c.zIndex};};return{width:b.width,height:b.height,outline:b.outlineStyle,border:b.borderColor,background:b.backgroundColor,before:pseudo('::before'),after:pseudo('::after'),icon:{width:ic.width,height:ic.height,opacity:ic.opacity,filter:ic.filter}};},native);
 const rows=[];
 for(const on of [false,true]){
  if(on)await button.click();else {await button.click();await button.click();}
  await page.mouse.move(width-5,895);await page.evaluate(on=>(document.querySelector('#native-shiny-fixture') as HTMLIFrameElement).contentDocument.querySelector('.dc-shiny').classList.toggle('on',on),on);await page.waitForTimeout(250);
  const local=await sample(),native=await sample(true);fs.writeFileSync(out+'/shiny-button-pseudo-debug-'+width+'.json',JSON.stringify({on,local,native},null,2));expect(local).toEqual(native);expect(local.outline).toBe('none');rows.push({on,local,native});
 }
 await button.screenshot({path:out+'/local-shiny-button-'+width+'.png'});
 await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');expect(await button.evaluate(e=>e.matches(':focus-visible'))).toBe(true);expect((await sample()).outline).not.toBe('none');
 await page.evaluate(()=>document.querySelector('#native-shiny-fixture').remove());
 fs.writeFileSync(out+'/shiny-button-states-'+width+'.json',JSON.stringify(rows,null,2));
});
