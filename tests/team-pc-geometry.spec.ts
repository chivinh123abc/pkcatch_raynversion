import{test,expect,type Page}from'@playwright/test';import fs from'node:fs';
const out='docs/team-pc-2026-11-18-evidence',native=JSON.parse(fs.readFileSync(out+'/reference.json','utf8'));
async function prepare(page:Page){
 test.setTimeout(120000);await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),asset='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&!url.pathname.includes('..')&&fs.existsSync(asset))await route.fulfill({path:asset});else await route.continue();});await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts'),{createPokemonInstance}=await import('/src/game/domain/pokemon.ts');(window as any).__geometryStore=s;s.getState().loadStepNode(1);const mons=Array.from({length:100},(_,i)=>createPokemonInstance(i+1,20,false,s.runtime));mons.splice(0,6,...[150,76,130,144,45,6].map((id,i)=>createPokemonInstance(id,100,[1,2,4].includes(i),s.runtime)));mons.forEach(m=>m.exp=Math.floor(m.expToNextLevel*.4));s.setState({starterChosen:true,isBattling:false,autoCatch:false,party:mons.slice(0,6),pcBox:mons.slice(6),pendingTeam:null,partyPresets:[mons.slice(0,6).map(m=>m.uid),null,null,null,null],activePartyPreset:0,evolutionQueue:[],evolutionPresentation:null,newCatchCard:null,pokedexCaught:[...new Set(mons.map(m=>m.speciesId))]});});await page.getByRole('button',{name:'Team/PC',exact:true}).click();await page.evaluate(async()=>{await document.fonts.ready;await Promise.race([Promise.all([...document.querySelectorAll('#team-slots img')].map(img=>(img as HTMLImageElement).decode().catch(()=>{}))),new Promise(r=>setTimeout(r,5000))]);});await expect(page.locator('#team-slots img').first()).toHaveJSProperty('naturalWidth',68);
}
test('Team PC geometry matches the current native Kanto layout',async({page})=>{
 await prepare(page);
 const selectors={app:'.game-shell',topbar:'.replica-topbar',side:'.game-sidebar',main:'.game-shell>main',screen:'#screen-team',panel:'.team-panel',head:'.team-panel .map-head',slots:'#team-slots',slot:'#team-slots .slot',art:'.replica-team-art',image:'.replica-team-art img',name:'#team-slots .slot .name',level:'#team-slots .slot .lv',exp:'#team-slots .slot .xpbar',types:'#team-slots .slot .slot-types',presets:'.team-sets',sticky:'.pc-sticky',filters:'.pc-filters',search:'input[aria-label="Search PC"]',typeFilter:'#pc-type-btn',shiny:'.replica-shiny-filter',evo:'.replica-evolve-filter',sort:'.replica-sort',reverse:'button[aria-label="Reverse PC sort"]',grid:'#pc-grid',cell:'.pc-cell',pcArt:'.replica-pc-art',pcLevel:'.pc-cell .lvl',pcExp:'.pc-xp'};
 const results={};for(const width of[1902,1888,1440,1100,390,320]){await page.setViewportSize({width,height:909});await page.waitForTimeout(200);await page.evaluate(()=>document.querySelectorAll('#team-slots *,.pc-cell img').forEach(e=>e.getAnimations().forEach(a=>a.cancel())));results[width]=await page.evaluate(selectors=>Object.fromEntries(Object.entries(selectors).map(([key,selector])=>{const el=document.querySelector(selector);if(!el)return[key,null];const c=getComputedStyle(el);return[key,{rect:el.getBoundingClientRect().toJSON(),style:Object.fromEntries(['width','height','padding','margin','gap','display','position','top','min-height','min-width','grid-template-columns','flex','font','line-height'].map(k=>[k,c.getPropertyValue(k)]))}];})),selectors);results[width].levelTexts=await page.locator('#team-slots .lv').allTextContents();if([1902,390].includes(width))await page.screenshot({path:out+'/local-'+width+'.png'});}
 const partial={};await page.evaluate(()=>{const s=(window as any).__geometryStore,all=[...s.getState().party,...s.getState().pcBox];s.setState({party:all.slice(0,1),pcBox:all.slice(1),pendingTeam:null});});for(const width of[1902,390]){await page.setViewportSize({width,height:909});await page.waitForTimeout(150);partial[width]=await page.evaluate(()=>({panel:document.querySelector('.team-panel').getBoundingClientRect().toJSON(),slots:[...document.querySelectorAll('#team-slots .slot')].map(e=>({rect:e.getBoundingClientRect().toJSON(),style:[e,...e.children].map(x=>({font:getComputedStyle(x).font,line:getComputedStyle(x).lineHeight,padding:getComputedStyle(x).padding}))}))}));fs.writeFileSync(out+'/local-partial.json',JSON.stringify(partial,null,2));expect(Math.abs(partial[width].panel.height-native.partial[width].panel.height),String(width)+' panel').toBeLessThan(1);for(let i=0;i<6;i++)for(const key of['x','y','width','height'])expect(Math.abs(partial[width].slots[i].rect[key]-native.partial[width].slots[i].rect[key])).toBeLessThan(1);}fs.writeFileSync(out+'/local-partial.json',JSON.stringify(partial,null,2));await expect(page.locator('#pc-grid .pc-cell')).toHaveCount(99);await page.locator('#pc-grid .pc-cell').last().scrollIntoViewIfNeeded();await expect(page.locator('#team-mini')).toHaveClass(/show/);fs.writeFileSync(out+'/local.json',JSON.stringify(results,null,2));const differences=[];for(const [w,row]of Object.entries(results))for(const[k,v]of Object.entries(row)){const target=native.viewports[w].elements[k];if(!target||!v)continue;for(const field of['x','y','width','height'])if(Math.abs(v.rect[field]-target.rect[field])>1)differences.push({w,k,field,local:+v.rect[field].toFixed(2),native:+target.rect[field].toFixed(2)});}fs.writeFileSync(out+'/diff.json',JSON.stringify(differences,null,2));expect(differences.filter(d=>['panel','head','slots','slot','art','image','name','level','exp','types','presets','sticky','filters','search','shiny','evo','sort','reverse','grid','cell','pcArt','pcLevel','pcExp'].includes(d.k))).toEqual([]);
});

