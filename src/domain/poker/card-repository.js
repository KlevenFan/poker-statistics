/**
 * domain/poker/card-repository.js
 *
 * 业务基础层：管理「已拥有牌」状态的读取、保存与统计。
 * 底层存储通过 infra/storage 访问，本层只关心业务语义。
 */

const localStorage = require('../../infra/storage/local-storage');
const { STORAGE_KEY, SUIT_LIST, TOTAL_CARD_COUNT } = require('./constants');
const { createSuitCards, createJokerCards, createFullDeck } = require('./card-factory');

/**
 * 读取完整的「已拥有牌」状态表：{ [cardId]: boolean }
 * @returns {Object<string, boolean>}
 */
function getOwnedCardMap() {
  return localStorage.getItem(STORAGE_KEY.OWNED_CARD_MAP, {});
}

/**
 * 覆盖写入完整的「已拥有牌」状态表
 * @param {Object<string, boolean>} ownedCardMap
 * @returns {boolean} 是否保存成功
 */
function saveOwnedCardMap(ownedCardMap) {
  return localStorage.setItem(STORAGE_KEY.OWNED_CARD_MAP, ownedCardMap);
}

/**
 * 获取某花色的 13 张牌，并附带当前拥有状态
 * @param {string} suit 花色枚举值
 * @returns {Array<{id: string, suit: string, rank: number, displayText: string, owned: boolean}>}
 */
function getSuitCardsWithState(suit) {
  const ownedCardMap = getOwnedCardMap();
  return createSuitCards(suit).map((card) => ({
    ...card,
    owned: Boolean(ownedCardMap[card.id])
  }));
}

/**
 * 获取大小王牌，并附带当前拥有状态
 * @returns {Array<{id: string, displayText: string, owned: boolean}>}
 */
function getJokerCardsWithState() {
  const ownedCardMap = getOwnedCardMap();
  return createJokerCards().map((card) => ({
    ...card,
    owned: Boolean(ownedCardMap[card.id])
  }));
}

/**
 * 基于某一批卡片的最新状态，合并保存到全局状态表中
 * @param {Array<{id: string, owned: boolean}>} cards 待合并保存的卡片状态列表
 * @returns {boolean} 是否保存成功
 */
function mergeSaveCards(cards) {
  const ownedCardMap = getOwnedCardMap();
  cards.forEach((card) => {
    ownedCardMap[card.id] = Boolean(card.owned);
  });
  return saveOwnedCardMap(ownedCardMap);
}

/**
 * 统计总体拥有情况
 * @returns {{ ownedCount: number, totalCount: number, restCount: number, percent: number }}
 */
function getOverallStatistics() {
  const ownedCardMap = getOwnedCardMap();
  const ownedCount = Object.values(ownedCardMap).filter(Boolean).length;
  const totalCount = TOTAL_CARD_COUNT;
  return {
    ownedCount,
    totalCount,
    restCount: totalCount - ownedCount,
    percent: totalCount === 0 ? 0 : Math.round((ownedCount / totalCount) * 100)
  };
}

/**
 * 按花色统计每种花色的拥有张数（不含大小王）
 * @returns {Array<{suit: string, ownedCount: number, totalCount: number}>}
 */
function getSuitStatistics() {
  const ownedCardMap = getOwnedCardMap();
  return SUIT_LIST.map((suit) => {
    const cards = createSuitCards(suit);
    const ownedCount = cards.filter((card) => ownedCardMap[card.id]).length;
    return {
      suit,
      ownedCount,
      totalCount: cards.length
    };
  });
}

/**
 * 统计大小王拥有情况
 * @returns {{ ownedCount: number, totalCount: number }}
 */
function getJokerStatistics() {
  const ownedCardMap = getOwnedCardMap();
  const jokerCards = createJokerCards();
  const ownedCount = jokerCards.filter((card) => ownedCardMap[card.id]).length;
  return {
    ownedCount,
    totalCount: jokerCards.length
  };
}

/**
 * 重置全部拥有状态（清空）
 * @returns {boolean} 是否重置成功
 */
function resetAllOwnedState() {
  const emptyMap = {};
  createFullDeck().forEach((card) => {
    emptyMap[card.id] = false;
  });
  return saveOwnedCardMap(emptyMap);
}

module.exports = {
  getOwnedCardMap,
  saveOwnedCardMap,
  getSuitCardsWithState,
  getJokerCardsWithState,
  mergeSaveCards,
  getOverallStatistics,
  getSuitStatistics,
  getJokerStatistics,
  resetAllOwnedState
};

