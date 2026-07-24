/**
 * domain/poker/constants.js
 *
 * 业务基础层：扑克牌领域内所有静态常量定义。
 * 全局共 54 张牌：4 花色 × 13 点数 + 大王 + 小王。
 */

/** 花色枚举 */
const SUIT = {
  SPADE: 'spade', // 黑桃
  HEART: 'heart', // 红心
  CLUB: 'club', // 梅花
  DIAMOND: 'diamond' // 方块
};

/** 花色展示信息（名称、符号、主题色） */
const SUIT_META = {
  [SUIT.SPADE]: { name: '黑桃', symbol: '♠', color: '#2b2b2b' },
  [SUIT.HEART]: { name: '红心', symbol: '♥', color: '#e5484d' },
  [SUIT.CLUB]: { name: '梅花', symbol: '♣', color: '#2b2b2b' },
  [SUIT.DIAMOND]: { name: '方块', symbol: '♦', color: '#e5484d' }
};

/** 4 种花色顺序列表，供遍历使用 */
const SUIT_LIST = [SUIT.SPADE, SUIT.HEART, SUIT.CLUB, SUIT.DIAMOND];

/** 每种花色 13 个点数，displayText 为卡面展示文案 */
const RANK_LIST = [
  { value: 1, displayText: 'A' },
  { value: 2, displayText: '2' },
  { value: 3, displayText: '3' },
  { value: 4, displayText: '4' },
  { value: 5, displayText: '5' },
  { value: 6, displayText: '6' },
  { value: 7, displayText: '7' },
  { value: 8, displayText: '8' },
  { value: 9, displayText: '9' },
  { value: 10, displayText: '10' },
  { value: 11, displayText: 'J' },
  { value: 12, displayText: 'Q' },
  { value: 13, displayText: 'K' }
];

/** 大小王枚举 */
const JOKER = {
  BIG: 'joker_big', // 大王
  SMALL: 'joker_small' // 小王
};

/** 大小王展示信息 */
const JOKER_META = {
  [JOKER.BIG]: { name: '大王', displayText: 'JOKER', theme: 'gold' },
  [JOKER.SMALL]: { name: '小王', displayText: 'joker', theme: 'dark' }
};

/** 扑克牌总张数 */
const TOTAL_CARD_COUNT = SUIT_LIST.length * RANK_LIST.length + Object.keys(JOKER).length;

/** 本地存储 key 统一管理 */
const STORAGE_KEY = {
  /** 已拥有牌的状态集合：{ [cardId]: boolean } */
  OWNED_CARD_MAP: 'poker_owned_card_map'
};

module.exports = {
  SUIT,
  SUIT_META,
  SUIT_LIST,
  RANK_LIST,
  JOKER,
  JOKER_META,
  TOTAL_CARD_COUNT,
  STORAGE_KEY
};

