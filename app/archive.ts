import {BlobReader, BlobWriter, ZipReader} from '@zip.js/zip.js';
export async function openArchive(file: File) {
  const reader = new ZipReader(new BlobReader(file));
  try {
    const entries = (await reader.getEntries()).filter(e => !e.directory && /\.(jpg|jpeg|png|webp|gif)$/i.test(e.filename) && !e.filename.startsWith('__MACOSX/')).sort((a,b)=>a.filename.localeCompare(b.filename,undefined,{numeric:true}));
    if (!entries.length) throw Error('No images found');
    let queue: Promise<unknown> = Promise.resolve();
    return {names:entries.map(e=>e.filename), read(index:number) {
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
