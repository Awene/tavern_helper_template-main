<template>
  <transition name="xy-fade">
    <div v-if="state.settingsOpen" class="xy-confirm-overlay" @click="close" @contextmenu.prevent>
      <div class="xy-settings-box" @click.stop>
        <div class="xy-confirm-title">设置</div>
        <nav class="xy-settings-tabs" aria-label="设置分类">
          <button
            v-for="tab in settingsTabs"
            :key="tab.id"
            type="button"
            :class="{ active: settingsTab === tab.id }"
            :aria-pressed="settingsTab === tab.id"
            @click="settingsTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </nav>
        <div v-if="settingsTab === 'components'" class="xy-set-section"><ComponentCheckPanel /></div>
        <div v-show="settingsTab === 'model'">
          <ModelModeControl :disabled="loading || modelBusy" @busy="modelBusy = $event" />
        </div>

        <!-- ========== 变量更新方式 ========== -->
        <section v-show="settingsTab === 'model'" class="xy-set-section">
          <div class="xy-set-label">变量更新方式</div>
          <div class="xy-set-hint">
            切换后会自动开关世界书与预设里对应的条目。选「额外API」还需在 MVU 扩展里
            设好额外模型的地址与密钥（一次性）。
          </div>

          <div class="xy-set-options" :class="{ busy: loading }">
            <button
              type="button"
              class="xy-set-opt"
              :class="{ active: mode === '额外API' }"
              :disabled="loading || modelBusy"
              @click="switchMode('额外API')"
            >
              <span class="xy-set-opt-name">额外API输出</span>
              <span class="xy-set-opt-tag">推荐 · 正文更干净</span>
              <span v-if="mode === '额外API'" class="xy-set-opt-check">✓</span>
            </button>
            <button
              type="button"
              class="xy-set-opt"
              :class="{ active: mode === '随主API' }"
              :disabled="loading || modelBusy"
              @click="switchMode('随主API')"
            >
              <span class="xy-set-opt-name">随主AI输出</span>
              <span class="xy-set-opt-tag">开箱即用 · 长文易出错</span>
              <span v-if="mode === '随主API'" class="xy-set-opt-check">✓</span>
            </button>
          </div>
          <div class="xy-set-state">
            {{ loading ? '读取中…' : `当前：${mode === '额外API' ? '额外API输出' : '随主AI输出'}` }}
          </div>
        </section>

        <div class="xy-confirm-actions">
          <button type="button" class="xy-btn" @click="close">关闭</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { watch, ref } from 'vue';
import ModelModeControl from '../../shared/ModelModeControl.vue';
import ComponentCheckPanel from '../../shared/ComponentCheckPanel.vue';
import { state, showToast } from '../composables';
import { applyApiMode, getApiMode, type ApiMode } from '../../shared/apiMode';

const settingsTabs = [
  { id: 'model', label: '模型与变量' },
  { id: 'components', label: '组件检测' },
] as const;
const settingsTab = ref<string>('model');
const mode = ref<ApiMode>('额外API');
const loading = ref(true);
const modelBusy = ref(false);
function close() {
  state.settingsOpen = false;
}

async function switchMode(next: ApiMode) {
  if (loading.value || modelBusy.value || next === mode.value) return;
  loading.value = true;
  try {
    const res = await applyApiMode(next);
    if (res.ok) {
      mode.value = next;
      const label = next === '额外API' ? '额外API输出' : '随主AI输出';
      showToast(`已切换为「${label}」（世界书 ${res.worldbookChanged} 条 / 预设 ${res.presetChanged} 条）`);
    } else {
      showToast(res.reason || '切换失败，请重新应用');
    }
  } catch {
    showToast('切换失败');
  } finally {
    loading.value = false;
  }
}

watch(
  () => state.settingsOpen,
  async open => {
    if (!open) return;
    loading.value = true;
    try {
      mode.value = await getApiMode();
    } catch {
      /* 保底默认额外API */
    } finally {
      loading.value = false;
    }
  },
  { immediate: true },
);
</script>

<style scoped>
.xy-settings-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 22px;
  padding-bottom: 12px;
  border-bottom: 1px solid #97866044;
}
.xy-settings-tabs button {
  flex: 1;
  padding: 9px 10px;
  color: inherit;
  border: 1px solid #97866055;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
}
.xy-settings-tabs button.active {
  background: #538e8022;
  border-color: #538e80;
}
</style>
