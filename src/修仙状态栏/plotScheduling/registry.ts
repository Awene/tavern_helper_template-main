import { dispatchPlots } from './core';
import { commonPlots, commonDaily } from './regions/common';
import { nanjiangPlots, nanjiangDaily } from './regions/nanjiang';
import { dongtuPlots, dongtuDaily } from './regions/dongtu';
import { zhongyuanPlots, zhongyuanDaily } from './regions/zhongyuan';
import { beijingPlots, beijingDaily } from './regions/beijing';
import { xiyuPlots, xiyuDaily } from './regions/xiyu';

// 新增地区只在这里汇总，不修改调度核心。
export const registeredPlots = [
  ...commonPlots,
  ...nanjiangPlots,
  ...dongtuPlots,
  ...zhongyuanPlots,
  ...beijingPlots,
  ...xiyuPlots,
];

export const registeredDaily = [
  ...commonDaily.map(entry => ({ ...entry, region: '' })),
  ...nanjiangDaily.map(entry => ({ ...entry, region: '南疆' })),
  ...dongtuDaily.map(entry => ({ ...entry, region: '东土' })),
  ...zhongyuanDaily.map(entry => ({ ...entry, region: '中原' })),
  ...beijingDaily.map(entry => ({ ...entry, region: '北境' })),
  ...xiyuDaily.map(entry => ({ ...entry, region: '西域' })),
];

export function resolvePlotFocus(data: any, action = ''): string {
  return dispatchPlots(data, action, registeredPlots, registeredDaily).title;
}
