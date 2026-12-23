import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import _ from 'lodash';

const root = '../Cultivation-Card-Game';
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const module = { exports: {} };
const extension = process.env.ST_EJS_PATH || '../../../SillyTavern-1.16.0/data/default-user/extensions/ST-Prompt-Template/src/3rdparty/ejs.js';
if (fs.existsSync(extension)) {
  vm.runInNewContext(read(extension), { module, exports: module.exports });
} else {
  // Standalone CI can supply ejs@3 without the local Tavern installation.
  module.exports = (await import('ejs')).default;
  console.log('EJS runtime: npm fallback');
}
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
let chapters = 0, reads = [], signal = '', hookTitle = '';
async function run(data, openingRecordOnly = false, earthMode = '') {
  reads = [];
  signal = hookTitle = '';
  const ctx = { getMessageVar: (key, options = {}) => _.get({ stat_data: data }, key, options.defaults),
    getLocalVar: key => key === '本格地球设定' ? earthMode : undefined,
    getChatMessages: () => [], setLocalVar(key, value) {
      if (key === '本轮触发日常') signal = value;
      if (key === '本轮剧情引子') hookTitle = value;
    },
    async getwi(name, args) { reads.push(name); return registered.get(name).render({ ...ctx, ...args }); } };
  const text = (await dispatcher({ ...ctx, openingRecordOnly })).trim();
  assert.ok(reads.filter(n => n.startsWith('[事件]开局-')).length <= 1);
  assert.ok(reads.filter(n => registered.get(n).source.includes('openingChapter')).length <= 1);
  assert.ok((text.match(/【机缘引子：/g) || []).length <= 1);
  assert.ok((text.match(/\[日常互动：/g) || []).length <= 1);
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
const earthPlots = runtime.registeredPlots.filter(p => p.world === '地球');
const earthDaily = runtime.registeredDaily.filter(p => p.world === '地球');
const underworldPlots = runtime.registeredPlots.filter(p => p.world === '冥界');
const underworldDaily = runtime.registeredDaily.filter(p => p.world === '冥界');
assert.equal(underworldPlots.length, 37);
assert.equal(underworldDaily.length, 8);
assert.equal(earthPlots.length, 44);
assert.equal(earthDaily.length, 11);
assert.equal(runtime.registeredPlots.length - earthPlots.length - underworldPlots.length, 119);
assert.equal(runtime.registeredDaily.length - earthDaily.length - underworldDaily.length, 27);
assert.equal(Object.keys(runtime.plotHooks).length, 99 + earthPlots.length + underworldPlots.length);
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
  d.地点.世界 = def.world || '凡界';
  d.地点.地域 = Array.isArray(def.regionName) ? def.regionName[0] : def.regionName || '南疆';
  d.身份 = ['五毒教长老'];
  assert.deepEqual(Array.from(phaseMap[def.name]), Array.from(def.chapters, ch=>ch.name), def.name);
  for (const ch of def.chapters) {
    d.历练[def.name] = { 类别:'剧情', 本幕进行中:true, 阶段:ch.name };
    d.事件.标题 = def.name;
    const output = await run(d);
    assert.ok(reads.includes(def.entry) && output.includes('<event>'), def.name+ch.name);
    const notes = await run(d,true);
    assert.ok(notes.includes(def.name) && !notes.includes('<event>'), def.entry);
    if (def.world === '地球' || def.world === '冥界') {
      const ids = text => text.match(/^\[(?:DQ|MJ)-[A-Z]+-[A-Z0-9]+-\d+\]/gm) || [];
      assert.ok(ids(output).length);
      assert.deepEqual(ids(notes), ids(output), def.name + ch.name);
    }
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
  assert.ok(!metadata.本轮触发日常);
  // 重放同一结束信号，已兑现的物品、灵石与归档都不能再次变化。
  d.灵石 = { 下品: 17 };
  d.物品 = { 验收物品: { 数量: 1 } };
  const settled = JSON.stringify(d);
  metadata.本轮触发日常 = signal;
  settle({stat_data:d},{stat_data:old});
  assert.equal(JSON.stringify(d), settled, daily.name);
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
console.log('PASS: ' + regionalChapters + ' regional chapter renders, ' + runtime.registeredDaily.length + ' daily collections, legacy dream, pause and single settlement');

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

// 两个日常集合同时有资格时，仍只演出一个。已待回应的小事跨区优先于新地区开场。
const snow = storyData();
Object.assign(snow.地点, { 地域:'西域', 具体地点:'无垠雪山' });
snow.修炼进度.境界 = '炼气期';
snow.身份 = ['天玄剑宗弟子'];
snow.事件.聚焦模式 = '暂停';
const snowText = await run(snow);
assert.deepEqual(JSON.parse(signal), { 集合:'天玄剑宗日常', 名称:'晨练纠腕', 阶段:'start' });
assert.ok(snowText.includes('晨练纠腕') && !snowText.includes('雪麓择冰莲'));
snow.事件.进度 = { 雪山玉女沙海见闻:{名称:'雪麓择冰莲',状态:'待回应'} };
for (const location of ['西域','中原']) {
  if (location === '中原') snow.地点 = storyData().地点;
  const finish = await run(snow);
  assert.deepEqual(JSON.parse(signal), { 集合:'雪山玉女沙海见闻', 名称:'雪麓择冰莲', 阶段:'end' });
  assert.ok(!finish.includes('晨练纠腕') && finish.includes('雪麓择冰莲'));
}
console.log('PASS: competing daily collections and cross-region pending priority');

// 真实组合渲染：只有聚焦线可读取整幕。未选中的线即使正文最后被过滤，也不应发生 getwi。
const plots = new Map(runtime.registeredPlots.map(p => [p.name, p.entry]));
const chaptersRead = () => reads.filter(entry => [...plots.values()].includes(entry));
const spirit = storyData();
const spiritTitle = '璇玑百炉问天工';
Object.assign(spirit.地点, { 世界:'灵界', 地域:'星坠大陆', 具体地点:'万机斗场' });
spirit.修炼进度.境界 = '化神初期';
assert.ok((await run(spirit)).includes(runtime.plotHooks[spiritTitle]));
assert.deepEqual(chaptersRead(), []);
assert.equal(hookTitle, spiritTitle);
metadata.本轮剧情引子 = hookTitle;
const unseen = structuredClone(spirit);
spirit.事件.已发现剧情 = [spiritTitle];
settle({stat_data:spirit}, {stat_data:unseen});
controls.selectPlot(spirit, spiritTitle);
assert.ok((await run(spirit)).includes('第一幕'));
assert.deepEqual(chaptersRead(), [plots.get(spiritTitle)]);
spirit.地点.世界 = '凡界';
await run(spirit);
assert.deepEqual(chaptersRead(), [], '跨界后不读取灵界正文');
const marsh = storyData();
Object.assign(marsh.地点, { 地域:'南疆', 具体地点:'云梦泽' });
marsh.修炼进度.境界 = '化神初期';
const a = '桃源一梦换浮生', b = '沉郢九歌抢残简', c = '女娲止水镇鸿蒙';
const before = structuredClone(marsh);
const free = await run(marsh);
assert.deepEqual(chaptersRead(), []);
assert.equal(hookTitle, a);
assert.ok(free.includes('【机缘引子：' + a + '】'));
const recorder = await run(marsh, true);
assert.deepEqual(chaptersRead(), []);
assert.equal(hookTitle, a);
assert.ok(recorder.includes('/事件/已发现剧情/-') && recorder.includes(a) && !recorder.includes('<event>'));
assert.deepEqual(marsh, before, '渲染引子不代替实际发现');
controls.selectPlot(marsh, a);
assert.equal(marsh.事件.标题, '', '未发现不能手动选择');
const learned = structuredClone(marsh);
assert.equal(JSON.parse(signal).名称, '木兽试骨');
metadata.本轮触发日常 = signal;
metadata.本轮剧情引子 = hookTitle;
learned.事件.已发现剧情 = [a,b];
settle({stat_data:learned}, {stat_data:before});
assert.equal(learned.事件.进度.翠玉千形山城见闻.名称, '木兽试骨');
assert.deepEqual(Array.from(learned.事件.已发现剧情), [a], '只登记当轮实际引子');
assert.deepEqual(learned.历练, {});
assert.equal(learned.事件.标题, '');
marsh.事件.已发现剧情 = learned.事件.已发现剧情;
await run(marsh);
assert.equal(hookTitle, b);
assert.deepEqual(chaptersRead(), []);
marsh.事件.标题 = a;
marsh.事件.开启 = false;
await run(marsh);
assert.deepEqual(chaptersRead(), [plots.get(a)], '自由模式明确参与');
marsh.历练[a] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:true };
marsh.事件.开启 = true;
const focused = await run(marsh);
assert.equal(JSON.parse(signal).名称, '木兽试骨', '聚焦整幕仍可并行演出当地小事');
assert.deepEqual(chaptersRead(), [plots.get(a)]);
assert.equal(hookTitle, b);
assert.ok(focused.includes('【机缘引子：' + b + '】'));
const alreadyActive = structuredClone(marsh);
metadata.本轮剧情引子 = hookTitle;
marsh.事件.已发现剧情.push(b);
settle({stat_data:marsh}, {stat_data:alreadyActive});
assert.equal(marsh.事件.标题, a, '发现不抢占正在进行的整幕');
assert.deepEqual(Array.from(marsh.事件.已发现剧情), [b]);
controls.selectPlot(marsh, b);
assert.equal(marsh.事件.标题, b);
assert.equal(marsh.事件.开启, false);
assert.equal(marsh.历练[b], undefined);
const nextPlot = await run(marsh);
assert.ok(nextPlot.includes('第一幕'));
assert.deepEqual(chaptersRead(), [plots.get(b)]);
assert.equal(hookTitle, c, '手动聚焦仍可发现其他线');
marsh.历练[b] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:false };
controls.selectPlot(marsh, b);
assert.ok((await run(marsh)).includes('第二幕'));
assert.deepEqual(chaptersRead(), [plots.get(b)]);
marsh.修炼进度.境界 = '筑基初期';
await run(marsh);
assert.deepEqual(chaptersRead(), [], '手动等待不能回退到另一个活动幕');
assert.equal(hookTitle, '');
marsh.修炼进度.境界 = '化神初期';
marsh.历练[b] = { 类别:'剧情', 阶段:'第二幕', 本幕进行中:true };
for (const selected of [a,b]) {
  controls.selectPlot(marsh, selected);
  await run(marsh);
  assert.deepEqual(chaptersRead(), [plots.get(selected)]);
  assert.equal(hookTitle, c);
  assert.ok(marsh.历练[a].本幕进行中 && marsh.历练[b].本幕进行中);
}
marsh.事件.已完成事件.push(c);
await run(marsh);
assert.equal(hookTitle, '');
marsh.事件.已完成事件 = [];
controls.setPlotMode(marsh, '暂停');
await run(marsh);
assert.deepEqual(chaptersRead(), []);
assert.equal(hookTitle, '');
console.log('PASS: 云梦泽 discovery, manual first chapter, switching, gating and pause. Rendered chars incl. daily:', { free:free.length, focused:focused.length });

// 门派资格不是专属开局。选择只改聚焦，运行时还需核对身份、地点和境界。
const dream = storyData();
const dreamTitle = '五毒教梦茧';
dream.事件.已发现剧情 = [dreamTitle, dreamTitle, name, '未知剧情'];
assert.deepEqual(controls.selectablePlotNames(dream), [dreamTitle]);
controls.selectPlot(dream, dreamTitle);
assert.equal(dream.事件.标题, dreamTitle);
assert.equal(dream.事件.阶段, '');
assert.equal(dream.事件.开启, false);
assert.deepEqual(dream.历练, {});
Object.assign(dream.地点, { 地域:'南疆', 具体地点:'五毒教' });
dream.修炼进度.境界 = '炼气后期';
await run(dream);
assert.deepEqual(chaptersRead(), []);
dream.身份 = ['五毒教弟子'];
await run(dream);
assert.deepEqual(chaptersRead(), [plots.get(dreamTitle)]);
dream.事件.已完成事件 = ['梦茧'];
assert.deepEqual(controls.selectablePlotNames(dream), []);
await run(dream);
assert.deepEqual(chaptersRead(), []);
console.log('PASS: sect eligibility, discovered-only selection and legacy completion alias');

// 地球使用真实索引与入口，记录渲染字符数，不估算请求 token。
{
  const sample = (地域, 具体地点, 境界 = '练气中期') => ({
    ...storyData(), 地点: { 世界:'地球', 地域, 具体地点 }, 修炼进度: { 境界 },
  });
  const d = sample('中国', '北京');
  const [first, second] = ['京华阵理辨真源', '居庸叠关镇风令'];
  const chars = { idle: (await run(sample('中国','无人山道'))).length };
  assert.equal(chars.idle, 0);
  chars.discovery = (await run(sample('中国','居庸关'))).length;
  assert.equal(hookTitle, second);
  assert.deepEqual(chaptersRead(), []);
  assert.ok(!signal);
  await run(d);
  assert.equal(hookTitle, first);
  assert.deepEqual(chaptersRead(), []);
  assert.equal(JSON.parse(signal).阶段, 'start');
  assert.deepEqual(controls.selectablePlotNames(d), []);
  d.事件.已发现剧情 = [first];
  controls.selectPlot(d, first);
  for (const mode of ['传统地球','无灵气']) {
    for (const recorder of [false,true]) {
      assert.equal(await run(d,recorder,mode), '');
      assert.ok(!signal && !hookTitle);
      assert.deepEqual(chaptersRead(), []);
    }
  }
  const together = await run(d);
  chars.parallel = together.length;
  assert.equal(hookTitle, second);
  assert.ok(signal && together.includes('[DQ-CN-002-01]'));
  assert.deepEqual(chaptersRead(), [plots.get(first)]);
  d.历练[first] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:true };
  d.事件.已发现剧情.push(second);
  controls.selectPlot(d, second);
  await run(d);
  assert.deepEqual(chaptersRead(), [plots.get(second)]);
  d.历练[second] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:false };
  await run(d);
  assert.deepEqual(chaptersRead(), []);
  d.修炼进度.境界 = '筑基初期';
  assert.ok((await run(d)).includes('当前允许了解的幕次：第二幕'));
  controls.selectPlot(d, first);
  assert.ok((await run(d)).includes('[DQ-CN-002-01]'));
  assert.ok(d.历练[first].本幕进行中);
  const solo = sample('中国','居庸关');
  solo.历练[second] = { 类别:'剧情', 幕次:'第一幕', 本幕进行中:true };
  chars.focus = (await run(solo)).length;
  assert.deepEqual(chaptersRead(), [plots.get(second)]);
  assert.ok(!signal && !hookTitle);
  controls.setPlotMode(d,'暂停');
  await run(d);
  assert.ok(signal && !hookTitle);
  assert.deepEqual(chaptersRead(), []);
  const pending = JSON.parse(signal);
  d.事件.进度 = { [pending.集合]: { 名称:pending.名称, 状态:'待回应' } };
  d.地点 = { 世界:'冥界', 地域:'中国', 具体地点:'北京' };
  await run(d);
  assert.deepEqual(JSON.parse(signal), {...pending, 阶段:'end'});
  delete d.事件.进度;
  controls.setPlotMode(d,'自动');
  await run(d);
  assert.ok(!signal && !hookTitle);
  assert.deepEqual(chaptersRead(), []);
  for (const [area, site, expected] of [
    ['意大利','罗马','罗马圣钥辩水契'], ['法国','圣米歇尔','圣米歇尔镇潮钟'],
    ['美国','波士顿','波士顿永约暗契案'], ['英国','伦敦','巨石逆日辩旧契'],
    ['日本','东京都',''], ['英国','蒙恩大学',''],
  ]) {
    await run(sample(area,site));
    assert.equal(hookTitle, expected, area + site);
  }
  for (const level of ['凡人','炼气初期','练气后期','筑基初期','金丹初期','炼虚后期']) {
    const sea = sample('北太平洋','公海监测平台',level);
    for (const title of ['公海裂隙截异舟','公海通道初渡凡界','公海联防截暗艇']) {
      sea.事件.已发现剧情 = [title];
      controls.selectPlot(sea,title);
      await run(sea);
      assert.deepEqual(chaptersRead(), /气|筑基/.test(level) ? [plots.get(title)] : []);
    }
  }
  console.log('PASS: 地球发现、聚焦、日常、跨界和地点别名，渲染字符数', chars);
}

