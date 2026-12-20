import {openPdf} from './pdf';
import {openRar} from './rar';
import {BlobReader, BlobWriter, TextWriter, ZipReader} from '@zip.js/zip.js';
export async function openArchive(file: File) {
  const magic = new Uint8Array(await file.slice(0,8).arrayBuffer());
  if (magic[0]===0x25 && magic[1]===0x50 && magic[2]===0x44 && magic[3]===0x46) return openPdf(file);
  if (magic[0]===0x52 && magic[1]===0x61 && magic[2]===0x72 && magic[3]===0x21) return openRar(file);
  const reader = new ZipReader(new BlobReader(file));
  try {
    const all = await reader.getEntries();
    const entries = all.filter(e => !e.directory && /\.(jpg|jpeg|png|webp|gif)$/i.test(e.filename) && !e.filename.startsWith('__MACOSX/')).sort((a,b)=>a.filename.localeCompare(b.filename,undefined,{numeric:true}));
    if (!entries.length) throw Error('No images found');
    let coverIndex: number|undefined;
    try {const meta=all.find(e=>!e.directory&&/(^|\/)ComicInfo\.xml$/i.test(e.filename));if(meta&&!meta.directory&&meta.getData&&meta.uncompressedSize<262144){const xml=await meta.getData(new TextWriter());const node=new DOMParser().parseFromString(xml,'application/xml').querySelector('Page[Type="FrontCover"]');const n=node?.getAttribute('Image');if(n!=null&&/^\d+$/.test(n)&&Number(n)<entries.length)coverIndex=Number(n);}}catch{}
    let queue: Promise<unknown> = Promise.resolve();
    return {coverIndex,names:entries.map(e=>e.filename), read(index:number) {
      const job=queue.then(async()=>{
        const entry=entries[index];
        if (!entry || entry.directory || !entry.getData) throw Error('Invalid page');
        const ext=entry.filename.split('.').pop()?.toLowerCase();
        return entry.getData(new BlobWriter(ext==='jpg'||ext==='jpeg'?'image/jpeg':`image/${ext}`));
      });
      queue=job.catch(()=>{}); return job;
    }, close(){return queue.then(()=>reader.close())}};
  } catch(e) {await reader.close();throw e;}
}
