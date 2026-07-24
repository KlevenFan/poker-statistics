/**
 * domain/theme/constants.js
 *
 * 业务基础层：换肤（主题）领域内所有静态常量定义。
 * 共 6 套主题：红色 / 绿色 / 蓝色 / 粉色（基础配色，低饱和、简约大气）
 * + 黑金 / 白金（炫酷特效主题，需 CDKey 激活后方可使用）。
 */

/** 主题枚举 */
const THEME = {
  RED: 'red',
  GREEN: 'green',
  BLUE: 'blue',
  PINK: 'pink',
  BLACK_GOLD: 'black_gold',
  WHITE_PLATINUM: 'white_platinum'
};

/** 需要 CDKey 兑换后才能使用的特效主题 */
const PREMIUM_THEME_LIST = [THEME.BLACK_GOLD, THEME.WHITE_PLATINUM];

/**
 * 基础主题（红/绿/蓝/粉）的 CSS 变量表。
 * 统一走一套变量 key，颜色低饱和、协调，风格简约大气：
 *   --theme-primary       主色（用于头部渐变起点、强调色）
 *   --theme-primary-dark  主色深色（用于头部渐变终点）
 *   --theme-accent        点缀色（用于进度条、图标高亮等）
 *   --theme-soft-bg       主色的浅色背景（用于卡片/徽标底色）
 *   --theme-shadow        主色投影（用于头部阴影）
 */
const BASE_THEME_VARS = {
  [THEME.RED]: {
    '--theme-primary': '#e07a7a',
    '--theme-primary-dark': '#c96666',
    '--theme-accent': '#d97b7b',
    '--theme-soft-bg': '#fbeeee',
    '--theme-shadow': 'rgba(224, 122, 122, 0.22)'
  },
  [THEME.GREEN]: {
    '--theme-primary': '#7aa88a',
    '--theme-primary-dark': '#5f9072',
    '--theme-accent': '#6fa17f',
    '--theme-soft-bg': '#edf5ef',
    '--theme-shadow': 'rgba(122, 168, 138, 0.22)'
  },
  [THEME.BLUE]: {
    '--theme-primary': '#6f92c9',
    '--theme-primary-dark': '#5578ad',
    '--theme-accent': '#6a8bc2',
    '--theme-soft-bg': '#edf1f9',
    '--theme-shadow': 'rgba(111, 146, 201, 0.22)'
  },
  [THEME.PINK]: {
    '--theme-primary': '#d99bb0',
    '--theme-primary-dark': '#c47f97',
    '--theme-accent': '#d492a9',
    '--theme-soft-bg': '#faeef2',
    '--theme-shadow': 'rgba(217, 155, 176, 0.22)'
  }
};

/**
 * 特效主题（黑金/白金）单独一套变量，因需要更多特效字段区分：
 *   --premium-bg-from / --premium-bg-to   背景渐变
 *   --premium-primary                     主强调色（黑金为金色，白金为银白/钻石蓝）
 *   --premium-primary-dark                主强调色深色
 *   --premium-text                        主文字色
 *   --premium-text-soft                   次要文字色
 *   --premium-border                      描边色
 *   --premium-shadow                      投影色
 *   --premium-surface                     磨砂/高光叠加层颜色（配合 backdrop-filter 使用）
 *   --premium-glow                        流光/光晕动效颜色（配合 keyframes 动画使用）
 *   --premium-glow-soft                   流光动效的低透明度版本，用于大范围光晕扩散
 *   --premium-sparkle                     闪烁高光点颜色（钻石反光 / 金属高光）
 */
