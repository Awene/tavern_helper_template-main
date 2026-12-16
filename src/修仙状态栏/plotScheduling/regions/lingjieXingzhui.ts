import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const xjblLoc = /玲珑城|万机原|百炉谷|祖师尺塔|万机斗场|璇玑天工宗/;
const wzsdLoc = /天陨环域|曜京|天陨渊|无字神殿/;
const lmhfLoc = /烟水云泽|镜花城|留梦画舫/;
const wzjcLoc = /万机原|玲珑城|无主机藏/;
const qlhcLoc = /青岚山域|青岚回春谷|九河平原|河洛城/;
const dxxgLoc = /天陨环域|曜京|万象学宫|倒悬星宫/;
const smzdLoc = /神裔圣原|曜天神宫|失名祖殿/;
const cfmdLoc = /长风牧国|长风牧野|风籁城|九河平原|河洛城|倒流古渠/;

export const ljXz02Plot: PlotDefinition = {
  name: '璇玑百炉问天工',
  entry: '[事件]灵界-星坠大陆-璇玑百炉问天工',
  order: 1100,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, xjblLoc),
  chapters: [
    chapter('第一幕', '化神及以上，玲珑城／万机原／百炉谷／祖师尺塔／万机斗场／璇玑天工宗', ctx => rank(ctx) >= 5 && hasLoc(ctx, xjblLoc)),
    chapter('第二幕', '返虚及以上，玲珑城／万机原／百炉谷／祖师尺塔／万机斗场／璇玑天工宗', ctx => rank(ctx) >= 6 && hasLoc(ctx, xjblLoc)),
  ],
};

export const ljXz03Plot: PlotDefinition = {
  name: '无字神殿问古纹',
  entry: '[事件]灵界-星坠大陆-无字神殿问古纹',
  order: 1101,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, wzsdLoc),
  chapters: [
    chapter('第一幕', '化神及以上，天陨环域／曜京／天陨渊／无字神殿', ctx => rank(ctx) >= 5 && hasLoc(ctx, wzsdLoc)),
    chapter('第二幕', '合体及以上，天陨环域／曜京／天陨渊／无字神殿', ctx => rank(ctx) >= 7 && hasLoc(ctx, wzsdLoc)),
  ],
};

export const ljXz04Plot: PlotDefinition = {
  name: '留梦画舫交易记',
  entry: '[事件]灵界-星坠大陆-留梦画舫交易记',
  order: 1102,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, lmhfLoc),
  chapters: [chapter('第一幕', '化神及以上，烟水云泽／镜花城／留梦画舫', ctx => rank(ctx) >= 5 && hasLoc(ctx, lmhfLoc))],
};

export const ljXz05Plot: PlotDefinition = {
  name: '无主机藏试愿录',
  entry: '[事件]灵界-星坠大陆-无主机藏试愿录',
  order: 1103,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, wzjcLoc),
  chapters: [chapter('第一幕', '合体及以上，万机原／玲珑城／无主机藏', ctx => rank(ctx) >= 7 && hasLoc(ctx, wzjcLoc))],
};

export const ljXz07Plot: PlotDefinition = {
  name: '青岚回春辨疫脉',
  entry: '[事件]灵界-星坠大陆-青岚回春辨疫脉',
  order: 1104,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, qlhcLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，青岚山域／青岚回春谷／九河平原／河洛城', ctx => rank(ctx) >= 4 && hasLoc(ctx, qlhcLoc)),
    chapter('第二幕', '化神及以上，青岚山域／青岚回春谷／九河平原／河洛城', ctx => rank(ctx) >= 5 && hasLoc(ctx, qlhcLoc)),
  ],
};

export const ljXz08Plot: PlotDefinition = {
  name: '倒悬星宫校残图',
  entry: '[事件]灵界-星坠大陆-倒悬星宫校残图',
  order: 1105,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, dxxgLoc),
  chapters: [
    chapter('第一幕', '化神及以上，天陨环域／曜京／万象学宫／倒悬星宫', ctx => rank(ctx) >= 5 && hasLoc(ctx, dxxgLoc)),
    chapter('第二幕', '返虚及以上，天陨环域／曜京／万象学宫／倒悬星宫', ctx => rank(ctx) >= 6 && hasLoc(ctx, dxxgLoc)),
  ],
};

export const ljXz09Plot: PlotDefinition = {
  name: '失名祖殿问旧谱',
  entry: '[事件]灵界-星坠大陆-失名祖殿问旧谱',
  order: 1106,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, smzdLoc),
  chapters: [chapter('第一幕', '返虚及以上，神裔圣原／曜天神宫／失名祖殿', ctx => rank(ctx) >= 6 && hasLoc(ctx, smzdLoc))],
};

export const ljXz10Plot: PlotDefinition = {
  name: '长风牧道护旧渠',
  entry: '[事件]灵界-星坠大陆-长风牧道护旧渠',
  order: 1107,
  world: '灵界',
  regionName: '星坠',
  region: ctx => hasLoc(ctx, cfmdLoc),
  chapters: [chapter('第一幕', '化神及以上，长风牧国／长风牧野／风籁城／九河平原／河洛城／倒流古渠', ctx => rank(ctx) >= 5 && hasLoc(ctx, cfmdLoc))],
};

export const lingjieXingzhuiPlots: PlotDefinition[] = [
  ljXz02Plot,
  ljXz03Plot,
  ljXz04Plot,
  ljXz05Plot,
  ljXz07Plot,
  ljXz08Plot,
  ljXz09Plot,
  ljXz10Plot,
];

export const lingjieXingzhuiDaily: DailyDefinition[] = [
  { name: '天槎港虚海见闻', entry: '[事件]灵界-星坠大陆-天槎港虚海见闻' },
  { name: '曜京玲珑工坊见闻', entry: '[事件]灵界-星坠大陆-曜京玲珑工坊见闻' },
];
