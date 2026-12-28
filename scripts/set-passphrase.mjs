import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline/promises';
const rl=createInterface({input:process.stdin,output:process.stdout});
try{
 const phrase=(await rl.question('新しい合言葉: ')).trim().normalize('NFC');
 if(!phrase){console.error('空の合言葉は設定できません。');process.exitCode=1;}
 else {
  const hash=createHash('sha256').update(phrase,'utf8').digest('hex');
  const file=new URL('../src/config.ts',import.meta.url);
  const source=readFileSync(file,'utf8');
  const updated=source.replace(/memberPassphraseHash: '[a-f0-9]{64}'/,"memberPassphraseHash: '"+hash+"'");
  if(updated===source&&!source.includes("memberPassphraseHash: '"+hash+"'"))throw Error('ハッシュ設定が見つかりません');
  writeFileSync(file,updated);
  console.log('ハッシュを更新しました。npm run build を実行してください。');
 }
}finally{rl.close()}
