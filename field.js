// Advect twelve slices of time through an edge-following magnetic field.
function feral(a,o,w,h,t,historyFrames,prev,values,mix,magnet){
 const [pull,spin,split,echo,delay,orbit,prism,wire]=values.map(v=>v/100)
 const old=historyFrames[Math.floor(delay*(historyFrames.length-1))],s=5,W=Math.ceil(w/s)+1,H=Math.ceil(h/s)+1
 const dx=new Float32Array(W*H),dy=new Float32Array(W*H),motion=new Float32Array(W*H)
 const mx=magnet?magnet[0]*w:w*(.51+.24*Math.sin(t*1.35)),my=magnet?magnet[1]*h:h*(.48+.21*Math.sin(t*1.93))
 const scale=Math.min(w,h)/540, radius=(55+orbit*170)*scale
 function luma(x,y){let p=(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)))*4;return a[p]+2*a[p+1]+a[p+2]}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=i*s,y=j*s,k=j*W+i,p=4*(Math.min(y,h-1)*w+Math.min(x,w-1)),gx=luma(x+6,y)-luma(x-6,y),gy=luma(x,y+6)-luma(x,y-6)
 let rx=x-mx,ry=y-my,r=Math.sqrt(rx*rx+ry*ry+10),v=radius*radius/(radius*radius+r*r)
 let m=motion[k]=Math.min(1,(Math.abs(a[p]-old[p])+Math.abs(a[p+1]-old[p+1])+Math.abs(a[p+2]-old[p+2]))*.008)
 let g=(.7+pull*2+m*2)/Math.sqrt(4200+gx*gx+gy*gy),curl=v*spin*6/r
 let angle=Math.sin(.015*x+t)+Math.cos(.019*y-t*.81)+t*.67
 dx[k]=scale*(Math.cos(angle)*1.45-gy*g-ry*curl-rx*curl*.28)
 dy[k]=scale*(Math.sin(angle)*1.45+gx*g+rx*curl-ry*curl*.28)
 }
 let base=2+pull*11,tint=split*2.2,phase=t*5
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x/s,v=y/s,i=u|0,j=v|0,k=j*W+i,l=k+W,b=u-i,c=v-j,p=(y*w+x)*4
 let X=(dx[k]*(1-b)+dx[k+1]*b)*(1-c)+(dx[l]*(1-b)+dx[l+1]*b)*c,Y=(dy[k]*(1-b)+dy[k+1]*b)*(1-c)+(dy[l]*(1-b)+dy[l+1]*b)*c
 let m=motion[k],z=base*(1+m*.58),q=4*((Math.max(0,Math.min(h-1,y-Y*z))|0)*w+(Math.max(0,Math.min(w-1,x-X*z))|0))
 let back=4*((Math.max(0,Math.min(h-1,y-Y*1.45))|0)*w+(Math.max(0,Math.min(w-1,x-X*1.45))|0))
 let stripe=Math.sin((x*Y-y*X)*.007+phase+old[q]*.011),thread=((stripe>0?stripe*stripe*stripe:0)**4)*wire
 let contrast=(Math.abs(old[q]-a[p])+Math.abs(old[q+2]-a[p+2]))/360
 let glow=thread*(.18+contrast+m*.65)*320,fb=echo*.84
 for(let ch=0;ch<3;ch++){
 let val=old[q+(ch===0&&stripe<-.45?2:ch)],ink=(ch===0?1-stripe*.82:ch===1?.34+X*.12:1.1+stripe*.65)
 let color=val*(1-prism*.53)+prism*(255-val)*contrast*(ch===1?.1:1.5)
 let live=color*(1-fb)+prev[back+ch]*fb+glow*ink*tint
 o[p+ch]=a[p+ch]*(1-mix)+live*mix
 }o[p+3]=255
 }}
