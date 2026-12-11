<template>
  <div>
    <h2 class="xs-step-title">命途 · 落定</h2>
    <p class="xs-step-subtitle">最后核对你的选择；点击「确认开局」后将组装为初始变量。</p>

    <div class="xs-name-row">
      <label>{{ location?.世界 === '地球' ? '姓名' : '道号' }}</label>
      <input
        v-model="store.selection.道号"
        type="text"
        class="xs-name-input"
        placeholder="为自己取一个名字"
      />
    </div>

    <div class="xs-summary">
      <div class="xs-summary-row" v-if="difficulty">
        <span class="xs-summary-label">难度</span>
        <span class="xs-summary-value">
          <strong>{{ difficulty.name }}</strong>
          <span style="color: var(--xs-ink-mute);">{{ difficulty.subtitle }} · 共 {{ difficulty.points }} 点</span>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">种族</span>
        <span class="xs-summary-value">
          <strong>{{ selectedRace?.name || '人族' }}</strong>
          <span v-if="raceDetail" style="color: var(--xs-ink-mute);">{{ raceDetail }}</span>
          <span v-if="selectedRace?.canChooseTransformation" style="color: var(--xs-ink-mute);">
            {{ store.selection.种族可化形 ? '已化人形' : '开智本体 · 不可化形' }}
          </span>
        </span>
      </div>
      <div class="xs-summary-row" v-if="store.rootChosen">
        <span class="xs-summary-label">灵根</span>
        <span class="xs-summary-value">
          <strong>{{ rootName }}</strong>
          <span style="color: var(--xs-ink-mute);">{{ rootTier }} · {{ rootElements.join(' / ') }}</span>
        </span>
      </div>
      <div class="xs-summary-row" v-if="store.physiqueChosen">
        <span class="xs-summary-label">体质</span>
        <span class="xs-summary-value">
          <strong>{{ physique.name }}</strong>
          <span style="color: var(--xs-ink-mute);">
            {{ physique.tier }} · 悟 {{ physique.悟性 }} · 骨 {{ physique.根骨 }} · 感 {{ physique.气感 }}
            <template v-for="(eff, idx) in physique.效果s" :key="idx"> · {{ eff.name }} {{ eff.value }}</template>
          </span>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">阴阳</span>
        <span class="xs-summary-value">
          <strong>{{ store.selection.性别 }}</strong>
          <span style="color: var(--xs-ink-mute);">
            {{ store.selection.性别 === '男' ? '元阳' : '元阴' }}：{{ store.selection.元阳元阴 ? '尚存' : '已损' }}
          </span>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">地球设定</span>
        <strong class="xs-summary-value">{{ store.selection.地球设定 }}</strong>
      </div>
      <div class="xs-summary-row" v-if="location">
        <span class="xs-summary-label">{{ location.世界 === '地球' ? '开局地点' : '出生地' }}</span>
        <span class="xs-summary-value">
          <strong>{{ location.name }}</strong>
          <span style="color: var(--xs-ink-mute);">{{ location.世界 }} · {{ location.地域 }} · {{ location.生态 }}</span>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">身份</span>
        <span class="xs-summary-value">
          <strong>{{ 身份文本 }}</strong>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">资材</span>
        <span class="xs-summary-value">
          <span
            v-if="store.selection.itemIds.length === 0 && store.selection.customItems.length === 0 && plotItems.length === 0"
            style="color: var(--xs-ink-mute);"
          >未择资材</span>
          <template v-else>
            <span v-for="it in selectedItems" :key="it.id" style="margin-right: 8px;">
              <strong>{{ it.name }}</strong>
            </span>
            <span
              v-for="c in store.selection.customItems"
              :key="c.id"
              style="margin-right: 8px;"
              :title="`${c.品质}品 · ${c.境界} · ${c.类型}（自创）`"
            >
              <strong style="color: var(--xs-cinnabar-deep);">{{ c.name }}</strong>
            </span>
            <span
              v-for="p in plotItems"
              :key="p.id"
              style="margin-right: 8px;"
              :title="`${p.类型}（剧情物品 · 固定携带）`"
            >
              <strong style="color: #7c3a8f;">{{ p.name }}</strong>
            </span>
          </template>
        </span>
      </div>
      <div class="xs-summary-row" v-if="story">
        <span class="xs-summary-label">故事</span>
        <span class="xs-summary-value">
          <strong>{{ story.name }}</strong>
          <span style="color: var(--xs-ink-mute);">
            {{ story.subtitle || '' }}
            <template v-if="story.settings"> · {{ story.settings.宗门 }} · {{ realmLabel(story.settings.初始境界) }} · 修仙历{{ story.settings.时间.年 }}年</template>
          </span>
        </span>
      </div>
      <div class="xs-summary-row">
        <span class="xs-summary-label">点数</span>
        <span class="xs-summary-value">
          <strong :style="{ color: store.overBudget ? 'var(--xs-cinnabar)' : 'var(--xs-jade-deep)' }">
            {{ store.spentPoints }} / {{ store.totalPoints }}
          </strong>
          <span style="color: var(--xs-ink-mute);">
            {{ store.overBudget ? '超出预算！' : '余 ' + store.remainingPoints + ' 点' }}
          </span>
        </span>
      </div>
    </div>

    <section v-if="initialPlot" class="xs-opening-plot" aria-label="开局剧情">
      <h3>{{ initialPlot.name }}</h3>
      <p>第一幕 · 开局即已成立，确认后保存至历练</p>
      <dl>
        <template v-for="key in (['幕次', '局势', '契机', '焦点', '进展', '推进线索'] as const)" :key="key">
          <dt>{{ key }}</dt><dd>{{ initialPlot.task[key] }}</dd>
        </template>
      </dl>
    </section>
    <div class="xs-actions">
      <button type="button" class="xs-btn" @click="store.prev">返回</button>
      <button type="button" class="xs-btn xs-btn-ghost" @click="store.resetAll()">重新开始</button>
      <button
        type="button"
        class="xs-btn xs-btn-primary"
        :disabled="!canConfirm"
        @click="onConfirm"
      >
        确认开局 ▸
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { openingPlot } from '../openingPlot';
import { computed, ref } from 'vue';
import {
  customStoryToOption,
  findDifficulty,
  findItem,
  findLocation,
  findRace,
  findStory,
  physiqueResolved,
  plotItemsForStory,
  rootDisplayName,
  rootTierLabel,
  realmLabel,
  resolveStorySettings,
} from '../config';
import { useStartStore } from '../store';
import { commitJourney } from '../export';
import { selectionConflict } from '../selectionRules';
import { initialIdentities } from '../identity';

