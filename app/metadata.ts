export type ComicMetadata={title?:string;series?:string;issue?:number;issueLabel?:string;publisher?:string;year?:number;writer?:string;description?:string;volume?:string};
export function inferMetadata(filename:string):ComicMetadata {
 const title=filename.replace(/\.(cbz|cbr|zip|rar|pdf)$/i,'').replace(/_/g,' ').trim();
 const year=title.match(/\((19\d{2}|20\d{2})\)/);
 const clean=title.replace(/\((19\d{2}|20\d{2})\)/g,'').trim();
 const match=clean.match(/^(.*?)\s*(?:#\s*|\bissue\s+)(\d+(?:\.\d+)?[a-z]?)\s*$/i)||clean.match(/^(.*?)\s+(\d{2,3})$/);
 return {title,...(year?{year:Number(year[1])}:{}),...(match&&match[1].trim()?{series:match[1].trim(),issue:parseFloat(match[2]),issueLabel:match[2]}:{})};
}
export function parseComicInfo(xml:string):ComicMetadata {
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror')||doc.documentElement.localName!=='ComicInfo')return {};
 const get=(name:string)=>doc.documentElement.querySelector(name)?.textContent?.trim().slice(0,4000)||undefined;
 const out:ComicMetadata={};
 for(const [key,tag] of [['title','Title'],['series','Series'],['publisher','Publisher'],['writer','Writer'],['description','Summary'],['volume','Volume'],['issueLabel','Number']] as const){const v=get(tag);if(v)out[key]=v;}
 if(out.issueLabel&&/^\d+(?:\.\d+)?[a-z]?$/i.test(out.issueLabel))out.issue=parseFloat(out.issueLabel);
 const year=Number(get('Year'));if(Number.isInteger(year)&&year>=1800&&year<=2200)out.year=year;
 return out;
}
