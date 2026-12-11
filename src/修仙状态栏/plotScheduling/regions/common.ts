import type { DailyDefinition, PlotDefinition } from '../core';
import { branchOf, chapter, hasOpening, rank, worldIn } from '../core';

const triWorld = (storyId: string) => (ctx: { data: any }) =>
  worldIn(ctx, '凡界', '灵界', '冥界') && hasOpening(ctx, storyId);

const duoWorld = (storyId: string) => (ctx: { data: any }) =>
  worldIn(ctx, '凡界', '灵界') && hasOpening(ctx, storyId);

export const hccbPlot: PlotDefinition = {
  name: '尘世一隅红尘辞别',
  entry: '[事件]开局-凡人-红尘辞别',
  order: 100,
  region: triWorld('story-fan-renjian'),
  authorized: triWorld('story-fan-renjian'),
  completedAliases: ['尘世一隅·红尘辞别'],
  chapters: [chapter('第一幕', '尘世一隅专属开局授权（凡界／灵界／冥界）')],
};

export const xgjyPlot: PlotDefinition = {
  name: '续根机缘断骨重生',
  entry: '[事件]开局-凡人-续根机缘',
  order: 101,
  region: triWorld('story-fan-zhigen'),
  authorized: triWorld('story-fan-zhigen'),
  completedAliases: ['续根机缘·断骨重生'],
  chapters: [chapter('第一幕', '续根机缘专属开局授权（凡界／灵界／冥界）')],
};

export const jhytPlot: PlotDefinition = {
  name: '劫后余途暗夜密信',
  entry: '[事件]开局-散修-劫后余途',
  order: 102,
  region: triWorld('story-fuchou'),
  authorized: triWorld('story-fuchou'),
  completedAliases: ['劫后余途·暗夜密信'],
  chapters: [chapter('第一幕', '劫后余途专属开局授权（凡界／灵界／冥界）')],
};

export const kdctPlot: PlotDefinition = {
  name: '萍水仙缘客店残图',
  entry: '[事件]开局-散修-客店残图',
  order: 103,
  region: triWorld('story-yinyu'),
  authorized: triWorld('story-yinyu'),
  completedAliases: ['萍水仙缘·客店残图'],
  chapters: [chapter('第一幕', '萍水仙缘专属开局授权（凡界／灵界／冥界）')],
};

export const wdzsPlot: PlotDefinition = {
  name: '问道之始别院试环',
  entry: '[事件]开局-散修-问道之始',
  order: 104,
  region: triWorld('story-zayou'),
  authorized: triWorld('story-zayou'),
  completedAliases: ['问道之始·别院试环'],
  chapters: [chapter('第一幕', '问道之始专属开局授权（凡界／灵界／冥界）')],
};

export const szcxPlot: PlotDefinition = {
  name: '血池魔剑煞中初醒',
  entry: '[事件]开局-魔剑-煞中初醒',
  order: 105,
  region: duoWorld('story-bloodpool-demon-sword'),
  authorized: duoWorld('story-bloodpool-demon-sword'),
  completedAliases: ['血池魔剑·煞中初醒', '血池魔剑·剑魔出山'],
  chapters: [
    chapter('第一幕', '血池魔剑专属开局授权（凡界／灵界）'),
    chapter('第二幕', '筑基及以上，静修大地点，血池魔剑专属开局授权', ctx => rank(ctx) >= 2),
    chapter(
      '第三幕',
      '金丹及以上，已选魔道或剑仙分支',
      ctx =>
        rank(ctx) >= 3 &&
        ['魔道', '剑仙', '接受剑煞', '坚守剑心'].includes(
          branchOf(ctx, '血池魔剑煞中初醒', ['血池魔剑·煞中初醒', '血池魔剑·剑魔出山']),
        ),
    ),
  ],
};

export const dfyzPlot: PlotDefinition = {
  name: '洞府遗珍滴血认主',
  entry: '[事件]开局-散修-洞府遗珍',
  order: 106,
  region: duoWorld('story-wanderer-cave-relic'),
  authorized: duoWorld('story-wanderer-cave-relic'),
  completedAliases: ['洞府遗珍·滴血认主', '洞府遗珍·传道圣器', '洞府遗珍·绝世遁宝'],
  chapters: [
    chapter('第一幕', '洞府遗珍专属开局授权（凡界／灵界）'),
    chapter('第二幕', '筑基及以上，洞府或历练大地点，洞府遗珍专属开局授权', ctx => rank(ctx) >= 2),
    chapter('第三幕', '金丹及以上，洞府大地点，洞府遗珍专属开局授权', ctx => rank(ctx) >= 3),
    chapter(
      '第四幕',
      '元婴及以上，已选得遇良材或引雷诛贪分支',
      ctx =>
        rank(ctx) >= 4 &&
        ['得遇良材', '引雷诛贪'].includes(
          branchOf(ctx, '洞府遗珍滴血认主', ['洞府遗珍·滴血认主', '洞府遗珍·传道圣器', '洞府遗珍·绝世遁宝']),
        ),
    ),
  ],
};

