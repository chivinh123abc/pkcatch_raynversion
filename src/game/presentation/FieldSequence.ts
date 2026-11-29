export class FieldSequence {
  cancelled=false;
  private animations=new Set<Animation>();
  private timers=new Map<ReturnType<typeof setTimeout>,(()=>void)|null>();
  animate=(element:Element,frames:Keyframe[],options:KeyframeAnimationOptions|number)=>{
    if(this.cancelled)throw Error('Field sequence cancelled');
    const animation=element.animate(frames,options);this.animations.add(animation);
    // Preserve the Animation API, and do not eagerly read finished on fire-and-forget animations.
    return new Proxy(animation,{get:(target,key)=>{if(key==='finished')return target.finished.catch(error=>this.cancelled?new Promise(()=>{}):Promise.reject(error));const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;},set:(target,key,value)=>Reflect.set(target,key,value,target)});
  };
  wait=(ms:number)=>new Promise<void>((resolve,reject)=>{if(this.cancelled){reject(Error('Field sequence cancelled'));return;}const id=setTimeout(()=>{this.timers.delete(id);resolve();},ms);this.timers.set(id,()=>reject(Error('Field sequence cancelled')));});
  later=(callback:()=>void,ms:number)=>{const id=setTimeout(()=>{this.timers.delete(id);if(!this.cancelled)callback();},ms);this.timers.set(id,null);return id;};
  async spriteReady(img:HTMLImageElement){if(this.cancelled)throw Error('Field sequence cancelled');while(!img.complete||!img.naturalWidth||img.style.visibility==='hidden'){await this.wait(16);}await img.decode().catch(()=>{});if(this.cancelled)throw Error('Field sequence cancelled');}
  cancel(){this.cancelled=true;this.animations.forEach(a=>a.cancel());this.animations.clear();for(const[id,reject]of this.timers){clearTimeout(id);reject?.();}this.timers.clear();}
}
