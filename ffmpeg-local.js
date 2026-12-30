// Minimal FFmpeg 0.12 worker-protocol client for the export operations used here.
export class FFmpeg {
  worker=null; pending=new Map(); listeners=new Map(); nextId=0;
  on(type,fn){const list=this.listeners.get(type)||[];list.push(fn);this.listeners.set(type,list)}
  terminate(){this.worker?.terminate();this.worker=null;for(const p of this.pending.values())p.reject(new Error('FFmpeg worker terminated'));this.pending.clear()}
  send(type,data,transfer=[]){if(!this.worker)return Promise.reject(new Error('FFmpeg worker not loaded'));return new Promise((resolve,reject)=>{const id=++this.nextId;this.pending.set(id,{resolve,reject});try{this.worker.postMessage({id,type,data},transfer)}catch(e){this.pending.delete(id);reject(e)}})}
  async load({classWorkerURL,...config}){if(!this.worker){this.worker=new Worker(new URL('./ffmpeg-worker.js',import.meta.url),{type:'module'});this.worker.onmessage=({data:{id,type,data}})=>{if(type==='LOG'||type==='PROGRESS'){for(const fn of this.listeners.get(type.toLowerCase())||[])fn(data);return}const p=this.pending.get(id);if(!p)return;this.pending.delete(id);if(type==='ERROR')p.reject(new Error(String(data)));else p.resolve(data)};this.worker.onerror=e=>{e.preventDefault();this.terminate()};this.worker.onmessageerror=()=>this.terminate()}return this.send('LOAD',config)}
  writeFile(path,data){return this.send('WRITE_FILE',{path,data},[data.buffer])}
  exec(args){return this.send('EXEC',{args,timeout:-1})}
  readFile(path){return this.send('READ_FILE',{path,encoding:'binary'})}
  deleteFile(path){return this.send('DELETE_FILE',{path})}
}
