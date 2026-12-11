import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import _ from 'lodash';

const root = '../Cultivation-Card-Game';
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const module = { exports: {} };
vm.runInNewContext(read('../../../SillyTavern-1.16.0/data/default-user/extensions/ST-Prompt-Template/src/3rdparty/ejs.js'), { module, exports: module.exports });
const compile = text => module.exports.compile(text, { async: true });
const index = read(root + '/本格修仙.yaml');
const dispatcher = compile(read(root + '/世界书/事件/[公共]开局剧情调度.ejs'));
const registered = new Map();
for (const match of index.matchAll(/ {2}- 名称: "(\[(?:事件|兼容|公共)\][^"]+)"\n {4}启用: false\n[\s\S]*? {4}文件: ([^\n]+)/g)) {
  const source = read(path.join(root, match[2].replaceAll('\\', '/') + '.txt'));
  registered.set(match[1], { source, render: compile(source) });
}
const entries = [...registered].filter(([name]) => name.startsWith('[事件]开局-'));
assert.equal(entries.length, 21);
const available = read('src/自定义开局/config/stories.ts');
let chapters = 0, reads = [], signal = '';
async function run(data, openingRecordOnly = false) {
  reads = [];
  signal = '';
  const ctx = { getMessageVar: (key, options = {}) => _.get({ stat_data: data }, key, options.defaults),
    getChatMessages: () => [], setLocalVar: (_,value) => { signal = value; },
    async getwi(name, args) { reads.push(name); return registered.get(name).render({ ...ctx, ...args }); } };
  const text = (await dispatcher({ ...ctx, openingRecordOnly })).trim();
  assert.ok(reads.filter(n => n.startsWith('[事件]开局-')).length <= 1);
  return text;
}
for (const [entry, { source }] of entries) {
  const story = source.match(/story-[a-z0-9-]+/)?.[0] ?? 'story-wanderer-ruined-temple';
  assert.ok(available.includes("id: '" + story + "'"));
  const title = source.match(/const 本事件 = '([^']+)'/)[1];
  const regional = /五毒|广寒|合欢|琉璃|萝武/.test(entry);
  const region = entry.includes('五毒') ? '南疆' : entry.includes('萝武') ? '中原' : regional ? '东土' : '中原';
  const data = { __custom_start__: { story, flags: ['残简传承·破庙拾简'] },
    地点: { 世界: '凡界', 地域: region, 具体地点: '霜花岛 临渊城 流芳岛 灼华山 雨瘴林' },
    修炼进度: { 境界: '炼气初期' }, 事件: {}, 历练: {} };
  if (story === 'story-zayou') {
    const intro = await run(data);
    assert.ok(intro.includes('测灵') && !intro.includes('铜环'));
    data.事件.进度 = { 问道之始: { 测灵已揭示: true } };
  }
  assert.ok((await run(data)).includes('<event>'), entry + ' first chapter');
  const record = await run(data, true);
  assert.ok(record.includes(title) && !record.includes('<event>'), entry + ' recorder');
  if (story !== 'story-wanderer-ruined-temple') {
    for (const match of source.matchAll(/^ {2}"(第[^"]+幕)": \{/gm)) {
      data.历练[title] = { 类别: '剧情', 阶段: match[1], 本幕进行中: true };
      assert.ok((await run(data)).includes('<event>'), entry + match[1]);
      chapters++;
    }
    if (source.includes('"第二幕"')) {
      data.历练[title] = { 类别: '剧情', 阶段: '第一幕', 本幕进行中: false };
      const gated = await run(data);
      if (story === 'story-wudu-init') {
        assert.ok(!reads.includes(entry));
        data.修炼进度.境界 = '筑基初期';
        assert.ok((await run(data)).includes('第二幕'));
      }
    }
  } else {
    for (const phase of ['夜客对峙','煞骨逼临','古林夜奔','破庙鏖战','尾声·因果定']) {
      Object.assign(data.事件,{标题:title, 阶段:phase});
      assert.ok((await run(data)).includes('<event>'), entry + phase);
      chapters++;
    }
  }
  data.事件 = { 标题: '另一个进行中的事件' };
  await run(data); assert.ok(!reads.includes(entry));
  data.事件 = { 已完成事件: [title] };
  await run(data); assert.ok(!reads.includes(entry));
  data.事件 = {}; data.地点.世界 = '地球';
  await run(data); assert.ok(!reads.includes(entry));
}
await run({ __custom_start__: { story: 'story-sect-last-lamp' } });
assert.ok(!reads.some(n => n.startsWith('[事件]开局-')));
// 通过选择器和真实导出器验证开局元数据、绑定物品与世界书能交接。
const { config, store, exporter } = await import('./test_start_selection.mjs');
for (const storyId of ['story-wanderer-ruined-temple', 'story-wudu-init', 'story-zayou']) {
  store.resetAll();
  store.setRace('人族');
  store.toggleRootElement('水');
  const location = storyId === 'story-wudu-init'
    ? config.findStory(storyId).constraints.locationIds[0]
    : config.locations.find(l => l.世界 === '凡界').id;
  store.selectLocation(location);
  store.selectStory(storyId);
  assert.equal(store.selection.storyId, storyId);
  const data = exporter.buildInitialStatData(store.selection);
  const narrative = await run(data);
  if (storyId === 'story-wanderer-ruined-temple') {
    assert.equal(data.物品.无名残简.数量, 1);
    assert.equal(data.物品.无名残简.标签.filter(tag => tag.startsWith('完整度:')).join(), '完整度:残缺');
    assert.ok(narrative.includes('夜客叩关'));
  } else if (storyId === 'story-wudu-init') {
    assert.ok(data.历练.万毒祖窟噬心蛊鸣.本幕进行中);
    assert.equal(data.事件.标题, '万毒祖窟噬心蛊鸣');
    assert.ok(narrative.includes('WDZK-01'));
  } else {
    assert.equal(data.事件.进度.问道之始.测灵已揭示, false);
    assert.ok(!narrative.includes('铜环'));
  }
}
console.log('PASS: 21 isolated openings and ' + chapters + ' chapter/branch renders');

