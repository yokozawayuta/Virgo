const Mock = require('mockjs')

// Mock.mock('/api/notification/get-channel', 'post', function () {
//   return {
//     code: 20000,
//     message: 'OK',
//     success: true,
//     data: {
//       email: [
//         {
//           need_send: 1,
//           address: 'aaa1@aa.aa',
//           index: 1
//         },
//         {
//           need_send: 0,
//           address: 'aaa2@bb.cc',
//           index: 2
//         },
//         {
//           need_send: 1,
//           address: 'aaa3@aa.aa',
//           index: 3
//         },
//         {
//           need_send: 0,
//           address: 'aaa4@bb.cc',
//           index: 4
//         },
//         {
//           need_send: 1,
//           address: 'aaa5@aa.aa',
//           index: 5
//         }
//       ]
//     }
//   }
// })

Mock.mock('/api/personal/information', 'post', function (options) {
  console.log(options)
  return {
    code: 20000,
    message: 'ok',
    success: true,
    data: {
      shopId: [
        'lv.zemin'
      ],
      shopName: [
        ''
      ],
      companyName: [
        '株式会社Nint'
      ],
      email: [
        'lv.zemin@nint.jp'
      ],
      item: [
        {
          name: '楽天業種分析(Professional版)',
          limit: '39本'
        },
        {
          name: '楽天業種分析(Enterprise版)',
          limit: '12本'
        },
        {
          name: '商品分析',
          limit: '50アイテム'
        }
      ],
      startDate: [
        '2022-11-14 12:19:48'
      ],
      endDate: [
        '2023-12-31 23:59:59'
      ]
    }
  }
})

// Mock.mock('/api/notification/set-channel', 'post', function (options) {
//   return {
//     code: 20000,
//     message: 'ok',
//     success: true,
//     data: {}
//   }
// })

// Mock.mock('/api/notification/get-log', 'post', function () {
//   return {
//     code: 20000,
//     message: 'OK',
//     success: true,
//     data: {
//       total_num: 2000,
//       cur_page: 1,
//       data: [
//         {
//           date: '2023-01-01',
//           summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-02',
//           summary: '',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-03',
//           summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-04',
//           summary: '',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-05',
//           summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-06',
//           summary: '',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-07',
//           summary: '商品名（20文字數以後省略）…檢測到異常、還有其他x件通知。',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         },
//         {
//           date: '2023-01-08',
//           summary: '',
//           detail: [
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             },
//             {
//               text: '商品名（20文字數以後省略）...現在的價格是x円.',
//               url: 'https://ec-test4.nint.jp/item/itemRankTrend/306273?catalogId=34081&itemCode=9000009984074&access_type=item&date=0'
//             }
//           ]
//         }
//       ]
//     }
//   }
// })
// // 获取下拉列表
// Mock.mock('/api/notification/catalog-dropdown', 'post', function () {
//   return {
//     code: 20000,
//     message: 'OK',
//     success: true,
//     data: {
//       list: [
//         {
//           key: 'catalog_0',
//           value: '追蹤中的商品全閲覧（100/100）',
//           child: [
//             {
//               key: 'catalog_0',
//               value: 'All'
//             },
//             {
//               key: 'type_price',
//               value: '價格追蹤中列表（50/100）'
//             },
//             {
//               key: 'type_title',
//               value: '改名追蹤中列表（50/100）'
//             },
//             {
//               key: 'type_notification',
//               value: '通知列表（0/100）'
//             }
//           ]
//         },
//         {
//           key: 'catalog_1111',
//           value: '商品文件夾1',
//           child: []
//         }
//       ]
//     }
//   }
// })
// // 获取商品列表
// Mock.mock('/api/notification/get-item-list', 'post', function () {
//   return {
//     code: 20000,
//     message: 'OK',
//     success: true,
//     data: {
//       total_num: 220, // 多少条数据
//       cur_page: 1,
//       notification_limit: 100,
//       notification_num: 10,
//       list: [
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title:
//             'sdfjkkkkkkkkkkkkkkkkkkkkkkkkkk时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶1时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶时间顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶顶',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         },
//         {
//           unique_item_code: '1#:bbb#:aaa',
//           iid: 123123, // 亚马逊key为 iid 值为 p_id
//           shop_id: 123, // 亚马逊传空
//           item_code: 'aaa', // 亚马逊为ASIN
//           title: 'asdasdsasd',
//           item_img: 'img.url',
//           item_url: 'https://item.rakuten.co.jp/bbb/aaa',
//           shop_name: 'bbb', // 亚马逊为空
//           shop_title: '店铺bbb', // 亚马逊为空
//           shop_url: 'https://item.rakuten.co.jp/bbb', // 亚马逊为空
//           price: 1231,
//           free_postage: '込/別',
//           inventory: '有/無',
//           point: '1倍',
//           last_7_sales_index: 123,
//           last_7_num: 1,
//           last_14_sales_index: 123,
//           last_14_num: 1,
//           last_30_sales_index: 123,
//           last_30_num: 1,
//           review_num: 13123,
//           review_rate: 4.3,
//           add_date: '2022-01-01',
//           status: {
//             folder: ['文件夹1', '文件夹2'],
//             notification: '1000元以下', // 未设置则是空字符串
//             price_track: 1,
//             title_track: 1
//           },
//           category: ['类目1', '类目2'],
//           shop_count: 11,
//           shop_fba_count: 11,
//           update_date: '2020-01-01'
//         }
//       ]
//     }
//   }
// })
// // 取消商品通知
// Mock.mock('/api/notification/cancel-item-notification', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {}
//   }
// })
// // 设置商品通知
// Mock.mock('/api/notification/set-item-notification', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {}
//   }
// })

