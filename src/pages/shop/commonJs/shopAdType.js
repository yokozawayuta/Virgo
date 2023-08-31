export const getAdTypeList = function (market, type) {
  if (market === 'rakuten') {
    if (type === 1) {
      return [
        { label: '全て', value: 'all' },
        { label: 'トップ', value: 'top' },
        { label: 'トップ(スマホ)', value: 'm_top' },
        { label: 'トップ特集', value: 'topevent' },
        { label: '特集', value: 'event' },
        { label: '特集(スマホ)', value: 'm_event' },
        { label: 'ジャンル', value: 'category' },
        { label: 'ジャンル(スマホ)', value: 'm_category' },
        { label: 'クーポン', value: 'coupon' },
        { label: 'あす楽', value: 'asuraku' },
        { label: '送料無料', value: 'freeshipping' },
        { label: '定期購入', value: 'regular' },
        { label: 'プロダクト', value: 'product' },
        { label: 'ランキング', value: 'ranking' }
      ]
    } else if (type === 3) {
      return [
        { label: '全て', value: 'all' },
        { label: '楽天メルマガ', value: 'email_0' },
        { label: 'ショップメルマガ', value: 'email_1' }
      ]
    } else {
      return [
        { label: '全て', value: 'all' },
        { label: 'サーチ広告', value: 'cpc' },
        { label: 'サーチ広告(スマホ)', value: 'm_cpc' }
      ]
    }
  } else if (market === 'yahoo') {
    if (type === 1) {
      return [
        { label: '全て', value: 'all' },
        { label: 'トップ', value: 'top' },
        { label: 'トップ(スマホ)', value: 'm_top' },
        { label: '検索結果', value: 'search' },
        { label: '検索結果(スマホ)', value: 'm_search' },
        { label: '特集', value: 'event' },
        { label: '特集(スマホ)', value: 'm_event' },
        { label: 'ジャンル', value: 'category' },
        { label: 'ジャンル(スマホ)', value: 'm_category' },
        { label: 'クーポン', value: 'coupon' },
        { label: 'クーポン(スマホ)', value: 'm_coupon' },
        { label: 'レビュー', value: 'review' },
        { label: 'レビュー(スマホ)(スマホ)', value: 'm_review' },
        { label: 'ランキング', value: 'ranking' },
        { label: 'ランキング(スマホ)', value: 'm_ranking' },
        { label: 'クリック', value: 'clk' },
        { label: 'クリック(スマホ)', value: 'm_clk' }
      ]
    } else if (type === 3) {
      return [
        { label: '全て', value: 'all' },
        { label: 'Yahooメルマガ', value: 'email_0' },
        { label: 'ショップメルマガ', value: 'email_1' }
      ]
    } else {
      return [
        { label: '全て', value: 'all' },
        { label: 'サーチ広告', value: 'cpc' }
      ]
    }
  } else {
    return []
  }
}
