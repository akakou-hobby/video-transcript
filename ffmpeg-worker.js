// Local module worker for the subset of FFmpeg 0.12 operations used by this app.
// Protocol and core initialization follow ffmpeg.wasm v0.12.10 worker.ts.
let core;
self.onmessage=async({data:{id,type,data:payload}})=>{
  try{
    let data;
    if(type==='LOAD'){
      const first=!core;
      const {coreURL,wasmURL}=payload;
      const {default:createCore}=await import(coreURL);
      core=await createCore({mainScriptUrlOrBlob:coreURL+'#'+btoa(JSON.stringify({wasmURL,workerURL:''}))});
      core.setLogger(data=>self.postMessage({type:'LOG',data}));
      core.setProgress(data=>self.postMessage({type:'PROGRESS',data}));
      data=first;
    }else{
      if(!core)throw new Error('FFmpeg core not loaded');
      switch(type){
        case 'EXEC': core.setTimeout(payload.timeout??-1);try{core.exec(...payload.args);data=core.ret}finally{core.reset()}break;
        case 'WRITE_FILE': core.FS.writeFile(payload.path,payload.data);data=true;break;
        case 'READ_FILE': data=core.FS.readFile(payload.path,{encoding:payload.encoding});break;
        case 'DELETE_FILE': core.FS.unlink(payload.path);data=true;break;
        default: throw new Error('Unknown FFmpeg message: '+type);
      }
    }
    self.postMessage({id,type,data},data instanceof Uint8Array?[data.buffer]:[]);
  }catch(e){self.postMessage({id,type:'ERROR',data:String(e)})}
};
