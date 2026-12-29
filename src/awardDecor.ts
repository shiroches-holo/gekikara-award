// Canvas decorations: vector paths, metallic highlights and satin folds.
// Rendering directly on the output keeps both preview and PNG identical.
import {roleGlyphLayout} from './roleTypography';
type Ctx=CanvasRenderingContext2D;
const stops=(c:Ctx,x0:number,y0:number,x1:number,y1:number,colors:[number,string][])=>{
 const g=c.createLinearGradient(x0,y0,x1,y1);
 for(const [p,color] of colors)g.addColorStop(p,color);
 return g;
};
const gold=(c:Ctx,x0:number,y0:number,x1:number,y1:number)=>stops(c,x0,y0,x1,y1,[
 [0,'#8b4515'],[.13,'#e7b758'],[.29,'#fff3c0'],[.43,'#b77b26'],[.59,'#f6d77b'],[.75,'#6e350d'],[.91,'#d9a34e'],[1,'#fff2b5']
]);
function fill(c:Ctx,p:Path2D,color:string|CanvasGradient,stroke?:string|CanvasGradient,w=1){
 c.fillStyle=color;c.fill(p);if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke(p);}
}
function poly(points:number[][]){const p=new Path2D();points.forEach(([x,y],i)=>i===0?p.moveTo(x,y):p.lineTo(x,y));p.closePath();return p;}
function shade(hex:string,t:number){
 const n=parseInt(hex.slice(1),16),v=[(n>>16)&255,(n>>8)&255,n&255];
 return 'rgb('+v.map(x=>Math.round(t<0?x*(1+t):x+(255-x)*t)).join(',')+')';
}
export function drawCategoryRibbon(c:Ctx,y:number){
 c.save();c.translate(0,y);
 // Folded, notched tails sit behind the raised front panel.
 const leftTail=poly([[96,19],[288,21],[288,83],[96,90],[120,54]]);
 const rightTail=poly([[1104,19],[912,21],[912,83],[1104,90],[1080,54]]);
 const tailColor=stops(c,0,17,0,90,[[0,'#a72d2f'],[.18,'#751319'],[.55,'#3a060b'],[.76,'#8e191e'],[1,'#3e080b']]);
 c.shadowColor='#070000';c.shadowBlur=12;c.shadowOffsetY=5;
 fill(c,leftTail,tailColor,gold(c,96,18,288,88),3);
 fill(c,rightTail,tailColor,gold(c,1104,18,912,88),3);
 c.shadowBlur=0;c.shadowOffsetY=0;
 fill(c,poly([[256,64],[288,82],[288,57]]),'#280409','#713018',1);
 fill(c,poly([[944,64],[912,82],[912,57]]),'#280409','#713018',1);
 const face=new Path2D();
 face.moveTo(256,7);face.bezierCurveTo(330,-2,870,-2,944,7);
 face.quadraticCurveTo(964,9,964,18);face.lineTo(964,64);
 face.quadraticCurveTo(964,73,944,75);face.bezierCurveTo(870,66,330,66,256,75);
 face.quadraticCurveTo(236,73,236,64);face.lineTo(236,18);face.quadraticCurveTo(236,9,256,7);face.closePath();
 const satin=stops(c,0,0,0,78,[[0,'#5e0a10'],[.12,'#aa242d'],[.25,'#831018'],[.55,'#620910'],[.78,'#8d121b'],[.94,'#b83031'],[1,'#4b080d']]);
 c.shadowColor='#080000';c.shadowBlur=10;c.shadowOffsetY=4;
 fill(c,face,satin,gold(c,0,0,0,76),4);
 c.shadowBlur=0;c.shadowOffsetY=0;
 c.save();c.clip(face);
 // Broad curved highlights and darker folds establish depth. Fine threads
 // are deterministic, so identical form data always produces the same art.
 const sheen=stops(c,236,0,964,0,[[0,'rgba(0,0,0,.58)'],[.045,'rgba(255,160,130,.23)'],[.12,'rgba(0,0,0,.04)'],[.48,'rgba(255,150,110,.08)'],[.84,'rgba(0,0,0,.04)'],[.955,'rgba(255,160,130,.23)'],[1,'rgba(0,0,0,.58)']]);
 c.fillStyle=sheen;c.fillRect(236,0,728,78);
 for(let i=10;i<73;i+=3){c.strokeStyle=i%2===0?'rgba(255,210,160,.045)':'rgba(0,0,0,.07)';c.lineWidth=.7;c.beginPath();c.moveTo(236,i);c.quadraticCurveTo(600,i-4,964,i);c.stroke();}
 c.restore();
 // Inner glint and dark under-edge lend the gold piping a rounded profile.
 c.strokeStyle='#ffe2a3';c.lineWidth=1.1;c.beginPath();c.moveTo(258,9);c.bezierCurveTo(330,0,870,0,942,9);c.stroke();
 c.strokeStyle='#8c4b17';c.lineWidth=1.2;c.beginPath();c.moveTo(259,72);c.bezierCurveTo(330,64,870,64,941,72);c.stroke();
 c.restore();
}
function chamfer(x:number,y:number,w:number,h:number,k:number){
 return poly([[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]]);
}
export function drawRolePlate(c:Ctx,x:number,y:number,w:number,h:number,color:string){
 c.save();const outer=chamfer(x,y,w,h,12),middle=chamfer(x+4,y+4,w-8,h-8,10),inset=chamfer(x+8,y+8,w-16,h-16,8);
 c.shadowColor='#090301';c.shadowBlur=9;c.shadowOffsetY=4;
 fill(c,outer,gold(c,x,y,x+w*.22,y+h),'#673308',1.8);
 c.shadowBlur=0;c.shadowOffsetY=0;

 const light=roleUsesDarkInk(color);
 fill(c,middle,'#43200d','#ffe2a0',1.2);
 const metal=stops(c,x,y+8,x,y+h-8,color.toLowerCase()==='#ffffff'
  ? [[0,'#c8c7c3'],[.18,'#fffef9'],[.48,'#eeede6'],[.76,'#d4d3ce'],[1,'#b4b2ac']]
  : light
  ? [[0,shade(color,.25)],[.18,shade(color,.48)],[.5,shade(color,.28)],[.78,shade(color,.12)],[1,shade(color,-.12)]]
  : [[0,shade(color,.05)],[.18,shade(color,.18)],[.48,shade(color,-.12)],[.76,shade(color,-.29)],[1,shade(color,-.40)]]);
 fill(c,inset,metal,gold(c,x,y,x,y+h),1.5);
 c.save();c.clip(inset);
 const reflection=stops(c,x,y,x+w,y,[[0,'rgba(0,0,0,.10)'],[.23,'rgba(255,255,255,.05)'],[.5,'rgba(255,255,255,.12)'],[.75,'rgba(255,255,255,.04)'],[1,'rgba(0,0,0,.10)']]);
 c.fillStyle=reflection;c.fillRect(x,y,w,h);
 for(let i=10;i<h-6;i+=2){c.fillStyle=i%4===0?'rgba(255,255,255,.055)':'rgba(0,0,0,.035)';c.fillRect(x+8,y+i,w-16,.7);}
 c.restore();
 c.restore();
}

