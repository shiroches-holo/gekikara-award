import test from 'node:test';
import assert from 'node:assert/strict';
import {blankSavedDraft,activeDraft,migrateDraft,updateDraft,updateRanks} from '../src/draft.ts';
import {clampCrop,cropGeometry,zoomCrop} from '../src/crop.ts';
const ranks=[{name:'旧データ',comment:'コメント',images:['data:image/png;base64,abc']},{name:'',comment:'',images:[]},{name:'',comment:'',images:[]}];
for(const theme of ['recommend','spicy']){
 test('旧版の移行 '+theme,()=>{
  const current=migrateDraft({theme,name:'キョウ',comment:'ひとこと',role:'部長',member:true,avatar:'avatar',ranks});
  assert.deepEqual(current.rankingsByTheme[theme],ranks);
  const other=theme==='recommend'?'spicy':'recommend';
  assert.equal(current.rankingsByTheme[other][0].name,'');
  assert.equal(current.avatarSource,'avatar');
  assert.equal(current.name,'キョウ');
  assert.equal(current.comment,'ひとこと');
  assert.equal(current.role,'部長');
  assert.deepEqual(migrateDraft(current),current);
 });
}
test('部門別のランキングを保持、プロフィールは共通',()=>{
 let s=blankSavedDraft();
 s=updateDraft(s,{name:'共通',comment:'共通コメント',ranks});
 s=updateDraft(s,{theme:'spicy'});
 assert.equal(activeDraft(s).ranks[0].name,'');
 s=updateRanks(s,'spicy',r=>r.map((x,i)=>i===0?{...x,name:'激辛',images:['a','b']}:x));
 s=updateDraft(s,{theme:'recommend',name:'更新'});
 assert.equal(activeDraft(s).ranks[0].name,'旧データ');
 s=updateDraft(s,{theme:'spicy'});
 assert.equal(activeDraft(s).ranks[0].name,'激辛');
 assert.deepEqual(activeDraft(s).ranks[0].images,['a','b']);
 assert.equal(s.name,'更新');
 assert.equal(s.comment,'共通コメント');
});
test('非表示設定や元画像は移行後も保持',()=>{
 const s=migrateDraft({theme:'recommend',ranks,showAvatar:false,showComments:false,showPhotos:false,showOrganizer:false,avatar:'image'});
 assert.equal(s.showAvatar,false);assert.equal(s.showComments,false);assert.equal(s.showPhotos,false);assert.equal("showOrganizer" in s,false);
 assert.equal(s.avatarSource,'image');
});
test('クロップ画像は空白が生じない',()=>{
 for(const [w,h] of [[300,100],[100,300],[100,100]]){
  const crop=clampCrop(w,h,{zoom:3,x:999,y:-999}),g=cropGeometry(w,h,crop);
  assert.ok(Math.abs(crop.x)<=(g.width-1)/2+1e-9);
  assert.ok(Math.abs(crop.y)<=(g.height-1)/2+1e-9);
  const z=zoomCrop(w,h,crop,1);
  assert.equal(z.zoom,1);
  assert.ok(Math.abs(z.x)<=(cropGeometry(w,h,z).width-1)/2+1e-9);
 }
});
