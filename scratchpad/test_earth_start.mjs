import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {config,store,exporter,load,context} from './test_start_selection.mjs';
let checks=0;
const check=(v,m)=>{assert(v,m);checks++;};
const setup=()=>{
  store.resetAll();
  store.setRace('人族');
  store.toggleRootElement('水');
  store.selectLocation('eco-earth-beijing');
  store.selectStory('story-earth-dongfeng');
};
setup();
const story=config.findStory('story-earth-dongfeng');
check(store.selection.storyId===story.id,'地球剧本可选择');
check(config.whyStoryUnavailable(story,store.selection).length===0,'条件提示一致');
const data=exporter.buildInitialStatData(store.selection);
check(data.地点.世界==='地球'&&data.地点.地域==='中国'&&data.地点.具体地点==='北京-华夏修真科学技术大学-新生报到处','地点精确导出');
check(data.时间.年===7026&&data.时间.月===1&&data.时间.日===1,'修仙历数据');
check(data.修炼进度.境界==='凡人'&&data.寿元.年龄===18&&data.寿元.寿命===100,'新生尚未引气');
check(data.身份.join('、')==='中国人、已登记、华夏修真科学技术大学新生','国籍与剧情身份并列');
const prompt=exporter.generateAIPrompt(store.selection);
for(const text of ['修仙历7026年','原学校','接受了入学邀请','转学','新生报到处','年龄：18岁'])check(prompt.includes(text),text+'提示词');
for(const text of ['凡人初期','华夏修真科学技术大学弟子','身份：散修','洛阳开局'])check(!prompt.includes(text),'不出现'+text);
for(const s of config.stories.filter(s=>s.settings.世界!=='地球'))check(!config.isStoryAvailable(s,store.selection),s.id+'不误入地球');
for(const world of config.LOCATION_WORLDS.filter(w=>w.name!=='地球')){
  check(!config.isStoryAvailable(story,{...store.selection,种族:world.name==='冥界'?'冥族':'人族',locationId:world.regions[0].children[0].id}),'地球剧本不串到'+world.name);
}
store.setRace('妖族');
check(store.selection.storyId===null,'返回改种族清除学生开局');
setup();
store.selection.root.elements = ['无'];
check(store.selection.storyId===null,'返回改无根清除学生开局');
setup();
store.toggleRootElement('水');
check(store.selection.storyId===null,'空灵根不绕过检测条件');
setup();
store.selectMenpai('华夏修真科学技术大学');
check(store.selection.storyId===story.id,'学院选择保留有效开局');
store.selectLocation('eco-zy-zhongzhou');
check(store.selection.storyId===null&&store.selection.门派归属==='','切换世界清理学院及剧本');
setup();
store.presets.push({id:'earth-invalid',name:'旧选择',selection:{...JSON.parse(JSON.stringify(store.selection)),root:{...store.selection.root,elements:['无']}}});
store.loadPreset('earth-invalid');
check(store.selection.storyId===null,'预设加载校验灵根');
setup();
const custom=config.customStoryToOption({...config.emptyCustomStory(),id:'cstory-earth',name:'自创校园',body:'校园生活',settings:{时间:{年:7026,月:2,日:1},宗门:'华夏修真科学技术大学',初始境界:{大境界:'凡人',小境界:''}}});
check(config.isStoryAvailable(custom,store.selection),'保留地球自创剧本能力');
custom.settings.时间.年=7025;
check(!config.isStoryAvailable(custom,store.selection),'不进入未定义历史环境');
const require=createRequire(import.meta.url);
const vue=require('vue/compiler-sfc');
for(const name of ['StepLocation','StepStory','StepConfirm']) {
  const filename=`src/自定义开局/steps/${name}.vue`;
  const {descriptor,errors}=vue.parse(fs.readFileSync(filename,'utf8'),{filename});
  check(errors.length===0,name+' SFC解析');
  const compiled=vue.compileScript(descriptor,{id:name});
  const result=vue.compileTemplate({source:descriptor.template.content,filename,id:name,compilerOptions:{bindingMetadata:compiled.bindings}});
  check(result.errors.length===0,name+' 模板编译');
}
console.log(`${checks} Earth custom-start checks passed.`);

