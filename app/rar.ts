export async function openRar(file:File){
 const worker=new Worker(new URL('./rar.worker.ts',import.meta.url));
 let sequence=0,closed=false;
 const pending=new Map<number,{resolve:(v:any)=>void,reject:(e:Error)=>void}>();
 function close(){closed=true;worker.terminate();for(const p of pending.values())p.reject(Error('CBR reader closed'));pending.clear();return Promise.resolve();}
 worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;pending.delete(e.data.id);if(e.data.error)p.reject(Error(e.data.error));else p.resolve(e.data);};
 worker.onerror=e=>{for(const p of pending.values())p.reject(Error(e.message||'CBR decoder failed'));pending.clear();void close();};
 function request(message:any,transfer:Transferable[]=[]):Promise<any>{return new Promise((resolve,reject)=>{if(closed){reject(Error('CBR reader closed'));return;}const id=++sequence;pending.set(id,{resolve,reject});try{worker.postMessage({...message,id},transfer);}catch(e){pending.delete(id);reject(e);}});}
 try{
  const buffer=await file.arrayBuffer();
  const result=await request({kind:'open',buffer},[buffer]);
  return {coverIndex:undefined as number|undefined,names:result.names as string[],read:async(index:number):Promise<Blob>=> (await request({kind:'read',index})).blob,close};
 }catch(e){await close();throw e;}
}
