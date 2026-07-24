/**
 * infra/storage/local-storage.js
 *
 * 基建层：对微信小程序本地存储 API 做统一封装。
 * 上层（domain 层）不应直接调用 wx.getStorageSync / wx.setStorageSync，
 * 而应通过本模块访问，便于统一处理异常、日志、以及未来替换存储方案。
 */

/**
 * 同步读取本地存储
 * @param {string} key 存储键
 * @param {*} defaultValue 读取失败或不存在时的默认值
 * @returns {*}
 */
function getItem(key, defaultValue = null) {
  try {
    const value = wx.getStorageSync(key);
    if (value === '' || value === undefined || value === null) {
      return defaultValue;
    }
    return value;
  } catch (error) {
    console.error(`[infra/storage] getItem 失败, key=${key}`, error);
    return defaultValue;
  }
}

/**
 * 同步写入本地存储
 * @param {string} key 存储键
 * @param {*} value 存储值
 * @returns {boolean} 是否写入成功
 */
function setItem(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (error) {
    console.error(`[infra/storage] setItem 失败, key=${key}`, error);
    return false;
  }
}

/**
 * 同步移除本地存储
 * @param {string} key 存储键
 * @returns {boolean} 是否移除成功
 */
function removeItem(key) {
  try {
    wx.removeStorageSync(key);
    return true;
  } catch (error) {
    console.error(`[infra/storage] removeItem 失败, key=${key}`, error);
    return false;
  }
}

/**
 * 清空全部本地存储
 * @returns {boolean} 是否清空成功
 */
function clearAll() {
  try {
    wx.clearStorageSync();
    return true;
  } catch (error) {
    console.error('[infra/storage] clearAll 失败', error);
    return false;
  }
}

module.exports = {
  getItem,
  setItem,
  removeItem,
  clearAll
};

