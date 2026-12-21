let priorQuality=null
let audioCtx,bus,srcNode,busy=false,whole=false,worker
const note=v=>$('status').textContent=v
function unlock(){quality.disabled=false;if(priorQuality){quality.value=priorQuality;priorQuality=null;resizeSource()}busy=false;whole=false;vid.loop=true;rec.disabled=clip.disabled=render.disabled=play.disabled=scrub.disabled=loadBtn.disabled=false;render.textContent=window.MediaRecorder&&MediaRecorder.isTypeSupported('video/mp4')?'↓ Export MP4':'↓ Export WebM';rec.textContent='● Record';on(rec,false);recording=null;worker?.terminate();worker=null}
async function startCapture(all){
if(busy)return
if(recording){if(recording.state!=='inactive')recording.stop();return}
if(all&&(!streamURL||!vid.duration))return note('Load a video to export, or use Record to capture the demo.')
let stream
try{
busy=true;whole=all;quality.disabled=true;clip.disabled=loadBtn.disabled=render.disabled=rec.disabled=true
if(streamURL){
if(!audioCtx){audioCtx=new AudioContext;srcNode=audioCtx.createMediaElementSource(vid);bus=audioCtx.createMediaStreamDestination();srcNode.connect(bus);vid.muted=false}
await audioCtx.resume()
if(all){
vid.pause();playing=false;if(quality.value!=="960"){priorQuality=quality.value;quality.value="960";resizeSource()}vid.loop=false;vid.currentTime=0
if(vid.seeking)await new Promise((ok,no)=>{vid.addEventListener('seeked',ok,{once:true});setTimeout(()=>no(Error('Seek timed out')),6000)})
flushChain();t=0;await new Promise(requestAnimationFrame)
}}
stream=out.captureStream(30)
if(streamURL)stream.addTrack(bus.stream.getAudioTracks()[0].clone())
let types=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8,opus','video/webm']
let type=types.find(x=>MediaRecorder.isTypeSupported(x))
if(!type)throw Error('Recording unsupported')
let chunks=[],r=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8000000})
r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
r.onerror=()=>note('Capture failed. Try a shorter clip.')
r.onstop=async()=>{busy=true;rec.disabled=true;stream.getTracks().forEach(x=>x.stop())
let raw=new Blob(chunks,{type:r.mimeType})
try{
if(!raw.size)throw Error('Empty recording')
if(!r.mimeType.includes('mp4')){download(raw,'Lucky-Dip.webm');note('WebM saved · This browser lacks MP4 recording');return}
let file=raw
if(await file.slice(4,8).text()!=='ftyp')throw Error('Invalid MP4')
download(file,'Lucky-Dip-'+aliases[patch].replaceAll(' ','-')+'.mp4');note('MP4 ready · '+(file.size/1e6).toFixed(1)+' MB')
}catch(e){note(e.message+' · '+(raw.size?'Original capture saved':'Try again'));if(raw.size)download(raw,r.mimeType.includes('mp4')?'capture.mp4':'capture.webm')}
finally{unlock()}}
recording=r;r.start(1000);busy=false;rec.disabled=false;rec.textContent='■ Stop & save';on(rec,true)
if(all){play.disabled=scrub.disabled=true;render.textContent='Exporting…';playing=true;play.textContent='Ⅱ';await vid.play()}
note(all?'Exporting in real time · Keep tab visible':'Recording live')
}catch(e){note(e.message);stream?.getTracks().forEach(x=>x.stop());unlock()}}
vid.onended=()=>{if(whole&&recording?.state==='recording'){playing=false;play.textContent='▶';recording.stop()}}
render.onclick=()=>startCapture(true);rec.onclick=()=>startCapture(false)

if(!window.MediaRecorder || !MediaRecorder.isTypeSupported('video/mp4')){render.textContent='↓ Export WebM'}
