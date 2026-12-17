import { normalizeTasks } from '../../util/cultivation-tasks.js';
import { cultivationYear, normalizeCalendarState } from '../../util/cultivation-calendar.js';
import { normalizeStringArray } from '../../util/string-array';
import { z } from 'zod';

const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));

const normalizeCultivationRealm = (value: string): string => {
  const text = value.trim();
  return /^凡人(?:初期|前期|中期|后期)$/.test(text) ? '凡人' : text;
};

const normalizeEntityRealm = (value: string): string =>
  normalizeCultivationRealm(value) === '凡人' ? '炼气初期' : value;

const normalizeStringRecord = (input: unknown): Record<string, string> => {
  if (input == null || input === '') return {};
  if (typeof input === 'string') return { 说明: input };
  if (Array.isArray(input)) {
    return Object.fromEntries(input.map((value, index) => [`效果${index + 1}`, String(value ?? '')]));
  }
  if (typeof input !== 'object') return { 说明: String(input) };
  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : value == null ? '' : JSON.stringify(value),
    ]),
  );
};

const looseString = (fallback: string) =>
  z.preprocess(value => (value == null ? fallback : typeof value === 'string' ? value : String(value)), z.string());

const looseNonNegativeInteger = (input: unknown): number => {
  if (typeof input === 'number' && Number.isFinite(input)) return Math.max(0, Math.trunc(input));
  const matched = String(input ?? '').match(/-?\d+(?:\.\d+)?/);
  return Math.max(0, Math.trunc(matched ? Number(matched[0]) : 0));
};

// ===== 公用枚举 =====
const FiveElementValues = ['金', '木', '水', '火', '土', '阴', '阳', '混沌'] as const;
type FiveElement = (typeof FiveElementValues)[number];

// AI 有时会把单值五行写成数组、复合字符串或变异属性名；统一取输入中最先出现的可识别属性。
// 变异属性映射遵循世界书《世界设定-灵根与体质》，并补充常见的同义描述。
const FIVE_ELEMENT_ALIAS_MAP: Readonly<Record<string, FiveElement>> = {
  金: '金',
  木: '木',
  水: '水',
  火: '火',
  土: '土',
  阴: '阴',
  阳: '阳',
  混沌: '混沌',
  剑: '金',
  血: '金',
  metal: '金',
  风: '木',
  毒: '木',
  wood: '木',
  冰: '水',
  雾: '水',
  霜: '水',
  雪: '水',
  寒: '水',
  water: '水',
  ice: '水',
  雷: '火',
  冥火: '火',
  炎: '火',
  焰: '火',
  fire: '火',
  磁: '土',
  沙: '土',
  岩: '土',
  earth: '土',
  soil: '土',
  幽: '阴',
  煞: '阴',
  暗: '阴',
  影: '阴',
  冥: '阴',
  yin: '阴',
  龙: '阳',
  梵: '阳',
  光: '阳',
  日: '阳',
  yang: '阳',
  虚空: '混沌',
  混元: '混沌',
  时空: '混沌',
  chaos: '混沌',
};

const FiveElementAliases = Object.entries(FIVE_ELEMENT_ALIAS_MAP).sort(([left], [right]) => right.length - left.length);

const normalizeFiveElement = (input: unknown): FiveElement | undefined => {
  const candidates = Array.isArray(input) ? input.flat(Infinity) : [input];

  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    const normalizedCandidate = candidate.toLowerCase();

    for (let index = 0; index < normalizedCandidate.length; index += 1) {
      const matched = FiveElementAliases.find(([alias]) => normalizedCandidate.startsWith(alias, index));
      if (matched) return matched[1];
    }
  }

  // 完全无法识别时删除这个可选字段，避免一个非法五行导致整个人物或物品更新失败。
  return undefined;
};

const FiveElementsEnum = z.preprocess(normalizeFiveElement, z.enum(FiveElementValues).optional());
const FiveElementsExtEnum = z.enum(['金', '木', '水', '火', '土', '阴', '阳', '混沌', '未知', '无']);
const QualityEnum = z.enum(['凡', '黄', '玄', '地', '天']);
const SpiritualRootRankEnum = z.enum(['无灵根', '未检测', '单灵根', '双灵根', '三灵根', '四灵根', '五灵根']);

// ===== 寿元 Schema =====
const LifespanSchema = z
  .object({
    生日: z.coerce.number().int().optional(),
    冥族停龄: z.preprocess(
      value => value == null ? undefined : typeof value === 'string'
        ? /^(true|1|是|有|开启|启用|在场|已使用)$/i.test(value.trim()) : Boolean(value),
      z.boolean().optional(),
    ),
    年龄: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    寿命: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(100),
    外观年龄: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(18),
  })
  .prefault({ 年龄: 0, 寿命: 100, 外观年龄: 18 });

