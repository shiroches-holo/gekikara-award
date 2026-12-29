// Keep short rank titles optically balanced without stretching full-length titles.
export function roleGlyphLayout(role:string,size:number,availableWidth:number,measure:(s:string)=>number){
 const chars=Array.from(role);
 if(chars.length!==2 && chars.length!==3)return [{text:role,x:0}];
 const widths=chars.map(measure);
 const sum=widths.reduce((a,b)=>a+b,0);
 const gap=Math.max(0,Math.min(size*(chars.length===2?.8:.35),(availableWidth-sum)/(chars.length-1)));
 if(gap===0)return [{text:role,x:0}];
 let left=-(sum+gap*(chars.length-1))/2;
 return chars.map((text,i)=>{
  const x=left+widths[i]/2;
  left+=widths[i]+gap;
  return {text,x};
 });
}
