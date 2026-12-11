import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config, store, exporter } from './test_start_selection.mjs';
let checks = 0;
const check = (v, msg) => {
  assert.ok(v, msg);
  checks++;
};
const general = ['story-zayou', 'story-yinyu', 'story-fuchou', 'story-dadao', 'story-fan-zhigen', 'story-fan-renjian', 'story-wanderer-auction'];
const removed = ['story-tianxuan-zayou', 'story-lingfeng-yueye', 'story-liuli-baicao', 'story-nanjiang-fox'];
const filename = fileURLToPath(new URL('../../Cultivation-Card-Game/Doc/世界书设定相关/开局清单.csv', import.meta.url));
if (!process.argv.includes('--csv-patch')) {
  const catalog = fs.readFileSync(filename, 'utf8');
  const ids = Array.from(catalog.matchAll(/^"\d+","(story-[^"]+)"/gm), match => match[1]);
  assert.deepEqual(ids.sort(), Array.from(config.stories, story => story.id).sort(), 'documented and selectable openings match');
}

for (const id of general.filter(id => id !== 'story-wanderer-auction')) {
  const story = config.findStory(id);
  check(story.body.length >= (id === 'story-zayou' ? 200 : 300) && story.constraints.必须人形, id + ' concrete scene and matching shape constraint');
}
check(!config.findStory('story-zayou').body.includes('铜环') && config.findStory('story-zayou').body.endsWith('你的灵根资质开始显现。'), 'root-testing opening ends at the test');
for (const id of removed) check(!config.findStory(id), 'deleted story absent');
for (const story of config.stories) {
  check(story.类型 === (general.includes(story.id) || !!story.初始宗门 || story.id.startsWith('story-earth-') ? '通用' : '特殊'), story.id + ' category');
  check(story.constraints.世界?.length > 0, story.id + ' explicit worlds');
  const c = story.constraints || {};
  store.resetAll();
  if (c.地球设定) store.selection.地球设定 = c.地球设定;
  store.setRace(c.种族?.[0] || '人族');
  const loc =
    c.locationIds?.[0] ||
    config.locations.find(l => (!story.settings.世界 || l.世界 === story.settings.世界) && (!c.regionIds || c.regionIds.includes(config.findLocationPath(l.id).region.id))).id;
  store.selectLocation(loc);
  store.setGender(c.性别 || (c.性别禁止?.includes('男') ? '女' : '男'));
  store.setVirgin(c.元阳元阴状态 ?? true);
  store.toggleRootElement(c.灵根五行任意?.[0] || '水');
  store.selectMenpai(c.门派归属?.[0] || '');
  const sel = JSON.parse(JSON.stringify(store.selection));
  check(config.isStoryAvailable(story, sel), story.id + ' reachable');
  check(config.whyStoryUnavailable(story, sel).length === 0, story.id + ' reasons consistent');
  store.selectStory(story.id);
  if (story.初始宗门) store.selection.开局宗门名称 = '青灯宗';
  const data = exporter.buildInitialStatData(store.selection);
  const prompt = exporter.generateAIPrompt(store.selection);
  check(!/凡人(?:初期|中期|后期)/.test(prompt), story.id + ' no mortal subrealm in prompt');
  check(data.修炼进度.境界 === config.realmLabel(story.settings.初始境界), story.id + ' exported realm');
  if (story.settings.初始境界.大境界 !== '凡人') {
    check(
      !config.isStoryAvailable(story, { ...sel, root: { ...sel.root, elements: ['无'] } }),
      story.id + ' cultivator needs root',
    );
  } else {
    check(story.settings.初始境界.小境界 === '' && data.寿元.寿命 === 100, story.id + ' mortal data');
  }
  if (c.种族)
    for (const race of config.races) {
      if (!c.种族.includes(race.name))
        check(!config.isStoryAvailable(story, { ...sel, 种族: race.name }), story.id + ' race restriction');
    }
  if (c.必须人形) {
    for (const race of config.races.filter(r => r.canChooseTransformation && (!c.种族 || c.种族.includes(r.name)))) {
      check(
        !config.isStoryAvailable(story, { ...sel, 种族: race.name, 种族可化形: false }),
        story.id + ' shape restriction',
      );
    }
  }
}
// 通用开局覆盖三界、九族；两个凡人开局不把凡人等同于人族或凡体。
for (const id of general)
  for (const race of config.races) {
    const story = config.findStory(id);
    store.resetAll();
    store.setRace(race.name);
    store.toggleRootElement(id === 'story-fan-zhigen' ? '无' : '水');
    store.setRaceTransformation(!!story.constraints?.必须人形);
    for (const world of config.LOCATION_WORLDS.filter(w => w.name !== '地球')) {
      if (!config.isWorldAvailable(world.name, race.name)) continue;
      store.selectLocation(world.regions[0].children[0].id);
      check(config.isStoryAvailable(story, store.selection), id + race.name + world.name);
    }
  }