// 每个地区章节按真实注册表和真实世界书联调（不依赖同名开局）。
const { createRequire } = await import('node:module');
const require = createRequire(import.meta.url);
const { bundleScheduling } = await import('./plot_bundle.mjs');
const runtime = vm.runInNewContext(bundleScheduling() + 'plotRuntime');
assert.equal(runtime.registeredPlots.length, 62);
assert.equal(runtime.registeredDaily.length, 14);
const cardScript = read(root + '/脚本/变量结构.js').replace(/^import .*;\n/, '').replace('export const Schema', 'const Schema');
const metadata = {};
const ctx = vm.createContext({ z:require('zod').z, _, YAML:require('yaml'), console, $(){}, window:{ SillyTavern:{ getContext:()=>({chatMetadata:{ variables:metadata }}) } } });
vm.runInContext(cardScript, ctx);
const settle = vm.runInContext('syncFocusedPlotIndex', ctx);
const phaseMap = vm.runInContext('FOCUSED_PLOT_PHASES', ctx);
const storyData = () => ({ 地点:{ 世界:'凡界',地域:'中原',具体地点:'通济城' }, 历练:{}, 事件:{ 聚焦模式:'自动', 标题:'', 阶段:'', 已完成事件:[] }, 修炼进度:{境界:'金丹初期'} });
let regionalChapters = 0;
for (const def of runtime.registeredPlots.filter(p => !p.entry.includes('开局-'))) {
  const d = storyData();
  d.地点.地域 = def.regionName || '南疆';
  d.身份 = ['五毒教长老'];
  assert.deepEqual(Array.from(phaseMap[def.name]), Array.from(def.chapters, ch=>ch.name), def.name);
  for (const ch of def.chapters) {
    d.历练[def.name] = { 类别:'剧情', 本幕进行中:true, 阶段:ch.name };
    d.事件.标题 = def.name;
    const output = await run(d);
    assert.ok(reads.includes(def.entry) && output.includes('<event>'), def.name+ch.name);
    const notes = await run(d,true);
    assert.ok(notes.includes(def.name) && !notes.includes('<event>'), def.entry);
    regionalChapters++;
  }
  d.事件.已完成事件 = [def.completedAliases?.[0] || def.name];
  await run(d); assert.ok(!reads.includes(def.entry), def.name);
}
for (const daily of runtime.registeredDaily) {
  const d = storyData();
  const source = registered.get(daily.entry).source;
  const name = source.match(/门禁放行\('([^']+)'\)/)?.[1];
  assert.ok(name, daily.name);
  // 玩家离开触发地点、暂停长线，仍能收束上一轮等待回应的小事。
  d.事件.聚焦模式='暂停';
  d.事件.进度 = { [daily.name]: {名称:name,状态:'待回应'} };
  const old = structuredClone(d);
  await run(d); assert.ok(reads.includes(daily.entry));
  assert.deepEqual(JSON.parse(signal), { 集合:daily.name,名称:name,阶段:'end' }, daily.name);
  metadata.本轮触发日常 = signal;
  settle({stat_data:d},{stat_data:old});
  assert.ok(d.事件.已完成事件.includes(name) && !d.事件.进度[daily.name]);
  settle({stat_data:d},{stat_data:old});
  assert.equal(d.事件.已完成事件.filter(n=>n===name).length,1);
}
const oldDream = storyData();
Object.assign(oldDream.事件, {标题:'梦茧',开启:true,阶段:'集毒',进度:{蛇:true}});
oldDream.身份=['五毒教弟子']; oldDream.地点.地域='南疆';
assert.ok((await run(oldDream)).includes('蛇 (1/5)'));
assert.ok(reads.includes('[兼容]五毒教-梦茧旧线') && !reads.includes('[事件]五毒教-梦茧'));
oldDream.事件.聚焦模式='暂停';
settle({stat_data:oldDream},{stat_data:structuredClone(oldDream)});
assert.equal(oldDream.事件.标题,'梦茧');
assert.equal(oldDream.事件.进度.蛇,true);
await run(oldDream); assert.ok(!reads.includes('[兼容]五毒教-梦茧旧线'));
const dailyStart = storyData();
dailyStart.事件.聚焦模式='暂停';
await run(dailyStart); assert.ok(signal);
const started = JSON.parse(signal); metadata.本轮触发日常=signal;
settle({stat_data:dailyStart},{stat_data:structuredClone(dailyStart)});
assert.equal(dailyStart.事件.进度[started.集合].名称,started.名称);
console.log('PASS: ' + regionalChapters + ' regional chapter renders, 14 daily collections, legacy dream, pause and single settlement');

