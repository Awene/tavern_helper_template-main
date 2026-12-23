import { dispatchPlots } from './core';
import { beijingDaily, beijingPlots } from './regions/beijing';
import { commonDaily, commonPlots } from './regions/common';
import { dongtuDaily, dongtuPlots } from './regions/dongtu';
import { lingjieCangmingDaily, lingjieCangmingPlots } from './regions/lingjieCangming';
import { lingjieCommonDaily, lingjieCommonPlots } from './regions/lingjieCommon';
import { lingjieLingjingDaily, lingjieLingjingPlots } from './regions/lingjieLingjing';
import { lingjieShengyinDaily, lingjieShengyinPlots } from './regions/lingjieShengyin';
import { lingjieTaichuDaily, lingjieTaichuPlots } from './regions/lingjieTaichu';
import { lingjieWanshouDaily, lingjieWanshouPlots } from './regions/lingjieWanshou';
import { lingjieXingzhuiDaily, lingjieXingzhuiPlots } from './regions/lingjieXingzhui';
import { lingjieYunluoDaily, lingjieYunluoPlots } from './regions/lingjieYunluo';
import { nanjiangDaily, nanjiangPlots } from './regions/nanjiang';
import { xiyuDaily, xiyuPlots } from './regions/xiyu';
import { zhongyuanDaily, zhongyuanPlots } from './regions/zhongyuan';

import { earthDaily, earthPlots } from './regions/earth';
import { underworldDaily, underworldPlots } from './regions/underworld';

// 新增地区只在这里汇总，不修改调度核心。
export const registeredPlots = [
  ...commonPlots,
  ...nanjiangPlots,
  ...dongtuPlots,
  ...zhongyuanPlots,
  ...beijingPlots,
  ...xiyuPlots,
  ...lingjieXingzhuiPlots,
  ...lingjieShengyinPlots,
  ...lingjieCangmingPlots,
  ...lingjieLingjingPlots,
  ...lingjieWanshouPlots,
  ...lingjieTaichuPlots,
  ...lingjieYunluoPlots,
  ...lingjieCommonPlots,
  ...earthPlots,
  ...underworldPlots,
];

export const registeredDaily = [
  ...commonDaily.map(entry => ({ ...entry, world: '凡界', region: '' })),
  ...nanjiangDaily.map(entry => ({ ...entry, world: '凡界', region: '南疆' })),
  ...dongtuDaily.map(entry => ({ ...entry, world: '凡界', region: '东土' })),
  ...zhongyuanDaily.map(entry => ({ ...entry, world: '凡界', region: '中原' })),
  ...beijingDaily.map(entry => ({ ...entry, world: '凡界', region: '北境' })),
  ...xiyuDaily.map(entry => ({ ...entry, world: '凡界', region: '西域' })),
  ...lingjieXingzhuiDaily.map(entry => ({ ...entry, world: '灵界', region: '星坠' })),
  ...lingjieShengyinDaily.map(entry => ({ ...entry, world: '灵界', region: '圣银' })),
  ...lingjieCangmingDaily.map(entry => ({ ...entry, world: '灵界', region: '沧溟' })),
  ...lingjieLingjingDaily.map(entry => ({ ...entry, world: '灵界', region: '灵境' })),
  ...lingjieWanshouDaily.map(entry => ({ ...entry, world: '灵界', region: '万兽' })),
  ...lingjieTaichuDaily.map(entry => ({ ...entry, world: '灵界', region: '太初' })),
  ...lingjieYunluoDaily.map(entry => ({ ...entry, world: '灵界', region: ['殒落', '陨落'] })),
  ...lingjieCommonDaily.map(entry => ({ ...entry, world: '灵界', region: '' })),
  ...earthDaily,
  ...underworldDaily,
];

export function resolvePlotFocus(data: any, action = ''): string {
  return dispatchPlots(data, action, registeredPlots, registeredDaily).title;
}
