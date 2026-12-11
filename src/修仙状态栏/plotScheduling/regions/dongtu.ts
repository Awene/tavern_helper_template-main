import type { DailyDefinition, PlotDefinition } from '../core';
import { branchOf, chapter, favorOf, hasLoc, hasOpening, rank, regionOf } from '../core';

const ghgLoc = /霜花岛|月华湖|广寒宫|广寒主殿/;
const lldzLoc = /流芳岛|琉璃丹宗|试药谷/;
const hhzLoc = /临渊水乡|临渊城|合欢宗/;
const tyajLoc = /临渊城|天衍楼|聚仙城/;
const mdzfLoc = /归墟巨涡|万骸战渊|灵气空洞|魔帝镇压地/;
const tcmjLoc = /暘谷|眠海|太初梦境/;
const gdylLoc = /巨蕈菌海|丹香岛|上古丹炉遗址|琉璃丹宗/;
const plxzLoc = /蓬莱三仙岛|蓬莱仙宗|聚仙城/;
const ryjLoc = /暘谷|扶桑城|日浴金渊/;
const blhLoc = /临渊水乡|镇水古堰|万舸沉泽|聚仙城/;
const dydLoc = /巨蕈菌海|孢光雾渊|流芳岛|丹隐古洞/;

export const ghgBgymPlot: PlotDefinition = {
  name: '湖心冰棺劫前遗民',
  entry: '[事件]开局-广寒宫-冰棺遗民',
  order: 200,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-guanghan-frozen-qilin'),
  region: ctx => hasOpening(ctx, 'story-guanghan-frozen-qilin') && hasLoc(ctx, ghgLoc),
  completedAliases: ['湖心冰棺·劫前遗民'],
  chapters: [chapter('第一幕', '湖心冰棺专属开局授权，凡界东土霜花岛／月华湖／广寒宫')],
};

export const ghgSypyPlot: PlotDefinition = {
  name: '双鱼佩引月下重逢',
  entry: '[事件]开局-广寒宫-双鱼佩引',
  order: 201,
  world: '凡界',
  authorized: ctx => hasOpening(ctx, 'story-guanghan-twin-fish'),
  region: ctx => hasOpening(ctx, 'story-guanghan-twin-fish') && regionOf(ctx).includes('东土') && hasLoc(ctx, ghgLoc),
  completedAliases: ['双鱼佩引·月下重逢'],
  chapters: [
    chapter('第一幕', '双鱼佩引专属开局授权，凡界东土霜花岛／广寒宫／月华湖'),
    chapter(
      '第二幕',
      '筑基及以上，凡界东土广寒宫／霜花岛／广寒主殿／月华湖，专属开局授权',
      ctx => rank(ctx) >= 2 && regionOf(ctx).includes('东土') && hasLoc(ctx, ghgLoc),
    ),
    chapter(
      '第三幕',
      '金丹及以上；求索旧忆须慕璇玑好感≥85且处东土广寒宫范围，专注今生放行凡界任意大地点',
      ctx => {
        if (rank(ctx) < 3) return false;
        const b = branchOf(ctx, '双鱼佩引月下重逢', ['双鱼佩引·月下重逢']);
        if (b === '专注今生') return true;
        if (b === '求索旧忆') {
          return regionOf(ctx).includes('东土') && hasLoc(ctx, ghgLoc) && favorOf(ctx, '慕璇玑', '广寒宫主·慕璇玑') >= 85;
        }
        return false;
      },
    ),
  ],
};

export const lldzCbcPlot: PlotDefinition = {
  name: '试药谷尝百草',
  entry: '[事件]开局-琉璃丹宗-尝百草',
  order: 202,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-liuli-shennong'),
  region: ctx => hasOpening(ctx, 'story-liuli-shennong') && hasLoc(ctx, lldzLoc),
  completedAliases: ['试药谷·尝百草'],
  chapters: [chapter('第一幕', '尝百草专属开局授权，凡界东土流芳岛／琉璃丹宗／试药谷')],
};

