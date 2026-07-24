/**
 * business/pages/entry/entry.js
 *
 * 业务页面层：入口页。
 * 职责：
 *   1. 展示整体统计概览（已拥有 / 总数 / 进度）
 *   2. 提供 4 个花色入口 + 大小王入口
 *   3. 提供设置页入口
 */

const cardRepository = require('../../../domain/poker/card-repository');
const { SUIT_META } = require('../../../domain/poker/constants');
const themeRepository = require('../../../domain/theme/theme-repository');

Page({
  data: {
    statusBarHeight: 20,
    // 设置按钮尺寸与定位，根据胶囊按钮位置动态计算，避免与胶囊重叠
    settingsBtnSize: 64,
    settingsBtnTop: 20,
    settingsBtnRight: 16,
    overall: {
      ownedCount: 0,
      totalCount: 54,
      restCount: 54,
      percent: 0
    },
    // 花色入口列表：花色 + 展示信息 + 统计
    suitEntries: [],
    // 大小王入口统计
    jokerStat: {
      ownedCount: 0,
      totalCount: 2
    },
    // 当前换肤主题：内联 CSS 变量样式 + 是否为特效主题（黑金/白金）
    themeStyle: '',
    isPremiumTheme: false
  },

  onLoad() {
    const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const statusBarHeight = systemInfo.statusBarHeight || 20;

    this.setData({
      statusBarHeight,
      ...this.calcSettingsBtnRect(systemInfo, statusBarHeight)
    });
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
   * 基于小程序胶囊按钮（右上角胶囊）的真实位置，计算设置按钮的尺寸与定位，
   * 使其与胶囊高度对齐、并放置在胶囊左侧，保留一定间距，避免点击区域重叠
   * @param {Object} systemInfo
   * @param {number} statusBarHeight
   * @returns {{ settingsBtnSize: number, settingsBtnTop: number, settingsBtnRight: number }}
   */
  calcSettingsBtnRect(systemInfo, statusBarHeight) {
    try {
      const menuButtonRect = wx.getMenuButtonBoundingClientRect();
      const windowWidth = systemInfo.windowWidth || 375;
      const gap = 12; // 设置按钮与胶囊之间的间距

      return {
        settingsBtnSize: menuButtonRect.height,
        settingsBtnTop: menuButtonRect.top,
        settingsBtnRight: windowWidth - menuButtonRect.left + gap
      };
    } catch (error) {
      // 获取失败时回退到默认位置（根据状态栏高度粗略估算）
      console.error('[entry] 获取胶囊按钮位置失败', error);
      return {
        settingsBtnSize: 64,
        settingsBtnTop: statusBarHeight + 6,
        settingsBtnRight: 16
      };
    }
  },

  onShow() {
    // 每次展示都刷新统计数据（从花色页/大小王页/设置页返回时数据可能已变化）
    this.refreshStatistics();
    // 每次展示都重新应用主题（从设置页切换主题返回时需要立即生效）
    this.applyTheme();
  },

  /**
   * 刷新首页全部统计信息
   */
  refreshStatistics() {
    const overall = cardRepository.getOverallStatistics();
    const suitStatistics = cardRepository.getSuitStatistics();
    const jokerStat = cardRepository.getJokerStatistics();

    const suitEntries = suitStatistics.map((item) => ({
      suit: item.suit,
      ownedCount: item.ownedCount,
      totalCount: item.totalCount,
      name: SUIT_META[item.suit].name,
      symbol: SUIT_META[item.suit].symbol
    }));

    this.setData({
      overall,
      suitEntries,
      jokerStat
    });
  },

  /**
   * 跳转到花色页
   */
  onTapSuitEntry(event) {
    const { suit } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/business/pages/suit/suit?suit=${suit}`
    });
  },

  /**
   * 跳转到大小王页
   */
  onTapJokerEntry() {
    wx.navigateTo({
      url: '/business/pages/joker/joker'
    });
  },

  /**
   * 跳转到设置页
   */
  onTapSettings() {
    wx.navigateTo({
      url: '/business/pages/settings/settings'
    });
  }
});

