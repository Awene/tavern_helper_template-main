import nodeIndex from './plotScheduling/ancestorNodes.json';
import type { CultivationStatusData } from './schema';

export const ancestorName = '万毒祖窟噬心蛊鸣';
const names: Record<string, string> = {
  'WDZK-01': '吞果初醒',
  'WDZK-02': '出林入教',
  'WDZK-03': '古井探脉',
  'WDZK-04': '祖窟低语',
  'WDZK-05': '抵抗悟经',
  'WDZK-06': '臣服沦丧',
  'WDZK-07': '窟尽读碑',
  'WDZK-08': '解封见祖',
  'WDZK-09': '化神承因',
};
export const ancestorNodes = nodeIndex.map(node => ({ ...node, name: names[node.id] || node.id }));

export function nextPlotNodes(id: string) {
  const index = ancestorNodes.findIndex(node => node.id === id);
  if (index < 0 || ancestorNodes[index].type === '结束') return [];
  const ids =
    id === 'WDZK-04' ? ['WDZK-05', 'WDZK-06'] : id === 'WDZK-05' ? ['WDZK-07'] : [ancestorNodes[index + 1]?.id];
  return ancestorNodes.filter(node => ids.includes(node.id));
}

export function advancePlotNode(data: CultivationStatusData, name: string, from: string, to: string) {
  const task = data.历练[name];
  const source = ancestorNodes.find(node => node.id === from);
  const target = nextPlotNodes(from).find(node => node.id === to);
  if (
    name !== ancestorName ||
    data.事件.聚焦模式 === '暂停' ||
    (data.事件.标题 && data.事件.标题 !== name) ||
    !task ||
    task.类别 !== '剧情' ||
    !source ||
    !target ||
    data.事件.已完成事件.includes(name) ||
    (task.阶段 || task.幕次) !== source.phase ||
    (ancestorNodes.some(node => node.id === task.当前节点 && node.phase === source.phase) && task.当前节点 !== from)
  )
    throw new Error('剧情进度已变化，请重新打开确认弹窗。');
  Object.assign(task, {
    当前节点: to,
    阶段: target.phase,
    幕次: target.phase,
    本幕进行中: true,
    推进线索: `已手动推进至${target.name}（${to}）`,
  });
  Object.assign(data.事件, { 聚焦模式: '手动', 标题: name, 阶段: target.phase, 开启: true });
  return target;
}
