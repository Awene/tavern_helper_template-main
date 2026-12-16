import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const bhgpLoc = /百花深林|百卉仙宫|芳津城|芳洲沃野/;
const wtsdLoc = /镜泊烟汀|照汀城|听潮水府|雾汀失渡/;
const lcjyLoc = /芳洲沃野|芳津城|留春旧苑/;
const qhhlLoc = /叠翠千山|分泉岭|四时观|千候回廊/;
const hybqLoc = /白璧山原|璧泉城|衡岳石庭|璧下泉宫/;
const jxdhLoc = /栖霞丹壑|霞陶城|晴酿城|绛霞窑宗|白璧山原|照壁书窟|无声刻窟/;
const zyclLoc = /芳洲沃野|芳津城|织雨坊|养真院|织雨藏楼/;
const mgykLoc = /叠翠千山|素问山|四时观|眠根药窟/;

export const ljLj02Plot: PlotDefinition = {
  name: '百卉古圃护新种',
  entry: '[事件]灵界-灵境大陆-百卉古圃护新种',
  order: 1400,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, bhgpLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，百花深林／百卉仙宫／芳津城／芳洲沃野', ctx => rank(ctx) >= 4 && hasLoc(ctx, bhgpLoc)),
    chapter('第二幕', '化神及以上，百花深林／百卉仙宫／芳津城／芳洲沃野', ctx => rank(ctx) >= 5 && hasLoc(ctx, bhgpLoc)),
  ],
};

export const ljLj03Plot: PlotDefinition = {
  name: '雾汀失渡寻旧灯',
  entry: '[事件]灵界-灵境大陆-雾汀失渡寻旧灯',
  order: 1401,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, wtsdLoc),
  chapters: [chapter('第一幕', '元婴及以上，镜泊烟汀／照汀城／听潮水府／雾汀失渡', ctx => rank(ctx) >= 4 && hasLoc(ctx, wtsdLoc))],
};

export const ljLj04Plot: PlotDefinition = {
  name: '留春旧苑解花执',
  entry: '[事件]灵界-灵境大陆-留春旧苑解花执',
  order: 1402,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, lcjyLoc),
  chapters: [
    chapter('第一幕', '化神及以上，芳洲沃野／芳津城／留春旧苑', ctx => rank(ctx) >= 5 && hasLoc(ctx, lcjyLoc)),
    chapter('第二幕', '返虚及以上，芳洲沃野／芳津城／留春旧苑', ctx => rank(ctx) >= 6 && hasLoc(ctx, lcjyLoc)),
  ],
};

export const ljLj05Plot: PlotDefinition = {
  name: '千候回廊定霜候',
  entry: '[事件]灵界-灵境大陆-千候回廊定霜候',
  order: 1403,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, qhhlLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，叠翠千山／分泉岭／四时观／千候回廊', ctx => rank(ctx) >= 6 && hasLoc(ctx, qhhlLoc)),
    chapter('第二幕', '合体及以上，叠翠千山／分泉岭／四时观／千候回廊', ctx => rank(ctx) >= 7 && hasLoc(ctx, qhhlLoc)),
  ],
};

export const ljLj07Plot: PlotDefinition = {
  name: '衡岳璧泉定地脉',
  entry: '[事件]灵界-灵境大陆-衡岳璧泉定地脉',
  order: 1404,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, hybqLoc),
  chapters: [
    chapter('第一幕', '化神及以上，白璧山原／璧泉城／衡岳石庭／璧下泉宫', ctx => rank(ctx) >= 5 && hasLoc(ctx, hybqLoc)),
    chapter('第二幕', '返虚及以上，白璧山原／璧泉城／衡岳石庭／璧下泉宫', ctx => rank(ctx) >= 6 && hasLoc(ctx, hybqLoc)),
  ],
};

export const ljLj08Plot: PlotDefinition = {
  name: '绛霞地火护新窑',
  entry: '[事件]灵界-灵境大陆-绛霞地火护新窑',
  order: 1405,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, jxdhLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，栖霞丹壑／霞陶城／晴酿城／绛霞窑宗／白璧山原／照壁书窟／无声刻窟', ctx => rank(ctx) >= 4 && hasLoc(ctx, jxdhLoc)),
    chapter('第二幕', '化神及以上，栖霞丹壑／霞陶城／晴酿城／绛霞窑宗／白璧山原／照壁书窟／无声刻窟', ctx => rank(ctx) >= 5 && hasLoc(ctx, jxdhLoc)),
  ],
};

export const ljLj09Plot: PlotDefinition = {
  name: '织雨藏楼寻旧帛',
  entry: '[事件]灵界-灵境大陆-织雨藏楼寻旧帛',
  order: 1406,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, zyclLoc),
  chapters: [chapter('第一幕', '筑基及以上，芳洲沃野／芳津城／织雨坊／养真院／织雨藏楼', ctx => rank(ctx) >= 2 && hasLoc(ctx, zyclLoc))],
};

export const ljLj10Plot: PlotDefinition = {
  name: '眠根药窟采古方',
  entry: '[事件]灵界-灵境大陆-眠根药窟采古方',
  order: 1407,
  world: '灵界',
  regionName: '灵境',
  region: ctx => hasLoc(ctx, mgykLoc),
  chapters: [chapter('第一幕', '化神及以上，叠翠千山／素问山／四时观／眠根药窟', ctx => rank(ctx) >= 5 && hasLoc(ctx, mgykLoc))],
};

export const lingjieLingjingPlots: PlotDefinition[] = [
  ljLj02Plot,
  ljLj03Plot,
  ljLj04Plot,
  ljLj05Plot,
  ljLj07Plot,
  ljLj08Plot,
  ljLj09Plot,
  ljLj10Plot,
];

export const lingjieLingjingDaily: DailyDefinition[] = [
  { name: '芳津城花市见闻', entry: '[事件]灵界-灵境大陆-芳津城花市见闻' },
  { name: '照汀霞陶水窑见闻', entry: '[事件]灵界-灵境大陆-照汀霞陶水窑见闻' },
];
