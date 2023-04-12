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

Mock.mock('/api/personal/information', 'post', function (options) {
  console.log(options)
  return {
    code: 20000,
    message: 'ok',
    success: true,
    data: {
      item: [
        {
          name: '商品分析',
          limit: 20
        },
        {
          name: '広告分析',
          limit: 35
        },
        {
          name: '自ショップKPI',
          limit: 5
        }
      ]
    }
  }
})

Mock.mock('/api/personal/password', 'post', function (options) {
  console.log(options)
  return {
    code: 20000,
    message: 'ok',
    success: true,
    data: {}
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
// 获取下拉列表
Mock.mock('/api/notification/catalog-dropdown', 'post', function () {
  return {
    code: 20000,
    message: 'OK',
    success: true,
    data: {
      list: [
        {
          key: 'catalog_0',
          value: '追蹤中的商品全閲覧（100/100）',
          child: [
            {
              key: 'catalog_0',
              value: 'All'
            },
            {
              key: 'type_price',
              value: '價格追蹤中列表（50/100）'
            },
            {
              key: 'type_title',
              value: '改名追蹤中列表（50/100）'
            },
            {
              key: 'type_notification',
              value: '通知列表（0/100）'
            }
          ]
        },
        {
          key: 'catalog_1111',
          value: '商品文件夾1',
          child: []
        }
      ]
    }
  }
})
// 获取商品列表
Mock.mock('/api/notification/get-item-list', 'post', function () {
  return {
    code: 20000,
    message: 'OK',
    success: true,
    data: {
      total_num: 220, // 多少条数据
      cur_page: 1,
      notification_limit: 100,
      notification_num: 10,
      list: [
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title:
            'sdfjkkkkkkkkkkkkkkkkkkkkkkkkkk时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶1时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        },
        {
          unique_item_code: '1#:bbb#:aaa',
          iid: 123123, // 亚马逊key为 iid 值为 p_id
          shop_id: 123, // 亚马逊传空
          item_code: 'aaa', // 亚马逊为ASIN
          title: 'asdasdsasd',
          item_img: 'img.url',
          item_url: 'https://item.rakuten.co.jp/bbb/aaa',
          shop_name: 'bbb', // 亚马逊为空
          shop_title: '店铺bbb', // 亚马逊为空
          shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
          price: 1231,
          free_postage: '込/別',
          inventory: '有/無',
          point: '1倍',
          last_7_sales_index: 123,
          last_7_num: 1,
          last_14_sales_index: 123,
          last_14_num: 1,
          last_30_sales_index: 123,
          last_30_num: 1,
          review_num: 13123,
          review_rate: 4.3,
          add_date: '2022-01-01',
          status: {
            folder: ['文件夹1', '文件夹2'],
            notification: '1000元以下', // 未设置则是空字符串
            price_track: 1,
            title_track: 1
          },
          category: ['类目1', '类目2'],
          shop_count: 11,
          shop_fba_count: 11,
          update_date: '2020-01-01'
        }
      ]
    }
  }
})
// 取消商品通知
Mock.mock('/api/notification/cancel-item-notification', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {}
  }
})
// 设置商品通知
Mock.mock('/api/notification/set-item-notification', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {}
  }
})

