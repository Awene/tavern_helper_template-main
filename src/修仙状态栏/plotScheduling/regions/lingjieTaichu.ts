import type { DailyDefinition, PlotDefinition } from '../core';
import { chapter, hasLoc, rank } from '../core';

const gycmLoc = /承川盆地|承都|观岳道院|叠岳古壑|问源关/;
const dqslLoc = /赤屏高原|赤阶城|负岳庭|断契石廊/;
const tcypLoc = /白汀内海|照盐城|听澜宗|退潮盐宫/;
const dyysLoc = /叠岳古壑|问源关|观岳道院|叠岳地脉遗枢/;
const ccjhLoc = /承川盆地|承都|青井镇|濡生谷|观岳道院|承川旧衡府/;
const yhwcLoc = /温黎火谷|陶都|大风原|归泉城|养火宗|万程院|赤屏高原|赤阶城|眠铜矿庭/;

export const ljTc02Plot: PlotDefinition = {
  name: '观岳察脉守承川',
  entry: '[事件]灵界-太初大陆-观岳察脉守承川',
  order: 1600,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, gycmLoc),
  chapters: [
    chapter('第一幕', '元婴及以上，承川盆地／承都／观岳道院／叠岳古壑／问源关', ctx => rank(ctx) >= 4 && hasLoc(ctx, gycmLoc)),
    chapter('第二幕', '返虚及以上，承川盆地／承都／观岳道院／叠岳古壑／问源关', ctx => rank(ctx) >= 6 && hasLoc(ctx, gycmLoc)),
  ],
};

export const ljTc03Plot: PlotDefinition = {
  name: '断契石廊续古盟',
  entry: '[事件]灵界-太初大陆-断契石廊续古盟',
  order: 1601,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, dqslLoc),
  chapters: [chapter('第一幕', '返虚及以上，赤屏高原／赤阶城／负岳庭／断契石廊', ctx => rank(ctx) >= 6 && hasLoc(ctx, dqslLoc))],
};

export const ljTc04Plot: PlotDefinition = {
  name: '退潮盐宫探旧滩',
  entry: '[事件]灵界-太初大陆-退潮盐宫探旧滩',
  order: 1602,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, tcypLoc),
  chapters: [chapter('第一幕', '返虚及以上，白汀内海／照盐城／听澜宗／退潮盐宫', ctx => rank(ctx) >= 6 && hasLoc(ctx, tcypLoc))],
};

export const ljTc05Plot: PlotDefinition = {
  name: '叠岳遗枢镇古脉',
  entry: '[事件]灵界-太初大陆-叠岳遗枢镇古脉',
  order: 1603,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, dyysLoc),
  chapters: [
    chapter('第一幕', '返虚及以上，叠岳古壑／问源关／观岳道院／叠岳地脉遗枢', ctx => rank(ctx) >= 6 && hasLoc(ctx, dyysLoc)),
    chapter('第二幕', '合体及以上，叠岳古壑／问源关／观岳道院／叠岳地脉遗枢', ctx => rank(ctx) >= 7 && hasLoc(ctx, dyysLoc)),
  ],
};

export const ljTc07Plot: PlotDefinition = {
  name: '承川旧衡定古堰',
  entry: '[事件]灵界-太初大陆-承川旧衡定古堰',
  order: 1604,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, ccjhLoc),
  chapters: [
    chapter('第一幕', '化神及以上，承川盆地／承都／青井镇／濡生谷／观岳道院／承川旧衡府', ctx => rank(ctx) >= 5 && hasLoc(ctx, ccjhLoc)),
    chapter('第二幕', '返虚及以上，承川盆地／承都／青井镇／濡生谷／观岳道院／承川旧衡府', ctx => rank(ctx) >= 6 && hasLoc(ctx, ccjhLoc)),
  ],
};

export const ljTc08Plot: PlotDefinition = {
  name: '养火万程护陶路',
  entry: '[事件]灵界-太初大陆-养火万程护陶路',
  order: 1605,
  world: '灵界',
  regionName: '太初',
  region: ctx => hasLoc(ctx, yhwcLoc),
  chapters: [
    chapter(
      '第一幕',
      '化神及以上，温黎火谷／陶都／大风原／归泉城／养火宗／万程院／赤屏高原／赤阶城／眠铜矿庭',
      ctx => rank(ctx) >= 5 && hasLoc(ctx, yhwcLoc),
    ),
  ],
};

export const lingjieTaichuPlots: PlotDefinition[] = [
  ljTc02Plot,
  ljTc03Plot,
  ljTc04Plot,
  ljTc05Plot,
  ljTc07Plot,
  ljTc08Plot,
];

export const lingjieTaichuDaily: DailyDefinition[] = [
  { name: '赤阶城崖市见闻', entry: '[事件]灵界-太初大陆-赤阶城崖市见闻' },
  { name: '承都陶都古镇见闻', entry: '[事件]灵界-太初大陆-承都陶都古镇见闻' },
];
