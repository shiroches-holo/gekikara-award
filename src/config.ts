import {blankDraft,type Draft,type Theme} from './draft';
export {blankDraft,emptyRank,blankSavedDraft,activeDraft,migrateDraft,updateDraft,updateRanks,defaultCrop,type Draft,type Theme,type Rank,type SavedDraft,type Crop} from './draft';
import clubLogo from './assets/gekikara-sukonbu.png?inline';
import awardBackground from './assets/award-fire-frame.png?inline';
export const CONFIG = {
  year: 2026,
  title: '激辛アワード',
  organizer: '激辛すこん部',
  since: '2024.7.5',
  // GitHub Pages公開後に必要なら指定。空なら公開ページのURLを自動使用。
  publicUrl: '',
  themes: {recommend:'今年の推し辛 TOP3', spicy:'今年の激辛 TOP3'},
  themeNames: {recommend:'推し辛', spicy:'激辛'},
  themeDescriptions: {recommend:'今年食べて、みんなにオススメしたい辛いもの TOP3', spicy:'今年食べた中で、特に辛かったもの TOP3'},
  roles: [
    {name:'部長', color:'#8b4bb4'}, {name:'副部長',color:'#287db9'},
    {name:'四天王筆頭',color:'#ce292f'}, {name:'四天王最弱',color:'#d85c91'},
    {name:'四天王',color:'#cf367b'}, {name:'円卓',color:'#c9c32b'},
    {name:'幹部',color:'#b56b35'}, {name:'部員',color:'#ffffff'}, {name:'表示なし',color:'#777777'},
  ],
  // 元画像は改変せず、正方形のエンブレム部分のみ表示時に切り出す。
  logoUrl: clubLogo,
  awardBackgroundUrl: awardBackground,
  emblemCrop: { x: 0, y: 0, width: 440, height: 457 },
  version: '1.0.1',
  memberHoldMs: 1000,
  // 共有用の合言葉は平文で保存しない。これは認証ではなく表示モードの解放用。
  memberPassphraseHash: 'b373ed71c70a98024ede8af3958e84222518f3a7f6518c699715c21fc8377c72',
} as const;
export const roleLabel=(name:string)=>name==='表示なし'?name:CONFIG.organizer+' '+name;
export const demoDraft=(theme:Theme='recommend'):Draft=>({...blankDraft(),theme,name:'激辛好き',comment:'今年もたくさんの辛いものに出会えました！\nみんなのおすすめも楽しみにしています。',ranks:[{name:'CoCo壱番屋 20辛',comment:'辛さと旨味のバランスが最高！',images:[]},{name:'蒙古タンメン中本 北極',comment:'辛いのにコクがあって、また食べたくなる。',images:[]},{name:'LEE 辛さ×30倍',comment:'スパイスの香りと刺激がたまらない！',images:[]}]});
export function postText(d:Draft){return `🌶️ ${CONFIG.title}${CONFIG.year} 🌶️\n${CONFIG.themes[d.theme]}をまとめました！\nみんなも自分だけの激辛アワードを作ってみよう！`;}
export const tags=(member:boolean)=>[`${CONFIG.title}${CONFIG.year}`,CONFIG.organizer,...(member?['すこん部']:[])];
export const shareUrl=()=>CONFIG.publicUrl||((location.protocol==='https:'||location.protocol==='http:')&&!['localhost','127.0.0.1'].includes(location.hostname)?location.origin+location.pathname:'');
