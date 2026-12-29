import test from 'node:test';
import assert from 'node:assert/strict';
import {memberEntryAction} from '../src/memberEntry.ts';
test('通常URLでは保存済みモードを変更しない',()=>{
 for(const s of ['', '?foo=1', '?member=0', '?member=true', '?member='])for(const unlocked of [false,true])assert.equal(memberEntryAction(s,unlocked),'none');
});
test('未解放の部員URLは合言葉を要求し直接解放しない',()=>{
 assert.equal(memberEntryAction('?member=1',false),'prompt');
 assert.equal(memberEntryAction('?foo=bar&member=1',false),'prompt');
});
test('解放済みの部員URLは再入力不要',()=>{
 assert.equal(memberEntryAction('?member=1',true),'activate');
});
