import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, hasOpening, rank, rankAtLeast, regionOf, world } from '../core';

const bcxzLoc = /北辰学宫|胜天城|中原学府|通济城|天江/;
const zmysLoc = /胜天城|镇魔司|通济城/;
const sydLoc = /试玉殿|中原秘境/;
const qycxLoc = /七曜藏星窟|中原星象古迹|中原古迹/;
const wdxzLoc = /万木悟道古林|问道山|问道仙宗|望仙城/;
const xszLoc = /七曜连峰|璇玑台|星蚀宗|窥天残台/;
const dydLoc = /胜天城|中州沃野|乾元圣朝|大禹故渎|丹朱遗枰/;
const bhzLoc = /雾锁泽林|灵花平畴|沉雾药庐|百花冢/;

export const lwmNwysPlot: PlotDefinition = {
  name: '陨星换心女娲遗石',
  entry: '[事件]开局-萝武门-女娲遗石',
  order: 300,
  world: '凡界',
  authorized: ctx => hasOpening(ctx, 'story-luowu-nuwa'),
  region: ctx => hasOpening(ctx, 'story-luowu-nuwa') && regionOf(ctx).includes('中原') && hasLoc(ctx, /灼华山|萝武门|熔岩窟|万重瀑/),
  completedAliases: ['陨星换心·女娲遗石'],
  chapters: [
    chapter('第一幕', '女娲遗石专属开局授权，凡界中原灼华山／萝武门／熔岩窟'),
    chapter('第二幕', '筑基及以上，萝武门／灼华山／灼华池／熔岩窟，专属开局授权', ctx => rank(ctx) >= 2 && regionOf(ctx).includes('中原') && hasLoc(ctx, /萝武门|灼华山|灼华池|熔岩窟/)),
    chapter('第三幕', '金丹及以上，萝武门／灼华山／擎天殿，专属开局授权', ctx => rank(ctx) >= 3 && regionOf(ctx).includes('中原') && hasLoc(ctx, /萝武门|灼华山|擎天殿/)),
    chapter('第四幕', '化神及以上，萝武门／灼华山或凡界大地点，专属开局授权', ctx => rank(ctx) >= 5 && world(ctx) === '凡界'),
  ],
};

export const lwmSgxqPlot: PlotDefinition = {
  name: '遗镜归宗溯光寻亲',
  entry: '[事件]开局-萝武门-溯光寻亲',
  order: 301,
  world: '凡界',
  regionName: '中原',
  authorized: ctx => hasOpening(ctx, 'story-luowu-mirror'),
  region: ctx => hasOpening(ctx, 'story-luowu-mirror') && hasLoc(ctx, /灼华山|萝武门|擎天殿/),
  completedAliases: ['遗镜归宗·溯光寻亲'],
  chapters: [chapter('第一幕', '溯光寻亲专属开局授权，凡界中原灼华山／萝武门／擎天殿')],
};

export const zyBcxzPlot: PlotDefinition = {
  name: '北辰问学济民生',
  entry: '[事件]中原-北辰问学济民生',
  order: 302,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, /北辰学宫|胜天城|中原学府/),
  chapters: [
    chapter('第一幕', '炼气及以上，北辰学宫／胜天城／中原学府', ctx => rank(ctx) >= 1 && hasLoc(ctx, /北辰学宫|胜天城|中原学府/)),
    chapter('第二幕', '筑基及以上，北辰学宫／通济城／天江／胜天城', ctx => rank(ctx) >= 2 && hasLoc(ctx, bcxzLoc)),
    chapter('第三幕', '金丹及以上，北辰学宫／胜天城', ctx => rank(ctx) >= 3 && hasLoc(ctx, /北辰学宫|胜天城/)),
  ],
};

export const zyZmysPlot: PlotDefinition = {
  name: '镇魔错名寻真凶',
  entry: '[事件]中原-镇魔错名寻真凶',
  order: 303,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, zmysLoc),
  chapters: [chapter('第一幕', '筑基及以上，胜天城／镇魔司／通济城', ctx => rank(ctx) >= 2 && hasLoc(ctx, zmysLoc))],
};

