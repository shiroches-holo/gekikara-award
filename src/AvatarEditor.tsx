import React,{useEffect,useRef,useState} from 'react';
import {clampCrop,cropGeometry,exportCrop,zoomCrop} from './crop';
import {defaultCrop,type Crop} from './draft';
type Point={x:number;y:number};
type Gesture={crop:Crop;center:Point;distance:number;count:number};
const metrics=(points:Point[])=>({center:points.length===1?points[0]:{x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2},distance:points.length===1?0:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)});
export function AvatarEditor({src,initial,onApply,onCancel}:{src:string;initial:Crop;onApply:(image:string,crop:Crop)=>void;onCancel:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),image=useRef<HTMLImageElement>(null);
 const points=useRef(new Map<number,Point>()),gesture=useRef<Gesture|null>(null);
 const [size,setSize]=useState({w:0,h:0}),[crop,setCrop]=useState(initial),[error,setError]=useState('');
 const current=useRef(crop);
 const change=(v:Crop)=>{const next=size.w?clampCrop(size.w,size.h,v):v;current.current=next;setCrop(next);};
 useEffect(()=>{dialog.current?.showModal();},[]);
 const resetGesture=()=>{const p=[...points.current.values()].slice(0,2);gesture.current=p.length?{...metrics(p),crop:current.current,count:p.length}:null;};
 const relative=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5};};
 const pointerDown=(e:React.PointerEvent<HTMLDivElement>)=>{if(!size.w||e.button!==0&&e.pointerType==='mouse'||points.current.size>=2)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,relative(e));resetGesture();};
 const pointerMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(!points.current.has(e.pointerId)||!gesture.current)return;points.current.set(e.pointerId,relative(e));const start=gesture.current,p=metrics([...points.current.values()]);const z=start.count===2&&start.distance>0?Math.max(1,Math.min(4,start.crop.zoom*p.distance/start.distance)):start.crop.zoom;const k=z/start.crop.zoom;change({zoom:z,x:p.center.x+(start.crop.x-start.center.x)*k,y:p.center.y+(start.crop.y-start.center.y)*k});};
 const pointerEnd=(e:React.PointerEvent<HTMLDivElement>)=>{points.current.delete(e.pointerId);resetGesture();};
 const zoom=(z:number)=>change(zoomCrop(size.w,size.h,current.current,z));
 const g=size.w?cropGeometry(size.w,size.h,crop):null;
 const apply=()=>{try{if(image.current&&size.w)onApply(exportCrop(image.current,current.current),current.current);}catch{setError('画像を適用できませんでした。別の画像をお試しください。');}};
 return <dialog ref={dialog} className="member-dialog crop-dialog" onCancel={e=>{e.preventDefault();onCancel();}}>
  <h2>プロフィール画像を調整</h2>
  <p className="crop-help">画像をドラッグ、またはピンチ操作で調整できます。</p>
  <div className="crop-stage" role="group" aria-label="円形画像の切り抜き範囲" tabIndex={0}
   onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
   onKeyDown={e=>{const delta:{[key:string]:[number,number]}={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};if(delta[e.key]){e.preventDefault();const [x,y]=delta[e.key];change({...crop,x:crop.x+x,y:crop.y+y});}}}>
   <img ref={image} src={src} alt="" draggable={false} onLoad={e=>{const w=e.currentTarget.naturalWidth,h=e.currentTarget.naturalHeight;setSize({w,h});const next=clampCrop(w,h,initial);current.current=next;setCrop(next);}} onError={()=>setError('画像を読み込めませんでした。')} style={g?{width:g.width*100+'%',height:g.height*100+'%',left:(.5+crop.x-g.width/2)*100+'%',top:(.5+crop.y-g.height/2)*100+'%'}:{visibility:'hidden'}}/>
   <div className="crop-mask" aria-hidden="true"/>
  </div>
  <label className="crop-zoom"><span>拡大・縮小</span><input aria-label="拡大・縮小" type="range" min={1} max={4} step={.01} value={crop.zoom} disabled={!size.w} onChange={e=>zoom(Number(e.target.value))}/><output>{crop.zoom.toFixed(2)}倍</output></label>
  <button type="button" className="text-btn" onClick={()=>change(defaultCrop())}>位置・拡大率をリセット</button>
  {error&&<p className="pass-error" role="alert">{error}</p>}
  <div className="crop-actions"><button type="button" className="subtle" onClick={onCancel}>キャンセル</button><button type="button" className="primary" disabled={!size.w} onClick={apply}>適用</button></div>
 </dialog>;
}
