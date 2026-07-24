/**
 * domain/theme/theme-repository.js
 *
 * 业务基础层：管理「换肤主题」的读取、切换、样式变量组装，
 * 以及「特效主题 CDKey 兑换码」的校验与解锁状态管理。
 * CDKey 校验基于布隆过滤器实现（见 ./bloom-filter），
 * 构建过滤器时仅录入一个合法兑换码：1234abcd4321，不在本地明文存储/比对真实兑换码。
 * 底层存储通过 infra/storage 访问，本层只关心业务语义。
 */

const localStorage = require('../../infra/storage/local-storage');
const BloomFilter = require('./bloom-filter');
const {
  THEME,
  PREMIUM_THEME_LIST,
  BASE_THEME_VARS,
  PREMIUM_THEME_VARS,
  THEME_META,
  THEME_LIST,
  DEFAULT_THEME,
  CDKEY_VALID_LIST,
  CDKEY_BLOOM_FILTER_SIZE,
  CDKEY_BLOOM_FILTER_HASH_COUNT,
  STORAGE_KEY
} = require('./constants');

/**
 * 惰性初始化的 CDKey 布隆过滤器单例。
 * 仅在首次校验兑换码时构建，构建时把 CDKEY_VALID_LIST 中的合法兑换码逐一录入。
 * @type {BloomFilter|null}
 */
let cdkeyBloomFilter = null;

/**
 * 获取（懒加载）CDKey 布隆过滤器实例
 * @returns {BloomFilter}
 */
function getCdkeyBloomFilter() {
  if (!cdkeyBloomFilter) {
    cdkeyBloomFilter = new BloomFilter(CDKEY_BLOOM_FILTER_SIZE, CDKEY_BLOOM_FILTER_HASH_COUNT);
    CDKEY_VALID_LIST.forEach((validCdkey) => {
      cdkeyBloomFilter.add(validCdkey);
    });
  }
  return cdkeyBloomFilter;
}

/**
 * 判断某主题是否为需要 CDKey 解锁的特效主题
 * @param {string} theme
 * @returns {boolean}
 */
function isPremiumTheme(theme) {
  return PREMIUM_THEME_LIST.indexOf(theme) !== -1;
}

/**
 * 获取当前生效主题（默认返回 DEFAULT_THEME）
 * @returns {string}
 */
function getCurrentTheme() {
  return localStorage.getItem(STORAGE_KEY.CURRENT_THEME, DEFAULT_THEME);
}

/**
 * 切换当前生效主题。
 * 若目标为特效主题但尚未解锁，则切换失败。
 * @param {string} theme
 * @returns {boolean} 是否切换成功
 */
function setCurrentTheme(theme) {
  if (!THEME_META[theme]) {
    return false;
  }
  if (isPremiumTheme(theme) && !isPremiumThemeUnlocked(theme)) {
    return false;
  }
  return localStorage.setItem(STORAGE_KEY.CURRENT_THEME, theme);
}

/**
 * 获取已解锁的特效主题列表
 * @returns {string[]}
 */
function getUnlockedPremiumThemes() {
  return localStorage.getItem(STORAGE_KEY.UNLOCKED_PREMIUM_THEMES, []);
}

/**
 * 判断某特效主题是否已解锁
 * @param {string} theme
 * @returns {boolean}
 */
function isPremiumThemeUnlocked(theme) {
  return getUnlockedPremiumThemes().indexOf(theme) !== -1;
}

/**
 * 使用布隆过滤器判断用户输入的兑换码是否「可能」是合法兑换码（忽略首尾空白，大小写敏感）。
 * 注意：布隆过滤器存在极小概率的误判（即返回 true 但实际并非预置的合法值），
 * 但不会漏判（预置的合法值一定会被判定为 true）。
 * @param {string} inputCdkey 用户输入的兑换码
 * @returns {boolean}
 */
function isCdkeyMightValid(inputCdkey) {
  const normalizedInput = String(inputCdkey || '').trim();
  if (!normalizedInput) {
    return false;
  }
  return getCdkeyBloomFilter().mightContain(normalizedInput);
}

/**
 * 校验用户输入的兑换码：通过布隆过滤器判断是否匹配预置的合法兑换码。
 * 校验通过后，会将全部特效主题标记为已解锁。
 * @param {string} inputCdkey 用户输入的兑换码
 * @returns {boolean} 是否兑换成功
 */
function redeemCdkey(inputCdkey) {
  const isMatched = isCdkeyMightValid(inputCdkey);

  if (isMatched) {
    localStorage.setItem(STORAGE_KEY.UNLOCKED_PREMIUM_THEMES, PREMIUM_THEME_LIST.slice());
  }

  return isMatched;
}

/**
 * 组装某个主题对应的完整 CSS 变量表（inline style 用的对象形式）。
 * 基础主题返回 --theme-* 变量，特效主题返回 --premium-* 变量。
 * @param {string} theme
 * @returns {Object<string, string>}
 */
function getThemeVars(theme) {
  if (isPremiumTheme(theme)) {
    return { ...(PREMIUM_THEME_VARS[theme] || PREMIUM_THEME_VARS[DEFAULT_THEME]) };
  }
  return { ...(BASE_THEME_VARS[theme] || BASE_THEME_VARS[DEFAULT_THEME]) };
}

/**
 * 将 CSS 变量表转换为可直接绑定到 wxml style 属性的字符串
 * @param {Object<string, string>} varsMap
 * @returns {string}
 */
function stringifyThemeVars(varsMap) {
  return Object.keys(varsMap)
    .map((key) => `${key}: ${varsMap[key]};`)
    .join(' ');
}

/**
 * 获取当前生效主题的内联样式字符串，供页面根节点 style 绑定使用
 * @returns {{ theme: string, isPremium: boolean, styleText: string }}
 */
function getCurrentThemeStyleInfo() {
  const theme = getCurrentTheme();
  const isPremium = isPremiumTheme(theme);
  const styleText = stringifyThemeVars(getThemeVars(theme));
  return { theme, isPremium, styleText };
}

/**
 * 获取全部主题的展示信息列表（含分组、是否为当前主题、是否已解锁）
 * @returns {Array<{theme: string, name: string, desc: string, group: string, isPremium: boolean, isActive: boolean, isUnlocked: boolean}>}
 */
function getThemeOptionList() {
  const currentTheme = getCurrentTheme();
  return THEME_LIST.map((theme) => {
    const meta = THEME_META[theme];
    const premium = isPremiumTheme(theme);
    return {
      theme,
      name: meta.name,
      desc: meta.desc,
      group: meta.group,
      isPremium: premium,
      isActive: theme === currentTheme,
      isUnlocked: premium ? isPremiumThemeUnlocked(theme) : true
    };
  });
}

module.exports = {
  THEME,
  isPremiumTheme,
  getCurrentTheme,
  setCurrentTheme,
  getUnlockedPremiumThemes,
  isPremiumThemeUnlocked,
  isCdkeyMightValid,
  redeemCdkey,
  getThemeVars,
  stringifyThemeVars,
  getCurrentThemeStyleInfo,
  getThemeOptionList
};