export const zySydPlot: PlotDefinition = {
  name: '试玉照心知所止',
  entry: '[事件]中原-试玉照心知所止',
  order: 304,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, sydLoc),
  chapters: [chapter('第一幕', '筑基及以上，试玉殿／中原秘境', ctx => rank(ctx) >= 2 && hasLoc(ctx, sydLoc))],
};

export const zyQycxPlot: PlotDefinition = {
  name: '七曜古历辨真星',
  entry: '[事件]中原-七曜古历辨真星',
  order: 305,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, qycxLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，七曜藏星窟／中原星象古迹', ctx => rank(ctx) >= 3 && hasLoc(ctx, qycxLoc)),
    chapter('第二幕', '金丹后期或元婴及以上，七曜藏星窟／中原古迹', ctx => rankAtLeast(ctx, 3, true) && hasLoc(ctx, qycxLoc)),
  ],
};

export const wdxzWdPlot: PlotDefinition = {
  name: '问道林下辩古阵',
  entry: '[事件]中原-问道林下辩古阵',
  order: 306,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, wdxzLoc),
  chapters: [
    chapter('第一幕', '筑基及以上，万木悟道古林／问道山／问道仙宗／望仙城', ctx => rank(ctx) >= 2 && hasLoc(ctx, wdxzLoc)),
    chapter('第二幕', '金丹及以上，万木悟道古林／问道山／问道仙宗／望仙城', ctx => rank(ctx) >= 3 && hasLoc(ctx, wdxzLoc)),
  ],
};

export const zyXszPlot: PlotDefinition = {
  name: '窥天残台断星蚀',
  entry: '[事件]中原-窥天残台断星蚀',
  order: 307,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, xszLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，七曜连峰／璇玑台／星蚀宗／窥天残台', ctx => rank(ctx) >= 4 && hasLoc(ctx, xszLoc)),
    chapter('第二幕', '化神及以上，七曜连峰／璇玑台／星蚀宗／窥天残台', ctx => rank(ctx) >= 5 && hasLoc(ctx, xszLoc)),
  ],
};

export const zyDydPlot: PlotDefinition = {
  name: '大禹故渎定皇脉',
  entry: '[事件]中原-大禹故渎定皇脉',
  order: 308,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, dydLoc),
  chapters: [
    chapter('第一幕', '筑基及以上，胜天城／中州沃野／乾元圣朝／大禹故渎／丹朱遗枰', ctx => rank(ctx) >= 2 && hasLoc(ctx, dydLoc)),
    chapter('第二幕', '金丹及以上，胜天城／中州沃野／乾元圣朝／大禹故渎／丹朱遗枰', ctx => rank(ctx) >= 3 && hasLoc(ctx, dydLoc)),
  ],
};

export const zyBhzPlot: PlotDefinition = {
  name: '沉雾百花解痴心',
  entry: '[事件]中原-沉雾百花解痴心',
  order: 309,
  world: '凡界',
  regionName: '中原',
  region: ctx => hasLoc(ctx, bhzLoc),
  chapters: [chapter('第一幕', '金丹及以上，雾锁泽林／灵花平畴／沉雾药庐／百花冢', ctx => rank(ctx) >= 3 && hasLoc(ctx, bhzLoc))],
};

export const zhongyuanPlots: PlotDefinition[] = [
  lwmNwysPlot,
  lwmSgxqPlot,
  zyBcxzPlot,
  zyZmysPlot,
  zySydPlot,
  zyQycxPlot,
  wdxzWdPlot,
  zyXszPlot,
  zyDydPlot,
  zyBhzPlot,
];

export const zhongyuanDaily: DailyDefinition[] = [
  { name: '萝武门日常', entry: '[事件]萝武门-日常' },
  { name: '通济城见闻', entry: '[事件]中原-通济城见闻' },
  { name: '望仙城坊市见闻', entry: '[事件]中原-望仙城坊市见闻' },
];
