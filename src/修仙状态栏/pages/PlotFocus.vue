<template>
  <section
    ref="root"
    class="xy-focus-panel"
    :class="{ 'has-story': current, 'is-paused': selection === 'none', 'is-free': selection === 'auto' }"
    aria-label="聚焦剧情"
    @keydown.esc="expanded = false"
  >
    <div class="xy-focus-row">
      <span class="xy-focus-label">{{ current ? '大型剧情' : selection === 'none' ? '剧情暂停' : '自由探索' }}</span>
      <button
        class="xy-focus-toggle"
        type="button"
        :aria-expanded="expanded"
        aria-controls="plot-focus-choices"
        @click="expanded = !expanded"
      >
        <strong>{{ selected.name }}</strong
        ><span>{{ expanded ? '收起 ▴' : '展开 ▾' }}</span>
      </button>
      <button v-if="current?.hasRecord" type="button" @click="viewStory">查看</button>
    </div>
    <div v-if="current?.hasRecord" class="xy-focus-node">
      <div>
        <small>当前节点</small><strong>{{ nodeLabel }}</strong>
      </div>
      <button
        ref="advanceButton"
        class="xy-focus-advance"
        type="button"
        :disabled="sending || !supportedNodes.length || isEnding"
        :title="advanceHint"
        @click="openAdvance"
      >
        {{ sending ? '推进中…' : '推进剧情 →' }}
      </button>
    </div>
    <p>{{ selected.hint }}</p>
    <div v-if="expanded" id="plot-focus-choices" class="xy-focus-choices">
      <button
        v-for="choice in choices"
        :key="choice.value"
        type="button"
        class="xy-focus-choice"
        :class="{ selected: selection === choice.value, 'choice-story': !['auto', 'none'].includes(choice.value), 'choice-paused': choice.value === 'none' }"
        :aria-pressed="selection === choice.value"
        @click="changeFocus(choice.value)"
      >
        <span>{{ selection === choice.value ? '✓' : '·' }}</span
        ><span
          ><strong>{{ choice.name }}</strong
          ><small>{{ choice.hint }}</small></span
        >
      </button>
    </div>
  </section>
  <Teleport to="body">
    <div
      v-if="pending"
      class="xy-advance-overlay"
      :style="{ top: `${visibleFrame.top}px`, height: `${visibleFrame.height}px` }"
      @click.self="closeAdvance"
      @keydown.esc.stop.prevent="closeAdvance"
    >
      <section
        ref="dialog"
        class="xy-advance-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="xy-advance-title"
        aria-describedby="xy-advance-description"
        tabindex="-1"
        @keydown.tab="trapFocus"
      >
        <small class="xy-advance-kicker">大型剧情 · {{ pending.name }}</small>
        <h3 id="xy-advance-title">推进至下一剧情节点？</h3>
        <label class="xy-advance-field"
          >当前节点
          <select v-if="!pending.recorded" v-model="pending.from" @change="pending.to = ''">
            <option value="" disabled>请选择当前停留的节点</option>
            <option v-for="node in pending.nodes" :key="node.id" :value="node.id">
              {{ node.name }}（{{ node.id }}）
            </option>
          </select>
          <strong v-else>{{ pending.nodes.find(n => n.id === pending?.from)?.name }}（{{ pending.from }}）</strong>
        </label>
        <p v-if="!pending.recorded" class="xy-advance-note">
          此存档尚未记录具体节点，请根据当前剧情确认位置，避免跳过整幕。
        </p>
        <label class="xy-advance-field"
          >下一节点
          <select v-if="targets.length > 1" v-model="pending.to">
            <option value="" disabled>请选择剧情去向</option>
            <option v-for="node in targets" :key="node.id" :value="node.id">{{ node.name }}（{{ node.id }}）</option>
          </select>
          <strong v-else>{{
            targets[0] ? `${targets[0].name}（${targets[0].id}）` : '没有可直接推进的下一节点'
          }}</strong>
        </label>
        <p id="xy-advance-description">确认后将忽略当前节点的完成判定，立即进入下一节点，并让 AI 继续讲述后续剧情。</p>
        <p class="xy-advance-note">
          不会自动补发奖励、提升境界或判定考核成功。跨幕推进会绕过进入条件；既有角色状态保持原样。分支去向由你选择，结局仍按实际行动处理。
        </p>
        <p v-if="advanceError" role="alert" class="xy-advance-error">{{ advanceError }}</p>
        <footer>
          <button ref="cancelButton" type="button" :disabled="sending" @click="closeAdvance">留在当前节点</button
          ><button class="xy-advance-confirm" type="button" :disabled="sending || !targetId" @click="confirmAdvance">
            {{ sending ? '推进中…' : '确认推进' }}
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>
<script setup lang="ts">
import { computed, nextTick, ref, onMounted, onBeforeUnmount } from 'vue';
import { state } from '../composables';
import { useDataStore } from '../store';
import { selectablePlotNames, selectPlot, setPlotMode } from '../plotControls';
import { ancestorName, ancestorNodes, nextPlotNodes, advancePlotNode } from '../plotNodes';
import { useVisibleFrame } from '../../shared/visible-frame';
const store = useDataStore();
const expanded = ref(false);
const root = ref<HTMLElement>();
const stories = computed(() =>
  selectablePlotNames(store.data).map(name => {
    const task = store.data.历练[name];
    return { ...task, 阶段: task?.阶段 || task?.幕次, name, hasRecord: Boolean(task) };
  }),
);
const selection = computed(() =>
  store.data.事件.聚焦模式 === '暂停'
    ? 'none'
    : !['梦茧', '残简之秘'].includes(store.data.事件.标题) && stories.value.some(
          s =>
            s.name === store.data.事件.标题 &&
            (store.data.事件.聚焦模式 === '手动' || (store.data.事件.开启 && s.本幕进行中)),
        )
      ? store.data.事件.标题
      : 'auto',
);
const choices = computed(() => [
  { value: 'auto', name: ['梦茧', '残简之秘'].includes(store.data.事件.标题) ? store.data.事件.标题 : '自由模式', hint: '随当前行动探索，承接正在进行的剧情。' },
  { value: 'none', name: '无剧情模式', hint: '暂停长线剧情并保留进度。地区日常、修炼与委托照常。' },
  ...stories.value
    .filter(() => !['梦茧', '残简之秘'].includes(store.data.事件.标题))
    .map(s => ({
      value: s.name,
      name: s.name,
      hint: s.hasRecord
        ? s.推进线索 || '可查看剧情记录，继续探索'
        : '已发现 · 尚未开幕。聚焦后，待地点、境界和行动符合条件再开启。',
    })),
]);
const selected = computed(() => choices.value.find(c => c.value === selection.value)!);
const current = computed(() => stories.value.find(s => s.name === selection.value));
const visibleFrame = useVisibleFrame();
const supportedNodes = computed(() =>
  current.value?.name === ancestorName ? ancestorNodes.filter(n => n.phase === current.value?.阶段) : [],
);
const recordedNode = computed(() => supportedNodes.value.find(n => n.id === current.value?.当前节点));
const nodeLabel = computed(() => recordedNode.value?.name || `${current.value?.阶段 || '未记录幕次'} · 未记录具体节点`);
const isEnding = computed(() => recordedNode.value?.type === '结束');
const advanceHint = computed(() =>
  !supportedNodes.value.length
    ? '此剧情尚未配置可推进的节点'
    : isEnding.value
      ? '当前已是结束节点'
      : '忽略完成判定，进入下一个剧情节点',
);
const sending = ref(false);
const advanceError = ref('');
const advanceButton = ref<HTMLButtonElement>();
const cancelButton = ref<HTMLButtonElement>();
const dialog = ref<HTMLElement>();
const pending = ref<{
  name: string;
  phase: string;
  from: string;
  to: string;
  recorded: string;
  message: number;
  chat: string;
  nodes: typeof ancestorNodes;
}>();
const targets = computed(() => nextPlotNodes(pending.value?.from || ''));
const targetId = computed(() => (targets.value.length === 1 ? targets.value[0].id : pending.value?.to || ''));
async function openAdvance() {
  if (!current.value?.hasRecord || !supportedNodes.value.length || sending.value) return;
  const task = current.value;
  pending.value = {
    name: task.name,
    phase: task.阶段 || '',
    from: recordedNode.value?.id || '',
    recorded: recordedNode.value?.id || '',
    to: '',
    message: getLastMessageId(),
    chat: SillyTavern.getCurrentChatId(),
    nodes: supportedNodes.value,
  };
  advanceError.value = '';
  expanded.value = false;
  await nextTick();
  cancelButton.value?.focus();
}
function closeAdvance() {
  if (sending.value) return;
  pending.value = undefined;
  nextTick(() => advanceButton.value?.focus());
}
function trapFocus(event: KeyboardEvent) {
  const buttons = Array.from(
    dialog.value?.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)') || [],
  );
  const first = buttons[0],
    last = buttons.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}
