import {parseComicInfo,type ComicMetadata} from './metadata';
import {range,linkedFile,type LinkInfo} from './linked';
import {openPdf} from './pdf';
import {openRar} from './rar';
import {Reader, BlobReader, BlobWriter, TextWriter, ZipReader} from '@zip.js/zip.js';
class LinkedReader extends Reader<LinkInfo> {
  private readonly linkInfo:LinkInfo;
  constructor(info:LinkInfo){super(info);this.linkInfo=info;this.size=info.size;}
  async readUint8Array(index:number,length:number){return range(this.linkInfo,index,index+length);}
}
export async function openArchive(file: File | LinkInfo) {
  const linked=!(file instanceof File);
  const magic = linked ? await range(file,0,Math.min(8,file.size)) : new Uint8Array(await file.slice(0,8).arrayBuffer());
  if (magic[0]===0x25 && magic[1]===0x50 && magic[2]===0x44 && magic[3]===0x46) return openPdf(linked?await linkedFile(file):file);
  if (magic[0]===0x52 && magic[1]===0x61 && magic[2]===0x72 && magic[3]===0x21) return openRar(linked?await linkedFile(file):file);
  const reader = new ZipReader(linked?new LinkedReader(file):new BlobReader(file));
  try {
    const all = await reader.getEntries();
    const entries = all.filter(e => !e.directory && /\.(jpg|jpeg|png|webp|gif)$/i.test(e.filename) && !e.filename.startsWith('__MACOSX/')).sort((a,b)=>a.filename.localeCompare(b.filename,undefined,{numeric:true}));
    if (!entries.length) throw Error('No images found');
    let coverIndex: number|undefined;
    let metadata:ComicMetadata={};
    try {const meta=all.find(e=>!e.directory&&/(^|\/)ComicInfo\.xml$/i.test(e.filename));if(meta&&!meta.directory&&meta.getData&&meta.uncompressedSize<262144){const xml=await meta.getData(new TextWriter());metadata=parseComicInfo(xml);const node=new DOMParser().parseFromString(xml,'application/xml').querySelector('Page[Type="FrontCover"]');const n=node?.getAttribute('Image');if(n!=null&&/^\d+$/.test(n)&&Number(n)<entries.length)coverIndex=Number(n);}}catch{}
    let queue: Promise<unknown> = Promise.resolve();
    let closed=false;let closing:ReturnType<typeof reader.close>|undefined;
    return {metadata,coverIndex,names:entries.map(e=>e.filename), read(index:number) {
      if(closed)return Promise.reject(Error("Reader is closed"));
      const job=queue.then(async()=>{
        const entry=entries[index];
        if (!entry || entry.directory || !entry.getData) throw Error('Invalid page');
        const ext=entry.filename.split('.').pop()?.toLowerCase();
        return entry.getData(new BlobWriter(ext==='jpg'||ext==='jpeg'?'image/jpeg':`image/${ext}`));
      });
      queue=job.catch(()=>{}); return job;
    }, close(){closed=true;return closing??(closing=queue.then(()=>reader.close()))}};
  } catch(e) {await reader.close();throw e;}
}
