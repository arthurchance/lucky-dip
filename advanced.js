// Capture one slice of processed frames, then replay that slice on the beat.
function cutter(){
 let frames=[],cycle=-1,last=-1,signature=''
 return (frame,time,bpm,division,times,mode,enabled)=>{
 let key=[bpm,division,times,mode,frame.width,frame.height].join('/')
 let position=time*bpm*division/240,turn=Math.floor(position/times),part=Math.floor(position)%times,f=position%1
 if(!enabled||turn!==cycle||time<last||key!==signature)frames=[]
 cycle=turn;signature=key;last=time
 if(!enabled)return frame
 if(!frames.length||part===0&&mode!=='Freeze'){
 if(frames.length<36&&(!frames.length||frames.at(-1).f<f))frames.push({f,image:new ImageData(frame.data.slice(),frame.width,frame.height)})
 return frame}
 let reverse=mode==='Bounce'&&part%2
 let i=frames.length-1
 while(i>0&&frames[i].f>f)i--
 return frames[reverse?frames.length-1-i:i].image
 }}
let chop=cutter()
let stages=[],adding=false,lastRoll=-1,historyBeat=-1
const gatePads=Array.from({length:16},(_,i)=>{
 const btn=document.createElement('button');btn.textContent=i+1;btn.setAttribute('aria-pressed',String(i%4!==3))
 btn.onclick=()=>{btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));gate.checked=true}
 gateGrid.append(btn);return btn
})
function flushChain(){
 chop=cutter();for(let u of stages){u.previous=null;u.frames=[];u.result=null;u.infection=null}
}
function activate(){wet=true;on(bypass,false)}
function pick(i){
 let u=makeUnit(i);u.locks=new Set();u.values[8]=+mixLevel.value
 if(!u.colour){u.colour=structuredClone(palettes[0]);u.lut=gradient(u.colour.stops)}
 if(adding||!stages.length)stages.push(u)
 else {u.soloed=selected.soloed;stages[stages.indexOf(selected)]=u}
 adding=false;on(stackAdd,false);activate();selectUnit(u);flushChain()
}
function selectUnit(u){
 selected=u;patch=u.id;mixLevel.value=u.values[8];adjust()
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===patch)))
 $('current').textContent=aliases[patch];redraw()
}
const sliders=Array.from({length:8},(_,i)=>{
 let parent=document.createElement('div');parent.className='param'
 parent.innerHTML='<label for=p'+i+'></label><output></output><button>Lock</button><input type=range min=0 max=100 id=p'+i+'>'
 params.append(parent);let [name,value,lock,bar]=parent.children
 lock.onclick=()=>{if(selected.locks.has(i))selected.locks.delete(i);else selected.locks.add(i);syncBars()}
 bar.oninput=()=>{selected.values[i]=+bar.value;value.textContent=bar.value;activate()}
 return {name,value,lock,bar}
})
function syncBars(){
 const labels=(controls[patch-8]||'TEAR WAVE SPLIT ECHO DELAY FOLD CRUSH LINES MIX').split(' ')
 sliders.forEach(({name,value,lock,bar},i)=>{
 name.textContent=labels[i];value.textContent=bar.value=selected.values[i];lock.setAttribute('aria-pressed',String(selected.locks.has(i)));lock.setAttribute('aria-label','Lock '+labels[i])
 })
 undo.disabled=!selected.back
}
const chips=Array.from({length:4},(_,i)=>{let el=document.createElement('input');el.type='color';el.setAttribute('aria-label','Colour '+(i+1));el.oninput=()=>{selected.colour.stops[i]=el.value;applyColour()};colours.insertBefore(el,tint);return el})
function showColour(){chips.forEach((e,i)=>e.value=selected.colour.stops[i]);tint.value=selected.colour.strength}
function applyColour(){selected.lut=gradient(selected.colour.stops);selected.colour.strength=selected.colour.strength||100;showColour();activate()}
tint.oninput=()=>{selected.colour.strength=+tint.value;activate()}
natural.onclick=()=>{selected.colour.strength=0;showColour()}
dye.onclick=()=>{selected.colour.stops=Array.from({length:4},()=> '#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0'));applyColour()}
function redraw(){
 chainBar.replaceChildren()
 if(stages.length>1||selected.muted||selected.soloed)stages.forEach((u,i)=>{
 let b=document.createElement('button');b.textContent=(i+1)+' '+aliases[u.id]+(u.soloed?' · S':u.muted?' · M':'');b.classList.toggle('active',selected===u);b.onclick=()=>selectUnit(u);chainBar.append(b)})
 on(mute,selected.muted);on(isolate,selected.soloed)
 moveL.disabled=selected===stages[0];moveR.disabled=selected===stages.at(-1);removeUnit.disabled=stages.length<2
 let pos=$('position'),prior=pos.value;pos.replaceChildren(new Option('Last','last'),new Option('First','0'))
 for(let i=1;i<stages.length;i++)pos.add(new Option('After '+i,i))
 pos.value=prior&&(+prior<stages.length)?prior:'last'
 syncBars();showColour()
}
stackAdd.onclick=()=>{adding=!adding;on(stackAdd,adding);note(adding?'Pick a pad to add it to your chain.':'Pick a pad to replace the selected effect.')}
function moveStage(delta){let i=stages.indexOf(selected);stages.splice(i,1);stages.splice(i+delta,0,selected);flushChain();redraw()}
moveL.onclick=()=>moveStage(-1);moveR.onclick=()=>moveStage(1)
mute.onclick=()=>{selected.muted=!selected.muted;if(selected.muted)selected.soloed=false;flushChain();redraw()}
isolate.onclick=()=>{selected.soloed=!selected.soloed;flushChain();redraw()}
removeUnit.onclick=()=>{stages.splice(stages.indexOf(selected),1);selectUnit(stages[0]);flushChain()}
singleUnit.onclick=()=>{stages=[selected];selected.muted=selected.soloed=false;flushChain();redraw()}
function roll(){
 selected.back=selected.values.slice(0,8)
 const depth=+chaos.value/100
 for(let i=0;i<8;i++)if(!selected.locks.has(i))selected.values[i]=Math.round(selected.values[i]*(1-depth)+Math.random()*100*depth)
 syncBars()
}
dice.onclick=()=>{activate();roll()}
undo.onclick=()=>{autoRoll.checked=false;selected.values.splice(0,8,...selected.back);selected.back=null;syncBars()}
chaos.oninput=()=>depthText.textContent=chaos.value+'%'
resetPatch.onclick=()=>{autoRoll.checked=false;let u=makeUnit(patch);selected.values=u.values;selected.magnet=null;selected.back=null;selected.locks.clear();selected.colour=u.colour||structuredClone(palettes[0]);selected.lut=gradient(selected.colour.stops);flushChain();selectUnit(selected)}
scatter.onclick=()=>{gate.checked=true;gatePads.forEach(b=>b.setAttribute('aria-pressed',String(Math.random()<.6)))}
allSteps.onclick=()=>gatePads.forEach(b=>b.setAttribute('aria-pressed','true'))
$('position').onchange=()=>{chop=cutter();strobe.checked=true}
function processVideo(input,sec){
 const speed=Math.max(30,Math.min(300,+bpm.value)),beat=sec*speed/60,cycle=Math.floor(beat/+frequency.value),step=Math.floor(beat*4)%16
 if(playing&&autoRoll.checked&&cycle!==lastRoll)roll()
 lastRoll=cycle
 if(step!==historyBeat){gatePads.forEach((b,i)=>b.classList.toggle('head',gate.checked&&i===step));historyBeat=step}
 let frame=input,soloed=stages.some(u=>u.soloed),pos=$('position').value
 for(let i=0;i<=stages.length;i++){
 if(i===(pos==='last'?stages.length:+pos))frame=chop(frame,sec,speed,+division.value,+repeats.value,stutterMode.value,strobe.checked)
 const u=stages[i]
 if(u&&(soloed?u.soloed:!u.muted)&&(!gate.checked||gatePads[step].getAttribute('aria-pressed')==='true'))frame=renderUnit(u,frame)
 }
 return frame
}
size(16,9);pick(6);requestAnimationFrame(draw)