test('PC toolbar follows native desktop order and mobile filter structure',async({page})=>{
  await prepare(page);
  await page.setViewportSize({width:1902,height:909});
  const screen=page.locator('#screen-team');
  const order=['#pc-search','#pc-type-btn','#pc-shiny','#pc-evo','#pc-sort','#pc-dir'];
  const xs=await Promise.all(order.map(s=>screen.locator(s).evaluate(e=>e.getBoundingClientRect().x)));
  expect(xs).toEqual([...xs].sort((a,b)=>a-b));
  await expect(screen.locator('#pc-sort option')).toHaveText(['Recent','Pokédex No.','Name','Level','Rank','Rarity','Stats','Custom']);
  await expect(screen.locator('#pc-evo-all')).toBeHidden();
  await expect(screen.locator('#pc-type-pop')).toBeHidden();
  await expect(screen.locator('#pc-shiny .shiny-ico')).not.toHaveCSS('background-image','none');
  expect((await screen.locator('#pc-shiny .shiny-ico').boundingBox())!.width).toBeGreaterThan(0);
  await page.setViewportSize({width:390,height:909});
  const toggle=screen.getByRole('button',{name:'Sort and filter',exact:true});
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  const controls=await screen.locator('.pc-filters').evaluate(e=>Object.fromEntries(['.pc-more','#pc-type-btn','#pc-evo','#pc-sort','#pc-dir'].map(s=>[s,e.querySelector(s)!.getBoundingClientRect().toJSON()])));
  fs.writeFileSync(out+'/local-toolbar-open.json',JSON.stringify(controls,null,2));
  for(const [s,rect]of Object.entries(controls))for(const key of['x','y','width','height'])expect(Math.abs(rect[key]-native.toolbar.mobileOpen.controls[s][key]),s+' '+key).toBeLessThan(1);
  await page.screenshot({path:out+'/local-filters-mobile.png'});
  await screen.locator('#pc-search').click();
  await expect(screen.locator('.pc-more')).toBeHidden();
  await toggle.click();
  await screen.getByRole('button',{name:'Filter by type',exact:true}).click();
  await screen.locator('#pc-type-pop').getByRole('button',{name:'Water',exact:true}).click();
  await screen.locator('#pc-type-pop').getByRole('button',{name:'Electric',exact:true}).click();
  await expect(screen.locator('#pc-type-btn')).toContainText('Types (2)');
  await expect(toggle.locator('b')).toHaveText('2');
  expect(await screen.locator('#pc-grid .pc-cell').count()).toBeGreaterThan(1);
  expect(await page.evaluate(async()=>{const {getPokemonSpecies}=await import('/src/data/pokemonData.ts');const state=(window as any).__geometryStore.getState();return [...document.querySelectorAll('#pc-grid .pc-cell')].every(e=>{const m=state.pcBox.find(m=>m.uid===(e as HTMLElement).dataset.monDrag);return getPokemonSpecies(m.speciesId).types.some(t=>['Water','Electric'].includes(t));});})).toBe(true);
  await page.keyboard.press('Escape');
  await expect(screen.locator('.pc-more')).toBeHidden();
  await expect(screen.locator('#pc-type-pop')).toBeHidden();
  await screen.getByRole('button',{name:'Clear all',exact:true}).click();
  await expect(screen.locator('#pc-grid .pc-cell')).toHaveCount(94);
  await expect(screen.locator('#pc-active')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
