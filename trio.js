labBanks.push(
 ['Datamosh','Motion carries old blocks into the next frame. Drag to push the drift. Refresh controls how often the image repairs itself.',32,68,89,13,61,36,53,23,100],
 ['Pixel sort','Sort pixels inside a brightness window. Axis switches from rows to columns at 50. Drag to set the window and span.',13,83,67,85,12,0,15,22,100],
 ['Suture','Movement opens stitched seams into older frames. Drag to pull a seam open. Double-click to release.',46,61,82,95,72,54,83,66,100])
paths.push('datamosh','pixel-sort','suture')
controls.push('BLOCK PUSH DECAY REFRESH SEARCH CHROMA DRIFT BLEED MIX','LOW HIGH SPAN AXIS REVERSE KEY CHAOS WAVE MIX','TRIGGER WIDTH PULL DELAY TWIST PITCH THREAD EMBER MIX')
function mosh(u,a,o,w,h,t){
 const [block,push,decay,refresh,search,chroma,drift,bleed]=u.values.map(x=>x*.01)
 if(u.frames.length<2){o.set(a);return}
 const prev=u.previous,last=u.frames[1],sz=5+Math.round(block*32),radius=1+Math.round(search*13)
 const dx0=u.magnet?(u.magnet[0]-.5)*34:0,dy0=u.magnet?(u.magnet[1]-.5)*34:0
 const noise=(k)=>{let n=Math.sin(k*47.113)*31893;return n-Math.floor(n)}
 for(let Y=0;Y<h;Y+=sz)for(let X=0;X<w;X+=sz){
  let x=Math.min(w-1,X+(sz>>1)),y=Math.min(h-1,Y+(sz>>1)),stride=Math.max(1,sz>>2),bx=0,by=0,best=1e7,change=0
  function score(dx,dy){
   let sum=(Math.abs(dx)+Math.abs(dy))*1.6
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const xx=x+i*stride,yy=y+j*stride
    if(xx<0||xx>=w||yy<0||yy>=h)continue
    let p=4*(yy*w+xx),q=4*(Math.min(h-1,Math.max(0,yy+dy))*w+Math.min(w-1,Math.max(0,xx+dx)))
    sum+=Math.abs(a[p+1]-last[q+1])+.3*Math.abs(a[p]-last[q])
   }
   if(dx===0&&dy===0)change=sum
   if(sum<best){best=sum;bx=dx;by=dy}
  }
  score(0,0)
  for(let d=radius;d>=1;d>>=1){
   let xx=bx,yy=by
   for(let dy=-d;dy<=d;dy+=d)for(let dx=-d;dx<=d;dx+=d)if(dx||dy)score(xx+dx,yy+dy)
  }
  const k=X*113+Y+Math.floor(t*8)*71,m=Math.min(1,change/220),r=noise(k)
  let dx=Math.round(bx*(.55+push*2.5)+dx0+(r-.5)*drift*m*sz*1.5),dy=Math.round(by*(.55+push*2.5)+dy0+(noise(k+31)-.5)*drift*m*sz)
  let hold=r<refresh*.55?0:Math.min(.995,.47+decay*.58)*(.78+.22*m),spread=Math.round(chroma*m*sz)
  for(let j=Y;j<Math.min(h,Y+sz);j++){
   let yy=Math.max(0,Math.min(h-1,j+dy))*w
   for(let i=X;i<Math.min(w,X+sz);i++){
    const p=4*(w*j+i),xx=i+dx
    for(let c=0;c<3;c++){
     const q=4*(yy+Math.min(w-1,Math.max(0,xx+(1-c)*spread)))+c
     o[p+c]=a[p+c]*(1-hold)+(prev[q]+bleed*(a[p+c]-last[p+c]))*hold
    }o[p+3]=255
   }
  }
 }
}
function sortPixels(u,a,o,w,h,t){
 let [low,high,span,axis,reverse,key,chaos,wave]=u.values.map(x=>x*.01)
 if(u.magnet){low=Math.max(0,u.magnet[1]-.25);high=low+.5;span=Math.max(0,u.magnet[0])}
 const vertical=axis>=.5,lines=vertical?w:h,len=vertical?h:w,step=vertical?w:1
 const input=new Uint32Array(a.buffer,a.byteOffset,w*h),output=new Uint32Array(o.buffer,o.byteOffset,w*h)
 let sorted=new Uint32Array(len)
 output.set(input)
 for(let l=0;l<lines;l++){
  const start=vertical?l:l*w,shift=wave*80*Math.sin(l*.029+t*3),min=255*Math.min(low,high)+shift,max=255*Math.max(low,high)+shift
  const limit=Math.max(2,Math.floor((4+len*span*span)*(1-chaos*.85*Math.abs(Math.sin(l*732.7+t)))))
  let n=0
  function flush(i){
   if(n>1){
    sorted.subarray(0,n).sort()
    for(let j=0;j<n;j++)output[start+(i-n+j)*step]=input[sorted[reverse>=.5?n-1-j:j]&0xffffff]
   }n=0
  }
  for(let i=0;i<len;i++){
   let q=start+i*step,p=4*q,r=a[p],g=a[p+1],b=a[p+2],lum=(54*r+183*g+19*b)>>8
   if(lum<min||lum>max){flush(i);continue}
   let k=key<.25?lum:key<.5?r:key<.75?b:Math.max(r,g,b)-Math.min(r,g,b)
   sorted[n++]=((k<<24)|q)>>>0
   if(n>=limit)flush(i+1)
  }
  flush(len)
 }
}
function suture(u,a,o,w,h,t){
 const [trigger,width,pull,delay,twist,pitch,thread,ember]=u.values.map(x=>x*.01)
 const step=Math.max(3,Math.round(w/110)),cols=Math.ceil(w/step)+1,rows=Math.ceil(h/step)+1
 const depth=Math.round(delay*(u.frames.length-1)),old=u.frames[depth],mid=u.frames[depth>>1],s=w/768
 let f=new Float32Array(cols*rows)
 const mx=u.magnet?u.magnet[0]*w:-2*w,my=u.magnet?u.magnet[1]*h:-2*h
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let x=i*step,y=j*step,m=0
  for(let v=-1;v<=1;v++)for(let z=-1;z<=1;z++){
   let q=4*(Math.min(h-1,Math.max(0,y+v*step))*w+Math.min(w-1,Math.max(0,x+z*step)))
   m+=Math.abs(a[q+1]-old[q+1])+.45*Math.abs(a[q]-mid[q])
  }
  let r=Math.hypot(x-mx,y-my)/s
  f[j*cols+i]=m/610+twist*(.36*Math.sin(i*.16+t*2+Math.sin(j*.23))+.28*Math.cos(j*.19-t))+.95*Math.exp(-r*r/5200)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=x/step|0,j=y/step|0,k=j*cols+i,b=x/step-i,c=y/step-j,p=4*(y*w+x)
  let up=f[k]+b*(f[k+1]-f[k]),down=f[k+cols]+b*(f[k+cols+1]-f[k+cols])
  let d=up+c*(down-up)-trigger*1.4,dx=(f[k+1]-f[k])*(1-c)+(f[k+cols+1]-f[k+cols])*c,dy=down-up
  let norm=Math.sqrt(dx*dx+dy*dy+.0008),nx=dx/norm,ny=dy/norm
  let rad=2+width*14,dist=Math.abs(d*step/norm)/s,inside=Math.max(0,1-dist/rad)
  let tension=inside*pull*s*(42+30*Math.sin(t*2+x*.008))
  let sx=Math.max(0,Math.min(w-1,x+(nx*1.7-ny*twist)*tension)),sy=Math.max(0,Math.min(h-1,y+(ny*1.7+nx*twist)*tension))
  let q=4*((sy|0)*w+(sx|0)),rim=Math.max(0,1-Math.abs(dist-rad)*.54),stitch=dist<rad+3&&Math.abs(Math.sin((x*.7+y*.52)/s/(1+pitch*6)+3*t))<thread*.36
  let heat=rim*ember*1.4+(stitch?thread:0)
  for(let ch=0;ch<3;ch++){
   let v=inside?old[q+ch]*(.45+inside*.67)+(ch===2?inside*95:0):a[p+ch]
   o[p+ch]=v+heat*(ch===0?355:ch===1?169:47)
  }o[p+3]=255
 }
}