// ===== 灵根 Schema =====
const SpiritualRootSchema = z
  .object({
    名称: z.string().prefault('未检测'),
    五行: z.preprocess(normalizeStringArray, z.array(FiveElementsExtEnum)).prefault(['未知']),
    品阶: SpiritualRootRankEnum.prefault('未检测'),
  })
  .prefault({ 名称: '未检测', 五行: ['未知'], 品阶: '未检测' });

// ===== 体质 Schema =====
const PhysiqueSchema = z
  .object({
    名称: z.string().prefault('凡体'),
    效果: z.record(z.string(), z.string()).optional(),
    悟性: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    根骨: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    气感: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    // 元阴/元阳: 性征三态(true 处子 / false 已破 / null 不存在)。null≡该性征不适用;
    //   性别由 (元阴,元阳) 值组合判定(单边成立=女/男, 其余=其他)。
    元阴: z.boolean().nullable().optional(),
    元阳: z.boolean().nullable().optional(),
  })
  .prefault({ 名称: '凡体', 悟性: 0, 根骨: 0, 气感: 0 });

// ===== 修炼进度 Schema =====
const CultivationProgressSchema = z
  .object({
    上次突破时间点: z.coerce.number().int().nullable().prefault(null),
    境界: z.string().transform(normalizeCultivationRealm).prefault('凡人'),
    当前进度: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    进度上限: z.coerce
      .number()
      .transform(n => clamp(n, 1, Infinity))
      .prefault(100),
    天谴: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
    丹毒: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .prefault(0),
  })
  .prefault({ 境界: '凡人', 当前进度: 0, 进度上限: 100, 天谴: 0, 丹毒: 0 });

// ===== 技艺 Schema =====
const SkillSchema = z
  .object({
    生产类: z
      .object({
        炼器: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        驯兽: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        培育: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        医术: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        炼丹: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        制符: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
      })
      .prefault({}),
    战斗类: z
      .object({
        御物: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        咒法: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        幻术: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        阵法: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        神识: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
        炼体: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(0),
      })
      .prefault({}),
  })
  .prefault({});

// ===== 资源池 Schema (气血/灵气/遁速) =====
const ResourcePoolSchema = z
  .object({
    气血: z
      .object({
        现值: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(100),
        上限: z.coerce
          .number()
          .transform(n => clamp(n, 1, Infinity))
          .prefault(100),
      })
      .prefault({ 现值: 100, 上限: 100 }),
    灵气: z
      .object({
        现值: z.coerce
          .number()
          .transform(n => clamp(n, 0, Infinity))
          .prefault(100),
        上限: z.coerce
          .number()
          .transform(n => clamp(n, 1, Infinity))
          .prefault(100),
      })
      .prefault({ 现值: 100, 上限: 100 }),
    遁速: z.coerce
      .number()
      .transform(n => clamp(n, 0, Infinity))
      .describe('单位：m/s')
      .prefault(10),
  })
  .prefault({ 气血: { 现值: 100, 上限: 100 }, 灵气: { 现值: 100, 上限: 100 }, 遁速: 10 });

// ===== 状态效果 Schema =====
const StatusEffectSchema = z.object({
  类型: z.enum(['增益', '减益', '特殊']).prefault('特殊'),
  效果: z.record(z.string(), z.string()).optional(),
  层数: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .prefault(1),
  剩余时间: z.string().prefault('永久'),
  来源: z.string().prefault(''),
});

// ===== 功法 Schema =====
const CultivationArtSchema = z.object({
  使用中: z.boolean().prefault(false),
  品质: QualityEnum.prefault('凡'),
  境界: z.string().transform(normalizeEntityRealm).prefault('炼气初期'),
  五行: FiveElementsEnum.optional(),
  类型: z.enum(['心法', '攻击', '幻术', '神识', '咒法', '身法', '护体', '阵法']).prefault('心法'),
  消耗: z.string().optional(),
  标签: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  效果: z.record(z.string(), z.string()).optional(),
  描述: z.string().prefault(''),
});

