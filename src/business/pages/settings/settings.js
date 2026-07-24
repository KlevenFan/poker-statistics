/**
 * business/pages/settings/settings.js
 *
 * 业务页面层：设置页。
 * 提供整体收藏概览查看、重置全部收藏数据的危险操作（需二次确认），
 * 以及换肤（主题皮肤）功能：
 *   - 红/绿/蓝/粉 4 套基础主题可直接切换
 *   - 黑金/白金 2 套特效主题需先通过 CDKey 兑换码解锁后才能切换
 *     （兑换码校验基于布隆过滤器实现，详见 domain/theme/theme-repository）
 */

const cardRepository = require('../../../domain/poker/card-repository');
const themeRepository = require('../../../domain/theme/theme-repository');

Page({
  data: {
    overall: {
      ownedCount: 0,
      totalCount: 54,
      restCount: 54,
      percent: 0
    },

    // 当前换肤主题：内联 CSS 变量样式 + 是否为特效主题（黑金/白金）
    themeStyle: '',
    isPremiumTheme: false,
    // 全部主题选项列表（含分组、是否当前生效、是否已解锁）
    themeOptions: [],

    // CDKey 兑换弹窗相关状态
    cdkeyModalVisible: false,
    cdkeyInput: '',
    // 兑换弹窗中待激活的目标主题（点击未解锁主题时记录，兑换成功后自动切换到它）
    pendingPremiumTheme: ''
  },

  onShow() {
    this.refreshStatistics();
    this.refreshThemeState();
  },

  refreshStatistics() {
    this.setData({
      overall: cardRepository.getOverallStatistics()
    });
  },

  /**
   * 刷新主题相关的展示状态：当前主题内联样式 + 全部主题选项列表
   */
  refreshThemeState() {
    const { styleText, isPremium } = themeRepository.getCurrentThemeStyleInfo();
    this.setData({
      themeStyle: styleText,
      isPremiumTheme: isPremium,
      themeOptions: themeRepository.getThemeOptionList()
    });
  },

  /**
   * 点击某个主题卡片：
   *   - 若为已解锁主题（基础主题 或 已兑换的特效主题），直接切换生效
   *   - 若为未解锁的特效主题，弹出 CDKey 兑换弹窗
   */
  onTapTheme(event) {
    const { theme, unlocked } = event.currentTarget.dataset;

    if (!unlocked) {
      this.setData({
        cdkeyModalVisible: true,
        cdkeyInput: '',
        pendingPremiumTheme: theme
      });
      return;
    }

    const success = themeRepository.setCurrentTheme(theme);
    if (success) {
      this.refreshThemeState();
      wx.showToast({ title: '已切换主题', icon: 'success', duration: 800 });
    } else {
      wx.showToast({ title: '切换失败，请重试', icon: 'none' });
    }
  },

  /**
   * CDKey 输入框内容变化
   */
  onCdkeyInput(event) {
    this.setData({ cdkeyInput: event.detail.value });
  },

  /**
   * 关闭 CDKey 兑换弹窗
   */
  onCloseCdkeyModal() {
    this.setData({
      cdkeyModalVisible: false,
      cdkeyInput: '',
      pendingPremiumTheme: ''
    });
  },

  /**
   * 阻止弹窗内容区域点击事件冒泡到遮罩层（避免误触关闭）
   */
  onStopPropagation() {},

  /**
   * 提交兑换码：通过布隆过滤器判断输入是否匹配预置的合法兑换码，
   * 匹配则解锁全部特效主题，并自动切换到用户点击时想要激活的目标主题
   */
  onSubmitCdkey() {
    const inputCdkey = this.data.cdkeyInput;
    if (!inputCdkey || !inputCdkey.trim()) {
      wx.showToast({ title: '请输入兑换码', icon: 'none' });
      return;
    }

    const isMatched = themeRepository.redeemCdkey(inputCdkey);
    if (!isMatched) {
      wx.showToast({ title: '兑换码不正确', icon: 'none' });
      return;
    }

    const targetTheme = this.data.pendingPremiumTheme;
    if (targetTheme) {
      themeRepository.setCurrentTheme(targetTheme);
    }

    this.setData({
      cdkeyModalVisible: false,
      cdkeyInput: '',
      pendingPremiumTheme: ''
    });
    this.refreshThemeState();
    wx.showToast({ title: '兑换成功，已解锁炫彩主题', icon: 'success' });
  },

  /**
   * 重置全部收藏数据
   */
  onTapReset() {
    wx.showModal({
      title: '重置全部数据？',
      content: '将清空所有已记录的扑克牌拥有状态，此操作不可恢复。',
      confirmText: '确认重置',
      confirmColor: '#e5484d',
      success: (res) => {
        if (res.confirm) {
          const success = cardRepository.resetAllOwnedState();
          if (success) {
            wx.showToast({ title: '已重置', icon: 'success' });
            this.refreshStatistics();
          } else {
            wx.showToast({ title: '重置失败，请重试', icon: 'none' });
          }
        }
      }
    });
  }
});

