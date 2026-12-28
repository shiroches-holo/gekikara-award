import {useEffect,useRef,useState} from 'react';

export function SaveImage({blob,filename,onClose}:{blob:Blob;filename:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [url,setUrl]=useState('');
 const [notice,setNotice]=useState('');
 const [sharing,setSharing]=useState(false);
 const file=new File([blob],filename,{type:'image/png'});
 let canShare=false;
 try{canShare=!!navigator.share&&!!navigator.canShare?.({files:[file]})}catch{/* unsupported */}
 useEffect(()=>{
  const objectUrl=URL.createObjectURL(blob);
  setUrl(objectUrl);
  dialog.current?.showModal();
  return ()=>{window.setTimeout(()=>URL.revokeObjectURL(objectUrl),60000)};
 },[blob]);
 const shareFile=async()=>{
  if(!canShare)return;
  setSharing(true);setNotice('');
  try{await navigator.share({files:[file]});setNotice('共有メニューからの操作が終了しました。保存先をご確認ください。')}
  catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))setNotice('共有できませんでした。ダウンロードや画像の長押しをお試しください。')}
  finally{setSharing(false)}
 };
 return <dialog ref={dialog} className="member-dialog save-image-dialog" aria-labelledby="save-image-title" onCancel={e=>{e.preventDefault();onClose()}}>
  <div className="save-dialog-head"><h2 id="save-image-title">PNG画像を保存</h2><button type="button" className="subtle" onClick={onClose}>戻る</button></div>
  <div className="save-dialog-actions">
   {url&&<a className="primary download-link" href={url} download={filename}>PNGをダウンロード</a>}
   {canShare&&<button type="button" className="subtle" disabled={sharing} onClick={shareFile}>端末の共有・保存メニュー</button>}
  </div>
  <p className="save-image-help">スマートフォンでダウンロードできない場合は、下の画像を長押しして保存してください。アプリ内ブラウザで保存できない場合は、ChromeやSafariで開いてお試しください。</p>
  {url&&<img className="save-image-full" src={url} alt="保存用の激辛アワードPNG画像"/>}
  {notice&&<p className="notice" role="status">{notice}</p>}
 </dialog>
}
