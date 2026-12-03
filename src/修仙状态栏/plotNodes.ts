import ancestorSource from '../../../Cultivation-Card-Game/世界书/事件/凡界/开局剧情/[开局]五毒教-万毒祖窟.txt?raw';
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
// Read node order and chapter membership from the running worldbook, not the design CSV.
let phase = '';
export const ancestorNodes = [
  ...ancestorSource.matchAll(/本线\.phase === '([^']+)'|^\[(WDZK-\d+)\] 节点类型: (\S+)/gm),
].reduce<Array<{ id: string; name: string; phase: string; type: string }>>((nodes, match) => {
  if (match[1]) phase = match[1];
  else nodes.push({ id: match[2], name: names[match[2]] || match[2], phase, type: match[3] });
  return nodes;
}, []);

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
    !task ||
    task.类别 !== '剧情' ||
    !source ||
    !target ||
    data.事件.已完成事件.includes(name) ||
    task.阶段 !== source.phase ||
    (ancestorNodes.some(node => node.id === task.当前节点 && node.phase === task.阶段) && task.当前节点 !== from)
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