export const fbcxPlot: PlotDefinition = {
  name: '精血养灵法宝初醒',
  entry: '[事件]开局-散修-法宝初醒',
  order: 107,
  region: duoWorld('story-wanderer-artifact-spirit'),
  authorized: duoWorld('story-wanderer-artifact-spirit'),
  completedAliases: ['精血养灵·法宝初醒', '法宝初醒·化形灵尊', '法宝初醒·绝世凶宝'],
  chapters: [
    chapter('第一幕', '精血养灵专属开局授权（凡界／灵界）'),
    chapter('第二幕', '筑基及以上，山林或历练大地点，精血养灵专属开局授权', ctx => rank(ctx) >= 2),
    chapter('第三幕', '金丹及以上，荒山或洞府大地点，精血养灵专属开局授权', ctx => rank(ctx) >= 3),
    chapter(
      '第四幕',
      '元婴及以上，已选人器归一或噬血自立分支',
      ctx =>
        rank(ctx) >= 4 &&
        ['人器归一', '噬血自立'].includes(
          branchOf(ctx, '精血养灵法宝初醒', ['精血养灵·法宝初醒', '法宝初醒·化形灵尊', '法宝初醒·绝世凶宝']),
        ),
    ),
  ],
};

export const ssxhPlot: PlotDefinition = {
  name: '日月凝灵守兽相候',
  entry: '[事件]开局-散修-守兽相候',
  order: 108,
  region: duoWorld('story-wanderer-spirit-plant'),
  authorized: duoWorld('story-wanderer-spirit-plant'),
  completedAliases: ['日月凝灵·守兽相候', '日月凝灵·幽谷仙侣', '日月凝灵·大千游仙'],
  chapters: [
    chapter('第一幕', '日月凝灵专属开局授权（凡界／灵界）'),
    chapter('第二幕', '筑基及以上，秘境幽谷或山林大地点，日月凝灵专属开局授权', ctx => rank(ctx) >= 2),
    chapter('第三幕', '金丹及以上，秘境幽谷大地点，日月凝灵专属开局授权', ctx => rank(ctx) >= 3),
    chapter(
      '第四幕',
      '元婴及以上，已选幽谷结庐或踏足红尘分支',
      ctx =>
        rank(ctx) >= 4 &&
        ['幽谷结庐', '踏足红尘'].includes(
          branchOf(ctx, '日月凝灵守兽相候', ['日月凝灵·守兽相候', '日月凝灵·幽谷仙侣', '日月凝灵·大千游仙']),
        ),
    ),
  ],
};

export const xzycPlot: PlotDefinition = {
  name: '灵山初醒仙子诱宠',
  entry: '[事件]开局-散修-仙子诱宠',
  order: 109,
  region: duoWorld('story-wanderer-wild-beast'),
  authorized: duoWorld('story-wanderer-wild-beast'),
  completedAliases: ['灵山初醒·仙子诱宠', '仙子诱宠·护山瑞兽', '仙子诱宠·独行大妖'],
  chapters: [
    chapter('第一幕', '灵山初醒专属开局授权（凡界／灵界）'),
    chapter('第二幕', '筑基及以上，灵山或野外山林大地点，灵山初醒专属开局授权', ctx => rank(ctx) >= 2),
    chapter('第三幕', '金丹及以上，灵山山谷大地点，灵山初醒专属开局授权', ctx => rank(ctx) >= 3),
    chapter(
      '第四幕',
      '元婴及以上，已选结缘入山或啸傲莽荒分支',
      ctx =>
        rank(ctx) >= 4 &&
        ['结缘入山', '啸傲莽荒'].includes(
          branchOf(ctx, '灵山初醒仙子诱宠', ['灵山初醒·仙子诱宠', '仙子诱宠·护山瑞兽', '仙子诱宠·独行大妖']),
        ),
    ),
  ],
};

export const commonPlots: PlotDefinition[] = [
  hccbPlot,
  xgjyPlot,
  jhytPlot,
  kdctPlot,
  wdzsPlot,
  szcxPlot,
  dfyzPlot,
  fbcxPlot,
  ssxhPlot,
  xzycPlot,
];

export const commonDaily: DailyDefinition[] = [];