// // 店铺页面首页
// Mock.mock('/api/shop/notice-list', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       total_num: 1000, // 多少条数据
//       cur_page: 1,
//       list: [
//         {
//           unique_shop_code: 'uniqueShopCode',
//           shop_id: 'abcd',
//           shop_name: '测试店铺名字',
//           shop_title: '测试店铺名测试店铺名字测试店铺名字测试店铺名字测试店铺名字测试店铺名字字',
//           shop_url: 'www.baidu.com',
//           main_category: 'x',
//           explosive_index: 1.24,
//           explosive_date: '2022-01-012022-01-012022-01-012022-01-01',
//           all_item_num: 1111111111111111,
//           ranking_item_num: 13231,
//           sales_7: 123,
//           num_7: 1,
//           sales_14: 123,
//           num_14: 1,
//           sales_30: 123,
//           num_30: 1,
//           add_date: '2022-01-012022-01-012022-01-01',
//           sales: {
//             '2022-01-01': 111,
//             '2022-01-02': 112,
//             '2022-01-03': 113,
//             '2022-01-04': 114,
//             '2022-01-05': 115
//           }
//         },
//         {
//           unique_shop_code: 'uniqueShopCode',
//           shop_id: 'abcd',
//           shop_name: '测试店铺名字',
//           shop_title: '测试店铺名测试店',
//           shop_url: 'www.baidu.com',
//           main_category: 'x',
//           explosive_index: 9.26,
//           explosive_date: '2022-01-01',
//           all_item_num: 111111,
//           ranking_item_num: 13231,
//           sales_7: 123,
//           num_7: 1,
//           sales_14: 123,
//           num_14: 1,
//           sales_30: 123,
//           num_30: 1,
//           add_date: '2022-01-01',
//           sales: {
//             '2022-01-01': 111,
//             '2022-01-02': 112,
//             '2022-01-03': 113,
//             '2022-01-04': 114,
//             '2022-01-05': 115
//           }
//         }
//       ]
//     }
//   }
// })
// // 店铺商品一栏
// Mock.mock('/api/shop/get-shop-info', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       total_num: 1000, // 多少条数据
//       cur_page: 1,
//       shop_title: 'おいもや',
//       list: [
//         {
//           unique_shop_code: 'uniqueShopCode',
//           shop_id: 'abcd',
//           shop_name: '测试店铺名字',
//           shop_title: '测试店铺名测试店铺名字测试店铺名字测试店铺名字测试店铺名字测试店铺名字字',
//           shop_url: 'www.baidu.com',
//           main_category: 'x',
//           explosive_index: 1.24,
//           explosive_date: '2022-01-012022-01-012022-01-012022-01-01',
//           all_item_num: 1111111111111111,
//           ranking_item_num: 13231,
//           sales_7: 123,
//           num_7: 1,
//           sales_14: 123,
//           num_14: 1,
//           sales_30: 123,
//           num_30: 1,
//           add_date: '2022-01-012022-01-012022-01-01',
//           sales: {
//             '2022-01-01': 111,
//             '2022-01-02': 112,
//             '2022-01-03': 113,
//             '2022-01-04': 114,
//             '2022-01-05': 115
//           }
//         },
//         {
//           unique_shop_code: 'uniqueShopCode',
//           shop_id: 'abcd',
//           shop_name: '测试店铺名字',
//           shop_title: '测试店铺名测试店',
//           shop_url: 'www.baidu.com',
//           main_category: 'x',
//           explosive_index: 9.26,
//           explosive_date: '2022-01-01',
//           all_item_num: 111111,
//           ranking_item_num: 13231,
//           sales_7: 123,
//           num_7: 1,
//           sales_14: 123,
//           num_14: 1,
//           sales_30: 123,
//           num_30: 1,
//           add_date: '2022-01-01',
//           sales: {
//             '2022-01-01': 111,
//             '2022-01-02': 112,
//             '2022-01-03': 113,
//             '2022-01-04': 114,
//             '2022-01-05': 115
//           }
//         }
//       ]
//     }
//   }
// })
// Mock.mock('/api/shop/get-category', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       list: [
//         {
//           category_name: '百貨店・総合通販・ギフト',
//           platform_cid_path: '1',
//           leaf: true,
//           children: [
//             {
//               category_name: '百貨店',
//               platform_cid_path: '1>1',
//               leaf: true
//             },
//             {
//               category_name: '総合通販・ディスカウント',
//               platform_cid_path: '1>2',
//               leaf: true
//             }
//           ]
//         },
//         {
//           category_name: '花・ガーデン・DIY',
//           platform_cid_path: '2',
//           leaf: true,
//           children: [
//             {
//               category_name: 'ガーデニング・農業',
//               platform_cid_path: '2>1',
//               leaf: true
//             },
//             {
//               category_name: 'エクステリア・ガーデンファニチャー',
//               platform_cid_path: '2>2',
//               leaf: true
//             }
//           ]
//         }
//       ]
//     }
//   }
// })