const ts = require('typescript');
function loadPanelModule(file, dependencies) {
  const js = ts.transpileModule(read('src/修仙状态栏/' + file), {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, esModuleInterop:true },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', js)(id => {
    assert.ok(id in dependencies, id); return dependencies[id];
  }, exports);
  return exports;
}
const controls = loadPanelModule('plotControls.ts', { './plotScheduling/registry':runtime });
const nodes = loadPanelModule('plotNodes.ts', {
  './plotScheduling/ancestorNodes.json':JSON.parse(read('src/修仙状态栏/plotScheduling/ancestorNodes.json')),
});
const focus = storyData(), name = nodes.ancestorName;
focus.历练[name] = { 类别:'剧情', 幕次:'第三幕', 当前节点:'WDZK-04', 本幕进行中:true };
controls.selectPlot(focus, name);
assert.equal(focus.事件.聚焦模式, '手动'); assert.equal(focus.事件.阶段, '第三幕');
controls.setPlotMode(focus, '暂停');
assert.throws(() => nodes.advancePlotNode(focus, name, 'WDZK-04', 'WDZK-05'));
controls.setPlotMode(focus, '自动'); assert.equal(focus.事件.标题, name);
assert.deepEqual(nodes.nextPlotNodes('WDZK-04').map(n => n.id), ['WDZK-05','WDZK-06']);
assert.deepEqual(nodes.nextPlotNodes('WDZK-06'), []);
assert.throws(() => nodes.advancePlotNode(focus, name, 'WDZK-04', 'WDZK-07'));
nodes.advancePlotNode(focus, name, 'WDZK-04', 'WDZK-05');
assert.throws(() => nodes.advancePlotNode(focus, name, 'WDZK-04', 'WDZK-06'));
nodes.advancePlotNode(focus, name, 'WDZK-05', 'WDZK-07');
assert.equal(focus.事件.阶段, '第四幕');
assert.equal(focus.修炼进度.境界, '金丹初期'); assert.deepEqual(focus.事件.已完成事件, []);
console.log('PASS: focus controls, pause/resume, manual branches and stale-node rejection');