export const hhzBylPlot: PlotDefinition = {
  name: '百艳录风流入宗',
  entry: '[事件]开局-合欢宗-百艳录',
  order: 203,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-hehuan-baiyan'),
  region: ctx => hasOpening(ctx, 'story-hehuan-baiyan') && hasLoc(ctx, hhzLoc),
  completedAliases: ['百艳录·风流入宗', '百艳录·万花朝宗', '百艳录·噬阴魔主'],
  chapters: [
    chapter('第一幕', '百艳录专属开局授权，凡界东土临渊水乡／临渊城／合欢宗'),
    chapter('第二幕', '筑基及以上，合欢宗／临渊城／临渊水乡或东土历练大地点，专属开局授权', ctx => rank(ctx) >= 2),
    chapter('第三幕', '金丹及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 3 && hasLoc(ctx, hhzLoc)),
    chapter(
      '第四幕',
      '元婴及以上，已选多情道或极欲道分支，合欢宗／临渊城',
      ctx =>
        rank(ctx) >= 4 &&
        hasLoc(ctx, /合欢宗|临渊城/) &&
        ['多情道', '极欲道'].includes(branchOf(ctx, '百艳录风流入宗', ['百艳录·风流入宗', '百艳录·万花朝宗', '百艳录·噬阴魔主'])),
    ),
  ],
};

export const hhzYxwzPlot: PlotDefinition = {
  name: '医心问诊慕怜心',
  entry: '[事件]开局-合欢宗-医心问诊',
  order: 204,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-hehuan-healer'),
  region: ctx => hasOpening(ctx, 'story-hehuan-healer') && hasLoc(ctx, hhzLoc),
  completedAliases: ['医心问诊·慕怜心', '医心问诊·素女道首', '医心问诊·无情法尊'],
  chapters: [
    chapter('第一幕', '医心问诊专属开局授权，凡界东土临渊城／临渊水乡／合欢宗'),
    chapter('第二幕', '筑基及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 2 && hasLoc(ctx, hhzLoc)),
    chapter('第三幕', '金丹及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 3 && hasLoc(ctx, hhzLoc)),
    chapter(
      '第四幕',
      '元婴及以上，已选顺性化解或止水断念分支，合欢宗／临渊城',
      ctx =>
        rank(ctx) >= 4 &&
        hasLoc(ctx, /合欢宗|临渊城/) &&
        ['顺性化解', '止水断念'].includes(branchOf(ctx, '医心问诊慕怜心', ['医心问诊·慕怜心', '医心问诊·素女道首', '医心问诊·无情法尊'])),
    ),
  ],
};

export const hhzGfmsPlot: PlotDefinition = {
  name: '古府秘塞众目成欢',
  entry: '[事件]开局-合欢宗-古府秘塞',
  order: 205,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-hehuan-ancient-plug'),
  region: ctx => hasOpening(ctx, 'story-hehuan-ancient-plug') && hasLoc(ctx, hhzLoc),
  completedAliases: ['古府秘塞·众目成欢', '古府秘塞·合欢圣器', '古府秘塞·暗影操盘'],
  chapters: [
    chapter('第一幕', '古府秘塞专属开局授权，凡界东土临渊水乡／临渊城／合欢宗'),
    chapter('第二幕', '筑基及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 2 && hasLoc(ctx, hhzLoc)),
    chapter('第三幕', '金丹及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 3 && hasLoc(ctx, hhzLoc)),
    chapter(
      '第四幕',
      '元婴及以上，已选宗门聚灵或幽室私宝分支，合欢宗／临渊城',
      ctx =>
        rank(ctx) >= 4 &&
        hasLoc(ctx, /合欢宗|临渊城/) &&
        ['宗门聚灵', '幽室私宝'].includes(branchOf(ctx, '古府秘塞众目成欢', ['古府秘塞·众目成欢', '古府秘塞·合欢圣器', '古府秘塞·暗影操盘'])),
    ),
  ],
};

export const hhzStlPlot: PlotDefinition = {
  name: '双头龙阴华生灵',
  entry: '[事件]开局-合欢宗-双头龙生灵',
  order: 206,
  world: '凡界',
  regionName: '东土',
  authorized: ctx => hasOpening(ctx, 'story-hehuan-double-dragon'),
  region: ctx => hasOpening(ctx, 'story-hehuan-double-dragon') && hasLoc(ctx, hhzLoc),
  completedAliases: ['双头龙·阴华生灵', '双头龙·极乐圣宝', '双头龙·红颜道侣'],
  chapters: [
    chapter('第一幕', '双头龙生灵专属开局授权，凡界东土合欢宗／临渊城／临渊水乡'),
    chapter('第二幕', '筑基及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 2 && hasLoc(ctx, hhzLoc)),
    chapter('第三幕', '金丹及以上，合欢宗／临渊城／临渊水乡，专属开局授权', ctx => rank(ctx) >= 3 && hasLoc(ctx, hhzLoc)),
    chapter(
      '第四幕',
      '元婴及以上，已选榻前共谋或器身塑胎分支，合欢宗／临渊城',
      ctx =>
        rank(ctx) >= 4 &&
        hasLoc(ctx, /合欢宗|临渊城/) &&
        ['榻前共谋', '器身塑胎'].includes(branchOf(ctx, '双头龙阴华生灵', ['双头龙·阴华生灵', '双头龙·极乐圣宝', '双头龙·红颜道侣'])),
    ),
  ],
};

export const dtTyajPlot: PlotDefinition = {
  name: '天衍榜下藏暗局',
  entry: '[事件]东土-天衍榜下藏暗局',
  order: 207,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, tyajLoc),
  chapters: [
    chapter('第一幕', '筑基及以上，临渊城／天衍楼／聚仙城', ctx => rank(ctx) >= 2 && hasLoc(ctx, tyajLoc)),
    chapter('第二幕', '金丹及以上，临渊城／天衍楼／聚仙城', ctx => rank(ctx) >= 3 && hasLoc(ctx, tyajLoc)),
  ],
};

export const dtMdzfPlot: PlotDefinition = {
  name: '龙筋镇魔问贪心',
  entry: '[事件]东土-龙筋镇魔问贪心',
  order: 208,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, mdzfLoc),
  chapters: [
    chapter('第一幕', '化神及以上，归墟巨涡／万骸战渊／灵气空洞／魔帝镇压地', ctx => rank(ctx) >= 5 && hasLoc(ctx, mdzfLoc)),
    chapter('第二幕', '化神及以上，重返归墟巨涡／万骸战渊／灵气空洞／魔帝镇压地', ctx => rank(ctx) >= 5 && hasLoc(ctx, mdzfLoc)),
  ],
};

export const dtTcmjPlot: PlotDefinition = {
  name: '太初梦海照真我',
  entry: '[事件]东土-太初梦海照真我',
  order: 209,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, tcmjLoc),
  chapters: [chapter('第一幕', '化神及以上，暘谷／眠海／太初梦境', ctx => rank(ctx) >= 5 && hasLoc(ctx, tcmjLoc))],
};

export const dtGdylPlot: PlotDefinition = {
  name: '古炉丹香争绝丹',
  entry: '[事件]东土-古炉丹香争绝丹',
  order: 210,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, gdylLoc),
  chapters: [chapter('第一幕', '金丹及以上，巨蕈菌海／丹香岛／上古丹炉遗址／琉璃丹宗采药营', ctx => rank(ctx) >= 3 && hasLoc(ctx, gdylLoc))],
};

export const plxzXlPlot: PlotDefinition = {
  name: '蓬莱三岛问仙路',
  entry: '[事件]东土-蓬莱三岛问仙路',
  order: 211,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, plxzLoc),
  chapters: [
    chapter('第一幕', '金丹及以上，蓬莱三仙岛／蓬莱仙宗／聚仙城', ctx => rank(ctx) >= 3 && hasLoc(ctx, plxzLoc)),
    chapter('第二幕', '元婴及以上，蓬莱三仙岛／蓬莱仙宗／聚仙城', ctx => rank(ctx) >= 4 && hasLoc(ctx, plxzLoc)),
  ],
};

export const dtRyjPlot: PlotDefinition = {
  name: '日浴金渊护扶桑',
  entry: '[事件]东土-日浴金渊护扶桑',
  order: 212,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, /暘谷|扶桑城/),
  chapters: [
    chapter('第一幕', '元婴及以上，暘谷／扶桑城', ctx => rank(ctx) >= 4 && hasLoc(ctx, /暘谷|扶桑城/)),
    chapter('第二幕', '化神及以上，暘谷／扶桑城／日浴金渊', ctx => rank(ctx) >= 5 && hasLoc(ctx, ryjLoc)),
  ],
};

