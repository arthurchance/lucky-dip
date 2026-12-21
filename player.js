const $=x=>document.getElementById(x),on=(e,v)=>e.classList.toggle('on',!!v)
let banks=[
['Head crash','Splices horizontal strips into the wrong scan lines.',52,12,28,16,10,0,0,28,96],
['Afterlife','Feeds the last output back through a shrinking aperture.',0,6,12,89,0,0,0,8,100],
['Time loom','Weaves strips from twelve different moments.',0,9,8,0,100,0,0,21,100],
['Foldback','Mirrors the signal around a drifting vertical seam.',6,4,8,10,0,100,0,5,100],
['Bit fever','Quantises colour and flips binary channel values.',12,0,9,0,0,0,89,20,100],
['Sea legs','Warps the horizontal sync into rolling waves.',0,88,9,30,18,0,0,10,100],
['Colour leak','Offsets red and blue reads across the frame.',5,0,84,21,0,0,0,42,95],
['Possession','Combines delayed fields, reflections and signal loss.',61,45,35,53,82,65,42,62,93],
['Feral field','Drag across the picture to steer the magnetic eye. Double-click to release.',72,88,80,72,85,72,60,94,98]]

banks.push(...labBanks)
const quality={value:'640'}
let patch=0,selected,playing=true,t=0,last=0,recording,streamURL,wet=true
let c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),screenCtx=out.getContext('2d'),w,h
function oldFlush(){if(selected){selected.frames=[];selected.previous=null;selected.result=null;selected.infection=null}}
let demo=new Image;demo.src=demoURL;let vid=document.createElement('video');vid.loop=vid.muted=vid.playsInline=true
function size(a,b){let k=+quality.value/Math.max(a,b);w=out.width=c.width=Math.max(2,2*Math.round(k*a/2));h=out.height=c.height=Math.max(2,2*Math.round(k*b/2));flushChain()}
function resizeSource(){if(streamURL&&vid.videoWidth)size(vid.videoWidth,vid.videoHeight);else size(16,9)}
quality.onchange=resizeSource
function loadVideo(f){if(!f||recording||busy)return;vid.pause();if(streamURL)URL.revokeObjectURL(streamURL);vid.src=streamURL=URL.createObjectURL(f);source.textContent=f.name.slice(0,30);vid.onloadeddata=()=>{size(vid.videoWidth,vid.videoHeight);playing=true;play.textContent='Ⅱ';vid.play().catch(()=>play.textContent='▶');$('status').textContent="Ready to play or export."};vid.onerror=()=>{$('status').textContent='Cannot decode · Try H.264 MP4';streamURL=null;size(16,9);source.textContent='Demo'}}
clip.onchange=()=>loadVideo(clip.files[0])
function renderUnit(unit,input){
 const {id:patch,values,magnet}=unit
 const [tear,wave,split,echo,delay,fold,crush,lines,mix]=values.map(v=>v*.01)
 if(!mix)return input
 const a=input.data
 const historyFrames=unit.frames
 if(!unit.previous)unit.previous=new Uint8ClampedArray(a.length)
 const prev=unit.previous
 if(playing||!historyFrames.length){
   let buffer=historyFrames.length>=12?historyFrames.pop():new Uint8ClampedArray(a.length)
   buffer.set(a);historyFrames.unshift(buffer)
 }else historyFrames[0].set(a)
 const result=unit.result||(unit.result=ctx.createImageData(w,h)),o=result.data
 const amount=unit.colour?unit.colour.strength/100:0,currentLut=unit.lut
 parasite=unit.infection
if(patch>=8&&mix){
 if(patch===8)feral(a,o,w,h,t,historyFrames,prev,values,1,magnet)
 else if(patch===13)mosh(unit,a,o,w,h,t)
 else if(patch===14)sortPixels(unit,a,o,w,h,t)
 else if(patch===15)suture(unit,a,o,w,h,t)
 else experimental(patch,a,o,w,h,t,historyFrames,prev,values,magnet)
 if(amount>0||mix<1)grade(a,o,currentLut,amount,mix)
}else{
let shift=Math.floor(crush*7),mask=Math.floor(crush*15)<<4,F=Math.floor(t*10),axis=w*(.5+.13*Math.sin(t)),E=echo*.97
for(let y=0;y<h;y++){
let r=Math.sin(Math.floor(y/13)*333+F)*43758;r-=Math.floor(r)
let offset=Math.round(w*((r<tear*.54?(r-.25)*tear:0)+wave*.12*Math.sin(y*.035+t*3)+tear*.009*Math.sin(y*32+F)))
let row=y*w,delta=Math.round(w*split*(.055+.045*Math.sin(y*.04+t*2))),d=historyFrames[Math.floor(delay*(historyFrames.length-1)*(.5+.5*Math.sin(Math.floor(y/9)*.61+t)))],gain=y%3===0?1-lines*.8:1,py=Math.floor(y*.96+h*.02)*w
for(let x=0;x<w;x++){
let p=(row+x)*4,u=(Math.round(x-2*fold*Math.max(0,x-axis))+offset+2*w)%w,q=(row+u)*4,j=(py+Math.floor(x*.96+w*.02))*4
for(let k=0;k<3;k++){let val=d[k===1?q+1:4*(row+(u+(1-k)*delta+w)%w)+k];if(crush)val=((val>>shift)<<shift)^mask;o[p+k]=a[p+k]*(1-mix)+mix*gain*(val*(1-E)+prev[j+k]*E)}o[p+3]=255
}}
}

 if(patch<8&&amount>0)grade(a,o,currentLut,amount,1)
 unit.infection=parasite
 prev.set(o)
 return result
}
let palettes=paths.map((_,i)=>({stops:[...Object.values(swatches)[[0,1,5,3,2,0,3,2][i]]],strength:[0,67,35,25,92,0,0,0][i]})),currentLut,amount=0
function makeUnit(id){
 const colour=id>=8?structuredClone(palettes[id-8]):null
 return {id,values:banks[id].slice(2),muted:false,soloed:false,frames:[],magnet:null,colour,lut:colour?gradient(colour.stops):null}
}
bypass.onclick=()=>on(bypass,!(wet=!wet));play.onclick=()=>{playing=!playing;play.textContent=playing?'Ⅱ':'▶';if(streamURL)playing?vid.play():vid.pause()}
scrub.oninput=()=>{if(streamURL&&vid.duration)vid.currentTime=vid.duration*scrub.value/1000;else t=scrub.value*.012;flushChain()}
full.onclick=()=>out.requestFullscreen?.()
function draw(now){
requestAnimationFrame(draw);if(now-last<32)return
if(playing)t+=Math.min(.4,(now-last)/1000);last=now
if(streamURL){if(vid.readyState<2)return;ctx.drawImage(vid,0,0,w,h)}else{if(!demo.naturalWidth)return;let z=.06+.05*Math.sin(t*Math.PI/6);ctx.drawImage(demo,-w*z,-h*z,w*(1+2*z),h*(1+2*z))}
let time=streamURL?vid.currentTime:t%12;clock.textContent=time.toFixed(2)+' S';scrub.value=time*1000/(streamURL?vid.duration:12)

const input=ctx.getImageData(0,0,w,h)
screenCtx.putImageData(wet?processVideo(input,streamURL?time:t):input,0,0)
}
let fileURL
function download(blob,name){
 if(fileURL)URL.revokeObjectURL(fileURL)
 fileURL=URL.createObjectURL(blob)
 getFile.href=fileURL;getFile.download=name;getFile.hidden=false;getFile.click()
}
function steer(e){let r=out.getBoundingClientRect(),scale=Math.min(r.width/w,r.height/h);selected.magnet=[.5+(e.clientX-r.left-r.width/2)/(w*scale),.5+(e.clientY-r.top-r.height/2)/(h*scale)]}
out.onpointerdown=e=>{if(patch>=8){out.setPointerCapture(e.pointerId);steer(e)}}
out.onpointermove=e=>{if(patch>=8&&out.hasPointerCapture(e.pointerId))steer(e)}
out.ondblclick=()=>selected.magnet=null
const firstWords='Velvet Cosmic Turbo Moody Sticky Plastic Sunday Blurry Neon Velvet Wet Lucky Tiny Loud Fizzy Salty Magic Disco Fuzzy Secret Soft Chrome Lemon Lunar Odd Spicy Bad Fake Atomic Radio Lost Heavy Dizzy Mango Sour Candy'.split(' ')
const secondWords='Pigeon Dentist Gravy Ghost Potato Disco Lizard Noodle Static Lunch Sausage Cowboy Radio Taxi Toast Jelly Oracle Pudding Thunder Biscuit Planet Drama Rocket Carpet Moth Kettle Dolphin Soup Pickle Parade Tiger Milk Panda Cactus Picnic'.split(' ')
function shuffled(list){
 const arr=[...new Set(list)]
 for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr
}
let aliases=[],buttons=[]
function newNames(){
 const left=shuffled(firstWords),right=shuffled(secondWords)
 const next=left.slice(0,16).map((x,i)=>x+' '+right[i])
 for(let i=0;i<16;i++)if(aliases.includes(next[i]))next[i]=left[i+16]+' '+right[i]
 aliases=next
 try{localStorage.setItem('luckyNames',JSON.stringify(aliases))}catch{}
 updateNames()
}
function updateNames(){
 buttons.forEach((btn,i)=>{let [a,b]=aliases[i].split(' ');btn.lastChild.replaceChildren(a,document.createElement('br'),b)})
 $('current').textContent=aliases[patch]
}
const repeatShape=(n,d)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 24 24)" d="'+d+'"/>').join('')
const shapes=[
 'M2 5H35V13H2ZM10 16H46V24H10ZM2 27H38V35H2ZM8 38H31V44H8Z',
 'M24 2a22 22 0 1 0 .1 0M24 10a14 14 0 1 1-.1 0M24 17a7 7 0 1 0 .1 0',
 'M3 8h6v32H3ZM12 3h6v42h-6ZM21 11h6v26h-6ZM30 3h6v42h-6ZM39 8h6v32h-6Z',
 'M2 4L24 24 2 44ZM46 4L24 24 46 44Z',
 'M4 4H22V22H4ZM26 4H44V22H26ZM4 26H22V44H4ZM26 26H44V44H26Z',
 'M1 13Q12 1 24 13T47 13V24Q36 36 24 24T1 24ZM1 29Q12 17 24 29T47 29V39Q36 51 24 39T1 39Z',
 'M2 24a12 12 0 1 0 24 0a12 12 0 1 0-24 0M22 24a12 12 0 1 0 24 0a12 12 0 1 0-24 0',
 repeatShape(10,'M21 2h6v23h-6Z'),repeatShape(6,'M24 24Q1 11 21 2Z'),repeatShape(4,'M23 23C-9 24 11 -8 23 23Z'),
 repeatShape(8,'M24 24Q36 2 19 3Z'),repeatShape(6,'M24 2L32 11 24 19 16 11Z'),
 'M1 40L20 4H29L10 40ZM16 40L31 12L36 20L25 40ZM30 40L39 24L47 40Z',
 'M3 3H25V16H39V27H47V42H21V33H9V22H3Z',
 'M3 40H10V9H3ZM13 40H20V20H13ZM23 40H30V3H23ZM33 40H40V27H33Z',
 repeatShape(5,'M24 2L29 20L24 25L19 20Z')]