// ===== 物品 Schema =====
const ItemSchema = z.object({
  品质: QualityEnum.prefault('凡'),
  境界: z.string().transform(normalizeEntityRealm).optional(),
  类型: z.preprocess(value => {
    const type = typeof value === 'string' ? value.trim() : value;
    return ['阵盘', '阵旗', '陣盤', '陣旗', '陣物'].includes(type as string) ? '阵物' : type;
  }, z.enum(['秘籍', '配方', '符箓', '阵物', '丹药', '素材', '工具']).prefault('素材')),
  消耗: z.string().optional(),
  五行: FiveElementsEnum.optional(),
  标签: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  数量: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .prefault(0),
  效果: z.preprocess(normalizeStringRecord, z.record(z.string(), z.string())).optional(),
  描述: z.string().prefault(''),
});

// ===== 装备 Schema (法宝/护甲/饰品 合并;攻击力/防御力 在 标签中表示) =====
const EquipmentSchema = z.object({
  品质: QualityEnum.prefault('凡'),
  境界: z.string().transform(normalizeEntityRealm).optional(),
  类型: z.enum(['法宝', '护甲', '饰品']).prefault('法宝'),
  消耗: z.string().optional(),
  五行: FiveElementsEnum.optional(),
  标签: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]), // 法宝→[攻击力:N]、护甲→[防御力:N]
  效果: z.record(z.string(), z.string()).optional(),
  描述: z.string().prefault(''),
  位置: z.string().prefault('储物袋'),
});

// ===== 傀儡/灵兽 技能 Schema =====
const CombatSkillSchema = z.object({
  攻击力: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .prefault(0),
  消耗: z.string().optional(),
  效果: z.record(z.string(), z.string()).optional(),
});

// ===== 傀儡/灵兽 Schema =====
const CombatUnitSchema = z.object({
  使用中: z.boolean().prefault(false),
  品质: QualityEnum.prefault('凡'),
  境界: z.string().transform(normalizeEntityRealm).prefault('炼气初期'),
  五行: FiveElementsEnum.optional(),
  标签: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  描述: z.string().prefault(''),
  资源池: ResourcePoolSchema,
  防御力: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .prefault(0),
  技能: z.record(z.string(), CombatSkillSchema).prefault({}),
});

// ===== 储物字段(根级 + NPC 共用,直接 spread 进 z.object) =====
const StorageFields = {
  灵石: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .describe('默认单位为下品灵石')
    .prefault(0),
  物品: z.record(z.string(), ItemSchema).prefault({}),
  装备: z.record(z.string(), EquipmentSchema).prefault({}),
  傀儡: z.record(z.string(), CombatUnitSchema).prefault({}),
  灵兽: z.record(z.string(), CombatUnitSchema).prefault({}),
};

// ===== NPC Schema (类型='人物') =====
const NPCSchema = z.object({
  类型: z.literal('人物').prefault('人物'),
  在场: z.boolean().prefault(false),
  种族: z.string().prefault('人族'),
  身份: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  修炼进度: CultivationProgressSchema,
  寿元: LifespanSchema,
  灵根: SpiritualRootSchema,
  体质: PhysiqueSchema, // 元阴/元阳 已并入 体质
  技艺: SkillSchema,
  资源池: ResourcePoolSchema,
  状态效果: z.record(z.string(), StatusEffectSchema).prefault({}),
  功法: z.record(z.string(), CultivationArtSchema).prefault({}),
  ...StorageFields, // 灵石 / 物品 / 装备 / 傀儡 / 灵兽 直接挂在 NPC 根级,与 user 一致
  性格: z.string().prefault(''),
  外貌: z.string().prefault(''),
  着装: z.string().prefault(''),
  道侣: z.boolean().prefault(false),
  好感度: z.coerce
    .number()
    .transform(n => clamp(n, -100, 100))
    .prefault(0),
  关系: z.string().prefault(''), // NPC 与 <user> 的当前双方关系，一句话描述
  // 细节可见（前端偏好）：默认 true；为 false 时，变量输出 EJS 会把该 NPC 的
  // 物品/功法/装备/傀儡/灵兽 从发送给 AI 的 <status_current_variable> 中隐去。
  细节可见: z.boolean().prefault(true),
  // 性器（外部脚本按五行随机填充，AI 只读不更新；仅 NSFW 基础指导开启时经专属条目发给 AI）。
  // key = 口腔/屄穴/肛门/乳房（或玩家自填）；value = 名器"描述"（不含名器名）。
  性器: z.record(z.string(), z.string()).prefault({}),
});