// /* 价格分布 */
// // 获取默认价格最大值
// Mock.mock('/api/stat/get-default-max-price', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       max_price: 1000// 价格最大默认值
//     }
//   }
// })
// // 获取价格带数据
// Mock.mock('/api/stat/get-price-differ-data', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       list: [
//         {
//           maker_name: 'xxxx1',
//           data: [
//             {
//               min_price: 1000,
//               max_price: 2000,
//               sales: 613431,
//               num: 4651
//             },
//             {
//               min_price: 2000,
//               max_price: 3000,
//               sales: 613431,
//               num: 4651
//             }
//           ]
//         },
//         {
//           maker_name: 'xxxx2',
//           data: [
//             {
//               min_price: 1000,
//               max_price: 2000,
//               sales: 613431,
//               num: 4651
//             },
//             {
//               min_price: 2000,
//               max_price: 3000,
//               sales: 613431,
//               num: 4651
//             }
//           ]
//         }
//       ]
//     }
//   }
// })
// // 获取趋势
// Mock.mock('/api/stat/get-trend-data', 'post', function () {
//   return {
//     success: true,
//     code: 20000,
//     message: '',
//     data: {
//       dates: ['2022-01-01', '2022-02-01', '2022-03-01'],
//       summary: {
//         condition_total: 100001, // 元/个
//         top_total: 3000000, // 元/个
//         top_share: 0.3161,
//         shop_num: 1000,
//         item_num: 1000, // 制品数 / 商品数
//         avg_price: 3016,
//         category_num: [ // 当页面有类目数量需求时会有这个字段
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxsjdsdgjKJGFJGJHJSHDGFJS接电话附近的广东福建的技术规范等级划分改善肌肤xx',
//             num: 123
//           }, {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxxx',
//             cidName: 'xxxx',
//             num: 123
//           },
//           {
//             cidPath: 'xxsjdsdgjKJGFJGJHJSHDGFJS接电话附近的广东福建的技术规范等级划分改善肌肤xx',
//             cidName: 'xxsjdsdgjKJGFJGJHJSHDGFJS接电话附近的广东福建的技术规范等级划分改善肌肤xx',
//             num: 123
//           }
//         ]
//       },
//       list: [
//         {
//           index: 1,
//           info: {
//             // 情势
//             cid_path: '1#0@1#1@',
//             maker_title: 'maker1',
//             price_start: 0,
//             price_end: 20000,
//             age: 1,
//             tag_id: 10000,
//             gender: 1,
//             // 人气店铺
//             shop_title: 'dianpu111',
//             unique_shop_code: '1@aaaa',
//             shop_url: 'aaaa.aa.aa',
//             shop_noticed: 0 / 1,
//             region: 'XX县XX市',
//             // 人气商品
//             unique_item_code: '1@aad@asda',
//             item_title: '商品名',
//             item_img: 'pic.rak.co/aaa',
//             item_url: 'aaaa',

