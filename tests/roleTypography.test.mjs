import test from 'node:test';
import assert from 'node:assert/strict';
import {roleGlyphLayout} from '../src/roleTypography.ts';
const measure=s=>Array.from(s).length*40;
test('2文字は広め、3文字は控えめ、長い役職は通常の字間',()=>{
 for(const role of ['部長','円卓','幹部','部員'])assert.deepEqual(roleGlyphLayout(role,40,248,measure).map(g=>g.x),[-36,36]);
 for(const role of ['副部長','四天王'])assert.deepEqual(roleGlyphLayout(role,40,248,measure).map(g=>g.x),[-54,0,54]);
 for(const role of ['四天王筆頭','四天王最弱'])assert.deepEqual(roleGlyphLayout(role,40,248,measure),[{text:role,x:0}]);
});
test('文字の幅が異なっても中央揃え、狭い枠では字間を制限',()=>{
 const glyphs=roleGlyphLayout('部長',40,100,s=>s==='部'?42:38);
 assert.equal(glyphs[0].x-21,-50);
 assert.equal(glyphs[1].x+19,50);
});
