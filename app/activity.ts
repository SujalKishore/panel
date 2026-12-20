export type Activity = Record<string,{seconds:number;turns:number}>;
export function dayKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function readActivity():Activity{try{return JSON.parse(localStorage.getItem('panel-activity')||'{}')||{}}catch{return {}}}
export function recordActivity(seconds:number,turns:number){const a=readActivity(),k=dayKey(),old=a[k]||{seconds:0,turns:0};a[k]={seconds:old.seconds+seconds,turns:old.turns+turns};localStorage.setItem('panel-activity',JSON.stringify(a));return a}
export function recentDays(n:number){return Array.from({length:n},(_,i)=>{const d=new Date();d.setDate(d.getDate()-n+1+i);return dayKey(d)})}