const expectedCountries = ['中国', '日本', '俄罗斯', '意大利', '美国', '英国', '以色列', '埃及', '印度', '贝宁'];
const earthLocations = config.locations.filter(l => l.世界 === '地球');
check(earthLocations.length === 10, '十个出生国家');
const earthRegion = config.LOCATION_WORLDS.find(w => w.name === '地球').regions;
check(earthRegion.length === 1 && earthRegion[0].name === '地球', '唯一地球地域');
check(earthRegion[0].children.every(node => expectedCountries.includes(node.name) && !node.children?.length), '直接选择国家，无城市选择层');
earthLocations.forEach((loc, index) => {
  check(loc.sects?.length >= 2, loc.name + '展示培养机构和协作组织');
  check(loc.sects.every(org => org.name && org.brief), loc.name + '机构名称与简介完整');
  setup();
  store.selectLocation(loc.id);
  store.selectStory('story-earth-city');
  check(store.selection.storyId === 'story-earth-city', loc.name + '可完成通用开局');
  const result = exporter.buildInitialStatData(store.selection);
  check(result.身份.join('、') === expectedCountries[index] + '人', loc.name + '默认国籍');
  check(result.地点.地域 === loc.地域 && result.地点.具体地点 === loc.生态, loc.name + '地点导出');
  check(result.宗门 === '无' && !result.身份.some(x => x.includes('弟子')), '国籍不写入宗门');
  const countryPrompt = exporter.generateAIPrompt(store.selection);
  for (const org of loc.sects) check(countryPrompt.includes(org.name), loc.name + org.name + '同步开局提示词');
  store.selectStory('story-earth-dongfeng');
  check(store.selection.storyId === 'story-earth-dongfeng', loc.name + '学院开局可选');
  const academy = loc.sects.find(org => org.tags?.includes('培养机构'));
  const student = exporter.buildInitialStatData(store.selection);
  check(student.宗门 === academy.name && student.身份.includes(academy.name + '新生'), loc.name + '学府身份');
  check(student.地点.具体地点 === `${loc.生态}-${academy.name}-新生报到处`, loc.name + '报到地点');
  check(exporter.generateAIPrompt(store.selection).includes(academy.name), loc.name + '学府提示词');
  if (loc.name !== '中国') check(!exporter.generateAIPrompt(store.selection).includes('华夏修真科学技术大学'), loc.name + '无中国学校串入');
});
setup();
store.selection.国籍 = '法国';
check(exporter.buildInitialStatData(store.selection).身份[0] === '法国人', '可另选国籍，保留校园身份');
store.presets.push({ id: 'earth-nationality', name: '法国学生', selection: JSON.parse(JSON.stringify(store.selection)) });
store.resetAll();
store.loadPreset('earth-nationality');
check(exporter.buildInitialStatData(store.selection).身份[0] === '法国人', '预设保留所选国籍');
store.selectLocation('eco-earth-london');
check(store.selection.storyId === 'story-earth-dongfeng' && store.selection.国籍 === '法国', '跨国保留通用校园剧本与国籍');
check(exporter.buildInitialStatData(store.selection).宗门 === '永恩圣约学院', '跨国重新匹配当地学府');
store.selectLocation('eco-zy-zhongzhou');
check(store.selection.国籍 === '', '跨界清理国籍选择');
setup();
store.selection.国籍 = ' 加拿大人 ';
check(exporter.buildInitialStatData(store.selection).身份[0] === '加拿大人', '自定义国籍去空格、避免双重人字');
store.presets.push({ id: 'custom-nationality', name: '自定义国籍', selection: JSON.parse(JSON.stringify(store.selection)) });
store.resetAll();
store.loadPreset('custom-nationality');
check(exporter.buildInitialStatData(store.selection).身份[0] === '加拿大人', '自定义国籍可恢复');
store.selection.国籍 = '  ';
check(exporter.buildInitialStatData(store.selection).身份[0] === '中国人', '空白国籍使用出生国家');
for (const race of config.races) {
  check(config.isWorldAvailable('地球', race.name) === (race.name === '人族'), race.name + '地球世界资格');
  for (const loc of earthLocations) check(config.isLocationAvailable(loc.id, race.name) === (race.name === '人族'), race.name + loc.name + '出生资格');
}
setup();
store.presets.push({ id: 'old-haifa', name: '旧海法', selection: { ...JSON.parse(JSON.stringify(store.selection)), locationId: 'eco-earth-haifa', storyId: 'story-earth-city' } });
store.loadPreset('old-haifa');
check(store.selection.locationId === 'eco-earth-jerusalem' && exporter.buildInitialStatData(store.selection).地点.具体地点 === '耶路撒冷', '旧海法预设迁移');
store.presets.push({ id: 'old-luoyang', name: '旧洛阳', selection: { ...JSON.parse(JSON.stringify(store.selection)), locationId: 'eco-earth-luoyang' } });
store.loadPreset('old-luoyang');
check(store.selection.locationId === null && store.selection.storyId === null, '旧洛阳开局要求重选');
setup();
store.selectStory('story-earth-city');
store.setRace('妖族');
store.selection.种族可化形 = false;
check(store.selection.storyId === null && store.selection.locationId === null && !store.selection.国籍, '改为非人族清空地球出生地、国籍和剧本');
console.log(`${checks} expanded Earth checks passed.`);

