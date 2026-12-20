// PDF pages are rendered on demand; no full-document image extraction.
export async function openPdf(file:File){
 const pdfjs=await import('pdfjs-dist');
 pdfjs.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs';
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false, cMapUrl:'/pdf-cmaps/',cMapPacked:true,standardFontDataUrl:'/pdf-fonts/'});
 try{
 const doc=await task.promise;
 let queue:Promise<unknown>=Promise.resolve();
 return {coverIndex:0,names:Array.from({length:doc.numPages},(_,i)=>`Page ${i+1}`),read(index:number):Promise<Blob>{
 const job=queue.then(async()=>{const page=await doc.getPage(index+1);const base=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(2,1800/Math.max(base.width,base.height))});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);try{const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');await page.render({canvasContext:ctx,viewport}).promise;return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF render failed')),'image/jpeg',.9));}finally{canvas.width=canvas.height=1;page.cleanup();}});queue=job.catch(()=>{});return job;},close(){return queue.then(()=>task.destroy())}};
 }catch(e){await task.destroy();throw e;}
}
