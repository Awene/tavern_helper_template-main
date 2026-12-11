export const MODEL_MODES = ['Gemini', 'Claude', 'Glm', 'DeepSeek'] as const;
export type ModelMode = (typeof MODEL_MODES)[number];
export const modelLabel = (mode: ModelMode) => (mode === 'Glm' ? 'GLM' : mode);
const header = (mode: ModelMode) => `🔌 ${mode}头部`;
const check = (mode: ModelMode) => `🧠 ${mode}思维链`;
const tail = (mode: ModelMode) => `🔌 ${mode}尾部`;
const geminiTails = {
  'no-prefill': '🔌 Gemini非预填充',
  prefill: '🔌 Gemini预填充',
  tool: '🔌 Gemini工具一次调用',
  'tool-split': '🔌 Gemini工具两次调用',
} as const;
type GeminiTail = keyof typeof geminiTails;
const tailKeys = Object.keys(geminiTails) as GeminiTail[];

function selection(preset: Preset): ModelMode | null {
  const enabled = new Set(preset.prompts.filter(p => p.enabled).map(p => p.name));
  const prime = preset.extensions?.cultivation_card?.prime;
  const found = MODEL_MODES.filter(mode => enabled.has(header(mode)));
  if (found.length !== 1) return null;
  const mode = found[0];
  if (!prime) return mode;
  if (MODEL_MODES.some(m => enabled.has(check(m)) !== (m === mode))) return null;
  if (MODEL_MODES.some(m => m !== 'Gemini' && enabled.has(tail(m)) !== (m === mode))) return null;
  return tailKeys.filter(k => enabled.has(geminiTails[k])).length === (mode === 'Gemini' ? 1 : 0) ? mode : null;
}

export function getModelMode(): ModelMode | null {
  return selection(getPreset('in_use'));
}

export async function applyModelMode(mode: ModelMode): Promise<void> {
  if (!MODEL_MODES.includes(mode)) throw new Error('不支持的模型模式');
  await updatePresetWith('in_use', preset => {
    const prime = preset.extensions?.cultivation_card?.prime;
    const desired = new Map(MODEL_MODES.map(m => [header(m), m === mode]));
    if (prime) {
      const scripts = preset.extensions?.tavern_helper?.scripts ?? [];
      const assistant = scripts.find(item => item.type === 'script' && item.id === '3a01f9c2-f6e8-4754-ad75-347741051662');
      if (!assistant || assistant.type !== 'script') throw new Error('当前预设缺少 Prime 预设助手');
      const remembered = assistant.data.model_tail_modes ?? {};
      const active = tailKeys.find(k => preset.prompts.some(p => p.name === geminiTails[k] && p.enabled));
      const selected = active ?? tailKeys.find(k => k === remembered.Gemini) ?? 'no-prefill';
      assistant.data.model_tail_modes = { ...remembered, Gemini: selected };
      for (const m of MODEL_MODES) {
        desired.set(check(m), m === mode);
        if (m !== 'Gemini') desired.set(tail(m), m === mode);
      }
      for (const k of tailKeys) desired.set(geminiTails[k], mode === 'Gemini' && selected === k);
      if (mode === 'Gemini' && selected.startsWith('tool')) preset.settings.should_stream = true;
    }
    for (const [name, enabled] of desired) {
      const matches = preset.prompts.filter(p => p.name === name);
      if (matches.length !== 1) throw new Error('当前预设缺少模型条目或条目重复：' + name);
      matches[0].enabled = enabled;
    }
    return preset;
  });
  if (getModelMode() !== mode) throw new Error('模型模式未保存，请重试');
}
