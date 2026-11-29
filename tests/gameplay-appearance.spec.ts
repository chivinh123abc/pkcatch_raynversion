import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {targets} from '../scripts/gameplay-appearance-targets.mjs';
const out='docs/gameplay-appearance-2026-11-17-evidence';
const native=JSON.parse(await fs.readFile(out+'/reference.json','utf8'));
async function setup(page){await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('.battle-stage').waitFor();await page.evaluate(async()=>{const{useGameStore:s}=await import('/src/store/useGameStore.ts');(window as any).__appearance=s;s.setState({starterChosen:true,isBattling:false,autoCatch:false});s.getState().loadStepNode(13);const req=s.getState().trainerPresentation!;s.getState().finishTrainerIntro(req.key);s.getState().finishTrainerPresentation(req.key);});await page.evaluate(()=>document.fonts.ready);}
for(const width of[1440,390])test(`the main screen typography and text colors match native at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await setup(page);
 const result=await page.evaluate(targets=>{
  const progress=document.querySelector('.side-nav-btn');progress?.classList.add('active');
  const rows=Object.fromEntries(targets.map(([key,,sel])=>{const el=document.querySelector(sel);if(!el)return[key,null];const s=getComputedStyle(el);return[key,Object.fromEntries(['font-synthesis','font-family','font-size','font-weight','line-height','letter-spacing','color','text-shadow','text-transform'].map(k=>[k,s.getPropertyValue(k)]))]}));progress?.classList.remove('active');return rows;
 },targets);
 const diffs=[];for(const[key,,sel]of targets){if(!result[key]){diffs.push({key,missing:sel});continue;}for(const[prop,expected]of Object.entries(native.appearance[width][key].style))if(result[key][prop]!==expected)diffs.push({key,prop,expected,actual:result[key][prop]});}
 await fs.writeFile(`${out}/local-${width}.json`,JSON.stringify({result,diffs},null,2));expect(diffs).toEqual([]);
 await page.locator('canvas[data-transition="dither"]').waitFor({state:'detached'});
 await page.screenshot({path:`${out}/local-main-${width}.png`});
});
for(const[step,scene]of[[5,'40-jadielle'],[16,'41-argenta']]as const)test(`item node ${step} uses the city, then its Center uses the interior`,async({page})=>{
 await setup(page);await page.evaluate(step=>(window as any).__appearance.getState().loadStepNode(step),step);
 await expect(page.locator('.battle-stage')).toHaveCSS('background-image',new RegExp(scene));
 const drop=await page.evaluate(()=>{const s=(window as any).__appearance,drop=s.getState().activeDrop;s.getState().setGameSpeed(3);return drop?.id;});expect(drop).toBeTruthy();
 await expect(page.locator('.battle-stage')).not.toHaveCSS('background-image',/centre-pokemon/);
 await page.evaluate(id=>(window as any).__appearance.getState().finishItemDrop(id),drop);
 await expect(page.locator('.battle-stage')).toHaveCSS('background-image',/50-centre-pokemon/);
 expect(await page.evaluate(()=>(window as any).__appearance.getState().currentStep)).toBe(step+1);
});
