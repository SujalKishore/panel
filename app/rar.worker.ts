// Browser build of UnRAR, isolated from the reader UI thread.
// @ts-ignore -- browser entry is distributed separately from the Node typings.
import { createExtractorFromData } from 'node-unrar-js/esm';
let extractor:any;
let names:string[]=[];
self.onmessage=async (event:MessageEvent)=>{
 const {id,kind,buffer,index}=event.data;
 try {
  if(kind==='open'){
   const response=await fetch(new URL('/unrar.wasm',self.location.origin).href);
   if(!response.ok)throw Error('RAR decoder unavailable');
   extractor=await createExtractorFromData({data:buffer,wasmBinary:await response.arrayBuffer()});
   const list=extractor.getFileList();
   if(list.arcHeader?.flags?.encrypted)throw Error('Password-protected CBR is not supported');
   names=Array.from(list.fileHeaders as Iterable<any>).filter(h=>!h.flags?.directory&&/\.(jpg|jpeg|png|webp|gif)$/i.test(h.name)&&!h.name.startsWith('__MACOSX/')).map(h=>h.name).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
   if(!names.length)throw Error('No images found in CBR');
   self.postMessage({id,names});
  }else if(kind==='read'){
   const name=names[index];if(!name)throw Error('Invalid page');
   const files=extractor.extract({files:[name]});
   let data:Uint8Array|undefined;
   for(const entry of files.files){if(entry.fileHeader.name===name&&entry.extraction)data=entry.extraction;}
   if(!data)throw Error('Could not extract CBR page');
   const ext=name.split('.').pop()!.toLowerCase();
   const copy=new Uint8Array(data.length);copy.set(data);
   self.postMessage({id,blob:new Blob([copy.buffer],{type:ext==='jpg'||ext==='jpeg'?'image/jpeg':`image/${ext}`})});
  }
 }catch(e){self.postMessage({id,error:e instanceof Error?e.message:String(e)});}
};
