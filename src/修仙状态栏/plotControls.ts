import type { CultivationStatusData } from './schema';
import { registeredPlots } from './plotScheduling/registry';

export function setPlotMode(data: CultivationStatusData, mode: '自动' | '暂停') {
  const active = mode === '自动' ? registeredPlots.find(plot => {
    const task = data.历练[plot.name];
    return task?.类别 === '剧情' && task.本幕进行中 && !data.事件.已完成事件.includes(plot.name);
  }) : undefined;
  Object.assign(data.事件, { 聚焦模式: mode, 标题: active?.name || '',
    阶段: active ? data.历练[active.name].阶段 || '' : '', 开启: Boolean(active) });
}

export function selectPlot(data: CultivationStatusData, name: string) {
  const task = data.历练[name];
  if (!task || task.类别 !== '剧情' || data.事件.已完成事件.includes(name)) return;
  Object.assign(data.事件, { 聚焦模式: '手动', 标题: name, 阶段: task.阶段 || '', 开启: task.本幕进行中 === true });
}

