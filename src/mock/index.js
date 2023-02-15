const Mock = require('mockjs')

Mock.mock('/api/notification/get-channel', 'post', function () {
  return {
    code: 20000,
    message: 'OK',
    success: true,
    data: {
      email: [
        {
          need_send: 1,
          address: 'aaa1@aa.aa',
          index: 1
        },
        {
          need_send: 0,
          address: 'aaa2@bb.cc',
          index: 2
        },
        {
          need_send: 1,
          address: 'aaa3@aa.aa',
          index: 3
        },
        {
          need_send: 0,
          address: 'aaa4@bb.cc',
          index: 4
        },
        {
          need_send: 1,
          address: 'aaa5@aa.aa',
          index: 5
        }
      ]
    }
  }
})

Mock.mock('/api/notification/set-channel', 'post', function (options) {
  console.log(options)
  return {
    code: 20000,
    message: 'ok',
    success: true,
    data: {}
  }
})

Mock.mock('/api/notification/get-log', 'post', function () {
  return {
    code: 20000,
    message: 'OK',
    success: true,
    data: {
      total_num: 2000,
      cur_page: 1,
      data: [
        {
          date: '2023-01-01',
          summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-02',
          summary: '',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-03',
          summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-04',
          summary: '',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-05',
          summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-06',
          summary: '',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-07',
          summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        },
        {
          date: '2023-01-08',
          summary: '',
          detail: [
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            },
            {
              text: '商品名（20文字數以後省略）...現在的價格是x円.',
              url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
            }
          ]
        }
      ]
    }
  }
})
