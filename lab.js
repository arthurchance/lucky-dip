const labBanks=[
['Temporal parasite','Motion seeds colonies of older frames. Drag to introduce a new infection.',78,85,74,73,100,61,65,60,100],
['Fault choir','Spiral shutters sing different moments in counterpoint. Drag the centre.',53,56,73,46,92,66,55,42,100],
['Glass hive','A swarm of lenses refracts the frame. Drag to draw the cells together.',38,78,65,54,75,56,60,68,100],
['Relief press','Brightness becomes altitude on a moving engraved surface. Drag to tilt the plate.',42,75,61,35,68,55,45,61,100]]
const controls=['PULL SPIN NEON ECHO DELAY ORBIT PRISM WIRE MIX','SEED BLOOM BITE MEMORY DELAY SWARM ACID RIM MIX','VOICES TWIST SPEED FOLD DELAY PITCH SPLIT SEAM MIX','SIZE GLASS SPLIT DRIFT DELAY WARP RIM LIGHT MIX','GAP HEIGHT SHEAR PULSE DELAY TILT GRAIN INK MIX']
const paths=['feral','parasite','choir','hive','relief']
const swatches={
'Nuclear dusk':['#080419','#7730fa','#ff4061','#ffeda2'],
'Acid bath':['#03090b','#00645e','#acff00','#ffffef'],
'Hot metal':['#160303','#a40e02','#ff7120','#fff3d3'],
'Glacier':['#03071a','#1537af','#24e9fc','#fbffe4'],
'X-ray':['#fcf9ec','#849093','#1c2d37','#000000'],
'Candy wire':['#180529','#9b117f','#ff79ce','#bcffea']}
function gradient(stops){
 let lut=new Uint8ClampedArray(768),rgb=stops.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)))
 for(let l=0;l<256;l++){let k=Math.min(2,Math.floor(l/85)),f=l/85-k
 for(let j=0;j<3;j++)lut[3*l+j]=rgb[k][j]*(1-f)+rgb[k+1][j]*f}
 return lut
}
function grade(a,o,lut,amount,mix){
 for(let p=0;p<o.length;p+=4){
 let v=(o[p]*68+o[p+1]*150+o[p+2]*38)>>8
 for(let j=0;j<3;j++)o[p+j]=a[p+j]*(1-mix)+mix*(o[p+j]*(1-amount)+lut[3*v+j]*amount)
 }}
