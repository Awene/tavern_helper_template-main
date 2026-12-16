import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const byqzLoc = /柱环城|白垣台原|明辩学宫|银誓议庭|天冠城/;
const zghlLoc = /天冠圣山|天冠城|十二柱祖庭|柱根回廊/;
const bmzgLoc = /月桂谕谷|月桂城|静梦林|月桂医谕院|百梦诊宫/;
const zmzcLoc = /赤陶火岭|赤陶城|赤陶百工宗|自名铸城/;
const ydhmLoc = /白垣台原|琴浪内海|千帆城|逐风城|银盾战庭|回潮迷宫/;
const jybjLoc = /白垣台原|柱环城|赤陶城|九艺诗院/;
const rxktLoc = /天冠圣山|穗冠城|丰穗田邦|融雪空庭/;
const wzstLoc = /白垣台原|柱环城|无主誓庭/;

export const ljSy02Plot: PlotDefinition = {
  name: '白垣七柱辩真誓',
  entry: '[事件]灵界-圣银大陆-白垣七柱辩真誓',
  order: 1200,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, byqzLoc),
  chapters: [
    chapter('第一幕', '化神及以上，柱环城／白垣台原／明辩学宫／银誓议庭／天冠城', ctx => rank(ctx) >= 5 && hasLoc(ctx, byqzLoc)),
    chapter('第二幕', '返虚及以上，柱环城／白垣台原／明辩学宫／银誓议庭／天冠城', ctx => rank(ctx) >= 6 && hasLoc(ctx, byqzLoc)),
  ],
};

export const ljSy03Plot: PlotDefinition = {
  name: '柱根回廊探誓源',
  entry: '[事件]灵界-圣银大陆-柱根回廊探誓源',
  order: 1201,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, zghlLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，天冠圣山／天冠城／十二柱祖庭／柱根回廊', ctx => rank(ctx) >= 6 && hasLoc(ctx, zghlLoc)),
    chapter('第二幕', '合体及以上，天冠圣山／天冠城／十二柱祖庭／柱根回廊', ctx => rank(ctx) >= 7 && hasLoc(ctx, zghlLoc)),
  ],
};

export const ljSy04Plot: PlotDefinition = {
  name: '百梦诊宫解同梦',
  entry: '[事件]灵界-圣银大陆-百梦诊宫解同梦',
  order: 1202,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, bmzgLoc),
  chapters: [chapter('第一幕', '化神及以上，月桂谕谷／月桂城／静梦林／月桂医谕院／百梦诊宫', ctx => rank(ctx) >= 5 && hasLoc(ctx, bmzgLoc))],
};

export const ljSy05Plot: PlotDefinition = {
  name: '自名铸城定器魂',
  entry: '[事件]灵界-圣银大陆-自名铸城定器魂',
  order: 1203,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, zmzcLoc),
  chapters: [chapter('第一幕', '返虚及以上，赤陶火岭／赤陶城／赤陶百工宗／自名铸城', ctx => rank(ctx) >= 6 && hasLoc(ctx, zmzcLoc))],
};

export const ljSy07Plot: PlotDefinition = {
  name: '银盾海门镇风涛',
  entry: '[事件]灵界-圣银大陆-银盾海门镇风涛',
  order: 1204,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, ydhmLoc),
  chapters: [
    chapter('第一幕', '化神及以上，白垣台原／琴浪内海／千帆城／逐风城／银盾战庭／回潮迷宫', ctx => rank(ctx) >= 5 && hasLoc(ctx, ydhmLoc)),
    chapter('第二幕', '返虚及以上，白垣台原／琴浪内海／千帆城／逐风城／银盾战庭／回潮迷宫', ctx => rank(ctx) >= 6 && hasLoc(ctx, ydhmLoc)),
  ],
};

export const ljSy08Plot: PlotDefinition = {
  name: '九艺百阶辨真声',
  entry: '[事件]灵界-圣银大陆-九艺百阶辨真声',
  order: 1205,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, jybjLoc),
  chapters: [chapter('第一幕', '化神及以上，白垣台原／柱环城／赤陶城／九艺诗院', ctx => rank(ctx) >= 5 && hasLoc(ctx, jybjLoc))],
};

export const ljSy09Plot: PlotDefinition = {
  name: '融雪空庭定水契',
  entry: '[事件]灵界-圣银大陆-融雪空庭定水契',
  order: 1206,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, rxktLoc),
  chapters: [
    chapter('第一幕', '化神及以上，天冠圣山／穗冠城／丰穗田邦／融雪空庭', ctx => rank(ctx) >= 5 && hasLoc(ctx, rxktLoc)),
    chapter('第二幕', '返虚及以上，天冠圣山／穗冠城／丰穗田邦／融雪空庭', ctx => rank(ctx) >= 6 && hasLoc(ctx, rxktLoc)),
  ],
};

export const ljSy10Plot: PlotDefinition = {
  name: '无主誓庭立新衡',
  entry: '[事件]灵界-圣银大陆-无主誓庭立新衡',
  order: 1207,
  world: '灵界',
  regionName: '圣银',
  region: ctx => hasLoc(ctx, wzstLoc),
  chapters: [chapter('第一幕', '合体及以上，白垣台原／柱环城／无主誓庭', ctx => rank(ctx) >= 7 && hasLoc(ctx, wzstLoc))],
};

export const lingjieShengyinPlots: PlotDefinition[] = [
  ljSy02Plot,
  ljSy03Plot,
  ljSy04Plot,
  ljSy05Plot,
  ljSy07Plot,
  ljSy08Plot,
  ljSy09Plot,
  ljSy10Plot,
];

export const lingjieShengyinDaily: DailyDefinition[] = [
  { name: '柱环城白石见闻', entry: '[事件]灵界-圣银大陆-柱环城白石见闻' },
  { name: '月桂赤陶市井见闻', entry: '[事件]灵界-圣银大陆-月桂赤陶市井见闻' },
];
