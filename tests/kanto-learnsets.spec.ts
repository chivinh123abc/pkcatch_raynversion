import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
const out='docs/kanto-learnsets-2026-11-19-evidence';
const rows=JSON.parse(fs.readFileSync(out+'/drawer.json','utf8')).species;
async function prepare(page:Page,width=1440){
 test.setTimeout(90000);
 await page.setViewportSize({width,height:900});
 await page.route('**/assets/**',async route=>{const url=new URL(route.request().url()),file='public'+decodeURIComponent(url.pathname);if(url.origin==='http://127.0.0.1:3000'&&!url.pathname.includes('..')&&fs.existsSync(file))await route.fulfill({path:file});else await route.continue();});
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();
 await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts'),{createPokemonInstance}=await import('/src/game/domain/pokemon.ts');
  s.getState().loadStepNode(1);const make=(id,level)=>createPokemonInstance(id,level,false,s.runtime);
  s.setState({starterChosen:true,isBattling:false,autoCatch:false,party:[make(45,20),make(11,10)],pcBox:[make(45,20)],activePartyIndex:0,pendingTeam:null,evolutionQueue:[],evolutionPresentation:null,newCatchCard:null,items:{'rare-candy':2},completedChapters:Array.from({length:14},(_,i)=>`kanto-${i+1}`)});(window as any).__learn=s;
 });
 await page.getByRole('button',{name:'Team/PC',exact:true}).click();
}
for(const width of [1440,390])test(`Team, PC and inspect drawer update after Rare Candy at ${width}px`,async({page})=>{
 await prepare(page,width);
 await expect(page.getByRole('button',{name:'Team Vileplume, level 20',exact:true}).locator('.lv')).toContainText('Acid');
 await page.getByRole('button',{name:'Team Vileplume, level 20',exact:true}).click();
 const card=page.locator('.mon-card');await expect(card.locator('.dc-move b').first()).toHaveText('Acid');
 await card.getByRole('button',{name:'Move details',exact:true}).click();
 const drawer=page.getByRole('dialog',{name:'Moves',exact:true});
 await expect(drawer.locator('.mvd-row')).toHaveCount(rows[45].length);
 await expect(drawer.locator('.mvd-row.done')).toHaveCount(rows[45].filter(row=>row.level<=20).length);
 await expect(drawer.locator('.mvd-row').filter({hasText:'Giga Drain'}).locator('.mvd-lv')).toHaveText('43');
 await page.screenshot({path:`${out}/local-drawer-${width}.png`});
 await drawer.getByRole('button',{name:'Close moves',exact:true}).click();
 await card.getByRole('button',{name:'Use rare-candy',exact:true}).click();
 await expect(card.locator('.lvl')).toHaveText('Lv. 21');await expect(card.locator('.dc-move b').first()).toHaveText('Magical Leaf');
 await card.getByRole('button',{name:'Close Pokémon details',exact:true}).click();
 await expect(page.getByRole('button',{name:'Team Vileplume, level 21',exact:true}).locator('.lv')).toContainText('Magical Leaf');
 await page.getByRole('button',{name:'PC Vileplume, level 20',exact:true}).click();await expect(card.locator('.dc-move b').first()).toHaveText('Acid');
});
test('real evolution refreshes the move in inspect and Team without changing identity',async({page})=>{
 await prepare(page);await page.getByRole('button',{name:'Team Metapod, level 10',exact:true}).click();const card=page.locator('.mon-card');
 await expect(card.locator('.dc-move b').first()).toHaveText('Bug Bite');
 const uid=await page.evaluate(()=>(window as any).__learn.getState().party[1].uid);
 await card.getByTitle('Evolves into Butterfree',{exact:true}).click();
 await expect(page.locator('.lk-evo')).toBeVisible({timeout:30000});await page.locator('.lk-evo .fx-skip').click();await expect(page.locator('.lk-evo')).toHaveCount(0,{timeout:20000});
 await expect(card.locator('h2')).toHaveText('Butterfree');await expect(card.locator('.dc-move b').first()).toHaveText('Confusion');
 expect(await page.evaluate(()=>(window as any).__learn.getState().party[1].uid)).toBe(uid);
 await card.getByRole('button',{name:'Close Pokémon details',exact:true}).click();await expect(page.getByRole('button',{name:'Team Butterfree, level 10',exact:true}).locator('.lv')).toContainText('Confusion');
});
test('battle sends the native selected key to FX and applies its actual impact',async({page})=>{
 await prepare(page);await page.getByRole('button',{name:'Progress',exact:true}).click();
 // Load the running encounter directly, preserving the production battle/FX path.
 await page.evaluate(async()=>{const s=(window as any).__learn,{createPokemonInstance}=await import('/src/game/domain/pokemon.ts');s.getState().loadStepNode(1);const a=createPokemonInstance(45,20,false,s.runtime),b=createPokemonInstance(19,20,false,s.runtime);s.setState({party:[a],enemy:b,activePartyIndex:0,isBattling:false,autoCatch:false,allySendingOut:false,enemySendingOut:false,allyRecalling:false,enemyRecalling:false,fieldEffect:null,fieldEffectsReady:false});});
 // The chapter summary takes us back to the mounted arena.
 await page.locator('#side-chapter').click();
 const result=await page.evaluate(async()=>{const s=(window as any).__learn,before=s.getState().enemy.currentHp;return await new Promise<{key:string;damage:number}>(resolve=>{let key='';const stop=s.subscribe(state=>{if(state.combatEffect?.target==='enemy')key=state.combatEffect.moveKey;if(key&&state.enemy.currentHp<before){stop();s.setState({isBattling:false});resolve({key,damage:before-state.enemy.currentHp});}});s.getState().tickCombat();});});
 expect(result.key).toBe('acid');expect(result.damage).toBeGreaterThan(0);
});