// ===== 无主战斗单位 (关系列表条目, 类型='傀儡'|'灵兽') =====
// 与 *combat_unit 类似,但用于 关系列表 中表达 "野生妖兽 / 遗弃傀儡 / 临时随从" 等无主形态
const WildPuppetSchema = z.object({
  类型: z.literal('傀儡'),
  在场: z.boolean().prefault(true),
  品质: QualityEnum.prefault('凡'),
  境界: z.string().transform(normalizeEntityRealm).prefault('炼气初期'),
  五行: FiveElementsEnum.optional(),
  标签: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  描述: z.string().prefault(''),
  资源池: ResourcePoolSchema,
  防御力: z.coerce
    .number()
    .transform(n => clamp(n, 0, Infinity))
    .prefault(0),
  技能: z.record(z.string(), CombatSkillSchema).prefault({}),
  状态效果: z.record(z.string(), StatusEffectSchema).prefault({}),
  好感度: z.coerce
    .number()
    .transform(n => clamp(n, -100, 100))
    .prefault(-50), // 无主战斗单位默认敌对
});

const WildBeastSchema = WildPuppetSchema.extend({
  类型: z.literal('灵兽'),
});

// ===== 关系列表 条目 = 人物 | 傀儡 | 灵兽 =====
// preprocess: 老数据/AI遗漏 类型 字段时 默认补 '人物',保持向后兼容
const RelationEntrySchema = z.preprocess(
  (val: any) => {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return val;
    let normalized = val;
    if (!normalized.类型) normalized = { ...normalized, 类型: '人物' };
    if (normalized.类型 === '人物' && !('关系' in normalized) && typeof normalized.关系类型 === 'string') {
      normalized = { ...normalized, 关系: normalized.关系类型 };
    }
    return normalized;
  },
  z.discriminatedUnion('类型', [NPCSchema, WildPuppetSchema, WildBeastSchema]),
);

// ===== 地点 Schema =====
const LocationSchema = z
  .object({
    世界: z.enum(['凡界', '灵界', '仙界', '冥界', '地球']).prefault('凡界'),
    地域: z.string().prefault('中原'),
    具体地点: z.string().prefault('荒野'),
  })
  .prefault({ 世界: '凡界', 地域: '中原', 具体地点: '荒野' });

// ===== 时间 Schema =====
const timePeriods = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
const timePeriodValues = [
  '子时',
  '丑时',
  '寅时',
  '卯时',
  '辰时',
  '巳时',
  '午时',
  '未时',
  '申时',
  '酉时',
  '戌时',
  '亥时',
] as const;
const timePeriodAliases: Record<string, (typeof timePeriods)[number]> = {
  夜半: '子',
  子夜: '子',
  午夜: '子',
  鸡鸣: '丑',
  平旦: '寅',
  日出: '卯',
  食时: '辰',
  隅中: '巳',
  日中: '午',
  日昳: '未',
  晡时: '申',
  日入: '酉',
  黄昏: '戌',
  人定: '亥',
};

function normalizeTimePeriod(input: unknown) {
  const text = String(input ?? '')
    .normalize('NFKC')
    .replace(/\s/g, '');
  const period = timePeriods.find(
    item =>
      text === item || ['时', '初', '正', '刻', '中', '末', '半'].some(suffix => text.includes(`${item}${suffix}`)),
  );
  if (period) return `${period}时`;
  const clock = text.match(
    /^(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|晚间|夜间)?(\d{1,2}|[零〇一二两三四五六七八九十]+)(?:点|时|:)(?:(\d{1,2})分?|半|整)?$/,
  );
  if (clock) {
    let hour = parseCalendarNumber(clock[2]);
    if (clock[3] && Number(clock[3]) > 59) return undefined;
    if (hour < 0 || hour > 23) return undefined;
    if (/下午|傍晚|晚上|晚间|夜间/.test(clock[1] ?? '') && hour < 12) hour += 12;
    if (/晚上|晚间|夜间/.test(clock[1] ?? '') && hour === 12) hour = 0;
    if (/凌晨|上午|早上/.test(clock[1] ?? '') && hour === 12) hour = 0;
    if (clock[1] === '中午' && hour < 11) hour += 12;
    return `${timePeriods[Math.floor((hour + 1) / 2) % 12]}时`;
  }
  const alias = Object.entries(timePeriodAliases).find(([name]) => text.includes(name));
  if (alias) return `${alias[1]}时`;
  const vague: Record<string, string> = {
    凌晨: '丑',
    清晨: '卯',
    早: '卯',
    早上: '卯',
    上午: '巳',
    中午: '午',
    白天: '午',
    日间: '午',
    下午: '申',
    傍晚: '酉',
    晚: '戌',
    晚间: '戌',
    晚上: '戌',
    夜间: '戌',
    深夜: '亥',
  };
  return vague[text] ? `${vague[text]}时` : undefined;
}

