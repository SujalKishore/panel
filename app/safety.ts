// Fail closed for missing source classifications. Metadata is not a guarantee of age suitability.
const blocked=/\b(?:adult(?:s only| only| content| comics)?|18\s*\+|nsfw|mature|explicit|erotica|erotic|porn(?:ography|ographic)?|hentai|ecchi|smut|sexual(?:ly explicit)?|x[- ]rated|r18|seinen adult|adults only|age restricted|sexual content|nudity|graphic sexual content|mature readers)\b/i;
export function cleanText(...values:unknown[]){return !blocked.test(values.flat(Infinity).filter(v=>typeof v==='string').join(' '))&&!/18\s*\+/.test(values.join(' '));}
export function safeManga(m:any){return m?.isAdult===false&&Array.isArray(m.genres)&&Array.isArray(m.tags)&&!m.tags.some((t:any)=>t.isAdult!==false)&&cleanText(m.title?.english,m.title?.romaji,m.title?.native,m.genres,m.tags.map((t:any)=>t.name));}
export function safeGoogle(m:any){const v=m?.volumeInfo;return v?.maturityRating==='NOT_MATURE'&&cleanText(v.title,v.subtitle,v.description,v.categories);}
// Archive has no dependable universal age rating: require an explicit youth/all-ages label.
export function safeArchive(m:any){return !!m&&cleanText(m.title,m.description,m.subject,m.collection,m.identifier,m.audience)&&!['true','1','yes'].includes(String(m.adult).trim().toLowerCase())&&/\b(?:all ages|all-ages|juvenile|children|kids|young readers)\b/i.test([m.audience,m.subject].flat(Infinity).join(' '));}
