import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const jqqlLoc = /青萝叠嶂|萝阴城|九曲丘|回芳谷/;
const qshkLoc = /丹霞千窟|丹翎城|千翎崖|千声画窟/;
const bmhsLoc = /青萝叠嶂|九曲丘|百脉回声窟/;
const sjczLoc = /潮生列湾|潮生港|群潮庭|双界潮闸/;
const jwqjLoc = /绮罗烟谷|绮罗城|经纬宫|千结旧织坊/;
const fzclLoc = /赤砾长原|盐泉城|伏蜇洞|百蜇蜕室/;
const hljtLoc = /镜汀泽国|镜汀城|回澜府|丹翎城/;
const wxgdLoc = /百川沃野|会川城|镇岳山盟|万行古道庭/;

export const ljWs02Plot: PlotDefinition = {
  name: '九曲青萝辨归处',
  entry: '[事件]灵界-万兽大陆-九曲青萝辨归处',
  order: 1500,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, jqqlLoc),
  chapters: [
    chapter('第一幕', '化神及以上，青萝叠嶂／萝阴城／九曲丘／回芳谷', ctx => rank(ctx) >= 5 && hasLoc(ctx, jqqlLoc)),
    chapter('第二幕', '返虚及以上，青萝叠嶂／萝阴城／九曲丘／回芳谷', ctx => rank(ctx) >= 6 && hasLoc(ctx, jqqlLoc)),
  ],
};

export const ljWs03Plot: PlotDefinition = {
  name: '千声画窟寻羽音',
  entry: '[事件]灵界-万兽大陆-千声画窟寻羽音',
  order: 1501,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, qshkLoc),
  chapters: [chapter('第一幕', '化神及以上，丹霞千窟／丹翎城／千翎崖／千声画窟', ctx => rank(ctx) >= 5 && hasLoc(ctx, qshkLoc))],
};

export const ljWs04Plot: PlotDefinition = {
  name: '百脉回声窟证血脉',
  entry: '[事件]灵界-万兽大陆-百脉回声窟证血脉',
  order: 1502,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, bmhsLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，青萝叠嶂／九曲丘／百脉回声窟', ctx => rank(ctx) >= 6 && hasLoc(ctx, bmhsLoc)),
    chapter('第二幕', '合体及以上，青萝叠嶂／九曲丘／百脉回声窟', ctx => rank(ctx) >= 7 && hasLoc(ctx, bmhsLoc)),
  ],
};

export const ljWs05Plot: PlotDefinition = {
  name: '双界潮闸镇临虚',
  entry: '[事件]灵界-万兽大陆-双界潮闸镇临虚',
  order: 1503,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, sjczLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，潮生列湾／潮生港／群潮庭／双界潮闸', ctx => rank(ctx) >= 6 && hasLoc(ctx, sjczLoc)),
    chapter('第二幕', '合体及以上，潮生列湾／潮生港／群潮庭／双界潮闸', ctx => rank(ctx) >= 7 && hasLoc(ctx, sjczLoc)),
  ],
};

export const ljWs07Plot: PlotDefinition = {
  name: '经纬千结护灵蚕',
  entry: '[事件]灵界-万兽大陆-经纬千结护灵蚕',
  order: 1504,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, jwqjLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，绮罗烟谷／绮罗城／经纬宫／千结旧织坊', ctx => rank(ctx) >= 3 && hasLoc(ctx, jwqjLoc)),
    chapter('第二幕', '元婴及以上，绮罗烟谷／绮罗城／经纬宫／千结旧织坊', ctx => rank(ctx) >= 4 && hasLoc(ctx, jwqjLoc)),
  ],
};

export const ljWs08Plot: PlotDefinition = {
  name: '伏蜇赤砾定药路',
  entry: '[事件]灵界-万兽大陆-伏蜇赤砾定药路',
  order: 1505,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, fzclLoc),
  chapters: [
    chapter('第一幕', '化神及以上，赤砾长原／盐泉城／伏蜇洞／百蜇蜕室', ctx => rank(ctx) >= 5 && hasLoc(ctx, fzclLoc)),
    chapter('第二幕', '返虚及以上，赤砾长原／盐泉城／伏蜇洞／百蜇蜕室', ctx => rank(ctx) >= 6 && hasLoc(ctx, fzclLoc)),
  ],
};

export const ljWs09Plot: PlotDefinition = {
  name: '回澜镜汀平水契',
  entry: '[事件]灵界-万兽大陆-回澜镜汀平水契',
  order: 1506,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, hljtLoc),
  chapters: [chapter('第一幕', '返虚及以上，镜汀泽国／镜汀城／回澜府／丹翎城', ctx => rank(ctx) >= 6 && hasLoc(ctx, hljtLoc))],
};

export const ljWs10Plot: PlotDefinition = {
  name: '万行古道议共路',
  entry: '[事件]灵界-万兽大陆-万行古道议共路',
  order: 1507,
  world: '灵界',
  regionName: '万兽',
  region: ctx => hasLoc(ctx, wxgdLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，百川沃野／会川城／镇岳山盟／万行古道庭', ctx => rank(ctx) >= 6 && hasLoc(ctx, wxgdLoc)),
    chapter('第二幕', '合体及以上，百川沃野／会川城／镇岳山盟／万行古道庭', ctx => rank(ctx) >= 7 && hasLoc(ctx, wxgdLoc)),
  ],
};

export const lingjieWanshouPlots: PlotDefinition[] = [
  ljWs02Plot,
  ljWs03Plot,
  ljWs04Plot,
  ljWs05Plot,
  ljWs07Plot,
  ljWs08Plot,
  ljWs09Plot,
  ljWs10Plot,
];

export const lingjieWanshouDaily: DailyDefinition[] = [
  { name: '会川城山泽见闻', entry: '[事件]灵界-万兽大陆-会川城山泽见闻' },
  { name: '绮罗镜汀烟水见闻', entry: '[事件]灵界-万兽大陆-绮罗镜汀烟水见闻' },
];
