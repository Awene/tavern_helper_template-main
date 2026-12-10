import type { DailyDefinition, PlotDefinition, PlotChapter, PlotCondition } from '../core';
import { rank, realm, place, identity, always, hasLoc, raceOf } from '../core';
export const inside = ({ data }: { data: any }) => /五毒|雨瘴林|神木殿|百草瘴|百毒瘴|万毒窟|炼蛊池|五圣秘浴|百草坡|天蜈|灵蛇|魔蝎|圣蟾|鬼蛛/.test(String(data.地点?.地域 || '') + String(data.地点?.具体地点 || ''));
export const availableRegion = (ctx: { data: any }) => (!ctx.data.地点?.世界 || ctx.data.地点.世界 === '凡界') && (/南疆|五毒|雨瘴林|翠玉丘|十万大山|永恒谷|云梦泽|锦绣稻乡|神木莽原/.test(String(ctx.data.地点?.地域 || '') + place(ctx)) || inside(ctx));
const chapter = (name: string, condition: string, gate: PlotCondition = always): PlotChapter => ({ name, condition, gate });
const favor = ({data}: {data:any}) => Number((data.关系列表?.蓝幽月 || data.关系列表?.['五毒圣女·蓝幽月'])?.好感度 ?? (data.关系列表?.蓝幽月 || {})?.好感 ?? 0);
export const dreamPlot: PlotDefinition = {
 name: '五毒教梦茧', entry: '[事件]五毒教-梦茧', order: 30, world: '凡界', regionName: '南疆', region: availableRegion, completedAliases: ['梦茧'],
 authorized: ctx => identity(ctx).includes('五毒'),
 chapters: [
  chapter('第一幕', '五毒教身份，教内，炼气后期或进度八成', ctx => inside(ctx) && rank(ctx)===1 && (/后|圆满|巅峰/.test(realm(ctx)) || Number(ctx.data.修炼进度?.当前进度 || 0)/Number(ctx.data.修炼进度?.进度上限 || 100)>=.8)),
  chapter('第二幕', '五毒教身份，炼气', ctx => rank(ctx)===1),
  chapter('第三幕', '五毒教身份，筑基中期及以上', ctx => rank(ctx)>2 || (rank(ctx)===2 && /中|后|圆满|巅峰/.test(realm(ctx)))),
  chapter('第四幕', '五毒教身份，金丹及以上', ctx => rank(ctx)>=3),
  chapter('第五幕', '五毒教身份，元婴及以上，归元分支', ctx => rank(ctx)>=4 && (ctx.data.历练?.五毒教梦茧?.分支==='归元' || ctx.data.历练?.梦茧?.分支==='归元')),
 ],
};
export const saintPlot: PlotDefinition = {
 name: '五毒圣女幽月情缘', entry: '[事件]五毒教-圣女', order: 20, world: '凡界', regionName: '南疆', region: availableRegion, completedAliases: ['五毒教圣女', '五毒圣女·幽月情缘'],
 chapters: [
  chapter('第一幕', '筑基及以上，五毒教内', ctx=>rank(ctx)>=2 && inside(ctx)),
  chapter('第二幕', '金丹及以上，好感至少50', ctx=>rank(ctx)>=3 && favor(ctx)>=50),
  chapter('第三幕', '金丹及以上，好感至少70', ctx=>rank(ctx)>=3 && favor(ctx)>=70),
  chapter('第四幕', '金丹及以上，好感100', ctx=>rank(ctx)>=3 && favor(ctx)>=100),
 ],
};
const authorized = ({data}: {data:any}) => data.__custom_start__?.story==='story-wudu-init' || [].concat(data.__custom_start__?.flags || []).some(f=>['万毒祖窟','噬心蛊经'].includes(f));
export const ancestorPlot: PlotDefinition = {
 name: '万毒祖窟噬心蛊鸣', entry: '[事件]开局-五毒教-万毒祖窟', order: 10, world: '凡界', regionName: '南疆', region: authorized, authorized, completedAliases: ['万毒祖窟·噬心蛊鸣'],
 chapters: [
  chapter('第一幕', '祖窟专属开局授权'),
  chapter('第二幕', '筑基及以上，祖窟专属开局授权', ctx=>rank(ctx)>=2),
  chapter('第三幕', '金丹及以上，宗门高阶身份，祖窟专属开局授权', ctx=>rank(ctx)>=3 && /长老|护法|掌门|教主|供奉/.test(identity(ctx))),
  chapter('第四幕', '元婴及以上，抵抗分支，祖窟专属开局授权', ctx=>rank(ctx)>=4 && ['抵抗', '压制魔性'].includes(ctx.data.历练?.['万毒祖窟噬心蛊鸣']?.分支 || ctx.data.历练?.['万毒祖窟·噬心蛊鸣']?.分支)),
  chapter('第五幕', '化神及以上，祖窟专属开局授权', ctx=>rank(ctx)>=5),
 ],
};

const wltyLoc = /云梦泽|武陵桃源|落英溪/;
const wyazLoc = /十万大山|妖祖谷|万妖朝祖殿/;
const cygdLoc = /云梦泽|沉郢古都|郢城/;
const xhgcLoc = /永恒谷|猩红古战场|断脊岭/;
const ymfLoc = /永恒谷|通幽阁|幽冥府|九幽泉|千棺谷/;
const wymLoc = /十万大山|万妖盟|潜龙渊|梧桐祭巢/;
const qxzLoc = /翠玉丘|造物殿|千形宗|百草幽潭|化兽渊/;
const nwzLoc = /南冥大渊|云梦泽|女娲止水渊|鸿蒙水眼/;
const isYao = (ctx: { data: any }) => raceOf(ctx).includes('妖');

