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
];

export const registeredDaily = [
  ...commonDaily,
  ...nanjiangDaily,
  ...dongtuDaily,
  ...zhongyuanDaily,
  ...beijingDaily,
  ...xiyuDaily,
  ...lingjieXingzhuiDaily,
  ...lingjieShengyinDaily,
  ...lingjieCangmingDaily,
  ...lingjieLingjingDaily,
  ...lingjieWanshouDaily,
  ...lingjieTaichuDaily,
  ...lingjieYunluoDaily,
  ...lingjieCommonDaily,
];

export function resolvePlotFocus(data: any, action = ''): string {
  return dispatchPlots(data, action, registeredPlots, registeredDaily).title;
}
