/**
 * business/components/card-item/card-item.js
 *
 * 业务页面层 - 通用组件：扑克牌卡片。
 * 仅负责展示与交互反馈，不直接读写存储；状态变更通过事件通知父页面，
 * 由父页面统一管理「待保存」的临时状态。
 */

Component({
  properties: {
    // 卡片唯一标识
    cardId: {
      type: String,
      value: ''
    },
    // 卡面展示文案，如 A / 2 / K / JOKER
    displayText: {
      type: String,
      value: ''
    },
    // 花色符号，如 ♠ ♥ ♣ ♦；大小王传空字符串
    symbol: {
      type: String,
      value: ''
    },
    // 是否已拥有
    owned: {
      type: Boolean,
      value: false
    },
    // 主题：normal（花色页跟随花色色系） / gold（大王） / dark（小王）
    theme: {
      type: String,
      value: 'normal'
    },
    // 是否处于黑金 / 白金特效主题下：为 true 时组件改用 --premium-* 变量与专属质感样式
    isPremiumTheme: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    onTapCard() {
      // 轻量触感反馈，提升交互体验
      wx.vibrateShort({ type: 'light' });

      this.triggerEvent('toggle', {
        cardId: this.data.cardId,
        owned: !this.data.owned
      });
    }
  }
});

