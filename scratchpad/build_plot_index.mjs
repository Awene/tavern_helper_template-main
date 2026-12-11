import fs from 'node:fs';
import { bundleScheduling } from './plot_bundle.mjs';
const template = `<%_
` + bundleScheduling() + `
const data = getMessageVar('stat_data', { defaults: {} }) || {};
const decision = plotRuntime.dispatchPlots(data, '', plotRuntime.registeredPlots);
const result = {
  candidates: decision.candidates.map(c => ({ ...c, entry: plotRuntime.registeredPlots.find(p => p.name === c.title).entry })),
  daily: plotRuntime.registeredDaily,
};
_%><%- JSON.stringify(result) %>
`;
fs.writeFileSync('../Cultivation-Card-Game/世界书/事件/[公共]统一剧情调度.txt', template);

// UI 仓库可以独立构建；在同步剧情时从角色卡刷新节点索引。
const source = fs.readFileSync('../Cultivation-Card-Game/世界书/事件/凡界/开局剧情/[开局]五毒教-万毒祖窟.txt', 'utf8');
let phase = '';
const nodes = [];
for (const match of source.matchAll(/本线\.phase === '([^']+)'|^\[(WDZK-\d+)\] 节点类型: (\S+)/gm)) {
  if (match[1]) phase = match[1];
  else nodes.push({ id:match[2], phase, type:match[3] });
}
if (!nodes.length || new Set(nodes.map(n => n.id)).size !== nodes.length || nodes.some(n => !n.phase)) throw Error('祖窟世界书节点无效');
fs.writeFileSync('src/修仙状态栏/plotScheduling/ancestorNodes.json', JSON.stringify(nodes, null, 2) + '\n');