const PREMIUM_THEME_VARS = {
  [THEME.BLACK_GOLD]: {
    '--premium-bg-from': '#2b2b2b',
    '--premium-bg-to': '#0d0d0d',
    '--premium-primary': '#d4a017',
    '--premium-primary-dark': '#b8860b',
    '--premium-text': '#f7d774',
    '--premium-text-soft': 'rgba(247, 215, 116, 0.65)',
    '--premium-border': 'rgba(212, 160, 23, 0.5)',
    '--premium-shadow': 'rgba(212, 160, 23, 0.35)',
    '--premium-surface': 'rgba(255, 255, 255, 0.06)',
    '--premium-glow': 'rgba(247, 215, 116, 0.55)',
    '--premium-glow-soft': 'rgba(212, 160, 23, 0.18)',
    '--premium-sparkle': '#fff3c4'
  },
  [THEME.WHITE_PLATINUM]: {
    '--premium-bg-from': '#ffffff',
    '--premium-bg-to': '#e8ecf3',
    '--premium-primary': '#8fa3c7',
    '--premium-primary-dark': '#5f7bb0',
    '--premium-text': '#3a424f',
    '--premium-text-soft': 'rgba(58, 66, 79, 0.6)',
    '--premium-border': 'rgba(143, 163, 199, 0.5)',
    '--premium-shadow': 'rgba(143, 163, 199, 0.35)',
    '--premium-surface': 'rgba(255, 255, 255, 0.55)',
    '--premium-glow': 'rgba(255, 255, 255, 0.9)',
    '--premium-glow-soft': 'rgba(143, 163, 199, 0.2)',
    '--premium-sparkle': '#ffffff'
  }
};

/** 主题展示元信息：名称、简介、样式分组（base | premium） */
const THEME_META = {
  [THEME.RED]: { name: '胭红', desc: '柔和红调，简约大气', group: 'base' },
  [THEME.GREEN]: { name: '松绿', desc: '低饱和绿调，清爽舒适', group: 'base' },
  [THEME.BLUE]: { name: '雾蓝', desc: '沉静蓝调，商务优雅', group: 'base' },
  [THEME.PINK]: { name: '藕粉', desc: '温柔粉调，柔美精致', group: 'base' },
  [THEME.BLACK_GOLD]: { name: '黑金', desc: '磨砂黑金，尊贵炫酷', group: 'premium' },
  [THEME.WHITE_PLATINUM]: { name: '白金', desc: '钻石白金，璀璨高级', group: 'premium' }
};

/** 全部主题顺序列表，供遍历使用 */
const THEME_LIST = [
  THEME.RED,
  THEME.GREEN,
  THEME.BLUE,
  THEME.PINK,
  THEME.BLACK_GOLD,
  THEME.WHITE_PLATINUM
];

/** 默认主题 */
const DEFAULT_THEME = THEME.BLUE;

/**
 * CDKey 兑换码：改用布隆过滤器判断输入是否匹配，不再随机生成、不再明文存储比对。
 * CDKEY_VALID_LIST 为构建布隆过滤器时录入的合法兑换码集合，
 * 当前仅录入一个固定值：1234abcd4321。
 */
const CDKEY_VALID_LIST = ['1234abcd4321'];

/** 布隆过滤器配置：位图大小与哈希函数个数（值越大误判率越低） */
const CDKEY_BLOOM_FILTER_SIZE = 256;
const CDKEY_BLOOM_FILTER_HASH_COUNT = 3;

/** 本地存储 key 统一管理 */
const STORAGE_KEY = {
  /** 当前生效主题 */
  CURRENT_THEME: 'theme_current',
  /** 已成功兑换解锁的特效主题列表 */
  UNLOCKED_PREMIUM_THEMES: 'theme_unlocked_premium_list'
};

module.exports = {
  THEME,
  PREMIUM_THEME_LIST,
  BASE_THEME_VARS,
  PREMIUM_THEME_VARS,
  THEME_META,
  THEME_LIST,
  DEFAULT_THEME,
  CDKEY_VALID_LIST,
  CDKEY_BLOOM_FILTER_SIZE,
  CDKEY_BLOOM_FILTER_HASH_COUNT,
  STORAGE_KEY
};

