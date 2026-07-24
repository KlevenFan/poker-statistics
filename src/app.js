/**
 * app.js
 *
 * 应用层：小程序生命周期入口。仅负责启动流程编排，
 * 不应包含具体业务逻辑（业务逻辑下沉至 domain 层）。
 */

App({
  globalData: {},

  onLaunch() {
    console.log('[app] onLaunch');
  },

  onShow() {
    console.log('[app] onShow');
  },

  onHide() {
    console.log('[app] onHide');
  },

  onError(error) {
    console.error('[app] onError', error);
  }
});

