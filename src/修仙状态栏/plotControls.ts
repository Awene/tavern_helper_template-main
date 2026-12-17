import type { CultivationStatusData } from './schema';
import { registeredPlots } from './plotScheduling/registry';

const plotsByName = new Map(registeredPlots.map(plot => [plot.name, plot]));

// 只读合并旧档历练与实际演出过的机缘。候选门限由调度器核对，选择本身不建历练。
export function selectablePlotNames(data: CultivationStatusData) {
  const completed = new Set(data.事件.已完成事件);
  const names = new Set([...Object.keys(data.历练), ...(data.事件.已发现剧情 ?? [])]);
  return [...names].filter(name => {
    const plot = plotsByName.get(name);
    if (!plot || completed.has(name) || plot.completedAliases?.some(alias => completed.has(alias))) return false;
    const task = data.历练[name];
    return task ? task.类别 === '剧情' : !plot.entry.startsWith('[事件]开局-');
  });
}

export function setPlotMode(data: CultivationStatusData, mode: '自动' | '暂停') {
  if (['梦茧', '残简之秘'].includes(data.事件.标题)) {
    data.事件.聚焦模式 = mode;
    return;
  }
  const visible = new Set(selectablePlotNames(data));
  const active = mode === '自动'
    ? registeredPlots.find(plot => visible.has(plot.name) && data.历练[plot.name]?.本幕进行中)
    : undefined;
  Object.assign(data.事件, {
    聚焦模式: mode,
    标题: active?.name || '',
    阶段: active ? data.历练[active.name].阶段 || data.历练[active.name].幕次 || '' : '',
    开启: Boolean(active),
  });
}

export function selectPlot(data: CultivationStatusData, name: string) {
  if (['梦茧', '残简之秘'].includes(data.事件.标题) || !selectablePlotNames(data).includes(name)) return;
  const task = data.历练[name];
  Object.assign(data.事件, {
    聚焦模式: '手动',
    标题: name,
    阶段: task?.阶段 || task?.幕次 || '',
    开启: task?.本幕进行中 === true,
  });
}
