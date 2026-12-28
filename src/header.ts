// A-2a: two-line title, with its year rendered separately for future editions.

export const titleFont='"Award Title","Noto Serif JP","Noto Serif CJK JP","Yu Mincho",serif';
const W=1200;
let fontPromise:Promise<void>|undefined;
export function prepareTitleFont():Promise<void>{
 return fontPromise??=(async()=>{try{await document.fonts.load('700 100px "Award Title"');}catch{/* system serif fallback */}})();
}

// Only the middle slice changes in height. The original corners, peppers and
// top/bottom gold ornament are kept at the same aspect ratio.
export function drawAwardBackground(c:CanvasRenderingContext2D,im:HTMLImageElement|undefined,h:number){
 const g=c.createLinearGradient(0,0,W,h);g.addColorStop(0,'#300606');g.addColorStop(.5,'#100507');g.addColorStop(1,'#300606');c.fillStyle=g;c.fillRect(0,0,W,h);
 if(!im){c.strokeStyle='#c89645';c.lineWidth=4;c.strokeRect(20,20,W-40,h-40);return}
 const scale=W/im.width;
 const top=Math.round(im.height*.26),bottom=Math.round(im.height*.23);
 const topH=Math.round(top*scale),bottomH=Math.round(bottom*scale);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const middleSrc=im.height-top-bottom,middleDst=h-topH-bottomH;
 if(middleDst<1){c.drawImage(im,0,0,W,h);return;}
 c.drawImage(im,0,0,im.width,top,0,0,W,topH);
 c.drawImage(im,0,top,im.width,middleSrc,0,topH,W,middleDst);
 c.drawImage(im,0,im.height-bottom,im.width,bottom,0,h-bottomH,W,bottomH);
}

function flame(c:CanvasRenderingContext2D,x:number,y:number,flip=false){
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 // A low, sweeping flame like the selected A-2a ornament.
 const outer=c.createLinearGradient(0,-105,0,35);
 outer.addColorStop(0,'#bb2c12');outer.addColorStop(.4,'#ed4e15');outer.addColorStop(.8,'#ff8f1d');outer.addColorStop(1,'#f6c447');
 c.fillStyle=outer;
 c.beginPath();c.moveTo(128,24);c.bezierCurveTo(53,24,-7,-8,5,-78);c.bezierCurveTo(11,-42,35,-21,65,-15);c.bezierCurveTo(50,-36,39,-66,57,-104);c.bezierCurveTo(61,-57,87,-30,112,-10);c.bezierCurveTo(124,1,125,12,128,24);c.fill();
 const middle=c.createLinearGradient(0,-65,0,27);middle.addColorStop(0,'#fd5d15');middle.addColorStop(1,'#ffe26b');c.fillStyle=middle;
 c.beginPath();c.moveTo(126,24);c.bezierCurveTo(64,20,25,-6,20,-50);c.bezierCurveTo(44,-12,73,-13,91,3);c.bezierCurveTo(76,-18,63,-48,65,-70);c.bezierCurveTo(82,-41,105,-8,126,24);c.fill();
 c.fillStyle='#fff0a5';c.beginPath();c.moveTo(124,24);c.bezierCurveTo(78,18,52,8,46,-14);c.bezierCurveTo(80,9,101,9,124,24);c.fill();
 c.restore();
}

function goldText(c:CanvasRenderingContext2D,s:string,y:number,size:number,maxWidth:number){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font=`700 ${size}px ${titleFont}`;
 while(c.measureText(s).width>maxWidth&&size>18){size--;c.font=`700 ${size}px ${titleFont}`;}
 const g=c.createLinearGradient(0,y-size*.55,0,y+size*.55);g.addColorStop(0,'#fff3bc');g.addColorStop(.52,'#f3d17f');g.addColorStop(1,'#d79a39');
 c.shadowColor='#160301';c.shadowBlur=6;c.shadowOffsetY=3;c.strokeStyle='#4e1809';c.lineWidth=2.5;c.lineJoin='round';c.strokeText(s,W/2,y);
 c.fillStyle=g;c.fillText(s,W/2,y);c.restore();
}

export function drawAwardHeader(c:CanvasRenderingContext2D,title:string,year:number){
 // Central dark wash preserves readability without obscuring the corner art.
 const wash=c.createRadialGradient(600,160,30,600,160,480);wash.addColorStop(0,'rgba(10,2,2,.55)');wash.addColorStop(1,'rgba(10,2,2,0)');
 c.save();c.fillStyle=wash;c.fillRect(140,40,920,226);c.restore();
 goldText(c,title,112,100,760);
 c.save();c.translate(0,-5);
 flame(c,328,232);flame(c,872,232,true);
 c.restore();
 goldText(c,String(year),208,86,290);
}