// 接受中文数字及月份别名；无法理解时返回 NaN，由命令钩子保留原值。
function parseCalendarNumber(input: unknown): number {
  if (typeof input === 'number') return Number.isFinite(input) ? Math.trunc(input) : NaN;
  let text = String(input ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/[年月日号]$/, '')
    .replace(/^初/, '');
  text = ({ 正: '一', 冬: '十一', 腊: '十二', 臘: '十二' } as Record<string, string>)[text] ?? text;
  if (/^\d+$/.test(text)) return Number(text);
  const digits = '零一二三四五六七八九';
  text = text.replace(/〇/g, '零').replace(/两/g, '二').replace(/廿/g, '二十').replace(/卅/g, '三十');
  if (!/^[零一二三四五六七八九十百千万]+$/.test(text)) return NaN;
  if (!/[十百千万]/.test(text)) return Number([...text].map(c => digits.indexOf(c)).join(''));
  let total = 0,
    section = 0,
    n = 0;
  for (const c of text) {
    const digit = digits.indexOf(c);
    if (digit >= 0) n = digit;
    else if (c === '万') {
      total += (section + n) * 10000;
      section = 0;
      n = 0;
    } else {
      section += (n || 1) * ({ 十: 10, 百: 100, 千: 1000 } as Record<string, number>)[c];
      n = 0;
    }
  }
  return total + section + n;
}

const TimeSchema = z
  .object({
    年: z.preprocess(value => cultivationYear(value), z.number().min(1).catch(1)).prefault(1),
    月: z
      .preprocess(
        parseCalendarNumber,
        z
          .number()
          .transform(n => clamp(n, 1, 12))
          .catch(1),
      )
      .prefault(1),
    日: z
      .preprocess(
        parseCalendarNumber,
        z
          .number()
          .transform(n => clamp(n, 1, 30))
          .catch(1),
      )
      .prefault(1),
    // “子时中 / 子时三刻 / 子初 / 子正”等可理解写法统一收敛到所属时辰。
    时辰: z.preprocess(normalizeTimePeriod, z.enum(timePeriodValues).catch('午时')).prefault('午时'),
  })
  .prefault({ 年: 1, 月: 1, 日: 1, 时辰: '午时' });

// ===== 固定资产 Schema =====
// 固定资产是 AI 高频增量更新字段：允许常见别名、带单位数字、字符串地点/日期与数组式设施，
// 先归一化再校验，避免一个可理解的小格式错误拖垮整批 MVU 更新。
const assetType = (input: unknown): '宗门' | '店铺' | '洞府' => {
  const text = String(input ?? '')
    .trim()
    .toLowerCase();
  if (/宗门|宗派|门派|宗族|sect/.test(text)) return '宗门';
  if (/店铺|商铺|铺面|坊市|商行|商会|store|shop/.test(text)) return '店铺';
  return '洞府';
};

