/**
 * business/pages/settings/settings.js
 *
 * 业务页面层：设置页。
 * 提供整体收藏概览查看，以及重置全部收藏数据的危险操作（需二次确认）。
 */

const cardRepository = require('../../../domain/poker/card-repository');

Page({
  data: {
    overall: {
      ownedCount: 0,
      totalCount: 54,
      restCount: 54,
      percent: 0
    }
  },

  onShow() {
    this.refreshStatistics();
  },

  refreshStatistics() {
    this.setData({
      overall: cardRepository.getOverallStatistics()
    });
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