// Ver.1.3 names used a middle dot. Older pending saves can carry the same spelling.
const pendingLegacy = storyData();
pendingLegacy.事件.进度 = { 五毒教日常:{名称:'五毒教·入宗介绍', 状态:'待回应'} };
const previousDaily = structuredClone(pendingLegacy);
metadata.本轮触发日常 = JSON.stringify({ 集合:'五毒教日常', 名称:'五毒教入宗介绍', 阶段:'end' });
settle({stat_data:pendingLegacy}, {stat_data:previousDaily});
assert.deepEqual(Array.from(pendingLegacy.事件.已完成事件), ['五毒教入宗介绍']);
assert.ok(!pendingLegacy.事件.进度.五毒教日常);

const pausedBefore = storyData();
Object.assign(pausedBefore.事件, { 聚焦模式:'暂停', 标题:'梦茧', 开启:true, 阶段:'集毒', 进度:{ 蛇:true } });
const pausedAfter = structuredClone(pausedBefore);
Object.assign(pausedAfter.事件, { 标题:'残简之秘', 阶段:'完结', 已完成事件:['梦茧','残简之秘','其他日常'], 进度:{ 蝎:true, 其他集合:{ 名称:'甲' } } });
settle({stat_data:pausedAfter}, {stat_data:pausedBefore});
assert.equal(pausedAfter.事件.标题,'梦茧');
assert.equal(pausedAfter.事件.阶段,'集毒');
assert.deepEqual(JSON.parse(JSON.stringify(pausedAfter.事件.进度)),{蛇:true,其他集合:{名称:'甲'}});
assert.deepEqual(Array.from(pausedAfter.事件.已完成事件),['其他日常']);
console.log('PASS: legacy pending aliases, paused standalone progress and independent daily settlement');

const pendingA = {stat_data:storyData()};
const pendingB = {stat_data:storyData()};
const signalB = JSON.stringify({集合:'五毒教日常',名称:'五毒分部',阶段:'start'});
const beginUpdate = vm.runInContext('trackDailyUpdate', ctx);
const switchChat = vm.runInContext('clearTriggeredDailyEvent', ctx);
beginUpdate(pendingA);
switchChat();
beginUpdate(pendingB);
metadata.本轮触发日常 = signalB;
settle(pendingA, {stat_data:storyData()});
settle(pendingA, {stat_data:storyData()});
assert.equal(metadata.本轮触发日常, signalB);
assert.ok(!pendingA.stat_data.事件.进度?.五毒教日常);
settle(pendingB, {stat_data:storyData()});
assert.equal(pendingB.stat_data.事件.进度.五毒教日常.名称, '五毒分部');
assert.ok(!metadata.本轮触发日常);
console.log('PASS: update started in another chat cannot consume the active chat daily signal');
