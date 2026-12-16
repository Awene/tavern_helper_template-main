import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const yhglLoc = /遗火小庐|折翼天阶|千炉匠坊/;
const zxysLoc = /藏息医舍|悬湖半镜|断根夜林/;
const jmhgLoc = /借面行馆|余灯长街|空壳卫城/;
const mhxhLoc = /归名碑屿|归帆残埠|无声议庭|末航观测台|穿界伤口/;
const nyjsLoc = /殒落大陆|陨落大陆|逆雨钟楼|缄声书窟|回纹学宫|遗火小庐|藏息医舍/;
const sycyLoc = /殒落大陆|陨落大陆|噬影城垣|灰穗梯田|裂髓矿脊|温泉孤庭|藏息医舍/;

const yunluoRegionNames = ['殒落', '陨落'] as const;

export const ljYl02Plot: PlotDefinition = {
  name: '遗火孤庐寻旧城',
  entry: '[事件]灵界-殒落大陆-遗火孤庐寻旧城',
  order: 1700,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, yhglLoc),
  chapters: [
    chapter('第一幕', '化神及以上，遗火小庐／折翼天阶／千炉匠坊', ctx => rank(ctx) >= 5 && hasLoc(ctx, yhglLoc)),
    chapter('第二幕', '返虚及以上，遗火小庐／折翼天阶／千炉匠坊', ctx => rank(ctx) >= 6 && hasLoc(ctx, yhglLoc)),
  ],
};

export const ljYl03Plot: PlotDefinition = {
  name: '藏息医舍辨残侵',
  entry: '[事件]灵界-殒落大陆-藏息医舍辨残侵',
  order: 1701,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, zxysLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，藏息医舍／悬湖半镜／断根夜林', ctx => rank(ctx) >= 6 && hasLoc(ctx, zxysLoc)),
    chapter('第二幕', '返虚及以上，藏息医舍／悬湖半镜／断根夜林', ctx => rank(ctx) >= 6 && hasLoc(ctx, zxysLoc)),
  ],
};

export const ljYl04Plot: PlotDefinition = {
  name: '借面行馆辨真求援',
  entry: '[事件]灵界-殒落大陆-借面行馆辨真求援',
  order: 1702,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, jmhgLoc),
  chapters: [chapter('第一幕', '返虚及以上，借面行馆／余灯长街／空壳卫城', ctx => rank(ctx) >= 6 && hasLoc(ctx, jmhgLoc))],
};

export const ljYl05Plot: PlotDefinition = {
  name: '末航星环溯劫痕',
  entry: '[事件]灵界-殒落大陆-末航星环溯劫痕',
  order: 1703,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, mhxhLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，归名碑屿／归帆残埠／无声议庭／末航观测台／穿界伤口', ctx => rank(ctx) >= 6 && hasLoc(ctx, mhxhLoc)),
    chapter('第二幕', '合体及以上，归名碑屿／归帆残埠／无声议庭／末航观测台／穿界伤口', ctx => rank(ctx) >= 7 && hasLoc(ctx, mhxhLoc)),
  ],
};

export const ljYl06Plot: PlotDefinition = {
  name: '逆雨缄声溯古学',
  entry: '[事件]灵界-殒落大陆-逆雨缄声溯古学',
  order: 1704,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, nyjsLoc),
  chapters: [
    chapter('第一幕', '化神及以上，殒落大陆／逆雨钟楼／缄声书窟／回纹学宫／遗火小庐／藏息医舍', ctx => rank(ctx) >= 5 && hasLoc(ctx, nyjsLoc)),
    chapter('第二幕', '返虚及以上，殒落大陆／逆雨钟楼／缄声书窟／回纹学宫／遗火小庐／藏息医舍', ctx => rank(ctx) >= 6 && hasLoc(ctx, nyjsLoc)),
  ],
};

export const ljYl07Plot: PlotDefinition = {
  name: '噬影残垣护灰穗',
  entry: '[事件]灵界-殒落大陆-噬影残垣护灰穗',
  order: 1705,
  world: '灵界',
  regionName: yunluoRegionNames,
  region: ctx => hasLoc(ctx, sycyLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，殒落大陆／噬影城垣／灰穗梯田／裂髓矿脊／温泉孤庭／藏息医舍', ctx => rank(ctx) >= 6 && hasLoc(ctx, sycyLoc)),
  ],
};

export const lingjieYunluoPlots: PlotDefinition[] = [
  ljYl02Plot,
  ljYl03Plot,
  ljYl04Plot,
  ljYl05Plot,
  ljYl06Plot,
  ljYl07Plot,
];

export const lingjieYunluoDaily: DailyDefinition[] = [
  { name: '殒落残域行旅拾遗', entry: '[事件]灵界-殒落大陆-殒落残域行旅拾遗' },
];