export const njWltyPlot: PlotDefinition = {
 name: '桃源一梦换浮生',
 entry: '[事件]南疆-桃源一梦换浮生',
 order: 31,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, wltyLoc),
 chapters: [chapter('第一幕', '炼气及以上，云梦泽／武陵桃源／落英溪', ctx => rank(ctx) >= 1 && hasLoc(ctx, wltyLoc))],
};

export const njWyazPlot: PlotDefinition = {
 name: '朝祖荣光藏噬魂',
 entry: '[事件]南疆-朝祖荣光藏噬魂',
 order: 32,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, wyazLoc),
 chapters: [
  chapter('第一幕', '筑基及以上妖族，十万大山／妖祖谷／万妖朝祖殿', ctx => rank(ctx) >= 2 && isYao(ctx) && hasLoc(ctx, wyazLoc)),
  chapter('第二幕', '元婴及以上妖族，十万大山／妖祖谷／万妖朝祖殿', ctx => rank(ctx) >= 4 && isYao(ctx) && hasLoc(ctx, wyazLoc)),
 ],
};

export const njCygdPlot: PlotDefinition = {
 name: '沉郢九歌抢残简',
 entry: '[事件]南疆-沉郢九歌抢残简',
 order: 33,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, cygdLoc),
 chapters: [
  chapter('第一幕', '筑基及以上，云梦泽／沉郢古都／郢城', ctx => rank(ctx) >= 2 && hasLoc(ctx, cygdLoc)),
  chapter('第二幕', '金丹及以上，云梦泽／沉郢古都／郢城', ctx => rank(ctx) >= 3 && hasLoc(ctx, cygdLoc)),
 ],
};

export const njXhgcPlot: PlotDefinition = {
 name: '猩红血莲断残劫',
 entry: '[事件]南疆-猩红血莲断残劫',
 order: 34,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, xhgcLoc),
 chapters: [chapter('第一幕', '金丹及以上，永恒谷／猩红古战场／断脊岭', ctx => rank(ctx) >= 3 && hasLoc(ctx, xhgcLoc))],
};

export const ymfJyPlot: PlotDefinition = {
 name: '幽冥永恒探九幽',
 entry: '[事件]南疆-幽冥永恒探九幽',
 order: 35,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, ymfLoc),
 chapters: [
  chapter('第一幕', '金丹及以上，永恒谷／通幽阁／幽冥府／九幽泉／千棺谷', ctx => rank(ctx) >= 3 && hasLoc(ctx, ymfLoc)),
  chapter('第二幕', '元婴及以上，永恒谷／通幽阁／幽冥府／九幽泉／千棺谷', ctx => rank(ctx) >= 4 && hasLoc(ctx, ymfLoc)),
 ],
};

export const wymLfPlot: PlotDefinition = {
 name: '龙潜凤栖定妖盟',
 entry: '[事件]南疆-龙潜凤栖定妖盟',
 order: 36,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, wymLoc),
 chapters: [
  chapter('第一幕', '筑基及以上，十万大山／万妖盟／潜龙渊／梧桐祭巢', ctx => rank(ctx) >= 2 && hasLoc(ctx, wymLoc)),
  chapter('第二幕', '金丹及以上，十万大山／万妖盟／潜龙渊／梧桐祭巢', ctx => rank(ctx) >= 3 && hasLoc(ctx, wymLoc)),
 ],
};

export const qxzBcPlot: PlotDefinition = {
 name: '百草幽潭破畸变',
 entry: '[事件]南疆-百草幽潭破畸变',
 order: 37,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, qxzLoc),
 chapters: [chapter('第一幕', '化神及以上，翠玉丘／造物殿／千形宗／百草幽潭／化兽渊', ctx => rank(ctx) >= 5 && hasLoc(ctx, qxzLoc))],
};

export const njNwzPlot: PlotDefinition = {
 name: '女娲止水镇鸿蒙',
 entry: '[事件]南疆-女娲止水镇鸿蒙',
 order: 38,
 world: '凡界',
 regionName: '南疆',
 region: ctx => hasLoc(ctx, nwzLoc),
 chapters: [chapter('第一幕', '化神及以上，南冥大渊／云梦泽／女娲止水渊／鸿蒙水眼', ctx => rank(ctx) >= 5 && hasLoc(ctx, nwzLoc))],
};

export const nanjiangPlots = [
 dreamPlot,
 saintPlot,
 ancestorPlot,
 njWltyPlot,
 njWyazPlot,
 njCygdPlot,
 njXhgcPlot,
 ymfJyPlot,
 wymLfPlot,
 qxzBcPlot,
 njNwzPlot,
];
export const nanjiangDaily: DailyDefinition[] = [
 { name: '五毒教日常', entry: '[事件]五毒教-日常' },
 { name: '湘灵九歌日常', entry: '[事件]湘灵阁-日常' },
 { name: '翠玉千形山城见闻', entry: '[事件]南疆-翠玉千形山城见闻' },
];
