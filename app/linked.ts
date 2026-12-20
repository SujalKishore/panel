import {registerPlugin} from '@capacitor/core';
export type LinkInfo={uri:string;name:string;size:number};
export const nativeFiles=registerPlugin<{pick():Promise<LinkInfo>;read(o:{uri:string;offset:number;length:number}):Promise<{data:string}>}>('PanelFiles');
export function links():Record<string,LinkInfo>{try{return JSON.parse(localStorage.getItem('panel-linked')||'{}')}catch{return {}}}
export function saveLink(id:string,info:LinkInfo){localStorage.setItem('panel-linked',JSON.stringify({...links(),[id]:info}));}
export async function range(info:LinkInfo,start:number,end:number){if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||end>info.size)throw Error("Invalid file range");const out=new Uint8Array(end-start);for(let p=start;p<end;p+=1048576){const {data}=await nativeFiles.read({uri:info.uri,offset:p,length:Math.min(1048576,end-p)});const raw=atob(data);if(raw.length!==Math.min(1048576,end-p))throw Error("Original file returned an incomplete read. Check that it is still available.");for(let j=0;j<raw.length;j++)out[p-start+j]=raw.charCodeAt(j);}return out;}
export async function linkedFile(info:LinkInfo){return new File([await range(info,0,info.size)],info.name);}

export function removeLink(id:string){const all=links();delete all[id];localStorage.setItem("panel-linked",JSON.stringify(all));}
