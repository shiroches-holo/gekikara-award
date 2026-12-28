import type {Crop} from './draft';
export function cropGeometry(width:number,height:number,crop:Crop){
 const scale=Math.max(1/width,1/height)*Math.max(1,Math.min(4,crop.zoom));
 return {width:width*scale,height:height*scale};
}
export function clampCrop(width:number,height:number,crop:Crop):Crop{
 const zoom=Math.max(1,Math.min(4,crop.zoom)),g=cropGeometry(width,height,{...crop,zoom});
 const limitX=Math.max(0,(g.width-1)/2),limitY=Math.max(0,(g.height-1)/2);
 return {zoom,x:Math.max(-limitX,Math.min(limitX,crop.x)),y:Math.max(-limitY,Math.min(limitY,crop.y))};
}
export function zoomCrop(width:number,height:number,crop:Crop,zoom:number):Crop{
 const next=Math.min(4,Math.max(1,zoom)),ratio=next/crop.zoom;
 return clampCrop(width,height,{zoom:next,x:crop.x*ratio,y:crop.y*ratio});
}
export function exportCrop(img:HTMLImageElement,crop:Crop):string{
 const adjusted=clampCrop(img.naturalWidth,img.naturalHeight,crop),g=cropGeometry(img.naturalWidth,img.naturalHeight,adjusted);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,(.5+adjusted.x-g.width/2)*512,(.5+adjusted.y-g.height/2)*512,g.width*512,g.height*512);
 return canvas.toDataURL('image/jpeg',.92);
}
