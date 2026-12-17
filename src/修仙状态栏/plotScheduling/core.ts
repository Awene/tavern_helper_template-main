import { plotHooks } from './hooks';
export { plotHooks };
export type PlotContext = Readonly<{ data: any }>;
export type PlotCondition = (ctx: PlotContext) => boolean;
export type PlotChapter = { name: string; condition: string; gate: PlotCondition };
export type PlotDefinition = {
 name: string;
 entry: string;
 order: number;
 world?: string;
 regionName?: string | readonly string[];
 region: PlotCondition;
 authorized?: PlotCondition;
 chapters: PlotChapter[];
 completedAliases?: string[];
};
export type DailyDefinition = { name: string; entry: string };
export const world = ({ data }: PlotContext) => String(data.地点?.世界 || '凡界').trim();
export const regionOf = ({ data }: PlotContext) => String(data.地点?.地域 || '').trim();
export const realm = ({ data }: PlotContext) => String(data.修炼进度?.境界 || '').replace('练气', '炼气').replace('炼虚', '返虚');
export const rank = (ctx: PlotContext) => Math.max(0, ['凡人','炼气','筑基','金丹','元婴','化神','返虚','合体','大乘','渡劫'].findIndex(n => realm(ctx).includes(n)));
export const place = ({ data }: PlotContext) => String(data.地点?.具体地点 || '');
export const identity = ({ data }: PlotContext) => [].concat(data.身份 || []).join(' ');
export const always = () => true;
export const chapter = (name: string, condition: string, gate: PlotCondition = always): PlotChapter => ({ name, condition, gate });
export const regionOrPlace = (ctx: PlotContext) => regionOf(ctx) + place(ctx);
export const hasLoc = (ctx: PlotContext, re: RegExp) => re.test(regionOrPlace(ctx));
export const hasOpening = (ctx: PlotContext, storyId: string, flags: readonly string[] = []) =>
 ctx.data.__custom_start__?.story === storyId || [].concat(ctx.data.__custom_start__?.flags || []).some(f => flags.includes(f));
export const branchOf = (ctx: PlotContext, plotName: string, aliases: readonly string[] = []) => {
 for (const k of [plotName, ...aliases]) {
  const b = ctx.data.历练?.[k]?.分支;
  if (b) return String(b);
 }
 return '';
};
export const favorOf = (ctx: PlotContext, ...names: string[]) => {
 const rel = ctx.data.关系列表 || {};
 for (const n of names) {
  const r = rel[n];
  if (r) return Number(r.好感度 ?? r.好感 ?? 0);
 }
 return 0;
};
export const raceOf = ({ data }: PlotContext) =>
 typeof data.种族 === 'string' ? data.种族 : String(data.种族?.主种族 || data.种族?.名称 || '');
export const worldIn = (ctx: PlotContext, ...worlds: string[]) => worlds.includes(world(ctx));
export const rankAtLeast = (ctx: PlotContext, minRank: number, lateOnly = false) =>
 lateOnly ? rank(ctx) > minRank || (rank(ctx) === minRank && /后|圆满|巅峰/.test(realm(ctx))) : rank(ctx) >= minRank;
