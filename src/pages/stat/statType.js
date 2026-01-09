export const StatType = {
  UNKNOWN: '0',
  // ジャンル規模
  SCALE: '1',
  // ジャンル情勢
  TREND: '2',
  // JAN別人気商品 | AmazonAsin
  JAN_ASIN_HOT_ITEM: '3',
  // 人気ショップ
  SHOP: '4',
  // 人気商品
  HOT_ITEM: '5',
  // ジャンル価格分布
  CATEGORY_PRICE: '7',
  // タグシェア
  MAKER_SCALE: '8',
  // タグ情勢
  MAKER_TREND: '9'
}
Object.freeze(StatType)

/**
 * タグ選択・表示が可能なタブかどうかを判定する
 * @param {string} tab タブの種類
 * @returns {boolean}
 */
export const isTagRelatedTab = (tab) => {
  return [
    StatType.SHOP,
    StatType.HOT_ITEM,
    StatType.MAKER_SCALE,
    StatType.MAKER_TREND
  ].includes(tab)
}
