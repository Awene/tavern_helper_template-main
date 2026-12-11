/** 统一楼层中的历练字典。旧委托的追踪与结案记录独立于剧情事件归档。 */
export function normalizeTasks(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return state;
  const entries = Object.create(null);
  const safeName = name => typeof name === 'string' && name.trim() && !['__proto__', 'constructor', 'prototype'].includes(name.trim());
  const decode = value => {
    if (typeof value === 'string' && /^[{[]/.test(value.trim())) {
      try { return JSON.parse(value); } catch { /* 保留纯文字进展 */ }
    }
    return value;
  };
  const legacy = decode(state.任务);
  const eventInput = decode(state.事件);
  const event = eventInput && typeof eventInput === 'object' && !Array.isArray(eventInput) ? { ...eventInput } : {};
  for (const key of ['标题', '阶段']) {
    if (event[key] != null && typeof event[key] !== 'string') event[key] = '';
    if (event[key] === null) delete event[key];
  }
  if (Object.hasOwn(event, '进度')) {
    const progress = decode(event.进度);
    if (progress && typeof progress === 'object' && !Array.isArray(progress)) event.进度 = progress;
    else delete event.进度;
  }
  function collect(input, legacyRoot = false) {
    const source = decode(input);
    if (!source || typeof source !== 'object') return;
    for (const [key, value] of Object.entries(source)) {
      if (legacyRoot && ['聚焦任务', '已完成任务', '条目'].includes(key)) continue;
      const item = decode(value);
      const name = Array.isArray(source) ? item?.名称 ?? item?.任务名 ?? item?.标题 : key;
      if (!safeName(name)) continue;
      const fields = typeof item === 'string' ? { 进展: item } : item;
      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) continue;
      const title = name.trim();
      entries[title] = { ...entries[title], ...fields };
    }
    if (legacyRoot) collect(source.条目);
  }
  collect(legacy, true);
  const current = decode(state.历练);
  // AI 偶尔沿用旧包装。真正名为“条目”的历练仍按普通条目处理。
  const wrapped = current?.条目 && typeof current.条目 === 'object'
    && !['状态', '类别', '目标', '进展', '当前节点'].some(key => Object.hasOwn(current.条目, key))
    && Object.values(current.条目).every(item => item && typeof item === 'object');
  collect(current, Boolean(wrapped));
  for (const task of Object.values(entries)) {
    task.类别 = task.类别 === '剧情' || (task.类别 !== '委托' && (task.当前节点 || task.幕次 || task.阶段)) ? '剧情' : '委托';
    for (const key of ['进展', '目标', '奖励', '交付', '委托方', '难度', '当前节点', '阶段', '幕次', '分支', '局势', '契机', '焦点', '紧迫', '牵涉', '推进线索']) {
      const value = task[key];
      if (Array.isArray(value)) task[key] = value.map(item => typeof item === 'object' ? JSON.stringify(item) : String(item)).join('；');
      else if (value && typeof value === 'object') task[key] = JSON.stringify(value);
    }
    const aliases = { 待交付: '待结算', 待选择: '待抉择' };
    const rawStatus = String(task.状态 ?? '').trim();
    const status = Object.hasOwn(aliases, rawStatus) ? aliases[rawStatus] : rawStatus;
    task.状态 = ['待结算', '待平息', '待抉择'].includes(status) ? status : '进行中';
    if (task.本幕进行中 != null) task.本幕进行中 = /^(true|1|是|进行中)$/i.test(String(task.本幕进行中).trim());
  }
  const names = input => {
    const value = decode(input);
    return (Array.isArray(value) ? value : typeof value === 'string' ? [value] : [])
      .filter(safeName).map(name => name.trim());
  };
  event.已完成任务 = [...new Set([...names(legacy?.已完成任务), ...names(event.已完成任务)])];
  const focus = event.聚焦任务 === undefined ? legacy?.聚焦任务 : event.聚焦任务;
  event.聚焦任务 = safeName(focus) && Object.hasOwn(entries, focus.trim()) ? focus.trim() : null;
  const { 任务, ...rest } = state;
  return { ...rest, 历练: entries, 事件: event };
}