const store = useStartStore();
const submitting = ref(false);
const initialPlot = computed(() => openingPlot(store.selection.storyId));

const difficulty = computed(() => findDifficulty(store.selection.difficultyId));
const selectedRace = computed(() => findRace(store.selection.种族));
const raceDetail = computed(() => (selectedRace.value?.detailLabel ? store.selection.种族细分.trim() : ''));
const rootName = computed(() => rootDisplayName(store.selection.root));
const rootTier = computed(() => rootTierLabel(store.selection.root));
const rootElements = computed(() => store.selection.root.elements);
const physique = computed(() => physiqueResolved(store.selection.physique));
const location = computed(() => findLocation(store.selection.locationId, store.selection.地球设定));
const story = computed(() => {
  const id = store.selection.storyId;
  if (!id) return undefined;
  const custom = store.selection.customStory;
  if (custom && custom.id === id) {
    const option = customStoryToOption(custom);
    return { ...option, settings: resolveStorySettings(option, store.selection) };
  }
  const preset = findStory(id);
  return preset ? { ...preset, settings: resolveStorySettings(preset, store.selection) } : undefined;
});
const selectedItems = computed(() =>
  store.selection.itemIds.map(id => findItem(id)).filter(Boolean) as NonNullable<ReturnType<typeof findItem>>[],
);
const plotItems = computed(() => plotItemsForStory(store.selection.storyId));
const 身份文本 = computed(() => initialIdentities(store.selection, story.value?.settings).join('、') || '无');

const canConfirm = computed(() => {
  return (
    !submitting.value &&
    !store.overBudget &&
    !!store.selection.difficultyId &&
    store.rootChosen &&
    store.physiqueChosen &&
    !selectionConflict(store.selection) &&
    !!store.selection.道号.trim()
  );
});

async function onConfirm() {
  if (submitting.value) return;
  if (!canConfirm.value) {
    if (!store.selection.道号.trim()) store.showToast('请先填写道号');
    else if (store.overBudget) store.showToast('点数超出预算');
    else store.showToast('请先完成所有选择');
    return;
  }
  store.showToast('命途落定中…');
  submitting.value = true;
  try {
    const res = await commitJourney(store.selection);
    store.showToast(res.reason || (res.ok ? '命途已落定，AI 将为你生成开局剧情' : '提交失败，请检查酒馆接口'));
  } catch (error) {
    console.error('[自定义开局] 提交失败', error);
    store.showToast('提交失败，请检查酒馆接口');
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.xs-opening-plot { margin: 18px 0; padding: 16px; border: 1px solid #9165a3; border-radius: 8px; background: #9666ad10; color: var(--xs-ink); }
.xs-opening-plot h3 { margin: 0 0 8px; color: #9165a3; }
.xs-opening-plot p { font-size: 12px; color: var(--xs-ink-mute); }
.xs-opening-plot dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px 14px; margin: 12px 0 0; line-height: 1.7; }
.xs-opening-plot dt { color: #9165a3; }
.xs-opening-plot dd { margin: 0; overflow-wrap: anywhere; }
</style>
