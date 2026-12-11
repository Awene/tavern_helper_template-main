import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { normalizeTasks } from '../util/cultivation-tasks.js';
import * as calendar from '../util/cultivation-calendar.js';
import { normalizeStringArray } from '../util/string-array.ts';
import { describeMvuRequestError, installMvuRequestGuard } from '../util/mvu-request-errors.js';
const require = createRequire(import.meta.url), { z } = require('zod'), _ = require('lodash');
const read = path => fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const plain = value => JSON.parse(JSON.stringify(value));
const card = read('../Cultivation-Card-Game/脚本/变量结构.js');
const context = vm.createContext({ z, _, YAML: require('yaml'), $() {}, console });
vm.runInContext(card.replace(/^import .*;\n/, '').replace('export const Schema', 'const Schema'), context);
const frontend = { exports: {} };
new Function('module', 'exports', 'require', '_', ts.transpileModule(read('src/修仙状态栏/schema.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText)(frontend, frontend.exports, name => name.includes('cultivation-tasks') ? { normalizeTasks }
  : name.includes('cultivation-calendar') ? calendar : name.includes('string-array') ? { normalizeStringArray } : require(name), _);

// 从 Ver.1.3 实际发布 PNG 读取当时的初始化档案与变量脚本。
const releasedCard = fs.readFileSync('../Cultivation-Card-Game/发布文件/Ver.1.3/本格修仙 Ver.1.3.png');
function readReleasedCharacter(bytes) {
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    const payload = bytes.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === 'tEXt' && payload.toString('ascii', 0, 6) === 'chara\0') {
      return JSON.parse(Buffer.from(payload.subarray(6).toString(), 'base64').toString()).data;
    }
  }
  throw new Error('Ver.1.3 角色卡缺少 chara');
}
const released = readReleasedCharacter(releasedCard);
const initEntry = released.character_book.entries.find(e => e.comment.startsWith('[initvar]'));
const oldState = require('yaml').parse(initEntry.content);
assert.deepEqual(oldState.任务, { 聚焦任务:null, 已完成任务:[], 条目:{} });
oldState.寿元.生日=7000;
oldState.寿元.冥族停龄=true;
oldState.修炼进度.上次突破时间点=7025;
oldState.__custom_start__ = { flags:['专属开局'], story:'story-test', districtSetting:'旧开局扩展' };
oldState.其他插件 = { 记录:'原值' };
oldState.任务 = { 聚焦任务:'守门', 已完成任务:['领牌'], 条目:{ 守门:{ 状态:'待结算', 奖励:'十灵石', 进展:'已交接' } } };
Object.assign(oldState.事件, { 开启:true, 标题:'梦茧', 阶段:'集毒', 已完成事件:['五毒教·入宗介绍'], 进度:{ 蛇:true } });
const archiveSchema = released.extensions.tavern_helper.scripts.find(script => script.name === '变量结构');
assert.ok(archiveSchema);
const releasedContext = vm.createContext({ z, _, YAML:require('yaml'), $(){}, console });
vm.runInContext(archiveSchema.content.replace(/^import .*?;\r?\n/, '').replace('export const Schema', 'const Schema'), releasedContext);
const archivedSave = plain(vm.runInContext('Schema', releasedContext).parse(oldState));
for (const schema of [vm.runInContext('Schema', context), frontend.exports.CultivationStatusSchema]) {
  const migrated = plain(schema.parse(archivedSave));
  assert.equal(migrated.历练.守门.进展,'已交接');
  assert.equal(migrated.历练.守门.状态,'待结算');
  assert.equal(migrated.历练.守门.奖励,'十灵石');
  assert.equal(migrated.事件.聚焦任务,'守门');
  assert.deepEqual(migrated.事件.已完成任务,['领牌']);
  assert.equal(migrated.事件.标题,'梦茧');
  assert.deepEqual(migrated.事件.进度,{ 蛇:true });
  assert.deepEqual(migrated.事件.已完成事件,['五毒教·入宗介绍']);
  for (const [key, value] of Object.entries(archivedSave)) {
    if (key !== '任务' && key !== '事件') assert.deepEqual(migrated[key],value,key);
  }
  assert.deepEqual(plain(schema.parse(migrated)),migrated);
  for (const malformed of [{ 标题:null, 阶段:32, 进度:null }, { 进度:'{"蛇":true}' }]) {
    const state = plain(schema.parse({ 任务:JSON.stringify(oldState.任务), 事件:JSON.stringify(malformed) }));
    assert.equal(state.事件.聚焦任务,'守门');
    assert.equal(state.事件.阶段,'');
    if (malformed.进度) assert.deepEqual(state.事件.进度,{蛇:true});
  }
}
const legacy = { 聚焦任务: '寻人', 已完成任务: ['入门', '入门', ' 领牌 ', 42], 寻人: { 进展: '找到线索', 截止时间: '公元2026年2月3日' } };
const saved = structuredClone(legacy);
for (const schema of [vm.runInContext('Schema', context), frontend.exports.CultivationStatusSchema]) {
  const state = schema.parse({ 地点: { 世界: '地球' }, 任务: legacy });
  assert.equal(state.事件.聚焦任务, '寻人');
  assert.deepEqual(plain(state.事件.已完成任务), ['入门', '领牌']);
  assert.equal(state.历练.寻人.进展, '找到线索');
  assert.equal(state.历练.寻人.截止时间.年, 7026);
  assert.equal(state.历练.寻人.类别, '委托');
  assert.ok(!Object.hasOwn(state, '任务'));
  assert.deepEqual(plain(schema.parse(state)), plain(state));
  assert.deepEqual(plain(schema.parse({}).历练), {});
  const mixed = schema.parse({ 任务: { 条目: { 寻人: { 奖励: '丹药', 进展: '旧' } } },
    历练: [{ 名称: '寻人', 进展: '新' }, { 名称: '山门', 当前节点: 'A1', 状态: ' 待抉择 ', 本幕进行中: '否' }] });
  assert.equal(mixed.历练.寻人.奖励, '丹药');
  assert.equal(mixed.历练.寻人.进展, '新');
  assert.equal(mixed.历练.山门.类别, '剧情');
  assert.equal(mixed.历练.山门.状态, '待抉择');
  assert.equal(mixed.历练.山门.本幕进行中, false);
  const wrapped = schema.parse({ 历练: { 条目: { 访仙: { 进展: ['见到山门', '已通传'], 状态: '待选择' } } } });
  assert.equal(wrapped.历练.访仙.进展, '见到山门；已通传');
  assert.equal(wrapped.历练.访仙.状态, '待抉择');
  const loose = schema.parse({ 历练: '{"护送":"已抵达","寻路":{"状态":"错字"},"空":null}' });
  assert.equal(loose.历练.护送.进展, '已抵达');
  assert.equal(loose.历练.寻路.状态, '进行中');
  assert.ok(!Object.hasOwn(loose.历练, '空'));
}
assert.deepEqual(legacy, saved, 'migration does not mutate old snapshot');
const patch = vm.runInContext('jsonPatchPreprocessor', context);
const variables = { stat_data: { 任务: legacy } };
const commands = [{ type: 'set', args: ['任务.寻人.进展', '新线索'] }, { type: 'set', args: ['任务.聚焦任务', '寻人'] },
  { type: 'insert', args: ['任务', '护送', { 目标: '抵达' }] }, { type: 'delete', args: ['任务', '寻人'] }];
