import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ts = require('typescript'), _ = require('lodash');
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (!path.extname(file)) file += '.ts';
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, allowJs: true } }).outputText;
  vm.runInNewContext('(function(require,module,exports){' + js + '\n})', { _, console })(id => id.startsWith('.') ? load(path.resolve(path.dirname(file), id)) : require(id), module, module.exports);
  return module.exports;
}
const schema = load('src/修仙状态栏/schema.ts').CultivationStatusSchema;
const { selectPlot, setPlotMode } = load('src/修仙状态栏/plotControls.ts');
const name = '万毒祖窟·噬心蛊鸣';
let state = schema.parse({ 历练: { [name]: { 类别: '剧情', 阶段: '第一幕', 当前节点: 'WDZK-02', 本幕进行中: true, 分支: '既有分支' } }, 事件: { 聚焦模式: '手动', 标题: name, 阶段: '第一幕', 开启: true, 已完成事件: ['既有历史'] } });
const progress = JSON.stringify(state.历练);
for (const mode of ['暂停', '自动']) {
  Object.assign(state.事件, { 聚焦模式: mode, 标题: '', 阶段: '', 开启: false });
  state = schema.parse(JSON.parse(JSON.stringify(state)));
  assert.equal(state.事件.聚焦模式, mode, 'mode survives store write and reload');
  assert.equal(JSON.stringify(state.历练), progress, 'switch preserves node, branch and active chapter');
  assert.equal(state.事件.已完成事件[0], '既有历史');
}
selectPlot(state, name); state = schema.parse(state);
assert.equal(state.事件.聚焦模式, '手动');
assert.equal(state.事件.标题, name);
assert.equal(state.事件.开启, true);
assert.equal(schema.parse({}).事件.聚焦模式, '自动');
setPlotMode(state, '暂停'); state = schema.parse(state);
assert.equal(state.事件.聚焦模式, '暂停');
assert.equal(state.事件.标题, '');
assert.equal(JSON.stringify(state.历练), progress);
setPlotMode(state, '自动'); state = schema.parse(state);
assert.equal(state.事件.标题, name, 'return to automatic resumes active chapter immediately');
assert.equal(state.事件.开启, true);
state.历练[name].本幕进行中 = false;
setPlotMode(state, '自动'); state = schema.parse(state);
assert.equal(state.事件.标题, '', 'intermission is free even with unfinished discovered lines');
assert.equal(state.事件.开启, false);
console.log('PASS real frontend schema: pause/free/manual persist across reload; plot progress/history preserved; old saves default to free.');
