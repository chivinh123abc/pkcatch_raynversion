import{test,expect}from'@playwright/test';
const out='docs/evolution-2026-11-18-evidence';
async function prepare(page,width=1440,level=16){
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&/Evolution presentation failed/.test(m.text()))errors.push(m.text());});
 await page.setViewportSize({width,height:900});await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async level=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts'),{createPokemonInstance}=await import('/src/game/domain/pokemon.ts');const make=(id,lv,shiny=false)=>createPokemonInstance(id,lv,shiny,s.runtime);s.getState().loadStepNode(1);s.setState({starterChosen:true,isBattling:false,autoCatch:false,activePartyIndex:0,party:[make(4,level)],pcBox:[make(25,5),make(133,20,true),make(64,60)],newCatchCard:null,evolutionPresentation:null,evolutionQueue:[],pokedexCaught:[4,25,133,64],items:{'rare-candy':2,'thunder-stone':1,'water-stone':1,'fire-stone':1,'link-cable':5}});(window as any).__evo=s;},level);
 await page.evaluate(async()=>{const{warmEvolutionArtwork}=await import('/src/game/presentation/evolutionArtwork.ts');await warmEvolutionArtwork([4,5],false);});await page.getByRole('button',{name:'Team/PC',exact:true}).click();return errors;
}
async function open(page,name){await page.getByRole('button',{name,exact:true}).click();return page.getByRole('dialog');}
async function skip(page){const root=page.locator('.lk-evo');await expect(root).toBeVisible({timeout:30000});await root.locator('.fx-skip').click();await expect(root).toHaveCount(0,{timeout:20000});}
for(const width of[1440,390])test(`level evolution uses the native cinematic and updates the same inspected UID at ${width}px`,async({page})=>{
 const errors=await prepare(page,width),card=await open(page,'Team Charmander, level 16');const uid=await page.evaluate(()=>(window as any).__evo.getState().party[0].uid);
 await card.getByTitle('Evolves into Charmeleon',{exact:true}).click();const root=page.locator('.lk-evo');await expect(root).toBeVisible({timeout:30000});
 expect(await page.evaluate(()=>(window as any).__evo.getState().party[0].speciesId)).toBe(4);
 if(width===1440){await expect(root.locator('.lk-say')).toContainText('Congratulations',{timeout:30000});await expect.poll(()=>root.locator('.rc-tap').evaluate(e=>Number(getComputedStyle(e).opacity)),{timeout:10000}).toBeGreaterThan(.5);await root.screenshot({path:out+'/local-evolution-complete.png'});await root.click({position:{x:20,y:20}});await expect(root).toHaveCount(0);}else{await expect(root.locator('.lk-say')).toContainText('Charmander',{timeout:30000});await root.screenshot({path:out+'/local-evolution-mobile.png'});await skip(page);}
 await expect(card.locator('h2')).toHaveText('Charmeleon');expect(await page.evaluate(()=>(window as any).__evo.getState().party[0].uid)).toBe(uid);expect(errors).toEqual([]);
});
test('Rare Candy finishes the EXP bar before starting level evolution',async({page})=>{
 const errors=await prepare(page,1440,15),card=await open(page,'Team Charmander, level 15');await card.getByRole('button',{name:'Use rare-candy',exact:true}).click();await expect(card.locator('.lvl')).toHaveText('Lv. 15');await expect(page.locator('.lk-evo')).toHaveCount(0);await expect(page.locator('.lk-evo')).toBeVisible({timeout:15000});await skip(page);await expect(card.locator('h2')).toHaveText('Charmeleon');expect(await page.evaluate(()=>(window as any).__evo.getState().items['rare-candy'])).toBe(1);expect(errors).toEqual([]);
});
test('stone evolution consumes one correct stone and preserves shiny',async({page})=>{
 const errors=await prepare(page),card=await open(page,'PC Eevee, level 20');const buttons=card.locator('.more-actions>button');await expect(buttons).toHaveCount(3);await card.getByRole('button',{name:'Evolve x1',exact:true}).filter({has:page.locator('img[src$="water-stone.png"]')}).click();
 expect(await page.evaluate(()=>(window as any).__evo.getState().pcBox.find(m=>m.isShiny).speciesId)).toBe(134);expect(await page.evaluate(()=>(window as any).__evo.getState().items['water-stone'])).toBe(0);await skip(page);await expect(card.locator('h2')).toContainText('Vaporeon');await expect(card.locator('h2 .shiny-mk')).toHaveCount(1);expect(errors).toEqual([]);
});
test('trade evolution has no Link Cable shortcut or level evolution even at high level',async({page})=>{
 const errors=await prepare(page),card=await open(page,'PC Kadabra, level 60');await expect(card.locator('.more-actions')).toContainText('Evolves into Alakazam when traded.');await expect(card.locator('.more-actions button')).toHaveCount(0);await expect(card.locator('img[src*="link-cable"]')).toHaveCount(0);
 expect(await page.evaluate(()=>{const s=(window as any).__evo,m=s.getState().pcBox.find(m=>m.speciesId===64);return s.getState().beginEvolution(m.uid,65,'link-cable');})).toBe(false);expect(errors).toEqual([]);
});
test('battle level gains queue the native evolution without restarting arena effects',async({page})=>{
 const errors=await prepare(page,1440,15);await page.getByRole('button',{name:'Progress',exact:true}).click();await page.evaluate(()=>{const s=(window as any).__evo,m=s.getState().party[0];s.setState({party:[{...m,exp:m.expToNextLevel-1}],enemy:{...s.getState().enemy,currentHp:0}});s.getState().tickCombat();});await expect(page.locator('.lk-evo')).toBeVisible({timeout:25000});await skip(page);expect(await page.evaluate(()=>(window as any).__evo.getState().party[0].speciesId)).toBe(5);expect(errors).toEqual([]);
});
