const images=new Map<string,Promise<HTMLImageElement>>();
/** Reuse decoded field textures so short x3 animations never run ahead of their images. */
export function fieldImage(src:string){
  let promise=images.get(src);if(promise)return promise;
  promise=new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.fetchPriority='high';image.onload=()=>{void image.decode().catch(()=>{}).then(()=>resolve(image));};image.onerror=()=>{images.delete(src);reject(new Error(`Field image unavailable: ${src}`));};image.src=src;});
  images.set(src,promise);return promise;
}
export const fieldImages=(sources:string[])=>Promise.all(sources.map(fieldImage));
