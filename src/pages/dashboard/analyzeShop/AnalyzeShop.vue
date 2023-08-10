<template>
  <div class="chart-table">
    <el-card class="box-card">
      <el-scrollbar height="450px">
        <div>
          <p>
            {{ result.info.company_title }}様の運営する{{
              result.info.shop_title
            }}は、{{ result.info.target_month }}において以下の結果となりました。
          </p>
          <p>各モールともに推定売上トップ3の第3階層を表示します。</p>
          <br />
          <p>
            なお、ショップ名、商品名、金額をクリックいただけると、ショップ分析、商品分析、成長機会分析へ遷移します。
          </p>
          <br />
          <div
            class="analytics-content"
            v-for="item in result.list"
            :key="item.competition_item.unique_item_code"
          >
            <p>{{ market }}</p>
            <p>
              <span
                v-for="(value, key, index) in item.category_path_title"
                :key="key"
              >
                <span v-if="index !== 0">></span>
                {{ value }}
              </span>
            </p>
            <p>
              {{
                changeRankingText(item.cur_rank, item.pre_rank, item.rank_diff)
              }}
            </p>
            <p>
              ・最も近い上位ショップは
              <span
                v-for="shop in item.competition_shop"
                :key="shop.platform_shop_code"
              >
                {{ shop.cur_rank }}位の
                <el-link
                  type="primary"
                  @click="pushShopPage(state.topShop.shopTitle)"
                >
                  {{ shop.shop_title }}
                </el-link>
              </span>
              となりました
            </p>
            <p>
              ・当該ジャンルで{{
                item.competition_item.shop_title
              }}を除く上位売上商品は
              <el-link type="primary" @click="pushItemPage">
                {{ item.competition_item.item_title }}
              </el-link>
              となりました
            </p>
          </div>
        </div>
      </el-scrollbar>
    </el-card>
    <div class="dashboard-pagination" v-if="isMain">
      <el-button @click="openData">{{ openButtonText }}</el-button>
    </div>

    <NDialog
      v-model="isShowDialog"
      style="width: 360px"
      :show-close="true"
      top="30vh"
      :append-to-body="true"
      class="report-ndialog"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
    >
      <div>
        <p v-if="(dialogType = item)">
          {{ state.myShopTitle }}様は商品分析を契約していません
        </p>
        <p v-else-if="(dialogType = shop)">
          {{ state.myShopTitle }}様はショップ分析を契約していません
        </p>
        <br />
        <p v-if="(dialogType = item)">
          {{
            state.itemTitle
          }}の詳細を確認するには、商品分析のご契約が必要です。
        </p>
        <p v-else-if="(dialogType = shop)">
          {{
            dialogShopName
          }}の詳細を確認するにはショップ分析のご契約が必要です。
        </p>
        <br />
        <p>
          契約内容のご確認・ご相談は
          <el-link
            type="primary"
            href="https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/"
          >
            こちら
          </el-link>
          までお気軽にお問い合わせください。
        </p>
      </div>
    </NDialog>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { NDialog } from 'src/components'
import shop from 'src/i18n/ja/shop'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

const props = defineProps(['isMain'])

const state = reactive({
  ...props
})
console.log(state)
const route = useRoute()
const market = ref(route.query.Cpage || 'rakuten')
if (!['rakuten', 'yahoo', 'amazon'].includes(market.value)) {
  router.push({ name: '404' })
}

const getAllAuthPro = (auth) => {
  return store.getters['example/getAllAuthPro'](auth)
}
const isStatTrendValid =
  getAllAuthPro('StatSimpleController') && !getAllAuthPro('StatSimpleInvisible')
console.log('業種分析: ', isStatTrendValid)
const isRakutenShopValid =
  getAllAuthPro('ShopController') && !getAllAuthPro('ShopInvisible')

const isRakutenItemValid =
  getAllAuthPro('ItemController') && !getAllAuthPro('ItemInvisible')

const isYahooShopValid =
  getAllAuthPro('YahooShopController') && !getAllAuthPro('YahooShopInvisible')

console.log('Yahooショップ分析: ', isYahooShopValid)
const isYahooItemValid =
  getAllAuthPro('YahooItemController') && !getAllAuthPro('YahooItemInvisible')

console.log('Yahoo商品分析: ', isYahooItemValid)

