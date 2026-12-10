import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, identity, rank } from '../core';

const txLoc = /天玄剑宗|无垠雪山|万剑坪|问剑崖|天玄殿/;
const zjzLoc = /天玄剑宗|无垠雪山|葬剑冢/;
const ctljLoc = /承天岳|承天论剑台|天玄剑宗/;
const bsslLoc = /不死沙陵|拜日金都|无尽沙海|流沙星海/;
const ynzLoc = /无垠雪山|玉女宗|羲皇古朝/;
const bhtLoc = /柔风海湾|圣火塔|拜火坛|西冥渊|沉日古城/;
const qnmLoc = /昆仑神墟|三青鸟亭|青鸟门|玉山神柱|昆吾石塬|石龙暗河/;
const wftLoc = /菩提雪山|菩提禅宗|万佛舍利塔|楼兰旧地|镜花蜃楼/;

const isTianxuan = (ctx: { data: any }) => identity(ctx).includes('天玄剑宗') || identity(ctx).includes('天玄');

export const txjzWjPlot: PlotDefinition = {
  name: '天玄问剑照初心',
  entry: '[事件]西域-天玄问剑照初心',
  order: 500,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, txLoc),
  chapters: [
    chapter('第一幕', '炼气期天玄剑宗弟子，天玄剑宗／无垠雪山范围', ctx => rank(ctx) === 1 && isTianxuan(ctx) && hasLoc(ctx, txLoc)),
    chapter('第二幕', '筑基及以上天玄剑宗成员，天玄剑宗／无垠雪山范围', ctx => rank(ctx) >= 2 && isTianxuan(ctx) && hasLoc(ctx, txLoc)),
    chapter('第三幕', '金丹及以上天玄剑宗成员，天玄剑宗／葬剑冢范围', ctx => rank(ctx) >= 3 && isTianxuan(ctx) && hasLoc(ctx, /天玄剑宗|无垠雪山|问剑崖|葬剑冢/)),
  ],
};

export const xyZjzPlot: PlotDefinition = {
  name: '葬剑残歌问旧锋',
  entry: '[事件]西域-葬剑残歌问旧锋',
  order: 501,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, zjzLoc),
  chapters: [
    chapter('第一幕', '金丹及以上天玄剑宗成员，天玄剑宗／无垠雪山／葬剑冢', ctx => rank(ctx) >= 3 && isTianxuan(ctx) && hasLoc(ctx, zjzLoc)),
    chapter('第二幕', '元婴及以上天玄剑宗成员，天玄剑宗／无垠雪山／葬剑冢', ctx => rank(ctx) >= 4 && isTianxuan(ctx) && hasLoc(ctx, zjzLoc)),
  ],
};

export const xyCtljPlot: PlotDefinition = {
  name: '承天剑台照锋芒',
  entry: '[事件]西域-承天剑台照锋芒',
  order: 502,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, ctljLoc),
  chapters: [chapter('第一幕', '金丹及以上，承天岳／承天论剑台／天玄剑宗', ctx => rank(ctx) >= 3 && hasLoc(ctx, ctljLoc))],
};

export const xyBsslPlot: PlotDefinition = {
  name: '沙陵铜令换班客',
  entry: '[事件]西域-沙陵铜令换班客',
  order: 503,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, bsslLoc),
  chapters: [chapter('第一幕', '金丹及以上，不死沙陵／拜日金都／无尽沙海', ctx => rank(ctx) >= 3 && hasLoc(ctx, bsslLoc))],
};

export const ynzXsPlot: PlotDefinition = {
  name: '玉女寒麓解心霜',
  entry: '[事件]西域-玉女寒麓解心霜',
  order: 504,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, ynzLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，无垠雪山／玉女宗／羲皇古朝', ctx => rank(ctx) >= 3 && hasLoc(ctx, ynzLoc)),
    chapter('第二幕', '元婴及以上，无垠雪山／玉女宗／羲皇古朝', ctx => rank(ctx) >= 4 && hasLoc(ctx, ynzLoc)),
  ],
};

export const bhtSrPlot: PlotDefinition = {
  name: '圣火沉日溯古殿',
  entry: '[事件]西域-圣火沉日溯古殿',
  order: 505,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, bhtLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，柔风海湾／圣火塔／拜火坛／西冥渊／沉日古城', ctx => rank(ctx) >= 4 && hasLoc(ctx, bhtLoc)),
    chapter('第二幕', '化神及以上，柔风海湾／圣火塔／拜火坛／西冥渊／沉日古城', ctx => rank(ctx) >= 5 && hasLoc(ctx, bhtLoc)),
  ],
};

export const qnmYsPlot: PlotDefinition = {
  name: '青鸟玉山问神柱',
  entry: '[事件]西域-青鸟玉山问神柱',
  order: 506,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, qnmLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，昆仑神墟／青鸟门／玉山神柱等大地点', ctx => rank(ctx) >= 4 && hasLoc(ctx, qnmLoc)),
    chapter('第二幕', '化神及以上，昆仑神墟／青鸟门／玉山神柱等大地点', ctx => rank(ctx) >= 5 && hasLoc(ctx, qnmLoc)),
  ],
};

export const xyWftPlot: PlotDefinition = {
  name: '菩提舍利镇蜃楼',
  entry: '[事件]西域-菩提舍利镇蜃楼',
  order: 507,
  world: '凡界',
  regionName: '西域',
  region: ctx => hasLoc(ctx, wftLoc),
  chapters: [chapter('第一幕', '化神及以上，菩提雪山／菩提禅宗／楼兰旧地等大地点', ctx => rank(ctx) >= 5 && hasLoc(ctx, wftLoc))],
};

export const xiyuPlots: PlotDefinition[] = [
  txjzWjPlot,
  xyZjzPlot,
  xyCtljPlot,
  xyBsslPlot,
  ynzXsPlot,
  bhtSrPlot,
  qnmYsPlot,
  xyWftPlot,
];

export const xiyuDaily: DailyDefinition[] = [
  { name: '天玄剑宗日常', entry: '[事件]天玄剑宗-日常' },
  { name: '雪山玉女沙海见闻', entry: '[事件]西域-雪山玉女沙海见闻' },
];
