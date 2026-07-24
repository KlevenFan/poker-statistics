/**
 * business/pages/suit/suit.js
 *
 * 业务页面层：花色详情页（通用页面，通过路由参数 suit 区分黑桃/红心/梅花/方块）。
 * 交互流程：
 *   1. onLoad 时根据 suit 参数从 domain 层读取该花色 13 张牌的初始状态
 *   2. 用户点击卡片仅修改页面临时状态（cards），并标记 isDirty
 *   3. 点击「保存」时才真正写入本地存储；点击「取消」则还原为初始状态
 *   4. 用户尝试返回时，如果有未保存改动，弹窗二次确认
 */

const cardRepository = require('../../../domain/poker/card-repository');
const { SUIT_META } = require('../../../domain/poker/constants');
const themeRepository = require('../../../domain/theme/theme-repository');

Page({
  data: {
    statusBarHeight: 20,
    suit: '',
    suitName: '',
    suitSymbol: '',
    cards: [],
    ownedCount: 0,
    totalCount: 0,
    isDirty: false,
    // 当前换肤主题：内联 CSS 变量样式 + 是否为特效主题（黑金/白金）
    themeStyle: '',
    isPremiumTheme: false
  },

  // 保存进入页面时的初始状态快照，用于「取消」时还原
  _initialCards: [],

  onLoad(options) {
    const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const suit = options.suit;
    const suitMeta = SUIT_META[suit];

    if (!suit || !suitMeta) {
      wx.showToast({ title: '花色参数错误', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 20,
      suit,
      suitName: suitMeta.name,
      suitSymbol: suitMeta.symbol
    });

    this.loadCards();
    this.applyTheme();
  },

  /**
   * 应用当前换肤主题：从 domain 层读取当前主题对应的 CSS 变量，
   * 绑定到页面根节点的内联 style 上
   */
  applyTheme() {
    const { styleText, isPremium } = themeRepository.getCurrentThemeStyleInfo();
    this.setData({
      themeStyle: styleText,
      isPremiumTheme: isPremium
    });
  },

  /**
   * 从 domain 层加载当前花色的牌数据与拥有状态
   */
  loadCards() {
    const cards = cardRepository.getSuitCardsWithState(this.data.suit);
    // 深拷贝一份作为初始快照
    this._initialCards = cards.map((card) => ({ ...card }));

    this.setData({
      cards,
      isDirty: false
    });
    this.updateOwnedCount();
  },

  /**
   * 根据当前 cards 数据刷新已拥有计数
   */
  updateOwnedCount() {
    const ownedCount = this.data.cards.filter((card) => card.owned).length;
    this.setData({
      ownedCount,
      totalCount: this.data.cards.length
    });
  },

  /**
   * 卡片点击切换状态（仅修改本地临时数据）
   */
  onToggleCard(event) {
    const { cardId, owned } = event.detail;
    const cards = this.data.cards.map((card) => {
      if (card.id === cardId) {
        return { ...card, owned };
      }
      return card;
    });

    this.setData({
      cards,
      isDirty: true
    });
    this.updateOwnedCount();
  },

  /**
   * 保存改动到本地存储
   */
  onTapSave() {
    if (!this.data.isDirty) {
      wx.navigateBack();
      return;
    }

    const saved = cardRepository.mergeSaveCards(this.data.cards);
    if (saved) {
      wx.showToast({ title: '已保存', icon: 'success', duration: 800 });
      setTimeout(() => {
        wx.navigateBack();
      }, 500);
    } else {
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
    }
  },

  /**
   * 取消改动：还原为进入页面时的初始状态
   */
  onTapCancel() {
    if (!this.data.isDirty) {
      wx.navigateBack();
      return;
    }

    wx.showModal({
      title: '放弃改动？',
      content: '当前有未保存的修改，确认要放弃吗？',
      confirmText: '放弃',
      confirmColor: '#e5484d',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  /**
   * 自定义导航栏返回按钮点击：有未保存改动时二次确认，无改动则直接返回
   */
  onTapBack() {
    this.onTapCancel();
  }
});