const pushItemPage = () => {
  if (market.value === 'rakuten') {
    if (!isRakutenItemValid) {
      console.log('商品ページに移動')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  } else if (market.value === 'yahoo') {
    if (isYahooItemValid) {
      console.log('商品ページに移動')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  }
}

const pushShopPage = (shopName) => {
  if (market.value === 'rakuten') {
    if (!isRakutenShopValid) {
      console.log('ショップページに移動')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  } else if (market.value === 'yahoo') {
    if (isYahooShopValid) {
      console.log('ショップページに移動')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  }
}

// ダイアログを表示するためのもの
const isShowDialog = ref(false)
// shop or item
const dialogType = ref('shop')
// dialogShopName
const dialogShopName = ref('')

const isOpenAll = ref(false)
const openButtonText = ref('全て開く')

const result = reactive({
  info: {
    market: '',
    platform_shop_code: '',
    shop_title: 'ショップ',
    company_title: '会社',
    target_month: '2023-07'
  },
  list: [
    {
      category_path_title: {
        '1#0@1#100227@': 'lv1name',
        '1#0@1#100227@1#100228@': 'lv2name',
        '1#0@1#100227@1#100228@1#100229@': 'lv3name'
      },
      cur_rank: 101,
      pre_rank: 121,
      rank_diff: 20,
      competition_shop: [
        {
          platform_shop_code: '1#:@rakuten25',
          shop_title: '競合ショップA',
          cur_rank: 98
        },
        {
          platform_shop_code: '1#:@rakuten26',
          shop_title: '競合ショップB',
          cur_rank: 99
        },
        {
          platform_shop_code: '1#:@rakuten27',
          shop_title: '競合ショップC',
          cur_rank: 100
        }
      ],
      competition_item: {
        unique_item_code: '1#:@rakuten25#:@aaaaaaa',
        item_title: '競合アイテム',
        item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
      }
    }
  ]
})

const singleListData = [
  {
    category_path_title: {
      '1#0@1#100227@': 'lv1name',
      '1#0@1#100227@1#100228@': 'lv2name',
      '1#0@1#100227@1#100228@1#100229@': 'lv3name'
    },
    cur_rank: 101,
    pre_rank: 121,
    rank_diff: 20,
    competition_shop: [
      {
        platform_shop_code: '1#:@rakuten25',
        shop_title: '競合ショップA',
        cur_rank: 98
      },
      {
        platform_shop_code: '1#:@rakuten26',
        shop_title: '競合ショップB',
        cur_rank: 99
      },
      {
        platform_shop_code: '1#:@rakuten27',
        shop_title: '競合ショップC',
        cur_rank: 100
      }
    ],
    competition_item: {
      unique_item_code: '1#:@rakuten2aaaaa',
      item_title: '競合アイテム',
      item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
    }
  }
]

const allListData = [
  {
    category_path_title: {
      '1#0@1#100227@': 'lv1name',
      '1#0@1#100227@1#100228@': 'lv2name',
      '1#0@1#100227@1#100228@1#100229@': 'lv3name'
    },
    cur_rank: 101,
    pre_rank: 121,
    rank_diff: 20,
    competition_shop: [
      {
        platform_shop_code: '1#:@rakuten25',
        shop_title: '競合ショップA',
        cur_rank: 98
      },
      {
        platform_shop_code: '1#:@rakuten26',
        shop_title: '競合ショップB',
        cur_rank: 99
      },
      {
        platform_shop_code: '1#:@rakuten27',
        shop_title: '競合ショップC',
        cur_rank: 100
      }
    ],
    competition_item: {
      unique_item_code: '1#:@rakuten2aaaaa',
      item_title: '競合アイテム',
      item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
    }
  },
  {
    category_path_title: {
      '1#0@1#100227@': 'lv1name',
      '1#0@1#100227@1#100228@': 'lv2name',
      '1#0@1#100227@1#100228@1#100229@': 'lv3name'
    },
    cur_rank: 101,
    pre_rank: 121,
    rank_diff: 20,
    competition_shop: [
      {
        platform_shop_code: '1#:@rakuten25',
        shop_title: '競合ショップA',
        cur_rank: 98
      },
      {
        platform_shop_code: '1#:@rakuten26',
        shop_title: '競合ショップB',
        cur_rank: 99
      },
      {
        platform_shop_code: '1#:@rakuten27',
        shop_title: '競合ショップC',
        cur_rank: 100
      }
    ],
    competition_item: {
      unique_item_code: '1#:@rakuten25aaa',
      item_title: '競合アイテム',
      item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
    }
  },
  {
    category_path_title: {
      '1#0@1#100227@': 'lv1name',
      '1#0@1#100227@1#100228@': 'lv2name',
      '1#0@1#100227@1#100228@1#100229@': 'lv3name'
    },
    cur_rank: 101,
    pre_rank: 121,
    rank_diff: 20,
    competition_shop: [
      {
        platform_shop_code: '1#:@rakuten25',
        shop_title: '競合ショップA',
        cur_rank: 98
      },
      {
        platform_shop_code: '1#:@rakuten26',
        shop_title: '競合ショップB',
        cur_rank: 99
      },
      {
        platform_shop_code: '1#:@rakuten27',
        shop_title: '競合ショップC',
        cur_rank: 100
      }
    ],
    competition_item: {
      unique_item_code: '1#:@rakuten25#:@aaaa',
      item_title: '競合アイテム',
      item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
    }
  }
]

const openData = () => {
  // result.list.concat(allListData)
  if (isOpenAll.value === true) {
    result.list = singleListData
    openButtonText.value = '全て開く'
  } else {
    result.list = allListData
    openButtonText.value = '閉じる'
  }
  isOpenAll.value = !isOpenAll.value
}

const changeRankingText = (curRank, preRank, diff) => {
  let rankText = ''
  if (
    (preRank === 0 || preRank === undefined) &&
    (curRank === 0 || curRank === undefined)
  ) {
    rankText = 'ショップランキングが圏外から圏外と0ランクSTAYしました。'
  } else if (preRank === 0 || preRank === undefined) {
    rankText = `ショップランキングが圏外から${curRank}位になりました。おめでとうございます。`
  } else if (curRank === 0 || curRank === undefined) {
    rankText = `ショップランキングが${preRank}位から圏外になりました。`
  } else {
    let changeRank = 'STAY'
    if (preRank > curRank) {
      changeRank = 'UP'
    } else if (preRank < curRank) {
      changeRank = 'DOWN'
    }
    rankText = `ショップランキングが${preRank}位から${curRank}位と${diff}ランク${changeRank}しました。`
  }
  return rankText
}
</script>

<style scoped>
.el-card {
  background-color: #f2f3f5;
  margin: 10px;
  width: 98%;
}

.box-card {
  width: 98%;
}
</style>