// 店铺页面首页
Mock.mock('/api/shop/notice-list', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {
      total_num: 1000, // 多少条数据
      cur_page: 1,
      list: [
        {
          unique_shop_code: 'uniqueShopCode',
          shop_id: 'abcd',
          shop_name: '测试店铺名字',
          shop_title: '测试店铺名测试店铺名字测试店铺名字测试店铺名字测试店铺名字测试店铺名字字',
          shop_url: 'www.baidu.com',
          main_category: 'x',
          explosive_index: 1.24,
          explosive_date: '2022-01-012022-01-012022-01-012022-01-01',
          all_item_num: 1111111111111111,
          ranking_item_num: 13231,
          sales_7: 123,
          num_7: 1,
          sales_14: 123,
          num_14: 1,
          sales_30: 123,
          num_30: 1,
          add_date: '2022-01-012022-01-012022-01-01',
          sales: {
            '2022-01-01': 111,
            '2022-01-02': 112,
            '2022-01-03': 113,
            '2022-01-04': 114,
            '2022-01-05': 115
          }
        },
        {
          unique_shop_code: 'uniqueShopCode',
          shop_id: 'abcd',
          shop_name: '测试店铺名字',
          shop_title: '测试店铺名测试店',
          shop_url: 'www.baidu.com',
          main_category: 'x',
          explosive_index: 9.26,
          explosive_date: '2022-01-01',
          all_item_num: 111111,
          ranking_item_num: 13231,
          sales_7: 123,
          num_7: 1,
          sales_14: 123,
          num_14: 1,
          sales_30: 123,
          num_30: 1,
          add_date: '2022-01-01',
          sales: {
            '2022-01-01': 111,
            '2022-01-02': 112,
            '2022-01-03': 113,
            '2022-01-04': 114,
            '2022-01-05': 115
          }
        }
      ]
    }
  }
})
// 店铺商品一栏
Mock.mock('/api/shop/get-shop-info', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {
      total_num: 1000, // 多少条数据
      cur_page: 1,
      shop_title: 'おいもや',
      list: [
        {
          unique_shop_code: 'uniqueShopCode',
          shop_id: 'abcd',
          shop_name: '测试店铺名字',
          shop_title: '测试店铺名测试店铺名字测试店铺名字测试店铺名字测试店铺名字测试店铺名字字',
          shop_url: 'www.baidu.com',
          main_category: 'x',
          explosive_index: 1.24,
          explosive_date: '2022-01-012022-01-012022-01-012022-01-01',
          all_item_num: 1111111111111111,
          ranking_item_num: 13231,
          sales_7: 123,
          num_7: 1,
          sales_14: 123,
          num_14: 1,
          sales_30: 123,
          num_30: 1,
          add_date: '2022-01-012022-01-012022-01-01',
          sales: {
            '2022-01-01': 111,
            '2022-01-02': 112,
            '2022-01-03': 113,
            '2022-01-04': 114,
            '2022-01-05': 115
          }
        },
        {
          unique_shop_code: 'uniqueShopCode',
          shop_id: 'abcd',
          shop_name: '测试店铺名字',
          shop_title: '测试店铺名测试店',
          shop_url: 'www.baidu.com',
          main_category: 'x',
          explosive_index: 9.26,
          explosive_date: '2022-01-01',
          all_item_num: 111111,
          ranking_item_num: 13231,
          sales_7: 123,
          num_7: 1,
          sales_14: 123,
          num_14: 1,
          sales_30: 123,
          num_30: 1,
          add_date: '2022-01-01',
          sales: {
            '2022-01-01': 111,
            '2022-01-02': 112,
            '2022-01-03': 113,
            '2022-01-04': 114,
            '2022-01-05': 115
          }
        }
      ]
    }
  }
})
Mock.mock('/api/shop/get-category', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {
      list: [
        {
          category_name: '百貨店・総合通販・ギフト',
          platform_cid_path: '1',
          leaf: true,
          children: [
            {
              category_name: '百貨店',
              platform_cid_path: '1>1',
              leaf: true
            },
            {
              category_name: '総合通販・ディスカウント',
              platform_cid_path: '1>2',
              leaf: true
            }
          ]
        },
        {
          category_name: '花・ガーデン・DIY',
          platform_cid_path: '2',
          leaf: true,
          children: [
            {
              category_name: 'ガーデニング・農業',
              platform_cid_path: '2>1',
              leaf: true
            },
            {
              category_name: 'エクステリア・ガーデンファニチャー',
              platform_cid_path: '2>2',
              leaf: true
            }
          ]
        }
      ]
    }
  }
})
