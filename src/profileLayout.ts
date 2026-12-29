// A name limit is counted in visible characters, not UTF-16 code units.
// Intl.Segmenter implements Unicode grapheme boundaries; fallback keeps common
// emoji, combining marks, modifiers and flags together on older browsers.
export const MAX_NICKNAME=50;
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
export function graphemes(value:string):string[]{
 if(segmenter)return Array.from(segmenter.segment(value),part=>part.segment);
 const result:string[]=[];
 for(const ch of value){
  const last=result[result.length-1]||'';
  if(last&&(/^[\p{Mark}\p{Emoji_Modifier}\u200d\u{e0020}-\u{e007f}]$/u.test(ch)||last.endsWith('\u200d')||
    (/^\p{Regional_Indicator}$/u.test(ch)&&/^\p{Regional_Indicator}$/u.test(last))))result[result.length-1]+=ch;
  else result.push(ch);
 }
 return result;
}
export const limitNickname=(value:string)=>graphemes(value).slice(0,MAX_NICKNAME).join('');
export function wrapNickname(value:string,width:number,measure:(value:string)=>number):string[]{
 const lines:string[]=[];let line='';
 for(const part of graphemes(value)){
  if(line&&measure(line+part)>width){lines.push(line);line=part;}else line+=part;
 }
 if(line)lines.push(line);
 return lines;
}
export function profileGeometry(lineCount:number,avatar:boolean){
 const lineHeight=64,size=53;
 const nameHeight=lineCount?size+(lineCount-1)*lineHeight:0;
 const rowHeight=Math.max(avatar?112:0,nameHeight);
 const center=7+rowHeight/2;
 const nameTop=center-(Math.max(0,lineCount-1))*lineHeight/2;
 const introTop=Math.max(avatar?142:106,Math.ceil(7+rowHeight+18));
 return {center,nameTop,introTop};
}