banks.forEach((_,i)=>{
 let b=document.createElement('button'),shape=shapes[i]
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48">'+(shape.startsWith('M')?'<path fill-rule="evenodd" d="'+shape+'"/>':shape)+'</svg><span></span>'
 b.onclick=()=>pick(i);buttons.push(b);$('pads').append(b)
})
try{let names=JSON.parse(localStorage.getItem('luckyNames'));if(Array.isArray(names)&&names.length===16&&new Set(names).size===16&&names.every(x=>/^[A-Za-z]+ [A-Za-z]+$/.test(x)))aliases=names}catch{}
if(!aliases.length)newNames();else updateNames()
function adjust(){selected.values[8]=+mixLevel.value;level.textContent=mixLevel.value+'%'}
mixLevel.oninput=()=>{wet=true;on(bypass,false);adjust()}
$('rename').onclick=()=>{newNames();redraw()}
$('surprise').onclick=()=>pick((patch+1+Math.floor(Math.random()*15))%16)
loadBtn.onclick=()=>clip.click()
window.ondragover=e=>{e.preventDefault();screenBox.classList.add('drag')}
window.ondragleave=e=>{if(!e.relatedTarget)screenBox.classList.remove('drag')}
window.ondrop=e=>{e.preventDefault();screenBox.classList.remove('drag');let f=e.dataTransfer.files[0];if(f?.type.startsWith('video/'))loadVideo(f);else note('Choose a video file.')}