const normalizeAssetLocation = (input: unknown) => {
  if (typeof input === 'string') {
    const parts = input.split(/\s*(?:[·•>＞/／|]|\s+-\s+)\s*/).filter(Boolean);
    const hasWorld = !!parts[0] && /^(?:[凡灵仙冥]界|地球)$/.test(parts[0]);
    return {
      世界: hasWorld ? parts[0] : '凡界',
      地域: hasWorld ? parts[1] || '中原' : parts.length >= 2 ? parts[0] : '中原',
      具体地点: hasWorld
        ? parts.length >= 3
          ? parts.slice(2).join('·')
          : '荒野'
        : parts.length >= 2
          ? parts.slice(1).join('·')
          : parts[0] || '荒野',
    };
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const value = input as Record<string, unknown>;
  return {
    世界: value.世界 ?? value.界域 ?? value.位面 ?? '凡界',
    地域: value.地域 ?? value.区域 ?? value.州域 ?? '中原',
    具体地点: value.具体地点 ?? value.地点 ?? value.地址 ?? value.位置 ?? '荒野',
  };
};

const AssetLocationSchema = z
  .preprocess(
    normalizeAssetLocation,
    z.object({
      世界: z.preprocess(
        value => {
          const text = String(value);
          return /地球/.test(text)
            ? '地球'
            : /冥/.test(text)
              ? '冥界'
              : /仙/.test(text)
                ? '仙界'
                : /灵/.test(text)
                  ? '灵界'
                  : '凡界';
        },
        z.enum(['凡界', '灵界', '仙界', '冥界', '地球']),
      ),
      地域: looseString('中原'),
      具体地点: looseString('荒野'),
    }),
  )
  .prefault({ 世界: '凡界', 地域: '中原', 具体地点: '荒野' });

const normalizeAssetTime = (input: unknown) => {
  if (input == null || ['无', '暂无', '从未', '未收取', 'null'].includes(String(input).trim())) return null;
  if (typeof input === 'string') {
    const numbers = input.match(/\d+/g)?.map(Number) ?? [];
    if (numbers.length === 0) return null;
    return { 年: numbers[0], 月: numbers[1] ?? 1, 日: numbers[2] ?? 1, 时辰: normalizeTimePeriod(input) };
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  return {
    年: value.年 ?? value.year ?? 1,
    月: value.月 ?? value.month ?? 1,
    日: value.日 ?? value.day ?? 1,
    时辰: value.时辰 ?? value.时间 ?? '午时',
  };
};

const AssetTimeSchema = z.preprocess(normalizeAssetTime, TimeSchema.nullable()).prefault(null);

const normalizeNamedRecord = (input: unknown, fallbackName: string): Record<string, unknown> => {
  if (input == null || input === '') return {};
  if (!Array.isArray(input)) return typeof input === 'object' ? (input as Record<string, unknown>) : {};
  return Object.fromEntries(
    input.map((entry, index) => {
      const value: Record<string, unknown> =
        entry && typeof entry === 'object'
          ? ({ ...(entry as Record<string, unknown>) } as Record<string, unknown>)
          : { 效果: entry };
      const name = String(value.名称 ?? value.设施名 ?? value.资产名 ?? `${fallbackName}${index + 1}`).trim();
      delete value.名称;
      delete value.设施名;
      delete value.资产名;
      return [name || `${fallbackName}${index + 1}`, value];
    }),
  );
};

// 资产文本保留结构化误输入的内容，不执行其中的公式。
function normalizeAssetText(input: unknown, fallback = '无'): string {
  if (input == null || input === '') return fallback;
  if (typeof input === 'string') {
    const text = input.trim();
    if (/^[{[]/.test(text)) {
      try { return normalizeAssetText(JSON.parse(text), fallback); } catch { /* 普通文本按原文保留。 */ }
    }
    return text || fallback;
  }
  if (Array.isArray(input)) return input.map(value => normalizeAssetText(value, '')).filter(Boolean).join('；') || fallback;
  if (typeof input === 'object') return Object.entries(input)
    .map(([key, value]) => key + '：' + normalizeAssetText(value, '')).join('；') || fallback;
  return String(input);
}
function normalizeAssetEffects(input: unknown): Record<string, string> {
  if (input == null || input === '') return {};
  if (typeof input === 'string') {
    try { return normalizeAssetEffects(JSON.parse(input)); } catch { /* 普通效果文本按原文保留。 */ }
    return { 说明: input };
  }
  if (Array.isArray(input)) return Object.fromEntries(input.map((value, index) => [
    '效果' + (index + 1), normalizeAssetText(value, ''),
  ]));
  if (typeof input !== 'object') return { 说明: String(input) };
  return Object.fromEntries(Object.entries(input).map(([key, value]) => [key, normalizeAssetText(value, '')]));
}

// 旧设施曾将境界、品质写在“概况”中；只补元数据，保留原效果与产出。
const normalizeFacilityMetadata = (value: Record<string, unknown>) => {
  const effects = value.效果 ?? value.效用 ?? value.功能;
  const summary =
    typeof effects === 'string'
      ? effects
      : effects && typeof effects === 'object' && !Array.isArray(effects)
        ? String((effects as Record<string, unknown>).概况 ?? '')
        : '';
  const realm =
    normalizeAssetText(value.境界 ?? value.设施境界, '').trim() ||
    summary.match(/境界\s*[:：=]\s*([^\s，,；;|/／]+)/)?.[1] ||
    summary.match(/(?:凡人|炼气|练气|筑基|金丹|结丹|元婴|化神|返虚|合体|大乘|渡劫)(?:初期|前期|中期|后期|圆满|巅峰|期)?/)?.[0] ||
    '未定';
  const quality =
    String(value.品质 ?? value.品阶 ?? '').trim().match(/^([凡黄玄地天])(?:品|阶|级)?$/)?.[1] ||
    summary.match(/品质\s*[:：=]\s*([凡黄玄地天])(?:品|阶)?/)?.[1] ||
    summary.match(/([凡黄玄地天])(?:品|阶)/)?.[1] ||
    '凡';
  return { 境界: realm, 品质: quality };
};

const AssetFacilitySchema = z.preprocess(
  input => {
    if (typeof input === 'string') return { ...normalizeFacilityMetadata({ 效果: input }), 效果: input };
    if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
    const value = input as Record<string, unknown>;
    return {
      ...normalizeFacilityMetadata(value),
      效果: value.效果 ?? value.效用 ?? value.功能,
      每月产出: value.每月产出 ?? value.月产出 ?? value.产出,
      上次收取日期: value.上次收取日期 ?? value.上次收取 ?? value.收取日期,
    };
  },
  z.object({
    境界: looseString('未定').prefault('未定'),
    品质: QualityEnum.prefault('凡'),
    效果: z.preprocess(normalizeAssetEffects, z.record(z.string(), z.string())).prefault({}),
    每月产出: z.preprocess(value => normalizeAssetText(value), z.string()).prefault('无'),
    上次收取日期: z.preprocess(value => normalizeAssetTime(value) ?? {}, TimeSchema).prefault({}),
  }),
);

const FixedAssetSchema = z.preprocess(
  input => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
    const value = input as Record<string, unknown>;
    return {
      类型: value.类型 ?? value.分类 ?? value.资产类型,
      名气: value.名气 ?? value.声望,
      人员规模: value.人员规模 ?? value.人数 ?? value.规模,
      所在地: value.所在地 ?? value.地址 ?? value.位置,
      现状: value.现状 ?? value.状态 ?? value.当前状态,
      设施: normalizeNamedRecord(value.设施 ?? value.建筑 ?? value.功能区, '新设施'),
      // “所属人物”为旧版正式字段：兼容旧存档，但输出统一使用“分配人物”。
      分配人物:
        value.分配人物 ??
        value.所属人物 ??
        value.工作人员 ??
        value.工作者 ??
        value.人员 ??
        value.归属人物 ??
        value.成员,
    };
  },
  z.object({
    类型: z.preprocess(assetType, z.enum(['宗门', '店铺', '洞府'])).prefault('洞府'),
    名气: z.preprocess(looseNonNegativeInteger, z.number().int().min(0)).prefault(0),
    人员规模: z.preprocess(looseNonNegativeInteger, z.number().int().min(0)).prefault(0),
    所在地: AssetLocationSchema,
    现状: looseString('正常').prefault('正常'),
    设施: z
      .preprocess(value => normalizeNamedRecord(value, '新设施'), z.record(z.string(), AssetFacilitySchema))
      .prefault({}),
    分配人物: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  }),
);

const FixedAssetsSchema = z
  .preprocess(value => normalizeNamedRecord(value, '新资产'), z.record(z.string(), FixedAssetSchema))
  .prefault({});

// ===== 任务 Schema =====
// 历练按名称保存委托和剧情。
const TaskSchema = z.object({
  状态: z.enum(['进行中', '待结算', '待平息', '待抉择']).prefault('进行中'),
  委托方: looseString('未知').prefault('未知'),
  难度: looseString('未定').prefault('未定'),
  目标: looseString('').prefault(''),
  进展: looseString('').prefault(''),
  奖励: looseString('无').prefault('无'),
  交付: looseString('无').prefault('无'),
  截止时间: AssetTimeSchema,
  类别: z.enum(['委托', '剧情']).prefault('委托'),
  紧迫: looseString('').optional(),
  牵涉: looseString('').optional(),
  焦点: looseString('').optional(),
  阶段: looseString('').optional(),
  分支: looseString('').optional(),
  推进线索: looseString('').optional(),
  当前节点: looseString('').optional(),
  幕次: looseString('').optional(),
  局势: looseString('').optional(),
  契机: looseString('').optional(),
  本幕进行中: z.boolean().optional(),
  触发时间: AssetTimeSchema.optional(),
});
const TasksSchema = z.record(z.string(), TaskSchema).prefault({});

// ===== 传闻 Schema =====
// 旧数组/旧类别兼容；新条目只保留类别、内容、难度。重名加序号，避免覆盖。
function migrateRumorEntries(value: unknown) {
  if (value == null) return {};
  if (typeof value !== 'object') return value;
  const array = Array.isArray(value);
  const result: Record<string, unknown> = Object.create(null);
  for (const [key, raw] of Object.entries(value)) {
    if (!raw || typeof raw !== 'object') {
      result[key] = raw;
      continue;
    }
    const item = raw as Record<string, unknown>;
    const content = String(item.内容 ?? '');
    const base = array
      ? String(item.标题 || content.split(/[，。；\n]/)[0].slice(0, 24) || item.类别 || '旧传闻' + key)
      : key;
    let title = base,
      suffix = 2;
    while (Object.hasOwn(result, title)) title = base + '（' + suffix++ + '）';
    const location = String(item.地点 || [item.世界, item.地域].filter(Boolean).join('·'));
    const category = item.类别 === '通缉魔修' ? '通缉逃犯' : item.类别 === '灵植奇遇' ? '素材奇遇' : item.类别;
    result[title] = {
      类别: category ?? '',
      内容: location && !content.includes(location) ? location + '：' + content : content,
      难度: item.难度 ?? item.境界 ?? '待查',
    };
  }
  return result;
}
const RumorEntrySchema = z.object({
  类别: z.preprocess(v => String(v ?? '待分类'), z.string()).prefault('待分类'),
  内容: z.preprocess(v => String(v ?? '暂无详情'), z.string()).prefault('暂无详情'),
  难度: z
    .preprocess(v => (Array.isArray(v) ? v.map(x => String(x ?? '待查')).join('—') : String(v ?? '待查')), z.string())
    .prefault('待查'),
});

// ===== 自定义开局元数据 =====
// 双下划线字段只供前端与世界书 EJS 读取，AI 不应看见或更新。
// 全部字段保持可选，以兼容普通开局和早期自定义开局存档。
const CustomStartMetadataSchema = z
  .looseObject({
    difficulty: z.string().optional(),
    story: z.string().optional(),
    story_body: z.string().optional(),
    points_total: z.coerce.number().optional(),
    created_at: z.string().optional(),
    flags: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  })
  .prefault({ flags: [] });

// ===== 主 Schema (扁平化:三大类一级目录拆掉) =====
export const CultivationStatusSchema = z.preprocess(input => normalizeCalendarState(normalizeTasks(input)), z.looseObject({
  __custom_start__: CustomStartMetadataSchema,

  // —— 原 基本信息.* (现升至根级) ——
  姓名: z.string().prefault('User'),
  寿元: LifespanSchema,
  种族: z.string().prefault('人族'),
  身份: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
  灵根: SpiritualRootSchema,
  体质: PhysiqueSchema,
  // 性器（外部脚本按五行随机填充，AI 只读不更新；仅 NSFW 基础指导开启时经专属条目发给 AI）。
  // key = 口腔/屄穴/肛门/乳房（或玩家自填）；value = 名器"描述"（不含名器名）。
  性器: z.record(z.string(), z.string()).prefault({}),
  修炼进度: CultivationProgressSchema,
  技艺: SkillSchema,
  资源池: ResourcePoolSchema,
  固定资产: FixedAssetsSchema,
  历练: TasksSchema,
  地点: LocationSchema,
  时间: TimeSchema,
  事件: z
    .object({
      开启: z
        .preprocess(
          value => (typeof value === 'string' ? /^(true|1|是|开启)$/i.test(value.trim()) : Boolean(value)),
          z.boolean(),
        )
        .prefault(false),
      标题: z.string().prefault(''),
      阶段: z.string().prefault(''),
      聚焦模式: z.enum(['自动', '手动', '暂停']).catch('自动').prefault('自动'),
      聚焦任务: z.string().nullable().prefault(null),
      已完成任务: z.array(z.string()).prefault([]),
      已完成事件: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
      已发现剧情: z.preprocess(normalizeStringArray, z.array(z.string())).prefault([]),
      进度: z.record(z.string(), z.unknown()).optional(),
    })
    .prefault({}),
  状态效果: z.record(z.string(), StatusEffectSchema).prefault({}),

  // —— 原 修炼功法.功法 ——
  功法: z.record(z.string(), CultivationArtSchema).prefault({}),

  // —— 原 储物空间.* ——
  ...StorageFields,

  // —— 关系列表 (NPC + 无主 傀儡/灵兽) ——
  关系列表: z.record(z.string(), RelationEntrySchema).prefault({}),

  // 保留旧数组中的全部条目；核验脚本负责初始化推进时间。
  传闻: z.preprocess(
    value => (Array.isArray(value) ? { 条目: value } : value == null ? {} : value),
    z
      .object({
        上次世界推进时间点: z
          .preprocess(value => (_.isEmpty(value) ? null : value), TimeSchema.nullable())
          .prefault(null),
        条目: z.preprocess(migrateRumorEntries, z.record(z.string(), RumorEntrySchema)).prefault({}),
      })
      .prefault({}),
  ),
}));

export type CultivationStatusData = z.infer<typeof CultivationStatusSchema>;

// dump_schema.ts 通过 'Schema' 名称导出生成 schema.json
export { CultivationStatusSchema as Schema };