//             shop_noticeable: 0 / 1, // 大店铺可关注
//             item_noticed: 0 / 1,
//             first_log_month: '2022-01',
//             jan: '',
//             asin: '',
//             brand_name: ''
//             // jan /asin
//           },
//           trend: [
//             {
//               date: '2022-01-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9630,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-02-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         }
//       ],
//       total_data: {
//         // avg
//         avg: {
//           index: 0,
//           title: 'avg',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-02',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-03',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         },
//         // top累计 top20maker top_item_sum
//         top_sum: {
//           index: 201,
//           title: 'top200累计',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         },
//         other_sum: {
//           index: 201,
//           title: '其他',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         },
//         condition_sum: {
//           index: 201,
//           title: '条件累计',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }, {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         }, // 条件累计 category age gender price_segment
//         category_sum: {
//           index: 203,
//           title: '类目累计',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         }, // 类目累计 category top20maker age gender price_segment
//         category_sum_cut: {
//           index: 201,
//           title: '类目累计(重复CUT)',
//           trend: [
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             },
//             {
//               date: '2022-03-01',
//               sales: 317000, // 元
//               num: 200,
//               sales_dod: 1.1657,
//               num_dod: 1.2345,
//               sales_yoy: 0.9314,
//               num_yoy: 0.9632,
//               sales_share: 0.9,
//               num_share: 0.9,
//               price: 13333
//             }
//           ],
//           total: {
//             date: '2022-01-01',
//             sales: 317000, // 元
//             num: 200,
//             sales_dod: 1.1657,
//             num_dod: 1.2345,
//             sales_yoy: 0.9314,
//             num_yoy: 0.9630,
//             sales_share: 0.9,
//             num_share: 0.9,
//             price: 13333
//           }
//         } // 类目累计(cut) category top20maker age gender price_segment
//         // （key = top_item_sum,index = 301,title = 人気商品(TOP300)累計）
//         // （key = condition_sum,index = 302,title = 指定条件累計）
//         // （key = category_sum,index = 303,title = ジャンル累計）
//         // （key = category_sum_cut,index = 304,title = ジャンル累計(重複CUT)）
//       }
//     }
//   }
// })
// // 获取趋势
// Mock.mock('/api/stat/get-scale-data', 'post', function () {
//   return {
//     success: true,
//     code: 20000,
//     message: '',
//     data: {
//       summary: {
//         condition_total: 100001, // 元/个
//         top_total: 3000000, // 元/个
//         top_share: 0.3161,
//         shop_num: 1000,
//         item_num: 1000, // 制品数 / 商品数
//         avg_price: 3016
//       },
//       list: [
//         {
//           index: 1,
//           title: '类目1',
//           info: {
//             // 规模
//             cid_path: '1#0@1#1@',
//             maker_title: 'maker1',
//             price_start: 0,
//             price_end: 20000,
//             age: 1,
//             tag_id: 10000,
//             gender: 1,
//             // 人气店铺
//             shop_title: 'dianpu111',
//             unique_shop_code: '1@aaaa',
//             shop_url: 'aaaa.aa.aa',
//             shop_noticed: 1,
//             region: 'XX县XX市',
//             // 人气商品
//             unique_item_code: '1@aad@asda',
//             item_title: '商品名',
//             item_img: 'pic.rak.co/aaa',
//             item_url: 'aaaa',
//             shop_noticeable: 1, // 大店铺可关注
//             item_noticed: 1,
//             jan: '',
//             asin: '',
//             brand_name: '',
//             review_num: 14566,
//             review_rate: 4.56,
//             price: 45611
//           },
//           sales: 1700000, // 元
//           num: 1200,
//           sales_share: 0.1936,
//           num_share: 0.0361,
//           sales_dod: 1.5634,
//           sales_yoy: 1.5634,
//           num_dod: 1.5634,
//           num_yoy: 1.5634
//         }
//       ],
//       total_data: {
//         top_sum: {
//           index: 201,
//           title: 'top200累计',
//           sales: 1700000, // 元
//           num: 1200
//         },
//         other_sum: {},
//         condition_sum: {},
//         category_sum: {},
//         category_sum_cut: {}
//       }
//     }
//   }
// })
// // 搜索maker
// Mock.mock('/api/stat/search-maker', 'post', function () {
//   return {
//     code: 20000,
//     message: '',
//     success: true,
//     data: {
//       list: [
//         {
//           maker_cd: 1,
//           maker_nm: 'maker1',
//           maker_url: 'xxxxx'
//         },
//         {
//           maker_cd: 2,
//           maker_nm: 'maker2',
//           maker_url: 'xxxxx'
//         },
//         {
//           maker_cd: 3,
//           maker_nm: 'maker3',
//           maker_url: 'xxxxx'
//         },
//         {
//           maker_cd: 4,
//           maker_nm: 'maker4',
//           maker_url: 'xxxxx'
//         }
//       ]
//     }
//   }
// })
// // 修正依赖
// Mock.mock('/api/stat/save-ec-report-item', 'post', function () {
//   return {
//     code: 20000,R
//     message: '',
//     success: true,
//     data: {}
//   }
// })
Mock.mock('/api/shop/get-item-list-track', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {
      count: 100,
      item_infos: [
        {
          item_title: 'xxxxx',
          item_image: 'xxxxx',
          item_url: 'xxxxx',
          unique_item_code: 'xxxxx',
          asin: 'xxxxx',
          category: [
            { cid_path: 'cid_name' },
            { cid_path: 'cid_name' },
            { cid_path: 'cid_name' }
          ],
          shop_title: 'xxxx',
          shop_url: 'xxxx',
          price: 12345,
          point: 1,
          lv0rank: 12,
          lv1rank: 1,
          lv2rank: 2,
          lv3rank: 3,
          sales_total: 123456, // (元单位)
          num_total: 111,
          free_postage: 0,
          sold_out: 0 / 1,
          is_ads: 0 / 1,
          last_7_sales: 1234, // (元单位)
          last_7_num: 123,
          review_num: 123,
          review_rate: 4.31,
          fba_count: 'xxx',
          shop_fba_count: 'xxx',
          has_notice_price: 0 / 1,
          has_notice_title: 0 / 1
        }
      ]
    }
  }
})
// 修正依赖
Mock.mock('/api/stat/save-ec-report-item', 'post', function () {
  return {
    code: 20000,
    message: '',
    success: true,
    data: {}
  }
})
Mock.mock('/api/item/list-folder', 'post', function () {
  return {
    success: true,
    code: 20000,
    data: [
      {
        id: 10001,
        name: 'Folder1',
        item_num: 1
      },
      {
        id: 10002,
        name: 'Folder2',
        item_num: 2
      },
      {
        id: 10003,
        name: 'Folder3',
        item_num: 3
      },
      {
        id: 10004,
        name: 'Folder4',
        item_num: 4
      },
      {
        id: 10005,
        name: 'Folder5',
        item_num: 5
      },
      {
        id: 10006,
        name: 'Folder6',
        item_num: 6
      },
      {
        id: 10007,
        name: 'Folder7',
        item_num: 7
      },
      {
        id: 10008,
        name: 'Folder8',
        item_num: 8
      },
      {
        id: 10009,
        name: 'Folder9',
        item_num: 9
      },
      {
        id: 10010,
        name: 'Folder10',
        item_num: 10
      },
      {
        id: 10011,
        name: 'Folder11',
        item_num: 11
      },
      {
        id: 10012,
        name: 'Folder12',
        item_num: 12
      },
      {
        id: 10013,
        name: 'Folder13',
        item_num: 13
      },
      {
        id: 10014,
        name: 'Folder14',
        item_num: 14
      },
      {
        id: 10015,
        name: 'Folder15',
        item_num: 15
      },
      {
        id: 10016,
        name: 'Folder16',
        item_num: 16
      },
      {
        id: 10017,
        name: 'Folder17',
        item_num: 17
      },
      {
        id: 10018,
        name: 'Folder18',
        item_num: 18
      },
      {
        id: 10019,
        name: 'Folder19',
        item_num: 19
      },
      {
        id: 10020,
        name: 'Folder20',
        item_num: 20
      },
      {
        id: 10021,
        name: 'Folder21',
        item_num: 21
      }
    ],
    message: '',
    sql: []
  }
})
// This is Redesign API....
// Mock.mock('/api/item-folder/list-folder', 'post', function () {
//   // see https://km.nint.jp/web/#/5/240047
//   // param{ need_info: true }
//   // (add) average: 1234 (平均価格)
//   // (add) last7days: 2500（最近7天）
//   // (add) last14days: 5000（最近14天）
//   // (add) last30days: 9999（最近30天）
//   // (add) total_num: 21（合計）
//   return {
//     code: 20000,
//     is_success: true,
//     total_num: 21,
//     data: {
//       folder: [
//         {
//           id: 123,
//           name: 'Folder1',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder2',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder3',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder4',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder5',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder6',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder7',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder8',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder9',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder10',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder11',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder12',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder13',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder14',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder15',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder16',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder17',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder18',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder19',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder20',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         },
//         {
//           id: 123,
//           name: 'Folder21',
//           info: {
//             img: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
//             item_num: 12,
//             shop_num: 12,
//             during: '2019/01/01~2020/12/31',
//             sales: 350000,
//             num: 35,
//             average: 1234,
//             last7days: 2500,
//             last14days: 5000,
//             last30days: 9999
//           }
//         }
//       ]
//     },
//     msg: ''
//   }
// })
Mock.mock('/api/item/get-catalog-list', 'post', function () {
  return {
    code: 20000,
    data: {
      total_num: 21,
      cur_page: 1,
      notice_item_count: 888,
      notice_item_limit: 999,
      list: [
        {
          idx: 1,
          catalog_id: 1,
          catelog_title: 'Folder1',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 1,
          shop_count: 1,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 2,
          catalog_id: 2,
          catelog_title: 'Folder2',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 2,
          shop_count: 2,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 3,
          catalog_id: 3,
          catelog_title: 'Folder3',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 3,
          shop_count: 3,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 4,
          catalog_id: 4,
          catelog_title: 'Folder4',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 4,
          shop_count: 4,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 5,
          catalog_id: 5,
          catelog_title: 'Folder5',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 5,
          shop_count: 5,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 6,
          catalog_id: 6,
          catelog_title: 'Folder6',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 6,
          shop_count: 6,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 7,
          catalog_id: 7,
          catelog_title: 'Folder7',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 7,
          shop_count: 7,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 8,
          catalog_id: 8,
          catelog_title: 'Folder8',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 8,
          shop_count: 8,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 9,
          catalog_id: 9,
          catelog_title: 'Folder9',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 9,
          shop_count: 9,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 10,
          catalog_id: 10,
          catelog_title: 'Folder10',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 10,
          shop_count: 10,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 11,
          catalog_id: 11,
          catelog_title: 'Folder11',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 11,
          shop_count: 11,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 12,
          catalog_id: 12,
          catelog_title: 'Folder12',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 12,
          shop_count: 12,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 13,
          catalog_id: 13,
          catelog_title: 'Folder13',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 13,
          shop_count: 13,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 1,
          catalog_id: 14,
          catelog_title: 'Folder14',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 14,
          shop_count: 14,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 15,
          catalog_id: 15,
          catelog_title: 'Folder15',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 15,
          shop_count: 15,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 16,
          catalog_id: 16,
          catelog_title: 'Folder16',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 16,
          shop_count: 16,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 17,
          catalog_id: 17,
          catelog_title: 'Folder17',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 17,
          shop_count: 17,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 18,
          catalog_id: 18,
          catelog_title: 'Folder18',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 18,
          shop_count: 18,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 19,
          catalog_id: 19,
          catelog_title: 'Folder19',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 19,
          shop_count: 19,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 20,
          catalog_id: 20,
          catelog_title: 'Folder20',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 20,
          shop_count: 20,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        },
        {
          idx: 21,
          catalog_id: 21,
          catelog_title: 'Folder21',
          item_image: 'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60',
          item_count: 21,
          shop_count: 21,
          avg_price: 1000,
          last_7_sales: 2500,
          last_7_num: 10,
          last_14_sales: 5000,
          last_14_num: 20,
          last_30_sales: 9999,
          last_30_num: 40
        }
      ]
    }
  }
})
