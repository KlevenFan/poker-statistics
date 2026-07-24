/**
 * domain/theme/bloom-filter.js
 *
 * 业务基础层：一个轻量、无第三方依赖的布隆过滤器（Bloom Filter）实现。
 * 用于 CDKey 兑换码的“存在性”判断场景：
 *   - 优点：不需要在本地明文存储/比对真实兑换码，只需存储一个比特位数组，
 *           即可较高效地判断某个输入是否「可能」在已录入的集合中。
 *   - 特性：布隆过滤器不会漏判（若返回否，则一定不在集合中），
 *           但存在极小概率的误判（若返回是，实际不一定真的在集合中）。
 *
 * 实现原理：
 *   1. 内部维护一个长度为 size 的比特数组（位图）。
 *   2. 添加元素时，使用 hashCount 个不同的哈希函数对元素计算出 hashCount 个下标，
 *      并将位图对应下标置 1。
 *   3. 查询元素时，同样计算出 hashCount 个下标，只有当这些下标全部为 1 时，
 *      才认为该元素「可能存在」。
 */

/**
 * 布隆过滤器
 */
class BloomFilter {
  /**
   * @param {number} size 位图大小（比特位个数），越大误判率越低
   * @param {number} hashCount 使用的哈希函数个数，越多误判率越低（但计算成本越高）
   */
  constructor(size = 256, hashCount = 3) {
    this.size = size;
    this.hashCount = hashCount;
    // 使用普通数组模拟位图，每个元素存 0 / 1，兼容微信小程序环境（无需 TypedArray）
    this.bitmap = new Array(size).fill(0);
  }

  /**
   * 基于字符串与种子计算一个哈希值（32 位无符号整数），
   * 采用 djb2 变种算法，结合种子值以模拟「多个不同的哈希函数」。
   * @param {string} value
   * @param {number} seed
   * @returns {number}
   */
  _hash(value, seed) {
    let hash = 5381 + seed;
    for (let i = 0; i < value.length; i++) {
      // hash * 33 ^ charCode，并叠加种子，得到与种子相关的不同哈希序列
      hash = ((hash << 5) + hash + value.charCodeAt(i) + seed) >>> 0;
    }
    return hash % this.size;
  }

  /**
   * 计算某个值在当前布隆过滤器下对应的全部下标
   * @param {string} value
   * @returns {number[]}
   */
  _getIndexes(value) {
    const indexes = [];
    for (let i = 0; i < this.hashCount; i++) {
      indexes.push(this._hash(value, i + 1));
    }
    return indexes;
  }

  /**
   * 向布隆过滤器中添加一个值
   * @param {string} value
   */
  add(value) {
    const normalized = String(value);
    this._getIndexes(normalized).forEach((index) => {
      this.bitmap[index] = 1;
    });
  }

  /**
   * 判断某个值是否「可能」存在于布隆过滤器中
   * @param {string} value
   * @returns {boolean} false 表示一定不存在；true 表示可能存在
   */
  mightContain(value) {
    const normalized = String(value);
    return this._getIndexes(normalized).every((index) => this.bitmap[index] === 1);
  }

  /**
   * 导出当前位图数据，便于持久化到本地存储
   * @returns {{ size: number, hashCount: number, bitmap: number[] }}
   */
  serialize() {
    return {
      size: this.size,
      hashCount: this.hashCount,
      bitmap: this.bitmap.slice()
    };
  }

  /**
   * 从持久化数据恢复出一个布隆过滤器实例
   * @param {{ size: number, hashCount: number, bitmap: number[] }} data
   * @returns {BloomFilter}
   */
  static deserialize(data) {
    const filter = new BloomFilter(data.size, data.hashCount);
    filter.bitmap = data.bitmap.slice();
    return filter;
  }
}

module.exports = BloomFilter;

