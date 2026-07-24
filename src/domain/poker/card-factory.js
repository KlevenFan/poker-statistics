/**
 * domain/poker/card-factory.js
 *
 * 业务基础层：负责生成扑克牌静态数据（不含拥有状态，拥有状态由 repository 管理）。
 */

const { SUIT, SUIT_META, SUIT_LIST, RANK_LIST, JOKER, JOKER_META } = require('./constants');

/**
 * 生成某个花色的 13 张牌卡片数据
 * @param {string} suit 花色枚举值
 * @returns {Array<{id: string, suit: string, rank: number, displayText: string}>}
 */
function createSuitCards(suit) {
  return RANK_LIST.map((rank) => ({
    id: `${suit}_${rank.value}`,
    suit,
    rank: rank.value,
    displayText: rank.displayText
  }));
}

/**
 * 生成全部 52 张花色牌（不含大小王）
 * @returns {Array}
 */
function createAllSuitCards() {
  return SUIT_LIST.reduce((cards, suit) => cards.concat(createSuitCards(suit)), []);
}

/**
 * 生成大小王卡片数据
 * @returns {Array<{id: string, displayText: string}>}
 */
function createJokerCards() {
  return Object.values(JOKER).map((jokerId) => ({
    id: jokerId,
    displayText: JOKER_META[jokerId].displayText
  }));
}

/**
 * 生成全部 54 张牌
 * @returns {Array}
 */
function createFullDeck() {
  return createAllSuitCards().concat(createJokerCards());
}

/**
 * 获取花色的展示元信息
 * @param {string} suit
 */
function getSuitMeta(suit) {
  return SUIT_META[suit];
}

module.exports = {
  createSuitCards,
  createAllSuitCards,
  createJokerCards,
  createFullDeck,
  getSuitMeta
};

