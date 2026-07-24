/**
 * business/pages/joker/joker.js
 *
 * 业务页面层：大小王详情页。
 * 交互流程与花色页一致：本地临时状态修改 -> 保存时才写入存储 -> 取消时还原。
 */

const cardRepository = require('../../../domain/poker/card-repository');
const { JOKER } = require('../../../domain/poker/constants');
const themeRepository = require('../../../domain/theme/theme-repository');

Page({
  data: {
    statusBarHeight: 20,
    bigJoker: null,
    smallJoker: null,
    ownedCount: 0,
    totalCount: 2,
    isDirty: false,
    // 当前换肤主题：内联 CSS 变量样式 + 是否为特效主题（黑金/白金）
    themeStyle: '',
    isPremiumTheme: false
  },

  _initialCards: [],

  onLoad() {
    const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 20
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
   * 加载大小王当前状态
   */
  loadCards() {
    const cards = cardRepository.getJokerCardsWithState();
    this._initialCards = cards.map((card) => ({ ...card }));

    const bigJoker = cards.find((card) => card.id === JOKER.BIG);
    const smallJoker = cards.find((card) => card.id === JOKER.SMALL);

    this.setData({
      bigJoker,
      smallJoker,
      isDirty: false
    });
    this.updateOwnedCount();
  },

  /**
   * 刷新已拥有计数
   */
  updateOwnedCount() {
    const { bigJoker, smallJoker } = this.data;
    const ownedCount = [bigJoker, smallJoker].filter((card) => card && card.owned).length;
    this.setData({ ownedCount });
  },

  /**
   * 切换大王状态
   */
  onToggleBigJoker(event) {
    const { owned } = event.detail;
    this.setData({
      bigJoker: { ...this.data.bigJoker, owned },
      isDirty: true
    });
    this.updateOwnedCount();
  },

  /**
   * 切换小王状态
   */
  onToggleSmallJoker(event) {
    const { owned } = event.detail;
    this.setData({
      smallJoker: { ...this.data.smallJoker, owned },
      isDirty: true
    });
    this.updateOwnedCount();
  },

  /**
   * 保存改动
   */
  onTapSave() {
    if (!this.data.isDirty) {
      wx.navigateBack();
      return;
    }

    const saved = cardRepository.mergeSaveCards([this.data.bigJoker, this.data.smallJoker]);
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
   * 取消改动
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
   * 自定义导航栏返回按钮
   */
  onTapBack() {
    this.onTapCancel();
  }
});