/** Only hard eligibility and reading ranges. The model chooses narrative timing; this never mutates state. */
export function dispatchPlots(data: any, _action: string, plots: readonly PlotDefinition[], _daily: readonly DailyDefinition[] = [], entries?: readonly string[]) {
 const diagnostics: string[] = [];
 const result: { title: string; phase: string; active: boolean; eligible: boolean; condition: string; order: number }[] = [];
 const event = data.事件 || {}, tasks = data.历练 || {}, ctx = { data };
 const known = new Set<string>(Array.isArray(event.已发现剧情) ? event.已发现剧情 : []);
 const available: typeof result = [];
 let discovery: { title: string; hook: string } | null = null;
 if (event.聚焦模式 === '暂停') return { title: '', candidates: result, discovery, diagnostics };
 const issues = validatePlotRegistry(plots, entries, false);
 diagnostics.push(...issues);
 for (const def of plots) {
  if (issues.some(x => x.includes('[' + def.name + ']'))) continue;
  try {
   // 第一层：强制按「界（世界）」硬隔离，跨界后彻底静默，杜绝同名地点串台。
   if (def.world && world(ctx) !== def.world) continue;
   if (event.已完成事件?.includes(def.name) || def.completedAliases?.some(n => event.已完成事件?.includes(n))) continue;
   if (def.authorized && !def.authorized(ctx)) continue;
   const task = tasks[def.name];
   if (task && task.类别 !== '剧情') continue;
   const index = task ? def.chapters.findIndex(c => c.name === (task.阶段 || task.幕次)) : -1;
   if (task && index < 0) { diagnostics.push('未知幕次：[' + def.name + ']/' + task.阶段); continue; }
   const active = task?.本幕进行中 === true;
   // 第二层：按「域（地域）」硬隔离（正在进行中的活动幕豁免，未开启或幕间等待严格校验地域）。
   const reg = regionOf(ctx);
   const regionMatched = !def.regionName || (typeof def.regionName === 'string' ? reg.includes(def.regionName) : def.regionName.some(name => reg.includes(name)));
   if (!active && !regionMatched) continue;
   if (!task && !def.region(ctx)) continue;
   const chapter = def.chapters[active ? index : index + 1];
   if (!chapter) continue;
   // Existing active interaction is not blocked by the NEXT chapter's hard gate.
   const eligible = active || chapter.gate(ctx);
   // 第三层：未达标剧情静默零注入，不向 AI 暴露等待条件以节省上下文开销。
   if (!eligible) continue;
   const candidate = { title: def.name, phase: chapter.name, active, eligible, condition: chapter.condition, order: def.order };
   if (!task && !def.entry.startsWith('[事件]开局-')) {
    // 未发现时仅提供引子。已发现但未选择时，不取回正文。
    if (!known.has(def.name)) { available.push(candidate); continue; }
    if (event.标题 !== def.name) continue;
   }
   result.push(candidate);
  } catch (error) { diagnostics.push('条件异常：[' + def.name + '] ' + String(error)); }
 }
 const priority = (a: typeof result[number], b: typeof result[number]) =>
  a.order - b.order || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0);
 const next = available.sort(priority)[0];
 if (next) {
  const hook = plotHooks[next.title];
  if (hook) discovery = { title: next.title, hook };
  else diagnostics.push('缺少剧情引子：[' + next.title + ']');
 }
 result.sort(priority);
 // 明确的指针保留等待权。未达门槛时不能回退到另一条活动线。
 const openings = new Set(plots.filter(p => p.entry.startsWith('[事件]开局-')).map(p => p.name));
 const current = event.标题 ? result.find(c => c.title === event.标题)
  : result.find(c => c.active) ?? result.find(c => openings.has(c.title)) ?? result[0];
 return { title: current?.title || '', candidates: current ? [current] : [], discovery, diagnostics };
}
export function validatePlotRegistry(plots: readonly PlotDefinition[], entries?: readonly string[], strict = true): string[] {
 const issues: string[] = [];
 const names = new Map<string, number>(), keys = new Map<string, number>();
 for (const p of plots) {
  names.set(p.name, (names.get(p.name) ?? 0) + 1);
  keys.set(p.entry, (keys.get(p.entry) ?? 0) + 1);
 }
 for (const p of plots) {
  if (!p.name || !p.entry || !Number.isFinite(p.order) || (entries && !entries.includes(p.entry)) || names.get(p.name)!==1 || keys.get(p.entry)!==1) issues.push('无效或重复注册：['+p.name+']');
  if (!p.chapters.length || new Set(p.chapters.map(c=>c.name)).size!==p.chapters.length || p.chapters.some(c=>!c.name || !c.condition || typeof c.gate!=='function')) issues.push('无效幕次：['+p.name+']');
 }
 if (strict && issues.length) throw Error(issues.join('\n'));
 return issues;
}
