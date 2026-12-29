import {drawAwardBackground,drawAwardHeader,prepareTitleFont} from './header';
import {CONFIG,type Draft} from './config';
import {drawCategoryRibbon,drawRoleBadge} from './awardDecor';
import {wrapNickname,profileGeometry} from './profileLayout';
import logoC2 from './assets/award-logo-c2.png?inline';
const headerArt={url:logoC2,crop:[245,0,1570,763] as const};
const W=1200;
function drawImageHeader(c:CanvasRenderingContext2D,im:HTMLImageElement){
 const [sx,sy,sw,sh]=headerArt.crop;
 const k=Math.min(850/sw,380/sh);
 const w=sw*k,h=sh*k;
 c.save();
 const wash=c.createRadialGradient(600,205,60,600,205,500);
 wash.addColorStop(0,'rgba(10,2,2,.55)');wash.addColorStop(1,'rgba(10,2,2,0)');
 c.fillStyle=wash;c.fillRect(140,30,920,377);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,sx,sy,sw,sh,(W-w)/2,25+(380-h)/2,w,h);
 c.restore();
}
const fonts='"Noto Sans JP","Noto Sans CJK JP","Yu Gothic","Hiragino Kaku Gothic ProN",Meiryo,sans-serif';
const serif='"Noto Serif JP","Noto Serif CJK JP","Yu Mincho","Hiragino Mincho ProN",serif';
const imgCache=new Map<string,HTMLImageElement>();
async function getImage(src:string){if(!src)return undefined;if(imgCache.has(src))return imgCache.get(src);try{const im=new Image();im.src=src;await im.decode();if(imgCache.size>48)imgCache.clear();imgCache.set(src,im);return im}catch{return undefined}}
function rect(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient,stroke?:string,width=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function gradient(c:CanvasRenderingContext2D,x:number,y:number,x2:number,y2:number,colors:string[]){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function text(c:CanvasRenderingContext2D,s:string,x:number,y:number,size:number,color:string|CanvasGradient,weight=700,align:CanvasTextAlign='left',family=fonts){c.font=`${weight} ${size}px ${family}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function wrap(c:CanvasRenderingContext2D,s:string,w:number){const lines:string[]=[];for(const p of s.split('\n')){let line='';for(const ch of Array.from(p)){if(line&&c.measureText(line+ch).width>w){lines.push(line);line=ch}else line+=ch}lines.push(line)}return lines}
function outlinedText(c:CanvasRenderingContext2D,s:string,x:number,y:number,size:number,color:string,weight:number,outline:boolean){
 if(outline){c.save();c.font=`${weight} ${size}px ${fonts}`;c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#1c0b07';c.lineWidth=5;c.shadowColor='#100300';c.shadowBlur=7;c.strokeText(s,x,y);c.restore();}
 text(c,s,x,y,size,color,weight);
}
function cover(c:CanvasRenderingContext2D,im:HTMLImageElement,x:number,y:number,w:number,h:number,r=10){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();const k=Math.max(w/im.width,h/im.height);c.drawImage(im,x+(w-im.width*k)/2,y+(h-im.height*k)/2,im.width*k,im.height*k);c.restore()}
function medal(c:CanvasRenderingContext2D,x:number,y:number,n:number){const col=[['#fff4b3','#bd721b','#f8ce63'],['#f8fafb','#73818b','#c7d0d5'],['#ffe0ae','#984825','#d28a52']][n-1];c.save();c.translate(x,y);c.fillStyle='#991d19';for(const side of [-1,1]){c.beginPath();c.moveTo(side*7,35);c.lineTo(side*39,36);c.lineTo(side*53,86);c.lineTo(side*23,71);c.lineTo(side*12,89);c.closePath();c.fill();}for(let i=0;i<36;i++){const a=i*Math.PI/18;c.beginPath();c.arc(Math.cos(a)*49,Math.sin(a)*49,7,0,Math.PI*2);c.fillStyle=col[1];c.fill()}c.beginPath();c.arc(0,0,52,0,Math.PI*2);c.fillStyle=gradient(c,-40,-52,38,52,col);c.fill();c.lineWidth=3;c.strokeStyle=col[0];c.stroke();c.beginPath();c.arc(0,0,40,0,Math.PI*2);c.strokeStyle=col[1];c.stroke();text(c,String(n),0,3,63,'#42280e',800,'center',serif);c.restore()}
export async function renderAward(d:Draft):Promise<HTMLCanvasElement>{
 const ranks=d.ranks.map((r,i)=>({...r,n:i+1})).filter(r=>r.name.trim()||r.comment.trim()||r.images.length);
 const images=await Promise.all(ranks.map(r=>Promise.all(r.images.map(getImage))));
 const avatar=d.showAvatar?await getImage(d.avatar):undefined;
 const [logo,background,header]=await Promise.all([getImage(CONFIG.logoUrl),getImage(CONFIG.awardBackgroundUrl),CONFIG.year===2026?getImage(headerArt.url):Promise.resolve(undefined),prepareTitleFont()]);
 const graphicHeader=header;
 const role=CONFIG.roles.find(r=>r.name===d.role);const hasRole=!!(d.member&&role&&role.name!=='表示なし');
 // Compact two-line badge fits the lower-right corner without adding a header lane.
 const bandY=graphicHeader?414:264;
 const bandHeight=92,bodyY=bandY+bandHeight+10;
 const cn=document.createElement('canvas');const c=cn.getContext('2d')!;
 const hasIntro=d.showComments&&!!d.comment.trim();
 const clean=(v:string)=>v.trim().replace(/\n{3,}/g,'\n\n');
 const layout=(value:string,w:number,size:number,weight:number)=>{c.font=`${weight} ${size}px ${fonts}`;return wrap(c,clean(value),w)};
 const commentSize=35,commentLineHeight=43;
 const rankCommentSize=40,rankCommentLineHeight=49;
 const introLines=hasIntro?layout(d.comment,1013,commentSize,600):[];
 const roleX=846,roleW=280,roleH=110;
 const profileNameSize=53,profileNameLineHeight=64,px=avatar?220:150;
 const nameRight=1120;
 c.font=`800 ${profileNameSize}px ${fonts}`;
 const profileNameLines=(d.name.trim()||avatar||hasIntro)?wrapNickname(d.name.trim()||'ニックネーム未設定',nameRight-px-6,v=>c.measureText(v).width):[];
 const profile=profileGeometry(profileNameLines.length,!!avatar);
 const introTop=profile.introTop;
 const introHeight=Math.max(76,introLines.length*commentLineHeight+28);
 const profileHeight=(d.name.trim()||avatar||hasIntro)?(hasIntro?introTop+introHeight+14:Math.max(avatar?140:126,introTop+8)):0;
 const commentColors={intro:'#492820',introBorder:'#967144',introText:'#f5e4cc',rankText:'#f0dcc4'};

 // 1枚は右側に大きく、2〜3枚はカード下部に均等配置。
 const galleryX=73,galleryWidth=1054,galleryGap=12;
 const nameSize=53,nameLineHeight=61,medalY=76;
 const data=ranks.map((r,i)=>{
  const pics=d.showPhotos?images[i].filter((v):v is HTMLImageElement=>!!v):[];
  const single=pics.length===1,multiple=pics.length>1;
  const photoW=single?430:multiple?(galleryWidth-galleryGap*(pics.length-1))/pics.length:0;
  const tw=single?890-photoW:884;
  const nameLines=layout(r.name.trim()||'商品・料理名未入力',tw,nameSize,800);
  const commentLines=d.showComments&&r.comment.trim()?layout(r.comment,tw-3,rankCommentSize,500):[];
  const nameTop=Math.max(47,medalY-(nameLines.length-1)*nameLineHeight/2);
  const nameBottom=nameTop+(nameLines.length-1)*nameLineHeight+nameSize*.5;
  const commentTop=nameBottom+35;
  const textBottom=commentLines.length?commentTop+(commentLines.length-1)*rankCommentLineHeight+rankCommentSize/2+3:nameBottom;
  const naturalHeight=pics.length?Math.max(...pics.map(im=>photoW*im.height/im.width)):0;
  const photoHeight=single?Math.round(Math.min(400,Math.max(270,naturalHeight))):multiple?Math.round(Math.min(pics.length===2?420:360,Math.max(pics.length===2?280:250,naturalHeight))):0;
  const photoTop=multiple?Math.max(184,textBottom+20):15;
  const height=multiple?photoTop+photoHeight+20:Math.max(218,textBottom+20,single?photoHeight+30:0);
  return {...r,pics,photoW,photoHeight,photoTop,tw,nameLines,nameTop,commentLines,commentTop,height};
 });
 const footerHeight=logo?216:104;
 const H=bodyY+profileHeight+(data.length?data.reduce((n,r)=>n+r.height+26,0):270)+footerHeight;
 cn.width=W;cn.height=H;
 drawAwardBackground(c,background,H);
 if(header)drawImageHeader(c,header);else drawAwardHeader(c,CONFIG.title,CONFIG.year);
 if(hasRole&&role)drawRoleBadge(c,roleX,bandY-roleH-8,roleW,roleH,role.color,CONFIG.organizer,role.name);
 drawCategoryRibbon(c,bandY);
 c.save();c.shadowColor='#260307';c.shadowBlur=4;c.shadowOffsetY=2;
 text(c,CONFIG.themes[d.theme],600,bandY+37,44,gradient(c,0,bandY+12,0,bandY+65,['#fff8df','#f6d995','#fff2bc']),800,'center');c.restore();
 let y=bodyY;
 if(profileHeight){if(avatar){c.save();c.beginPath();c.arc(137,y+profile.center,54,0,Math.PI*2);c.clip();cover(c,avatar,83,y+profile.center-54,108,108,0);c.restore();c.strokeStyle='#d7a95e';c.lineWidth=4;c.beginPath();c.arc(137,y+profile.center,56,0,Math.PI*2);c.stroke();}
 profileNameLines.forEach((l,i)=>outlinedText(c,l,px,y+profile.nameTop+i*profileNameLineHeight,profileNameSize,'#fff6e2',800,!avatar));
 if(hasIntro){rect(c,73,y+introTop,1054,introHeight,10,commentColors.intro,commentColors.introBorder);introLines.forEach((l,i)=>text(c,l,94,y+introTop+(introHeight-introLines.length*commentLineHeight)/2+commentLineHeight/2+i*commentLineHeight,commentSize,commentColors.introText,600))}
 y+=profileHeight;
 }
 if(!ranks.length){rect(c,54,y+12,1092,244,10,'rgba(25,10,8,.84)','#b88b46');text(c,'ランキングを入力してください',600,y+128,40,'#d8b26f',700,'center')}
 let offset=0;
 data.forEach(r=>{const ry=y+offset+12;const bg='rgba(25,10,8,.84)';const fg='#fff1d7';
 rect(c,54,ry,1092,r.height,10,bg,'#b88b46',3);
 medal(c,135,ry+medalY,r.n);
 const tx=219;
 r.nameLines.forEach((l,i)=>text(c,l,tx,ry+r.nameTop+i*nameLineHeight,nameSize,fg,800));
 r.commentLines.forEach((l,i)=>text(c,l,tx,ry+r.commentTop+i*rankCommentLineHeight,rankCommentSize,commentColors.rankText,500));
 if(r.pics.length){
  const picture=(im:HTMLImageElement,xx:number,yy:number,ww:number,hh:number)=>{
   rect(c,xx,yy,ww,hh,8,'#120a08');
   c.save();c.beginPath();c.roundRect(xx,yy,ww,hh,8);c.clip();
   const k=Math.min(ww/im.width,hh/im.height);
   c.drawImage(im,xx+(ww-im.width*k)/2,yy+(hh-im.height*k)/2,im.width*k,im.height*k);c.restore();
  };
  if(r.pics.length===1)picture(r.pics[0],1125-r.photoW,ry+r.photoTop,r.photoW,r.photoHeight);
  else r.pics.forEach((im,j)=>picture(im,galleryX+j*(r.photoW+galleryGap),ry+r.photoTop,r.photoW,r.photoHeight));
 }
 offset+=r.height+26;
 });
 const fy=H-footerHeight/2;
 const footerWash=c.createRadialGradient(600,fy,70,600,fy,420);footerWash.addColorStop(0,'rgba(13,3,2,.82)');footerWash.addColorStop(1,'rgba(13,3,2,0)');c.fillStyle=footerWash;c.fillRect(190,H-footerHeight+2,820,footerHeight-34);
 if(logo){
   const w=380,h=w*logo.height/logo.width;
   c.drawImage(logo,(W-w)/2,H-footerHeight+6,w,h);
 }else {text(c,CONFIG.organizer,600,fy-18,32,'#f5d89b',800,'center');}
 text(c,'Since '+CONFIG.since,600,logo?H-48:fy+23,27,'#f2d59a',600,'center');
 return cn;
}