export const dtBlhPlot: PlotDefinition = {
  name: '碧落镇水定古堰',
  entry: '[事件]东土-碧落镇水定古堰',
  order: 213,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, blhLoc),
  chapters: [chapter('第一幕', '金丹及以上，临渊水乡／镇水古堰／万舸沉泽／聚仙城', ctx => rank(ctx) >= 3 && hasLoc(ctx, blhLoc))],
};

export const dtDydPlot: PlotDefinition = {
  name: '孢光丹隐寻古方',
  entry: '[事件]东土-孢光丹隐寻古方',
  order: 214,
  world: '凡界',
  regionName: '东土',
  region: ctx => hasLoc(ctx, dydLoc),
  chapters: [chapter('第一幕', '金丹及以上，巨蕈菌海／孢光雾渊／流芳岛／丹隐古洞', ctx => rank(ctx) >= 3 && hasLoc(ctx, dydLoc))],
};

export const dongtuPlots: PlotDefinition[] = [
  ghgBgymPlot,
  ghgSypyPlot,
  lldzCbcPlot,
  hhzBylPlot,
  hhzYxwzPlot,
  hhzGfmsPlot,
  hhzStlPlot,
  dtTyajPlot,
  dtMdzfPlot,
  dtTcmjPlot,
  dtGdylPlot,
  plxzXlPlot,
  dtRyjPlot,
  dtBlhPlot,
  dtDydPlot,
];

export const dongtuDaily: DailyDefinition[] = [
  { name: '广寒宫日常', entry: '[事件]广寒宫-日常' },
  { name: '琉璃丹宗日常', entry: '[事件]琉璃丹宗-日常' },
  { name: '临渊海市拾珍', entry: '[事件]东土-临渊海市拾珍' },
  { name: '蓬莱聚仙海岛见闻', entry: '[事件]东土-蓬莱聚仙海岛见闻' },
];
