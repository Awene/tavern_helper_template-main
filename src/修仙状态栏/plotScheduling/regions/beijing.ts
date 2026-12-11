import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const jybdLoc = /烬阳城|北境坊市/;
const jgsdLoc = /极光神殿|北境冰原|极北冰崖/;
const gxjsLoc = /归墟旧伤|北境极渊海疆|极冥渊/;
const xybgLoc = /星陨堡地宫|星陨堡|沙裔商邦|北境荒漠|银沙落星漠/;
const lfzLoc = /南风锦绣|锦绣城|聆风斋|沧澜王朝/;
const xlmjLoc = /不周残脊|千骨陉|千骨陉血池|龙吟窟/;
const xghLoc = /玄冰浮海|玄龟海宫|极冥渊|鲲鹏化形之渊/;
const slxLoc = /银沙落星漠|千镜盐泽|盐镜社|蜃楼裂隙/;

export const bjJybdPlot: PlotDefinition = {
  name: '烬阳辨丹问真价',
  entry: '[事件]北境-烬阳辨丹问真价',
  order: 400,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, jybdLoc),
  chapters: [chapter('第一幕', '筑基及以上，烬阳城／北境坊市', ctx => rank(ctx) >= 2 && hasLoc(ctx, jybdLoc))],
};

export const bjJgsdPlot: PlotDefinition = {
  name: '极光辨影寻同归',
  entry: '[事件]北境-极光辨影寻同归',
  order: 401,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, jgsdLoc),
  chapters: [
    chapter('第一幕', '筑基及以上，极光神殿／北境冰原／极北冰崖', ctx => rank(ctx) >= 2 && hasLoc(ctx, jgsdLoc)),
    chapter('第二幕', '金丹及以上，极光神殿／北境冰原', ctx => rank(ctx) >= 3 && hasLoc(ctx, /极光神殿|北境冰原/)),
  ],
};

export const bjGxjsPlot: PlotDefinition = {
  name: '归墟刀痕止步录',
  entry: '[事件]北境-归墟刀痕止步录',
  order: 402,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, gxjsLoc),
  chapters: [
    chapter('第一幕', '化神及以上，归墟旧伤／北境极渊海疆', ctx => rank(ctx) >= 5 && hasLoc(ctx, gxjsLoc)),
    chapter('第二幕', '化神及以上，重返归墟旧伤／极渊海疆', ctx => rank(ctx) >= 5 && hasLoc(ctx, gxjsLoc)),
  ],
};

export const bjXybgPlot: PlotDefinition = {
  name: '星陨旧契照库门',
  entry: '[事件]北境-星陨旧契照库门',
  order: 403,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, xybgLoc),
  chapters: [chapter('第一幕', '筑基及以上，星陨堡地宫／沙裔商邦／北境荒漠', ctx => rank(ctx) >= 2 && hasLoc(ctx, xybgLoc))],
};

export const lfzJxPlot: PlotDefinition = {
  name: '聆风锦绣辩商契',
  entry: '[事件]北境-聆风锦绣辩商契',
  order: 404,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, lfzLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，南风锦绣／锦绣城／聆风斋／沧澜王朝', ctx => rank(ctx) >= 3 && hasLoc(ctx, lfzLoc)),
    chapter('第二幕', '元婴及以上，南风锦绣／锦绣城／聆风斋／沧澜王朝', ctx => rank(ctx) >= 4 && hasLoc(ctx, lfzLoc)),
  ],
};

export const xlmjQgPlot: PlotDefinition = {
  name: '千骨血池断密祭',
  entry: '[事件]北境-千骨血池断密祭',
  order: 405,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, xlmjLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，不周残脊／千骨陉／龙吟窟', ctx => rank(ctx) >= 4 && hasLoc(ctx, xlmjLoc)),
    chapter('第二幕', '化神及以上，不周残脊／千骨陉／龙吟窟', ctx => rank(ctx) >= 5 && hasLoc(ctx, xlmjLoc)),
  ],
};

export const bjXghPlot: PlotDefinition = {
  name: '玄龟海宫溯鲲渊',
  entry: '[事件]北境-玄龟海宫溯鲲渊',
  order: 406,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, xghLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，玄冰浮海／玄龟海宫／极冥渊／鲲鹏化形之渊', ctx => rank(ctx) >= 4 && hasLoc(ctx, xghLoc)),
    chapter('第二幕', '化神及以上，玄冰浮海／玄龟海宫／极冥渊／鲲鹏化形之渊', ctx => rank(ctx) >= 5 && hasLoc(ctx, xghLoc)),
  ],
};

export const bjSlxPlot: PlotDefinition = {
  name: '蜃楼盐泽寻古商',
  entry: '[事件]北境-蜃楼盐泽寻古商',
  order: 407,
  world: '凡界',
  regionName: '北境',
  region: ctx => hasLoc(ctx, slxLoc),
  chapters: [chapter('第一幕', '元婴及以上，银沙落星漠／千镜盐泽／盐镜社／蜃楼裂隙', ctx => rank(ctx) >= 4 && hasLoc(ctx, slxLoc))],
};

export const beijingPlots: PlotDefinition[] = [
  bjJybdPlot,
  bjJgsdPlot,
  bjGxjsPlot,
  bjXybgPlot,
  lfzJxPlot,
  xlmjQgPlot,
  bjXghPlot,
  bjSlxPlot,
];

export const beijingDaily: DailyDefinition[] = [
  { name: '千机门日常', entry: '[事件]千机门-日常' },
  { name: '烬阳锦绣坊市见闻', entry: '[事件]北境-烬阳锦绣坊市见闻' },
];
