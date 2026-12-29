import test from 'node:test';
import assert from 'node:assert/strict';
import {graphemes,limitNickname,wrapNickname,profileGeometry} from '../src/profileLayout.ts';
const fan='白ちぇす🌽🧪🌸☃️【TotemoKoyoGasuki】🐏💬🔁💙🐐💌';
test('ファンマーク付き表示名をそのまま保持',()=>{assert.equal(limitNickname(fan),fan);assert.ok(graphemes(fan).includes('☃️'));});
test('50書記素を許容し51個目だけ制限',()=>{const name='👩🏽‍💻'.repeat(50);assert.equal(graphemes(name).length,50);assert.equal(limitNickname(name+'🌽'),name);});
test('書記素を途中で切らず全て折り返す',()=>{const name='☃️👩🏽‍💻🇯🇵'.repeat(16)+'🌽🧪';const lines=wrapNickname(name,17,v=>graphemes(v).length);assert.equal(lines.join(''),name);assert.deepEqual(lines.map(l=>graphemes(l).length),[17,17,16]);});
test('短い名前・長い名前のアイコンは中央、後続欄は重ならない',()=>{for(const avatar of [false,true])for(const n of [1,2,3]){const g=profileGeometry(n,avatar);assert.equal(g.center,g.nameTop+(n-1)*32);assert.ok(g.introTop>=g.nameTop+(n-1)*64+26.5+18);if(avatar)assert.ok(g.introTop>=g.center+56+12);}});
test('日本語50文字・アイコン有無で横幅内に収まる',()=>{for(const x of [150,220]){const w=1120-x-6;const name='激'.repeat(50);const lines=wrapNickname(name,w,v=>graphemes(v).length*53);assert.equal(lines.join(''),name);assert.ok(lines.every(line=>graphemes(line).length*53<=w));assert.ok(lines.length>=2);}});