patch(variables, commands);
assert.equal(commands[0].args[0], '历练.寻人.进展');
assert.equal(commands[1].args[0], '事件.聚焦任务');
assert.equal(commands[2].args[0], '历练');
assert.equal(commands[3].args[0], '历练');
assert.equal(variables.stat_data.事件.聚焦任务, '寻人');

for (const value of ['正常剧情中提到 PROHIBITED_CONTENT', '<UpdateVariable><JSONPatch>[{"op":"replace","path":"/任务/条目/测试/进展","value":"Error: 401"}]</JSONPatch></UpdateVariable>',
  '{"analysis":"PROHIBITED_CONTENT", "json_patch":[]}', { text: '正常工具调用', tool_calls: [] }]) assert.equal(describeMvuRequestError(value), null);
for (const [value, expected] of [
  ['{"error":{"code":400,"message":"PROHIBITED_CONTENT"}}', '内容限制'],
  ['API request failed: PROHIBITED_CONTENT', '内容限制'],
  [{ promptFeedback: { blockReason: 'SAFETY' } }, '内容限制'],
  [{ error: { code: 401, message: 'secret-key-must-not-be-echoed' } }, '鉴权失败'],
  [new Error('429 quota exceeded'), '额度'], [new Error('503 overloaded'), '暂时不可用'],
  [new Error('Failed to fetch'), '网络'],
]) assert.ok(describeMvuRequestError(value).includes(expected));
const notices = [];
const refused = 'blockReason: PROHIBITED_CONTENT\nblockReasonMessage: The prompt could not be submitted.';
const rows = [{ role: 'assistant', message: refused }, { role: 'user', message: refused }, { role: 'assistant', message: '剧情' }];
const reader = { getChatMessages: () => rows };
const restoreReader = installMvuRequestGuard(reader, () => {});
assert.deepEqual(reader.getChatMessages().map(row => row.message), ['', refused, '剧情']);
assert.equal(rows[0].message, refused);
restoreReader();
assert.equal(reader.getChatMessages(), rows);
assert.match(describeMvuRequestError(refused), /内容限制/);
let response = '{"error":{"message":"PROHIBITED_CONTENT"}}', parsing = 0;
const scope = { generateRaw: async () => response, generate: async () => { throw new Error('401 invalid api key'); } };
const original = scope.generateRaw;
const restore = installMvuRequestGuard(scope, message => notices.push(message));
await assert.rejects(async () => { await scope.generateRaw(); parsing++; }, /内容限制/);
assert.equal(parsing, 0, 'API error is stopped before patch parsing');
await assert.rejects(scope.generate(), /401/);
assert.ok(notices.some(message => message.includes('鉴权失败')));
response = '<UpdateVariable><JSONPatch>[]</JSONPatch></UpdateVariable>';
assert.equal(await scope.generateRaw(), response);
restore(); assert.equal(scope.generateRaw, original);
const aborted = { generate: async () => { throw new DOMException('Stopped', 'AbortError'); } };
const before = notices.length;
installMvuRequestGuard(aborted, message => notices.push(message));
await assert.rejects(aborted.generate(), { name: 'AbortError' });
assert.equal(notices.length, before);
// 内嵌副本与源一致，避免发布卡和前端采用不同迁移规则。
for (const file of ['变量结构.js', '【本格修仙】MVU核验.js']) assert.ok(read('../Cultivation-Card-Game/脚本/' + file).includes(read('util/cultivation-tasks.js').replace('export function', 'function').trim()));
assert.ok(read('../Cultivation-Card-Game/脚本/MVU.js').includes(read('util/mvu-request-errors.js').replaceAll('export function', 'function').trim()));
// 提示词生成不能依赖后台迁移先完成：三个视图均应将旧结构输出为新结构。
const ejsModule = { exports: {} };
vm.runInNewContext(read('D:/application/Tavern/SillyTavern-1.16.0/data/default-user/extensions/ST-Prompt-Template/src/3rdparty/ejs.js'), { module: ejsModule, exports: ejsModule.exports });
const variablesRoot = '../Cultivation-Card-Game/世界书/变量/';
for (const file of fs.readdirSync(variablesRoot).filter(name => name.includes('输出列表') && name.endsWith('.ejs'))) {
  for (const data of [{}, { 任务: legacy }, normalizeTasks({ 任务: legacy }), { 任务: { 聚焦任务: '失效任务', 已完成任务: ['完成', '完成'], 条目: {} } }]) {
    const snapshot = plain(data);
    const output = ejsModule.exports.render(read(variablesRoot + file), { _, YAML: require('yaml'), getMessageVar: () => data, getvar: () => '[]' }, { escape: value => String(value) });
    const actual = require('yaml').parse(output.match(/<status_current_variable>([\s\S]*?)<\/status_current_variable>/)[1]);
    assert.ok(!Object.hasOwn(actual, '任务'), file);
    assert.deepEqual(actual.历练, plain(normalizeTasks(data).历练), file);
    assert.deepEqual(actual.事件, plain(normalizeTasks(data).事件), file);
    assert.deepEqual(plain(data), snapshot, 'prompt fallback must not rewrite saved variables');
  }
}
console.log('PASS: task schemas, migration, legacy patch paths, calendar preservation, API failure interception, normal replies and cancellation.');