let parasite=null,plate=null
function experimental(id,a,o,w,h,t,historyFrames,prev,values,magnet){
 const [A,B,C,D,E,F,G,H]=values.map(x=>x*.01),max=Math.floor((historyFrames.length-1)*E),old=historyFrames[max],S=Math.min(w,h)/540
 const mx=magnet?magnet[0]*w:w*.5,my=magnet?magnet[1]*h:h*.5
 const addr=(x,y)=>4*((Math.max(0,Math.min(h-1,y))|0)*w+(Math.max(0,Math.min(w-1,x))|0))
 const noise=n=>{let v=Math.sin(n*123.45+765.43)*43217.12;return v-Math.floor(v)}
 if(id===9){
 const cell=Math.max(2,Math.round(S*(3+F*12))),W=Math.ceil(w/cell),L=Math.ceil(h/cell)
 if(!parasite||parasite.W!==W||parasite.L!==L||historyFrames.length<2)parasite={W,L,field:new Float32Array(W*L),time:-1}
 let field=parasite.field
 if(parasite.time!==t){
 let next=new Float32Array(field.length)
 for(let j=0;j<L;j++)for(let i=0;i<W;i++){
 let k=j*W+i,x=i*cell,y=j*cell,p=addr(x,y),movement=(Math.abs(a[p]-old[p])+Math.abs(a[p+1]-old[p+1])+Math.abs(a[p+2]-old[p+2]))/450
 let neighbours=(field[k-1]||0)+(field[k+1]||0)+(field[k-W]||0)+(field[k+W]||0),seed=noise(k+Math.floor(t*8)*111)
 let focus=magnet&&Math.hypot(x-mx,y-my)<35*S
 let n=field[k]
 next[k]=n<0?Math.min(0,n+.045):n>.001?Math.max(-.85,n-.025-(1-D)*.12):0
 if(n>0&&next[k]<=0)next[k]=-.8
 if(n===0&&(focus||seed<movement*A*.42||neighbours*B>1.01+seed*1.7))next[k]=1
 }parasite.field=field=next;parasite.time=t}
 for(let j=0;j<L;j++)for(let i=0;i<W;i++){
 let k=j*W+i,v=Math.max(0,field[k]),dx=Math.floor(Math.sin(j*.23+t*3)*v*C*w*.19),dy=Math.round((noise(k)-.5)*v*F*h*.17)
 let sample=historyFrames[Math.round(v*max)]
 for(let y=j*cell;y<Math.min(h,(j+1)*cell);y++)for(let x=i*cell;x<Math.min(w,(i+1)*cell);x++){
 let p=4*(y*w+x),q=addr(x+dx,y+dy),rim=(y===j*cell||x===i*cell)?v*H*160:0
 for(let c=0;c<3;c++){let z=sample[q+c]*(1-D*.55)+prev[q+c]*D*.55
 o[p+c]=a[p+c]*(1-v)+v*(z+G*(255-2*z)*(c===1?1:.22))+rim}o[p+3]=255}}
 }else if(id===10){
 const count=3+Math.round(A*29),step=2*Math.PI/count,spin=t*(C-.45)*2.5
 const cs=[],sn=[];for(let j=0;j<count;j++){cs.push(Math.cos(j*step+spin));sn.push(Math.sin(j*step+spin))}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let dx=x-mx,dy=y-my,r=Math.sqrt(dx*dx+dy*dy),angle=(Math.atan2(dy,dx)+Math.PI*4+B*r*.005/S-spin)%6.283185307
 let n=angle/step,k=Math.min(count-1,n|0),u=n-k,side=k%2?1:-1
 let phase=t*C*4+k*2.399,offset=Math.sin(phase)*F*.22*w
 let xx=mx+dx*(1-D)+D*(r*.8-w*.28)+offset+side*sn[k]*r*.32
 let yy=my+dy*(1-D)+D*(u-.5)*side*h+cs[k]*r*.24
 let sample=historyFrames[Math.floor(max*((k*7)%count)/(count-1))],p=4*(y*w+x)
 let edge=Math.min(u,1-u)<H*.037?155:0
 for(let c=0;c<3;c++)o[p+c]=sample[addr(xx+side*(c-1)*G*14*S,yy)+c]+edge
 o[p+3]=255}
 }else if(id===11){
 const cell=Math.max(8,S*(25+A*127)),W=Math.ceil(w/cell)+4,L=Math.ceil(h/cell)+4,cells=[]
 for(let j=0;j<L;j++)for(let i=0;i<W;i++){
 let k=j*W+i,x=(i-1.5+.35*Math.cos(t*D*3+k*721))*cell,y=(j-1.5+.36*Math.sin(t*D*2+k*31))*cell
 let force=(magnet?.53:.18)*Math.exp(-Math.hypot(x-mx,y-my)/cell/2)
 cells.push([x+(mx-x)*force,y+(my-y)*force,historyFrames[Math.round(max*noise(k))],noise(k+77)])}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let home=(2+(y/cell|0))*W+2+(x/cell|0),near=1e12,far=1e12,eye
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let m=cells[home+j*W+i],dx=x-m[0],dy=y-m[1],d=dx*dx+dy*dy
 if(d<near){far=near;near=d;eye=m}else if(d<far)far=d}
 let u=(Math.sqrt(far)-Math.sqrt(near))/cell,dx=x-eye[0],dy=y-eye[1],p=4*(y*w+x)
 let z=1+B*(1.9-4*u)-F*eye[3]*2,glint=255*H*Math.max(0,1-12*Math.abs(u-.18))*(dx+dy<0?1:.1)
 let rim=u<G*.055?.13:1
 for(let c=0;c<3;c++){let v=z+(c-1)*C*.42;o[p+c]=eye[2][addr(eye[0]+dx*v,eye[1]+dy*v)+c]*rim+glint}
 o[p+3]=255}
 }else{
 if(!plate||plate.width!==w||plate.height!==h){plate=document.createElement('canvas');plate.width=w;plate.height=h}
 let g=plate.getContext('2d',{willReadFrequently:true});g.fillStyle='#080713';g.fillRect(0,0,w,h)
 let gap=Math.max(2,Math.round(S*(2+A*13))),step=Math.max(1,Math.round(S*2)),tilt=(magnet?my/h:F)-.5,skew=((magnet?mx/w:C)-.5)*.9
 for(let y=-gap;y<h*1.27;y+=gap){
 let frame=historyFrames[Math.round(max*(.5+.5*Math.sin(y*.037+t*3)))],phase=y*.035+t*3
 g.beginPath();g.moveTo(-5,h*2)
 for(let x=-step;x<w+step;x+=step){
 let q=addr(x+(y-h/2)*skew,y),l=(frame[q]*.24+frame[q+1]*.62+frame[q+2]*.14)/255
 let r=step*G*noise(x+y*w),zz=y+(x-w*.5)*tilt*.56-(l-.22)*B*h*.3+r+Math.sin(phase+x*.018)*D*S*19
 g.lineTo(x,zz)}
 g.lineTo(w+8,h*2);g.fillStyle='#0d0b13';g.fill();g.lineWidth=.5+H*2.4*S;g.strokeStyle='hsl('+((y*.25+t*33)%360)+',95%,'+(57+22*Math.cos(phase*.37))+'%)';g.stroke()
 }o.set(g.getImageData(0,0,w,h).data)
 }}