const ROLE_DARK_INK=new Set(['#d85c91','#c9c32b','#b56b35','#ffffff']);
export function roleUsesDarkInk(color:string){return ROLE_DARK_INK.has(color.toLowerCase());}
const roleFonts='"Noto Sans JP","Noto Sans CJK JP","Yu Gothic","Hiragino Kaku Gothic ProN",Meiryo,sans-serif';
// Two equal-sized lines keep the affiliation and role legible at thumbnail size.
export function drawRoleBadge(c:Ctx,x:number,y:number,w:number,h:number,color:string,organizer:string,role:string,outline=true){
 drawRolePlate(c,x,y,w,h,color);
 c.save();
 let size=40;
 while(size>20){c.font=`700 ${size}px ${roleFonts}`;if(Math.max(c.measureText(organizer).width,c.measureText(role).width)<=w-32)break;size--;}
 c.font=`700 ${size}px ${roleFonts}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 const dark=roleUsesDarkInk(color);
 const center=x+w/2;
 for(const [label,cy] of [[organizer,y+h/2-23],[role,y+h/2+23]] as const){
  const glyphs=label===role && cy===y+h/2+23
   ? roleGlyphLayout(label,size,w-32,t=>c.measureText(t).width)
   : [{text:label,x:0}];
  for(const glyph of glyphs){
   if(outline){c.strokeStyle=dark?'#f5ddbc':'#301710';c.lineWidth=dark?1.5:2.0;c.strokeText(glyph.text,center+glyph.x,cy);}
   c.fillStyle=dark?'#2b1b16':'#fff4dc';c.fillText(glyph.text,center+glyph.x,cy);
  }
 }
 c.restore();
}
