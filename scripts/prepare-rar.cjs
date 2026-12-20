const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
function find(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory()){const result=find(p);if(result)return result;}else if(entry.name==='unrar.wasm')return p;}}
const wasm=find(path.join(root,'node_modules','node-unrar-js'));if(!wasm)throw Error('UnRAR WASM not found');fs.mkdirSync(path.join(root,'public'),{recursive:true});fs.copyFileSync(wasm,path.join(root,'public','unrar.wasm'));

const pdf=path.join(root,'node_modules','pdfjs-dist');fs.copyFileSync(path.join(pdf,'build','pdf.worker.min.mjs'),path.join(root,'public','pdf.worker.min.mjs'));for(const [src,dst] of [['cmaps','pdf-cmaps'],['standard_fonts','pdf-fonts']])fs.cpSync(path.join(pdf,src),path.join(root,'public',dst),{recursive:true});
