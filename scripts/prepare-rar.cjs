const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
function find(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory()){const result=find(p);if(result)return result;}else if(entry.name==='unrar.wasm')return p;}}
const wasm=find(path.join(root,'node_modules','node-unrar-js'));if(!wasm)throw Error('UnRAR WASM not found');fs.mkdirSync(path.join(root,'public'),{recursive:true});fs.copyFileSync(wasm,path.join(root,'public','unrar.wasm'));
