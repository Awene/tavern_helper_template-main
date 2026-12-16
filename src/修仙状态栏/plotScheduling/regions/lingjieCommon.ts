import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const xhfzLoc = /天槎港|千帆城|照汀城|泊霞港|潮生港|双阙港|潮根埠|虚海航路/;
const fsclLoc = /曜京|飞升者客院|天槎港|柱环城|泊霞港|照汀城|潮生港|双阙港|承都/;
const wzqsLoc = /曜京|玲珑城|柱环城|千帆城|芳津城|照汀城|绮罗城|会川城|幽灯城|双阙港|承都|陶都/;
const gyjbLoc = /长风牧野|风籁城|苍角牧原|逐风城|百里驿道|叠翠千山|青篁驿|长晴丘陵|百香驿|赤砾长原|冷灯驿|大风原|七井古道|悬铃驿|千流环廊|环枢城/;
const xystLoc = /长风牧野|青岚山域|苍角牧原|叠翠千山|长晴丘陵|赤砾长原|大风原|七井古道|青嶂雨林|青绡林海/;

export const ljTy01Plot: PlotDefinition = {
  name: '虚海飞舟护星航',
  entry: '[事件]灵界-通用-虚海飞舟护星航',
  order: 1800,
  world: '灵界',
  region: ctx => hasLoc(ctx, xhfzLoc),
  chapters: [
    chapter('第一幕', '化神及以上，灵界港埠（天槎港／千帆城／照汀城／泊霞港／潮生港／双阙港／潮根埠）或虚海航路', ctx => rank(ctx) >= 5 && hasLoc(ctx, xhfzLoc)),
  ],
};

export const ljTy02Plot: PlotDefinition = {
  name: '飞升初落寻旧籍',
  entry: '[事件]灵界-通用-飞升初落寻旧籍',
  order: 1801,
  world: '灵界',
  region: ctx => hasLoc(ctx, fsclLoc),
  chapters: [
    chapter('第一幕', '化神及以上，灵界列明城港（曜京／飞升者客院／天槎港／柱环城／泊霞港／照汀城／潮生港／双阙港／承都）', ctx => rank(ctx) >= 5 && hasLoc(ctx, fsclLoc)),
  ],
};

export const ljTy03Plot: PlotDefinition = {
  name: '万族奇市辨残宝',
  entry: '[事件]灵界-通用-万族奇市辨残宝',
  order: 1802,
  world: '灵界',
  region: ctx => hasLoc(ctx, wzqsLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，灵界列明大城（曜京／玲珑城／柱环城／千帆城／芳津城／照汀城／绮罗城／会川城／幽灯城／双阙港／承都／陶都）', ctx => rank(ctx) >= 4 && hasLoc(ctx, wzqsLoc)),
    chapter('第二幕', '化神及以上，灵界列明大城（曜京／玲珑城／柱环城／千帆城／芳津城／照汀城／绮罗城／会川城／幽灯城／双阙港／承都／陶都）', ctx => rank(ctx) >= 5 && hasLoc(ctx, wzqsLoc)),
  ],
};

export const ljTy04Plot: PlotDefinition = {
  name: '古驿界碑溯遗盟',
  entry: '[事件]灵界-通用-古驿界碑溯遗盟',
  order: 1803,
  world: '灵界',
  region: ctx => hasLoc(ctx, gyjbLoc),
  chapters: [
    chapter('第一幕', '化神及以上，灵界列明驿路或据点（长风牧野／风籁城／苍角牧原／逐风城／百里驿道／叠翠千山／青篁驿／长晴丘陵／百香驿／赤砾长原／冷灯驿／大风原／七井古道／悬铃驿／千流环廊／环枢城）', ctx => rank(ctx) >= 5 && hasLoc(ctx, gyjbLoc)),
    chapter('第二幕', '返虚及以上，灵界列明驿路或据点（长风牧野／风籁城／苍角牧原／逐风城／百里驿道／叠翠千山／青篁驿／长晴丘陵／百香驿／赤砾长原／冷灯驿／大风原／七井古道／悬铃驿／千流环廊／环枢城）', ctx => rank(ctx) >= 6 && hasLoc(ctx, gyjbLoc)),
  ],
};

export const ljTy05Plot: PlotDefinition = {
  name: '星野失途护商队',
  entry: '[事件]灵界-通用-星野失途护商队',
  order: 1804,
  world: '灵界',
  region: ctx => hasLoc(ctx, xystLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，灵界列明野道林海（长风牧野／青岚山域／苍角牧原／叠翠千山／长晴丘陵／赤砾长原／大风原／七井古道／青嶂雨林／青绡林海）', ctx => rank(ctx) >= 4 && hasLoc(ctx, xystLoc)),
  ],
};

export const lingjieCommonPlots: PlotDefinition[] = [
  ljTy01Plot,
  ljTy02Plot,
  ljTy03Plot,
  ljTy04Plot,
  ljTy05Plot,
];

export const lingjieCommonDaily: DailyDefinition[] = [];
