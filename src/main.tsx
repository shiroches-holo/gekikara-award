import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CONFIG,blankSavedDraft,activeDraft,updateDraft,updateRanks,defaultCrop,demoDraft,emptyRank,postText,tags,shareUrl,roleLabel,type Draft,type Rank,type Theme,type Crop} from './config';
import {loadDraft,saveDraft,resizeImage} from './storage';
import {renderAward} from './render';
import {MAX_NICKNAME,limitNickname} from './profileLayout';
import {AvatarEditor} from './AvatarEditor';
import {SaveImage} from './SaveImage';
import {DesignReview} from './DesignReview';
import {hasMemberAccess,rememberMemberAccess,checkMemberPassphrase} from './member';
import {memberEntryAction} from './memberEntry';
import './style.css';

document.title=CONFIG.title+' '+CONFIG.year;
// ブラウザのタブには元ロゴの左側のみを表示する。
const iconImage=new Image();
iconImage.onload=()=>{
 const {x,y,width,height}=CONFIG.emblemCrop;
 const icon=document.createElement('canvas');icon.width=128;icon.height=128;
 const ctx=icon.getContext('2d')!;
 const k=Math.min(128/width,128/height);
 ctx.drawImage(iconImage,x,y,width,height,(128-width*k)/2,(128-height*k)/2,width*k,height*k);
 const link=document.createElement('link');link.rel='icon';link.href=icon.toDataURL('image/png');document.head.append(link);
};iconImage.src=CONFIG.logoUrl;
const ranks=['第1位','第2位','第3位'];
const colors=['gold','silver','bronze'];
function Field({label,children,hint}:{label:string;children:React.ReactNode;hint?:string}){return <label className="field"><span className="field-label">{label}{hint&&<small>{hint}</small>}</span>{children}</label>}
function App(){
 const [saved,setSaved]=useState(blankSavedDraft);
 const d=useMemo(()=>activeDraft(saved),[saved]);
 const [loaded,setLoaded]=useState(false);
 const [sample,setSample]=useState(import.meta.env.DEV);
 const [avatarEdit,setAvatarEdit]=useState<{src:string;initial:Crop}|null>(null);
 const [saveStatus,setSaveStatus]=useState('読み込み中');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [png,setPng]=useState<Blob|null>(null);
 const [downloadAsset,setDownloadAsset]=useState<{blob:Blob;url:string}|null>(null);
 const [saveImage,setSaveImage]=useState<{blob:Blob;filename:string}|null>(null);
 const [renderedFor,setRenderedFor]=useState<{draft:Draft;sample:boolean}|null>(null);
 const [rendering,setRendering]=useState(true);
 const [memberUnlocked,setMemberUnlocked]=useState(hasMemberAccess);
 const [holding,setHolding]=useState(false);
 const [passphrase,setPassphrase]=useState('');
 const [passError,setPassError]=useState('');
 const [passSuccess,setPassSuccess]=useState('');
 const [showPass,setShowPass]=useState(true);
 const [checkingPass,setCheckingPass]=useState(false);
 const dialogRef=useRef<HTMLDialogElement>(null);
 const memberEntryHandled=useRef(false);
 const holdTimer=useRef<number|null>(null);
 const holdOrigin=useRef<{x:number;y:number}|null>(null);
 const previewRef=useRef<HTMLCanvasElement>(null);
 const fileTask=useRef(false);
 const composingName=useRef(false);
 const patch=(v:Partial<Draft>)=>{setSample(false);setSaved(old=>updateDraft(old,v))};
 const rankPatch=(i:number,v:Partial<Rank>)=>{setSample(false);setSaved(old=>updateRanks(old,old.theme,rs=>rs.map((r,j)=>i===j?{...r,...v}:r)))};
 const notify=(s:string)=>setNotice(s);
 const mode=(v:boolean)=>{if(!memberUnlocked)return;setSample(false);setSaved(old=>({...old,member:v}));};
 useEffect(()=>{let alive=true;const unlocked=hasMemberAccess();loadDraft().then(saved=>{if(!alive)return;if(saved){setSaved({...saved,member:unlocked&&saved.member,role:CONFIG.roles.some(r=>r.name===saved.role)?saved.role:'部員'});setSample(false)}setSaveStatus('自動保存オン');}).catch(()=>{if(alive)setSaveStatus('保存できない環境')}).finally(()=>{if(alive)setLoaded(true)});return()=>{alive=false}},[]);
 useEffect(()=>{if(!loaded||sample)return;let alive=true;setSaveStatus('保存中…');const timer=window.setTimeout(()=>saveDraft(saved).then(()=>{if(alive)setSaveStatus('保存済み')}).catch(()=>{if(alive)setSaveStatus('保存できない環境')}),250);return()=>{alive=false;clearTimeout(timer)}},[saved,loaded,sample]);
 useEffect(()=>{let alive=true;setRendering(true);setPng(null);const data=sample?demoDraft(d.theme):d;const delay=window.setTimeout(()=>renderAward(data).then(c=>{if(!alive||!previewRef.current)return;const out=previewRef.current;out.width=c.width;out.height=c.height;out.getContext('2d')!.drawImage(c,0,0);c.toBlob(b=>{if(!alive)return;setPng(b);setRenderedFor({draft:d,sample});setRendering(false)},'image/png')}).catch(()=>{if(alive){setRendering(false);notify('画像の生成に失敗しました。')}}),80);return()=>{alive=false;clearTimeout(delay)}},[d,sample]);
 // Prepare the native download link before a user clicks it, as in the initial version.
 useEffect(()=>{
  if(!png){setDownloadAsset(null);return}
  const url=URL.createObjectURL(png);
  setDownloadAsset({blob:png,url});
  return()=>{window.setTimeout(()=>URL.revokeObjectURL(url),60000)};
 },[png]);
 // Use the same existing dialog for the member link and the logo long press.
 const openMemberDialog=React.useCallback(()=>{
  const dialog=dialogRef.current;
  if(!dialog||dialog.open)return;
  setPassphrase('');setPassError('');setPassSuccess('');setShowPass(true);dialog.showModal();
 },[]);
 // Wait for the saved draft to load so its previous mode cannot overwrite the URL request.
 useEffect(()=>{
  if(!loaded||memberEntryHandled.current)return;
  memberEntryHandled.current=true;
  const action=memberEntryAction(location.search,memberUnlocked);
  if(action==='activate'){setSample(false);setSaved(old=>({...old,member:true}));}
  else if(action==='prompt'){setSample(false);openMemberDialog();}
 },[loaded,memberUnlocked,openMemberDialog]);
 const cancelHold=()=>{if(holdTimer.current!==null){window.clearTimeout(holdTimer.current);holdTimer.current=null;}holdOrigin.current=null;setHolding(false)};
 const beginHold=()=>{
  if(!loaded||holdTimer.current!==null)return;
  setHolding(true);
  holdTimer.current=window.setTimeout(()=>{
   holdTimer.current=null;holdOrigin.current=null;setHolding(false);
   if(memberUnlocked){mode(!d.member);return;}
   openMemberDialog();
  },CONFIG.memberHoldMs);
 };
 const submitPassphrase=async()=>{
  if(checkingPass||passSuccess||!passphrase.trim())return;setCheckingPass(true);setPassError('');
  try{
   if(!await checkMemberPassphrase(passphrase)){setPassError('合言葉が違います。もう一度入力してください。');return}
   const stored=rememberMemberAccess();
   setMemberUnlocked(true);setSample(false);setSaved(old=>({...old,member:true}));setPassphrase('');
   setPassSuccess(stored?'合言葉が一致しました。部員モードを解放しました！':'部員モードを解放しました！ このブラウザでは解放状態を保存できません。');
  }catch{setPassError('合言葉の確認処理に失敗しました。ページを再読み込みしてお試しください。')}
  finally{setCheckingPass(false)}
 };
 useEffect(()=>()=>{if(holdTimer.current!==null)clearTimeout(holdTimer.current)},[]);
 const upload=async (files:FileList|null,i?:number)=>{
  if(!files?.length||fileTask.current)return;
  const theme=d.theme;fileTask.current=true;setBusy(true);
  try{
   const limit=i===undefined?1:3-d.ranks[i].images.length;
   const selected=Array.from(files).slice(0,Math.max(0,limit));
   const list=await Promise.all(selected.map(resizeImage));
   if(i===undefined&&list[0])setAvatarEdit({src:list[0],initial:defaultCrop()});
   else if(i!==undefined){
    setSample(false);setSaved(old=>updateRanks(old,theme,rs=>rs.map((r,j)=>j===i?{...r,images:[...r.images,...list].slice(0,3)}:r)));
    notify(files.length>limit?'登録できる画像は各順位3枚までです。':'画像を追加しました。');
   }
  }catch{notify('画像を読み込めませんでした。JPEG・PNG・WebPなどをお試しください。')}
  finally{setBusy(false);fileTask.current=false}
 };
 const swap=(i:number,j:number)=>{setSample(false);setSaved(old=>updateRanks(old,old.theme,rs=>{const r=[...rs];[r[i],r[j]]=[r[j],r[i]];return r}))};
 const clear=()=>{if(confirm('両部門のランキング・プロフィール・登録画像をすべてクリアしますか？')){setSaved({...blankSavedDraft(),member:d.member,theme:d.theme});setSample(false);notify('入力をクリアしました。')}};
 const switchTheme=(theme:Theme)=>{if(theme!==d.theme){setSaved(old=>updateDraft(old,{theme}));setSample(false);}};
 const actual=sample?demoDraft(d.theme):d;
 const count=actual.ranks.filter(r=>r.name.trim()||r.comment.trim()||r.images.length).length;
 const ready=!!png&&!rendering&&renderedFor?.draft===d&&renderedFor.sample===sample&&count>0&&!busy&&loaded;
 const filename=`${CONFIG.title}${CONFIG.year}-${actual.theme}.png`;
 const copy=async(s:string)=>{try{await navigator.clipboard.writeText(s);notify('投稿文をコピーしました。')}catch{const el=document.createElement('textarea');el.value=s;document.body.append(el);el.select();const ok=document.execCommand('copy');el.remove();notify(ok?'投稿文をコピーしました。':'コピーできませんでした。投稿用のテキストを選択してください。')}};
 const fullText=()=>[postText(actual),shareUrl()?('▼画像作成はこちら\n'+shareUrl()):'',tags(actual.member).map(t=>'#'+t).join(' ')].filter(Boolean).join('\n\n');
 const openSaveImage=()=>{if(!ready||!png)return;setSaveImage({blob:png,filename});};
 const xIntent=()=>{const params=new URLSearchParams({text:postText(actual),hashtags:tags(actual.member).join(',')});if(shareUrl())params.set('url',shareUrl());window.open('https://twitter.com/intent/tweet?'+params.toString(),'_blank','noopener,noreferrer');};
 const share=async()=>{
  if(!png)return;
  const file=new File([png],filename,{type:'image/png'}),data={files:[file],text:fullText()};
  try{
   if(navigator.share&&navigator.canShare?.(data)){await navigator.share(data);notify('共有操作が完了しました。');return}
  }catch(e){if(e instanceof DOMException&&e.name==='AbortError')return}
  openSaveImage();notify('画像共有が利用できないため、保存画面を開きました。画像を保存してから「Xに投稿」をご利用ください。');
 };
 const applyDemo=()=>{setSample(false);setSaved(old=>{const demo=demoDraft(old.theme);return updateDraft(old,{ranks:demo.ranks,name:old.name||demo.name,comment:old.comment||demo.comment});});notify('サンプルを入力しました。編集できます。')};
 return <>
  <header className="topbar"><div className="top-inner"><div className="brand"><span className="brand-name">激辛アワード <b>{CONFIG.year}</b><small>SPICY FOOD AWARDS</small></span></div><div className="header-right"><span className={'save-state '+(saveStatus==='保存済み'?'saved':'')}><i/>{saveStatus}</span>{memberUnlocked&&<button className="mode-switch" onClick={()=>mode(!d.member)}>{d.member?'部員モード':'通常モード'} <span>↔</span></button>}</div></div></header>
  <main className="layout">
   <section className="intro"><div><h1>今年の辛さを、<span>一枚に。</span></h1><p>{CONFIG.themeDescriptions[d.theme]}</p></div>{import.meta.env.DEV&&<button className="subtle" disabled={!loaded||busy} onClick={applyDemo}>サンプルを入力</button>}</section>
   <div className="workbench">
    <div className="editor">
     <section className="panel"><h2><span className="section-index">01</span> 部門を選ぶ</h2><div className="theme-picker">{(['recommend','spicy'] as Theme[]).map(t=><button key={t} className={'theme-choice '+(d.theme===t?'selected':'')} disabled={!loaded} onClick={()=>switchTheme(t)}><span>{t==='recommend'?'👍':'🔥'}</span><strong>{CONFIG.themeNames[t]}</strong><small>TOP 3</small></button>)}</div></section>
     <section className="panel"><h2><span className="section-index">02</span> あなたの情報 <small>任意</small></h2>
      <div className="profile"><div className="avatar">{d.avatar?<img src={d.avatar} alt="プロフィール画像"/>:<span>＋</span>}<label className="avatar-label" title="プロフィール画像を登録"><input type="file" accept="image/*" disabled={busy||!loaded} aria-label="プロフィール画像を登録" onChange={e=>{upload(e.currentTarget.files);e.currentTarget.value=''}}/></label></div>
       <div className="profile-fields"><Field label="ニックネーム" hint={`最大${MAX_NICKNAME}文字`}><input placeholder="例：激辛好き" value={d.name} onCompositionStart={()=>{composingName.current=true}} onCompositionEnd={e=>{composingName.current=false;patch({name:limitNickname(e.currentTarget.value)})}} onChange={e=>patch({name:composingName.current?e.target.value:limitNickname(e.target.value)})}/></Field><div className="avatar-options"><label className="check"><input type="checkbox" checked={d.showAvatar} onChange={e=>patch({showAvatar:e.target.checked})}/>アイコンを表示</label>{d.avatar&&<><button className="text-btn" disabled={busy} onClick={()=>setAvatarEdit({src:d.avatarSource||d.avatar,initial:d.avatarCrop})}>位置調整</button><button className="text-btn" disabled={busy} onClick={()=>patch({avatar:'',avatarSource:'',avatarCrop:defaultCrop()})}>削除</button></>}</div></div></div>
      {d.member&&<Field label="役職"><select value={d.role} onChange={e=>patch({role:e.target.value})}>{CONFIG.roles.map(r=><option key={r.name} value={r.name}>{roleLabel(r.name)}</option>)}</select></Field>}
      <Field label="今年のひとこと" hint={d.comment.length+' / 200'}><textarea rows={3} maxLength={200} placeholder="今年食べた辛いものの思い出など…" value={d.comment} onChange={e=>patch({comment:e.target.value})}/></Field>
     </section>
     <section className="panel rankings"><h2><span className="section-index">03</span> ランキング <small>1件からOK</small></h2><div className="rank-list">{d.ranks.map((r,i)=><article className={'rank '+colors[i]} key={i}>
      <div className="rank-head"><div className="rank-badge">{i+1}</div><h3>{ranks[i]}</h3><span className="rank-note">任意</span><div className="rank-actions"><button title="上の順位と交換" aria-label={ranks[i]+'を上へ'} disabled={i===0||busy} onClick={()=>swap(i,i-1)}>↑</button><button title="下の順位と交換" aria-label={ranks[i]+'を下へ'} disabled={i===2||busy} onClick={()=>swap(i,i+1)}>↓</button><button title="この順位をクリア" aria-label={ranks[i]+'をクリア'} disabled={busy} onClick={()=>rankPatch(i,emptyRank())}>×</button></div></div>
      <Field label="商品・店舗名"><input maxLength={48} value={r.name} placeholder="例：蒙古タンメン中本 北極" onChange={e=>rankPatch(i,{name:e.target.value})}/></Field>
      <Field label="オススメポイント・感想" hint={r.comment.length+' / 80'}><textarea rows={2} maxLength={80} value={r.comment} placeholder="辛さや美味しさ、思い出など" onChange={e=>rankPatch(i,{comment:e.target.value})}/></Field>
      <div className="photo-heading"><span>商品画像</span><small>{r.images.length} / 3枚</small></div><div className="photos">{r.images.map((src,j)=><div className="photo" key={j}><img src={src} alt={ranks[i]+' 画像'+(j+1)}/><button aria-label={'画像'+(j+1)+'を削除'} disabled={busy} onClick={()=>rankPatch(i,{images:r.images.filter((_,n)=>n!==j)})}>×</button></div>)}{r.images.length<3&&<label className={'add-photo '+(busy?'disabled':'')}><span>＋</span><small>画像を追加</small><input type="file" accept="image/*" multiple aria-label={ranks[i]+'の画像を追加'} disabled={busy||!loaded} onChange={e=>{upload(e.currentTarget.files,i);e.currentTarget.value=''}}/></label>}</div>
     </article>)}</div></section>
     <section className="panel"><h2><span className="section-index">04</span> 表示設定</h2><div className="checks">{([{k:'showComments',label:'コメントを表示'},{k:'showPhotos',label:'商品画像を表示'}] as const).map(x=><label className="check" key={x.k}><input type="checkbox" checked={d[x.k]} onChange={e=>patch({[x.k]:e.target.checked})}/>{x.label}</label>)}</div><div className="bottom-row"><button className="text-btn reset" onClick={clear} disabled={busy}>入力内容をクリア</button><a href="#preview" className="mobile-jump">プレビューへ ↓</a></div></section>
    </div>
    <aside className="preview-column" id="preview"><section className="preview-panel"><div className="preview-header"><div><span className="live-dot"/> <strong>リアルタイムプレビュー</strong><small>{rendering?'生成中…':sample?'サンプル表示':d.member?'部員モード':'通常モード'}</small></div><span className="format">PNG</span></div><div className="artwork"><canvas ref={previewRef} aria-label="生成されるアワード画像のプレビュー"/></div><div className="preview-meta"><span>{count} / 3 ランキング</span><span>{previewRef.current?.width||1200} × {previewRef.current?.height||0} px</span></div>{sample&&<p className="sample-note">現在はサンプル画像です。入力すると自分の内容に切り替わります。</p>}<div className="share-actions">{ready&&downloadAsset?.blob===png?<a className="primary desktop-download" href={downloadAsset.url} download={filename}><span>↓</span> PNG画像を保存</a>:<button className="primary desktop-download" disabled><span>↓</span> PNG画像を保存</button>}<button className="primary mobile-download" disabled={!ready} onClick={openSaveImage}><span>↓</span> PNG画像を保存</button><button className="subtle" disabled={!ready} onClick={share}>画像を共有</button><button className="x-button" disabled={!ready} onClick={xIntent}><span className="x-icon">𝕏</span> Xに投稿</button><button className="subtle copy-button" disabled={!ready} onClick={()=>copy(fullText())}>投稿文をコピー</button></div><button type="button" className="text-btn desktop-save-fallback" disabled={!ready} onClick={openSaveImage}>保存用画像を表示</button><p className="help">「画像を共有」は対応端末で画像と投稿文をまとめて共有できます。「Xに投稿」は投稿文を自動入力します。画像は保存後に添付してください。</p>{notice&&<div className="notice" role="status">{notice}</div>}<details className="post-details"><summary>投稿文を確認</summary><textarea aria-label="投稿文" readOnly value={fullText()} rows={7}/>{!shareUrl()&&<p className="help">プレビュー環境のためURLは省略されます。公開後に自動設定されます。</p>}</details></section>
    <div className="privacy"><span>◉</span><div><strong>画像は外部に送信されません</strong><p>作成データはこのブラウザ内だけに保存されます。</p></div></div>
    </aside>
   </div>
  </main>
  <footer className="site-footer">
   <small className="organizer-label">Presented by</small>
   <button type="button" className={'footer-logo'+(holding?' holding':'')} aria-label={CONFIG.organizer}
    onContextMenu={e=>e.preventDefault()}
    onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;holdOrigin.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);beginHold();}}
    onPointerMove={e=>{const p=holdOrigin.current;if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>14)cancelHold();}}
    onPointerUp={cancelHold} onPointerCancel={cancelHold} onLostPointerCapture={cancelHold}
    onKeyDown={e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();beginHold();}}}
    onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();cancelHold();}}} onBlur={cancelHold}
    ><img src={CONFIG.logoUrl} alt="" draggable={false}/><span className="hold-progress" aria-hidden="true"/></button>
   <span>© {CONFIG.year} · v{CONFIG.version}</span>
  </footer>
  {saveImage&&<SaveImage blob={saveImage.blob} filename={saveImage.filename} onClose={()=>setSaveImage(null)}/>}
  {avatarEdit&&<AvatarEditor src={avatarEdit.src} initial={avatarEdit.initial} onCancel={()=>setAvatarEdit(null)} onApply={(avatar,avatarCrop)=>{patch({avatar,avatarSource:avatarEdit.src,avatarCrop});setAvatarEdit(null);notify('プロフィール画像を設定しました。');}}/>}
  <dialog ref={dialogRef} className="member-dialog" onClose={()=>{setPassphrase('');setPassError('');setPassSuccess('')}} onCancel={e=>{if(checkingPass){e.preventDefault();return;}setPassphrase('');setPassError('');setPassSuccess('')}}>
   <div className="member-form">
    <img className="dialog-logo" src={CONFIG.logoUrl} alt={CONFIG.organizer}/>
    <h2>部員モード</h2>
    {passSuccess?<><div className="pass-success" role="status"><strong>✓ 解放成功</strong><p>{passSuccess}</p></div><button type="button" className="primary" onClick={()=>dialogRef.current?.close()}>OK</button></>:<>
    <label htmlFor="member-passphrase" className="field-label">合言葉</label>
    <div className="pass-input-row"><input id="member-passphrase" type={showPass?'text':'password'} autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} value={passphrase} onChange={e=>{setPassphrase(e.target.value);setPassError('')}} aria-invalid={!!passError} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();void submitPassphrase();}}} disabled={checkingPass}/><button type="button" className="subtle pass-toggle" aria-pressed={showPass} onClick={()=>setShowPass(v=>!v)}>{showPass?'非表示':'表示'}</button></div>
    {passError&&<p className="pass-error" role="alert"><strong>解放失敗：</strong>{passError}</p>}
    <button type="button" className="primary" onClick={()=>void submitPassphrase()} disabled={checkingPass||!passphrase.trim()}>{checkingPass?'確認中…':'部員モードを解放'}</button>
    <button type="button" className="subtle" disabled={checkingPass} onClick={()=>dialogRef.current?.close()}>キャンセル</button>
    </>}
   </div>
  </dialog>
 </>;
}
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('design-review')?<DesignReview/>:<App/>);