const traditional = '传统地球';
const revived = '灵气复苏地球';
setup();
check(store.selection.地球设定 === revived, '开局默认灵气复苏地球');
store.selectMenpai('华夏修真科学技术大学');
store.selection.地球设定 = traditional;
check(store.selection.locationId === 'eco-earth-beijing' && !store.selection.storyId && !store.selection.门派归属, '切换传统地球保留城市，清理复苏剧本与机构');
const oldPreset = JSON.parse(JSON.stringify(store.selection));
delete oldPreset.地球设定;
store.presets.push({id:'before-earth-mode',selection:{...oldPreset,storyId:'story-earth-dongfeng'}});
store.loadPreset('before-earth-mode');
check(store.selection.地球设定 === revived && store.selection.storyId === 'story-earth-dongfeng','旧命途仍按复苏模式恢复');

const book = '《真气运行法》';
const traditionalIds = ['story-earth-midnight-video','story-earth-library-notes'];
for (const loc of earthLocations) {
  store.selectLocation(loc.id);
  store.selection.地球设定 = traditional;
  for (const [i,id] of traditionalIds.entries()) {
    store.selectStory(id);
    const story = config.findStory(id);
    check(store.selection.storyId === id && config.whyStoryUnavailable(story,store.selection).length === 0,loc.name + story.name + '可选');
    for (const elements of [[],['无']])
      check(!config.isStoryAvailable(story,{...store.selection,root:{...store.selection.root,elements}}),story.name+'须有灵根');
    check(!config.isStoryAvailable(story,{...store.selection,种族:'妖族',种族可化形:true}),story.name+'化形亦不能在地球出生');
    const data = exporter.buildInitialStatData(store.selection);
    const prompt = exporter.generateAIPrompt(store.selection);
    check(data.地点.具体地点 === loc.生态 + (i ? '-学校图书室' : '-住处'),loc.name+'具体场景');
    check(data.修炼进度.境界 === '凡人' && data.寿元.年龄 === (i ? 17 : 26) && data.身份.includes(i ? '高中生' : '上班族'),story.name+'人物初值');
    check((data.物品[book]?.数量 || 0) === i,story.name+'手抄本归属');
    check(!prompt.includes('培养机构') && !loc.sects.some(s=>prompt.includes(s.name)) && !prompt.includes(loc.desc),loc.name+'传统地球无复苏资料');
  }
}
store.savePreset('传统地球命途');
store.resetAll();
store.loadPreset(store.presets[0].id);
check(store.selection.地球设定===traditional && store.selection.storyId===traditionalIds[1],'命途保留地球模式和剧本');
store.selection.地球设定 = revived;
check(!store.selection.storyId,'切回复苏模式撤销传统剧本');
store.selectLocation('eco-zy-zhongzhou');
store.selectStory('story-fan-renjian');
store.selection.地球设定 = traditional;
check(store.selection.storyId==='story-fan-renjian','界外开局可独立选择地球模式');

const calls = [];
const chat = {};
load('src/shared/apiMode.ts').applyApiMode = async () => ({ok:true});
Object.assign(context, {
  insertOrAssignVariables(data, scope) {
    calls.push(scope.type);
    if (scope.type === 'chat') Object.assign(chat,data);
  },
  createChatMessages() { calls.push('send'); },
  triggerSlash() { calls.push('trigger'); },
});
for (const mode of [traditional,revived]) {
  store.selection.地球设定=mode;
  calls.length=0;
  check((await exporter.commitJourney(store.selection)).ok && chat.本格地球设定===mode,'从凡界开局写入聊天模式 '+mode);
  check(calls.includes('chat') && calls.indexOf('chat')<calls.indexOf('send') && calls.at(-1)==='trigger','发送前已选定世界书');
}
console.log(checks+' Earth custom-start checks passed, including traditional and cross-world starts.');
