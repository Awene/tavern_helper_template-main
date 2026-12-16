import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const czqlLoc = /珠阙城|明珠珊庭|澄珠宫|环枢城|千流环廊/;
const zxtcLoc = /明珠珊庭|珠阙城|珠匣潮藏/;
const hblxLoc = /赤烟海脊|赤炉埠|赤炉山|黑玻璃旧炉心/;
const wyshLoc = /生海之庭|栖泉集|听泉院|无源生海庭/;
const zyydLoc = /幽灯城|幽灯渊国|照渊书宫/;
const qxhdLoc = /青绡林海|绡根城|寒镜长暖谷|暖镜城|青绡苑|寒灯台|青绡沉织院/;
const cwssLoc = /初生海床|温苗城|育海谷|层纹始生庭/;
const ctsqLoc = /双阙港|海门港盟|垂天阁|环枢城/;

export const ljCm02Plot: PlotDefinition = {
  name: '澄珠清流护珊庭',
  entry: '[事件]灵界-沧溟大陆-澄珠清流护珊庭',
  order: 1300,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, czqlLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，珠阙城／明珠珊庭／澄珠宫／环枢城／千流环廊', ctx => rank(ctx) >= 3 && hasLoc(ctx, czqlLoc)),
    chapter('第二幕', '化神及以上，珠阙城／明珠珊庭／澄珠宫／环枢城／千流环廊', ctx => rank(ctx) >= 5 && hasLoc(ctx, czqlLoc)),
  ],
};

export const ljCm03Plot: PlotDefinition = {
  name: '珠匣潮藏辨旧契',
  entry: '[事件]灵界-沧溟大陆-珠匣潮藏辨旧契',
  order: 1301,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, zxtcLoc),
  chapters: [chapter('第一幕', '金丹及以上，明珠珊庭／珠阙城／珠匣潮藏', ctx => rank(ctx) >= 3 && hasLoc(ctx, zxtcLoc))],
};

export const ljCm04Plot: PlotDefinition = {
  name: '黑玻璃旧炉心镇火',
  entry: '[事件]灵界-沧溟大陆-黑玻璃旧炉心镇火',
  order: 1302,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, hblxLoc),
  chapters: [chapter('第一幕', '元婴及以上，赤烟海脊／赤炉埠／赤炉山／黑玻璃旧炉心', ctx => rank(ctx) >= 4 && hasLoc(ctx, hblxLoc))],
};

export const ljCm05Plot: PlotDefinition = {
  name: '无源生海庭溯源',
  entry: '[事件]灵界-沧溟大陆-无源生海庭溯源',
  order: 1303,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, wyshLoc),
  chapters: [
    chapter('第一幕', '化神及以上，生海之庭／栖泉集／听泉院／无源生海庭', ctx => rank(ctx) >= 5 && hasLoc(ctx, wyshLoc)),
    chapter('第二幕', '返虚及以上，生海之庭／栖泉集／听泉院／无源生海庭', ctx => rank(ctx) >= 6 && hasLoc(ctx, wyshLoc)),
  ],
};

export const ljCm07Plot: PlotDefinition = {
  name: '照渊幽灯辩古史',
  entry: '[事件]灵界-沧溟大陆-照渊幽灯辩古史',
  order: 1304,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, zyydLoc),
  chapters: [
    chapter('第一幕', '化神及以上，幽灯城／幽灯渊国／照渊书宫', ctx => rank(ctx) >= 5 && hasLoc(ctx, zyydLoc)),
    chapter('第二幕', '返虚及以上，幽灯城／幽灯渊国／照渊书宫', ctx => rank(ctx) >= 6 && hasLoc(ctx, zyydLoc)),
  ],
};

export const ljCm08Plot: PlotDefinition = {
  name: '青绡寒灯护暖渠',
  entry: '[事件]灵界-沧溟大陆-青绡寒灯护暖渠',
  order: 1305,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, qxhdLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，青绡林海／绡根城／寒镜长暖谷／暖镜城／青绡苑／寒灯台／青绡沉织院', ctx => rank(ctx) >= 3 && hasLoc(ctx, qxhdLoc)),
    chapter('第二幕', '元婴及以上，青绡林海／绡根城／寒镜长暖谷／暖镜城／青绡苑／寒灯台／青绡沉织院', ctx => rank(ctx) >= 4 && hasLoc(ctx, qxhdLoc)),
  ],
};

export const ljCm09Plot: PlotDefinition = {
  name: '层纹始生护古床',
  entry: '[事件]灵界-沧溟大陆-层纹始生护古床',
  order: 1306,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, cwssLoc),
  chapters: [
    chapter('第一幕', '化神及以上，初生海床／温苗城／育海谷／层纹始生庭', ctx => rank(ctx) >= 5 && hasLoc(ctx, cwssLoc)),
    chapter('第二幕', '返虚及以上，初生海床／温苗城／育海谷／层纹始生庭', ctx => rank(ctx) >= 6 && hasLoc(ctx, cwssLoc)),
  ],
};

export const ljCm10Plot: PlotDefinition = {
  name: '垂天双阙定海约',
  entry: '[事件]灵界-沧溟大陆-垂天双阙定海约',
  order: 1307,
  world: '灵界',
  regionName: '沧溟',
  region: ctx => hasLoc(ctx, ctsqLoc),
  chapters: [chapter('第一幕', '返虚及以上，双阙港／海门港盟／垂天阁／环枢城', ctx => rank(ctx) >= 6 && hasLoc(ctx, ctsqLoc))],
};

export const lingjieCangmingPlots: PlotDefinition[] = [
  ljCm02Plot,
  ljCm03Plot,
  ljCm04Plot,
  ljCm05Plot,
  ljCm07Plot,
  ljCm08Plot,
  ljCm09Plot,
  ljCm10Plot,
];

export const lingjieCangmingDaily: DailyDefinition[] = [
  { name: '珠阙城珊市见闻', entry: '[事件]灵界-沧溟大陆-珠阙城珊市见闻' },
  { name: '环枢幽灯潜市见闻', entry: '[事件]灵界-沧溟大陆-环枢幽灯潜市见闻' },
];