async function confirmAdvance() {
  const request = pending.value;
  if (!request || !targetId.value || sending.value) return;
  sending.value = true;
  advanceError.value = '';
  try {
    const host = window.parent;
    const input = host.document.querySelector<HTMLTextAreaElement>('#send_textarea');
    const button = host.document.querySelector<HTMLElement>('#send_but');
    const stop = host.document.querySelector<HTMLElement>('#mes_stop');
    if (!input || !button) throw new Error('未找到酒馆输入框，请在酒馆聊天中操作。');
    if (stop && stop.offsetParent !== null) throw new Error('请等待当前生成结束后再推进。');
    if (input.value.trim()) throw new Error('输入框已有草稿，请先发送或保存草稿。');
    if (request.message !== getLastMessageId() || request.chat !== SillyTavern.getCurrentChatId())
      throw new Error('聊天已发生变化，请重新打开弹窗。');
    const target = ancestorNodes.find(n => n.id === targetId.value)!;
    const saved = updateVariablesWith(
      variables => {
        if (!variables.stat_data) throw new Error('存档尚未加载，请稍后再试。');
        advancePlotNode(variables.stat_data, request.name, request.from, target.id);
        return variables;
      },
      { type: 'message', message_id: request.message },
    );
    Object.assign(store.data.历练[request.name], saved.stat_data.历练[request.name]);
    Object.assign(store.data.事件, saved.stat_data.事件);
    await nextTick();
    input.value = `【手动推进剧情】我已确认将「${request.name}」从 ${request.from} 推进至 ${target.id}（${target.name}，${target.phase}）。请直接承接目标节点，不再重复判断上一个节点是否完成，不回退节点，不补发跳过部分的奖励，不虚构修炼、考核或分支成功。保留现有角色状态，依世界书讲述目标节点并把行动选择交给我。`;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    button.click();
    pending.value = undefined;
  } catch (error) {
    advanceError.value = error instanceof Error ? error.message : String(error);
  } finally {
    sending.value = false;
  }
}
function changeFocus(value: string) {
  if (value === 'auto' || value === 'none')
    setPlotMode(store.data, value === 'auto' ? '自动' : '暂停');
  else selectPlot(store.data, value);
  expanded.value = false;
}
function outside(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) expanded.value = false;
}
onMounted(() => document.addEventListener('pointerdown', outside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside));
async function viewStory() {
  const name = current.value?.name;
  if (!name) return;
  state.currentTab = 0;
  state.cardOpen[`task:${name}`] = true;
  await nextTick();
  document.dispatchEvent(new CustomEvent('xy-show-plot', { detail: name }));
  setTimeout(() => {
    const card = Array.from(document.querySelectorAll('.xy-task-card')).find(el =>
      el.querySelector('.xy-task-title')?.textContent?.includes(name),
    );
    card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 220);
}
</script>
<style scoped>
.xy-focus-panel {
  --focus-accent: var(--xy-gold-deep);
  --focus-border: var(--xy-line-gold);
  --focus-tint: var(--xy-tint-gold-soft);
  margin: 2px 0 14px;
  padding: 15px;
  border: 1px solid var(--xy-line-gold);
  border-radius: 8px;
  background: var(--xy-glass);
}
.xy-focus-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
}
.xy-focus-label {
  color: var(--focus-accent);
  background: var(--focus-tint);
  border: 1px solid var(--focus-border);
  border-radius: 6px;
  padding: 5px 8px;
  font-family: var(--xy-font-display);
  letter-spacing: 1px;
  font-size: 12px;
  white-space: nowrap;
}
button {
  font: inherit;
  cursor: pointer;
  border: 1px solid var(--xy-line-gold);
  border-radius: 6px;
  padding: 8px 12px;
  background: var(--xy-paper-warm);
  color: var(--xy-ink);
}
button:disabled {
  opacity: 0.4;
}
.xy-focus-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-align: left;
  border-color: transparent;
  background: transparent;
  padding: 6px 0;
}
.xy-focus-toggle strong {
  overflow-wrap: anywhere;
  color: var(--focus-accent);
  font-family: var(--xy-font-display);
  font-size: 16px;
}
.xy-focus-toggle > span {
  white-space: nowrap;
  color: var(--xy-gold);
  font-size: 12px;
}
p,
small {
  color: var(--xy-ink-soft);
  font-size: 13px;
  line-height: 1.8;
  overflow-wrap: anywhere;
}
p {
  margin: 11px 0 0;
}
.xy-focus-choices {
  display: grid;
  gap: 7px;
  margin-top: 13px;
  padding-top: 12px;
  border-top: 1px dashed var(--xy-line);
}
.xy-focus-choice {
  --choice-accent: var(--xy-gold-deep);
  --choice-border: var(--xy-line-gold);
  --choice-tint: var(--xy-tint-gold-soft);
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  gap: 8px;
  width: 100%;
  padding: 12px;
  text-align: left;
  border-color: var(--xy-line);
}
.xy-focus-choice.selected {
  border-color: var(--choice-border);
  background: var(--choice-tint);
  color: var(--choice-accent);
}
.xy-focus-choice:hover { border-color: var(--choice-border); background: var(--choice-tint); }
.choice-story { --choice-accent: var(--xy-plot-purple); --choice-border: var(--xy-plot-purple-border); --choice-tint: var(--xy-plot-purple-soft); }
.choice-paused { --choice-accent: var(--xy-ink-soft); --choice-border: var(--xy-line); --choice-tint: var(--xy-tint-ink-soft); }
small {
  display: block;
  margin-top: 6px;
}
.has-story {
  --focus-accent: var(--xy-plot-purple);
  --focus-border: var(--xy-plot-purple-border);
  --focus-tint: var(--xy-plot-purple-soft);
}
.is-paused {
  --focus-accent: var(--xy-ink-soft);
  --focus-border: var(--xy-line);
  --focus-tint: var(--xy-tint-ink-soft);
}
.is-free .xy-focus-row, .is-paused .xy-focus-row { grid-template-columns: auto minmax(0, 1fr); }
.xy-focus-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--xy-line-gold);
}
.xy-focus-node > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 5px 10px;
  min-width: 0;
}
.xy-focus-node small {
  margin: 0;
  font-size: 12px;
}
.xy-focus-node strong {
  color: var(--xy-ink);
  font-size: 14px;
  overflow-wrap: anywhere;
}
.xy-focus-advance {
  flex-shrink: 0;
  color: var(--xy-plot-purple);
  border-color: var(--xy-plot-purple-border);
  background: transparent;
  font-size: 13px;
}
button:focus-visible,
select:focus-visible {
  outline: 2px solid var(--xy-plot-purple);
  outline-offset: 3px;
}
.xy-advance-overlay {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 20000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  box-sizing: border-box;
  background: rgba(25, 19, 30, 0.38);
}
.xy-advance-dialog {
  width: min(440px, 100%);
  max-height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 22px;
  border: 1px solid var(--xy-line-gold);
  border-radius: 10px;
  background: var(--xy-paper-warm);
  color: var(--xy-ink);
  box-shadow: 0 12px 40px #0003;
  font-family: var(--xy-font-display);
}
.xy-advance-kicker {
  color: var(--xy-plot-purple);
  margin: 0;
}
.xy-advance-dialog h3 {
  margin: 10px 0 20px;
  color: var(--xy-plot-purple);
  font-size: 20px;
}
.xy-advance-field {
  display: grid;
  gap: 8px;
  margin: 14px 0;
  font-size: 13px;
  color: var(--xy-ink-soft);
}
.xy-advance-field strong {
  color: var(--xy-ink);
  font-size: 15px;
}
.xy-advance-field select {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--xy-plot-purple-border);
  border-radius: 6px;
  background: var(--xy-paper-warm);
  color: var(--xy-ink);
  font: inherit;
}
.xy-advance-note {
  font-size: 12px;
}
.xy-advance-dialog footer {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}
.xy-advance-confirm {
  background: #79528e;
  color: #fff;
  border-color: #79528e;
}
.xy-advance-error {
  color: var(--xy-cinnabar);
}
@media (max-width: 520px) {
  .xy-focus-panel {
    padding: 12px;
  }
  .xy-focus-row {
    gap: 8px;
  }
  .xy-focus-label {
    font-size: 12px;
    letter-spacing: 1px;
  }
  .xy-focus-toggle {
    padding: 9px;
  }
}
</style>