// 冥界跨域通用线、旧档及待回应与地球共用同一入口。
{
  const sample = (地域, 具体地点, 境界 = '练气后期') => ({
    ...storyData(), 地点:{ 世界:'冥界', 地域, 具体地点 }, 修炼进度:{ 境界 },
  });
  const d = sample('黄泉驿野','歇灯镇');
  const first = '黄泉驿路护新灯', second = '失灯岔路校旧碑';
  const idle = await run(sample('阴都盆地','无名荒坡'));
  assert.equal(idle, '');
  const discovery = await run(sample('黄泉驿野','失灯岔路'));
  assert.equal(hookTitle, second);
  assert.deepEqual(chaptersRead(), []);
  assert.ok(!signal);
  await run(d);
  assert.equal(hookTitle,first);
  assert.deepEqual(chaptersRead(), []);
  assert.equal(JSON.parse(signal).阶段,'start');
  d.历练[first] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:true };
  const parallel = await run(d);
  assert.equal(hookTitle,second);
  assert.ok(signal && parallel.includes('[MJ-HQ-DY-01]'));
  assert.deepEqual(chaptersRead(),[plots.get(first)]);
  d.事件.已发现剧情 = [second];
  controls.selectPlot(d,second);
  await run(d);
  assert.deepEqual(chaptersRead(),[plots.get(second)]);
  controls.selectPlot(d,first);
  await run(d);
  assert.deepEqual(chaptersRead(),[plots.get(first)]);
  d.历练[first].本幕进行中 = false;
  d.历练[second] = { 类别:'剧情', 阶段:'第一幕', 本幕进行中:true };
  await run(d);
  assert.deepEqual(chaptersRead(),[]);
  d.修炼进度.境界 = '金丹初期';
  assert.ok((await run(d)).includes('当前允许了解的幕次：第二幕'));
  controls.setPlotMode(d,'暂停');
  await run(d);
  assert.deepEqual(chaptersRead(),[]);
  const pending = JSON.parse(signal);
  d.事件.进度 = { [pending.集合]:{ 名称:pending.名称, 状态:'待回应' } };
  d.地点 = { 世界:'地球',地域:'中国',具体地点:'北京' };
  await run(d);
  assert.deepEqual(JSON.parse(signal),{ ...pending,阶段:'end' });
  const solo = sample('黄泉驿野','失灯岔路');
  // 驿野还有全域引子。模拟其他机缘均已发现、当前线仅有旧档历练。
  solo.事件.已发现剧情 = underworldPlots.map(p => p.name).filter(n => n !== second);
  solo.历练[second] = { 类别:'剧情', 幕次:'第一幕', 本幕进行中:true };
  const focus = await run(solo);
  assert.ok(!signal && !hookTitle && focus.includes('[MJ-HQ-SD-01]'));
  solo.地点.世界 = '凡界';
  await run(solo);
  assert.ok(!reads.some(key => key.startsWith('[事件]冥界-')));
  const rescue = sample('南岸诸境','续灯观','元婴初期');
  const title = '失形游魂求补骨';
  rescue.事件.已发现剧情 = [title];
  controls.selectPlot(rescue,title);
  await run(rescue);
  assert.deepEqual(chaptersRead(),[]);
  rescue.历练[title] = { 类别:'剧情',阶段:'第一幕',本幕进行中:false };
  assert.ok((await run(rescue)).includes('[MJ-TY-04-03]'));
  for (const level of ['炼虚初期','返虚初期']) {
    const mirror = sample('远冥边地','断照镜窟',level);
    mirror.历练.断照镜窟辨伪讯 = { 类别:'剧情',阶段:'第一幕',本幕进行中:false };
    assert.ok((await run(mirror)).includes('当前允许了解的幕次：第二幕'));
  }
  console.log('PASS: 冥界调度与跨界隔离，渲染字符数', {
    idle:idle.length, discovery:discovery.length, focus:focus.length, parallel:parallel.length,
  });
}
