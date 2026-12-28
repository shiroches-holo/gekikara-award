export type Theme='recommend'|'spicy';
export type Rank={name:string;comment:string;images:string[]};
export type Crop={zoom:number;x:number;y:number};
export type Draft={theme:Theme;name:string;comment:string;avatar:string;avatarSource:string;avatarCrop:Crop;member:boolean;role:string;showAvatar:boolean;showComments:boolean;showPhotos:boolean;ranks:Rank[]};
export type SavedDraft=Omit<Draft,'ranks'>&{schemaVersion:2;rankingsByTheme:Record<Theme,Rank[]>};
export const emptyRank=():Rank=>({name:'',comment:'',images:[]});
export const emptyRanks=()=>[emptyRank(),emptyRank(),emptyRank()];
export const defaultCrop=():Crop=>({zoom:1,x:0,y:0});
export const blankDraft=():Draft=>({theme:'recommend',name:'',comment:'',avatar:'',avatarSource:'',avatarCrop:defaultCrop(),member:false,role:'部員',showAvatar:true,showComments:true,showPhotos:true,ranks:emptyRanks()});
export function blankSavedDraft():SavedDraft{
 const {ranks,...profile}=blankDraft();
 return {...profile,schemaVersion:2,rankingsByTheme:{recommend:ranks,spicy:emptyRanks()}};
}
const themeOf=(v:unknown):Theme=>v==='spicy'?'spicy':'recommend';
function normalizeRanks(v:unknown):Rank[]{
 if(!Array.isArray(v))return emptyRanks();
 return Array.from({length:3},(_,i)=>{
  const r=v[i];
  return {name:typeof r?.name==='string'?r.name:'',comment:typeof r?.comment==='string'?r.comment:'',images:Array.isArray(r?.images)?r.images.filter((x:unknown):x is string=>typeof x==='string').slice(0,3):[]};
 });
}
export function migrateDraft(value:unknown):SavedDraft|undefined{
 if(!value||typeof value!=='object')return undefined;
 const v=value as Partial<SavedDraft>&{ranks?:unknown};
 if(!v.rankingsByTheme&&!Array.isArray(v.ranks))return undefined;
 const base=blankSavedDraft(),theme=themeOf(v.theme);
 const rankingsByTheme=v.rankingsByTheme?{recommend:normalizeRanks(v.rankingsByTheme.recommend),spicy:normalizeRanks(v.rankingsByTheme.spicy)}:{recommend:emptyRanks(),spicy:emptyRanks()};
 if(!v.rankingsByTheme)rankingsByTheme[theme]=normalizeRanks(v.ranks);
 const avatar=typeof v.avatar==='string'?v.avatar:'';
 const crop=v.avatarCrop;
 const avatarCrop=crop&&Number.isFinite(crop.zoom)&&Number.isFinite(crop.x)&&Number.isFinite(crop.y)?{zoom:Math.max(1,Math.min(4,crop.zoom)),x:crop.x,y:crop.y}:defaultCrop();
 return {...base,theme,name:typeof v.name==='string'?v.name:'',comment:typeof v.comment==='string'?v.comment:'',avatar,avatarSource:typeof v.avatarSource==='string'&&v.avatarSource?v.avatarSource:avatar,avatarCrop,member:v.member===true,role:typeof v.role==='string'?v.role:base.role,showAvatar:v.showAvatar!==false,showComments:v.showComments!==false,showPhotos:v.showPhotos!==false,rankingsByTheme};
}
export function activeDraft(s:SavedDraft):Draft{
 const {schemaVersion,rankingsByTheme,...profile}=s;
 return {...profile,ranks:rankingsByTheme[s.theme]};
}
export function updateDraft(s:SavedDraft,patch:Partial<Draft>):SavedDraft{
 const {ranks,...profile}=patch;
 const theme=profile.theme??s.theme;
 return {...s,...profile,theme,rankingsByTheme:ranks?{...s.rankingsByTheme,[theme]:ranks}:s.rankingsByTheme};
}
export function updateRanks(s:SavedDraft,theme:Theme,fn:(ranks:Rank[])=>Rank[]):SavedDraft{
 return {...s,rankingsByTheme:{...s.rankingsByTheme,[theme]:fn(s.rankingsByTheme[theme])}};
}
