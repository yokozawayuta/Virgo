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
          <p>
            {{ result.info.market }}モール推定売上トップ3の第3階層を表示します。
          </p>
          <br />
          <p>
            なお、ショップ名、商品名をクリックいただけると、ショップ分析、商品分析へ遷移します。
          </p>
          <br />
          <div
            class="analytics-content"
            v-for="item in result.list"
            :key="item.competition_item.unique_item_code"
          >
            <p>{{ result.info.market }}</p>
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
            <p v-if="item.competition_shop.length > 0">
              ・最も近い上位ショップは
              <span
                v-for="shop in item.competition_shop"
                :key="shop.platform_shop_code"
              >
                、{{ shop.cur_rank }}位の
                <el-link type="primary" @click="pushShopPage(shop.shop_title)">
                  {{ shop.shop_title }}
                </el-link>
              </span>
              となりました
            </p>
            <p>
              ・当該ジャンルで{{
                item.competition_item.shop_title
              }}を除く上位売上商品は
              <el-link
                type="primary"
                @click="
                  pushItemPage(
                    item.competition_item.item_title,
                    item.category_path_title
                  )
                "
              >
                {{ item.competition_item.item_title }}
              </el-link>
              となりました
            </p>
          </div>
        </div>
      </el-scrollbar>
    </el-card>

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
        <p v-if="dialogType === 'item'">
          {{ result.info.company_title }}様は商品分析を契約していません
        </p>
        <p v-else-if="dialogType === 'shop'">
          {{ result.info.company_title }}様はショップ分析を契約していません
        </p>
        <br />
        <p v-if="dialogType === 'item'">
          商品の詳細を確認するには、商品分析のご契約が必要です。
        </p>
        <p v-else-if="dialogType === 'shop'">
          ショップの詳細を確認するにはショップ分析のご契約が必要です。
        </p>
        <br />
        <p>
          契約内容のご確認・ご相談は
          <el-link
            type="primary"
            target="_blank"
            href="https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/viewform"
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
import { onMounted, reactive, ref } from 'vue'

import { collect } from 'src/api/collect'
import { NDialog } from 'src/components'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

const props = defineProps(['isMain', 'data'])

const state = reactive({
  ...props
})

const getAllAuthPro = (auth) => {
  return store.getters['example/getAllAuthPro'](auth)
}
const isStatTrendValid =
  (getAllAuthPro('StatSimpleController') &&
    !getAllAuthPro('StatSimpleInvisible')) ||
  (getAllAuthPro('StatSimpleController') &&
    !getAllAuthPro('YahooStatSimpleInvisible'))

const isRakutenShopValid =
  getAllAuthPro('ShopController') && !getAllAuthPro('ShopInvisible')

const isRakutenItemValid =
  getAllAuthPro('ItemController') && !getAllAuthPro('ItemInvisible')

const isYahooShopValid =
  getAllAuthPro('ShopController') && !getAllAuthPro('YahooShopInvisible')

const isYahooItemValid =
  getAllAuthPro('ItemController') && !getAllAuthPro('YahooItemInvisible')

const pushItemPage = (itemTitle, categoryPathTitle) => {
  const encodeItemTitle = encodeURIComponent(itemTitle)
  const categoryLength = Object.keys(categoryPathTitle).length
  const encodeCategory = encodeURIComponent(
    Object.keys(categoryPathTitle)[categoryLength - 1]
  )
  if (result.info.market === 'rakuten') {
    if (isRakutenItemValid && isStatTrendValid) {
      const params = {
        Cpage: 'rakuten',
        item_keyword_like: encodeItemTitle,
        cid_path: encodeCategory
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'searchItem'
      })
      window.open(routeData.href, '_blank')
    } else {
      const params = {
        source: 'dashboard',
        destination: 'google',
        report_id: result.report_id,
        opt: 'item'
      }
      collect(params)
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  } else if (result.info.market === 'yahoo') {
    if (isYahooItemValid && isStatTrendValid) {
      const params = {
        Cpage: 'yahoo',
        item_keyword_like: encodeItemTitle,
        cid_path: encodeCategory
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'searchItem'
      })
      window.open(routeData.href, '_blank')
    } else {
      const params = {
        source: 'dashboard',
        destination: 'google',
        report_id: result.report_id,
        opt: 'item'
      }
      collect(params)
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  }
}

const pushShopPage = (shopName) => {
  const encodeShopTitle = encodeURIComponent(shopName)
  if (result.info.market === 'rakuten') {
    if (isRakutenShopValid && isStatTrendValid) {
      const params = {
        Cpage: 'rakuten',
        shop_keyword_like: encodeShopTitle
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'shopSearch'
      })
      window.open(routeData.href, '_blank')
    } else {
      const params = {
        source: 'dashboard',
        destination: 'google',
        report_id: result.report_id,
        opt: 'shop'
      }
      collect(params)
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  } else if (result.info.market === 'yahoo') {
    if (isYahooShopValid && isStatTrendValid) {
      const params = {
        Cpage: 'yahoo',
        shop_keyword_like: encodeShopTitle
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'shopSearch'
      })
      window.open(routeData.href, '_blank')
    } else {
      const params = {
        source: 'dashboard',
        destination: 'google',
        report_id: result.report_id,
        opt: 'shop'
      }
      collect(params)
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
  ],
  report_id: 0
})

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

onMounted(() => {
  if (state.isMain) {
    if (state.data?.info) {
      result.info = state.data.info
      result.list = state.data.list
      result.report_id = state.data.report_id
    }
  }
})
</script>

<style scoped>
.el-card {
  background-color: #f2f3f5;
  margin: 10px;
  width: 98%;
}

.box-card {
  height: 100%;
  width: 98%;
}
</style>
