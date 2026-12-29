import React,{useEffect,useRef} from 'react';
import {CONFIG,roleLabel,demoDraft} from './config';
import {drawRoleBadge} from './awardDecor';
import {renderAward} from './render';
type Role=(typeof CONFIG.roles)[number];
function Badge({role,outline}:{role:Role;outline:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=ref.current?.getContext('2d');if(!c)return;c.clearRect(0,0,300,130);drawRoleBadge(c,10,10,280,110,role.color,CONFIG.organizer,role.name,outline);},[role,outline]);
 return <canvas width={300} height={130} ref={ref} aria-label={roleLabel(role.name)+(outline?'（細い縁取りあり）':'（縁取りなし）')} style={{display:'block',width:'100%',maxWidth:300,height:'auto',margin:'0 auto'}}/>;
}
export function DesignReview(){
 const preview=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let cancelled=false;void renderAward({...demoDraft(),member:true,role:'円卓'}).then(art=>{const node=preview.current;if(cancelled||!node)return;node.width=art.width;node.height=art.height;node.getContext('2d')?.drawImage(art,0,0);});return()=>{cancelled=true};},[]);
 return <main style={{maxWidth:1100,margin:'0 auto',padding:'24px 16px 40px'}}>
 <a href={location.pathname} style={{color:'#f0d49c'}}>アプリに戻る</a>
 <h1 style={{fontSize:'clamp(23px,4vw,34px)',margin:'20px 0 10px'}}>役職バッジ・リボン比較</h1>
 <p style={{color:'#d7c4af',lineHeight:1.6}}>実際の出力PNGと同じCanvas描画。役職ごとに文字色を変え、細い縁取りの有無を比較します。</p>
 <section style={{background:'#190d09',border:'1px solid #67462c',borderRadius:14,padding:'12px 10px',margin:'20px 0'}}>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,textAlign:'center',fontWeight:700,fontSize:'clamp(13px,2.5vw,18px)'}}><div>縁取りなし</div><div style={{color:'#f4d99c'}}>細い縁取りあり（試案）</div></div>
 {CONFIG.roles.filter(role=>role.name!=='表示なし').map(role=><div key={role.name} style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,alignItems:'center',borderTop:'1px solid #3e271c',padding:'4px 0'}}>
 <Badge role={role} outline={false}/><Badge role={role} outline={true}/>
 </div>)}
 </section>
 <h2>修正後の出力イメージ</h2>
 <p style={{color:'#d7c4af'}}>二段バッジをヘッダーロゴ右下に配置し、リボンの位置はrc.8と同じです。</p>
 <canvas ref={preview} width={1200} height={1660} aria-label="円卓の出力画像全体" style={{display:'block',width:'100%',maxWidth:680,height:'auto',margin:'12px auto'}}/>
 </main>;
}
