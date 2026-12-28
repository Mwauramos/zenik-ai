// Dedicated worker. Only model/runtime files are requested. No audio upload endpoint.
let transcribe
self.onmessage=async ({data})=>{
 const {id,audio}=data
 try{
  if(!audio){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   env.backends.onnx.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/'
   transcribe=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en',{
    quantized:true,progress_callback:p=>{if(p.status==='progress'&&p.total>1000000)self.postMessage({progress:Math.round(p.progress),file:p.file.includes('encoder')?'encoder':'decoder'})}
   })
   self.postMessage({ready:true})
  }else{
   const output=await transcribe(audio,{max_new_tokens:64,do_sample:false})
   self.postMessage({id,text:output.text.trim()})
  }
 }catch{self.postMessage({id,error:true})}
}