check(config.realmLabel({ 大境界: '凡人', 小境界: '初期' }) === '凡人', 'legacy mortal realm');
store.presets.push({ id: 'removed-story', name: '旧剧本', selection: { ...store.selection, storyId: removed[0] } });
store.loadPreset('removed-story');
check(store.selection.storyId === null, 'removed preset story cleared');
const legacyCustom = { ...config.emptyCustomStory(), id: 'legacy-mortal', name: '凡人', body: '日常', 类型: '散修' };
legacyCustom.settings.初始境界 = { 大境界: '凡人', 小境界: '初期' };
store.presets.push({ id: 'legacy-mortal', name: '旧凡人', selection: { ...store.selection, customStory: legacyCustom, storyId: legacyCustom.id } });
store.loadPreset('legacy-mortal');
check(store.selection.customStory.类型 === '通用' && store.selection.customStory.settings.初始境界.小境界 === '', 'custom preset migration');
check(!exporter.generateAIPrompt(store.selection).includes('凡人初期'), 'custom legacy prompt');
console.log(`${checks} story catalog checks passed.`);

if (process.argv.includes('--csv-patch')) {
  const old = fs.readFileSync(filename, 'utf8');
  const header = old.replace(/^\uFEFF/, '').split(/\r?\n/)[0];
  const quote = v => '"' + String(v ?? '').replaceAll('"', '""') + '"';
  const rows = config.stories.map((s, i) => {
    const c = s.constraints || {};
    const t = s.settings.时间;
    const requirements = [...config.describeConstraints(c)];
    requirements.unshift(s.settings.世界 ? '世界：' + s.settings.世界 : '世界：凡界 / 灵界 / 冥界');
    if (s.settings.初始境界.大境界 !== '凡人') requirements.unshift('须有灵根');
    requirements.push('出生地须对种族开放（冥界仅冥族）');
    const notes = [];
    if (s.id === 'story-earth-dongfeng') notes.push('修仙历7026-01-01；18岁人族学生，原学校检测后自愿转学；北京报到首日，凡人且有灵根；身份按新生导出');
    if (s.类型 === '通用' && !s.初始宗门) notes.push('正文适配所选界域、种族与形态；宗门沿用玩家选择');
    if (s.id === 'story-fan-zhigen') notes.push('无灵根凡人，秘法尚未施行；植根及修炼在后续剧情结算');
    if (s.id === 'story-fan-renjian') notes.push('凡人不等于人族、凡体或无灵根；不设小境界');
    if (s.id === 'story-liuli-shennong') notes.push('神农血脉限定人族；剧情含引气过程，开局变量为炼气初期');
    if (s.id === 'story-wudu-init') notes.push('进食与血肉生理限定生物类人形');
    if (s.id === 'story-wanderer-spirit-plant') notes.push('自然灵物成灵，支持水灵、木灵等本体；种类自由填写');
    if (c.剧本指定种类) notes.push('本体由剧本指定，输入须留空；可化形不等于登场时必须保持人形');
    if (c.locationIds || c.regionIds) notes.push('固定地点与已知宗门所在世界均校验');
    notes.push('返回重选及预设读取时撤销失效选择');
    return [
      i + 1,
      s.id,
      s.name,
      s.subtitle,
      s.类型,
      s.剧情 ? '是' : '否',
      s.recommend,
      s.desc,
      `${t.年}-${String(t.月).padStart(2, '0')}-${String(t.日).padStart(2, '0')} ${t.时辰 || ''}`,
      s.初始宗门 ? '玩家填写宗门名称；初始为宗主' : s.类型 === '通用' ? '随所选门派；未选为散修' : s.settings.宗门,
      s.初始宗门 ? '是' : '否',
      config.realmLabel(s.settings.初始境界),
      requirements.join('；'),
      c.种族?.join(' / ') || '不限主种族',
      c.种族?.length === 1 && c.种族[0] === '人族' ? '是' : '否',
      c.必须人形 ? '天然人形或开启可化形' : '不限制化形开关',
      c.种族细分必须为空 ? '是' : '否',
      c.剧本指定种类 || '无',
      notes.join('；'),
      (s.tags || []).join(' / '),
      (c.世界 || [s.settings.世界 || '凡界', '灵界', '冥界']).join(' / '),
    ]
      .map(quote)
      .join(',');
  });
  const next = header + '\n' + rows.join('\n');
  console.log(
    '*** Begin Patch\n*** Update File: ' +
      filename +
      '\n@@\n' +
      old
        .trimEnd()
        .split(/\r?\n/)
        .map(l => '-' + l)
        .join('\n') +
      '\n' +
      next
        .split('\n')
        .map(l => '+' + l)
        .join('\n') +
      '\n*** End Patch',
  );
}
