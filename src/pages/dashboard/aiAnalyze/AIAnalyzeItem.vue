<template>
  <div class="chart-table">
    <div v-if="state.isCreating">
      <AIAnalyzeEmpty />
    </div>
    <div v-else class="chart-table-content">
      <div class="table-content" ref="cartTable">
        <el-row>
          <el-col :span="12">
            <el-card class="box-card" :style="{ height: cardHeight + 'px' }">
              <el-scrollbar :height="scrollHeight" :always="true">
                <div>
                  <p v-html="showingText"></p>
                </div>
              </el-scrollbar>
            </el-card>
          </el-col>
          <el-col :span="12">
            <div
              :style="{
                height: chartHeight + 'px;'
              }"
            >
              <el-scrollbar :height="chartScrollHeight" :always="true">
                <el-card class="box-card">
                  <NewRankOrHotItemChart
                    :data="hotItemData()"
                    :emptyReport="hotItemData()"
                    :reportType="5"
                  />
                  <!-- {{ hotItemData() }} -->
                </el-card>
                <el-card class="box-card">
                  <NewRankOrHotItemChart
                    :data="hotItemData()"
                    :emptyReport="emptyReport"
                    reportType="6"
                  />
                </el-card>
              </el-scrollbar>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, onMounted, reactive, ref } from 'vue'

import dayjs from 'dayjs'

import NewRankOrHotItemChart from '../newRankOrHotItem/NewRankOrHotItemChart.vue'
import AIAnalyzeEmpty from './AIAnalyzeEmpty.vue'
const props = defineProps(['isMain'])

const state = reactive({
  ...props
})

const isCreating = ref(true)
// const isOpenAll = ref(false)
// const openButtonText = ref('全て開く')

// const openData = () => {
//   // result.list.concat(allListData)
//   if (isOpenAll.value === true) {
//     showingText.value = initText.value
//     openButtonText.value = '全て開く'
//   } else {
//     showingText.value = resultText.value
//     openButtonText.value = '閉じる'
//   }
//   isOpenAll.value = !isOpenAll.value
//   showingText.value = showingText.value.replace(/\r?\n/g, '<br>')
// }

// 初期表示用のテキスト
const initText = ref(`
ECコンサルタントとして、該当のショップの売上向上のための商品に関する施策について、以下の4点のアドバイスを提案します。

1. 商品名の魅力的な表現と特徴の強調：
ヒット商品の中には、商品名に特徴や効果が具体的に表現されているものがあります。他の商品にも同様のアプローチを取り入れ、商品名を魅力的なものに変更しましょう。また、商品の特徴や効果を強調するために、キャッチコピーを活用して商品ページや広告に掲載しましょう。

2. カスタマーレビューの活用：
ヒット商品の多くは、多数のカスタマーレビューを集めています。これは消費者の信頼を高めるために重要です。積極的にカスタマーレビューを集めるために、購入後のフォローアップメールやSNSでレビューの投稿を促すなどの施策を実施しましょう。また、商品ページにおすすめのレビューを掲載することで、消費者の購買意欲を高めることができます。

3. プロモーション・セールの活用：
ヒット商品の売上を伸ばすためには、プロモーションやセールの活用が有効です。特に価格帯の高い商品に対して、期間限定の割引や特典を提供することで、消費者の購買意欲を刺激しましょう。また、特定の商品をセット販売することで、購買額を増やすことも考えてみてください。

4. 新商品の開発・取り扱い拡大：
ヒット商品の分析から、特定のジャンルや商品名が人気であることが分かりました。このトレンドを踏まえて、新商品の開発や既存商品の取り扱い拡大を検討してください。消費者の需要に合わせた商品を提供することで、売上を伸ばすことができます。

以上のアドバイスを参考に、該当のショップの売上向上に向けた施策を展開してください。
`)
// APIで取得したテキスト
const resultText = ref(`
ECコンサルタントとして、該当のショップの売上向上のための商品に関する施策について、以下の4点のアドバイスを提案します。

1. 商品名の魅力的な表現と特徴の強調：
ヒット商品の中には、商品名に特徴や効果が具体的に表現されているものがあります。他の商品にも同様のアプローチを取り入れ、商品名を魅力的なものに変更しましょう。また、商品の特徴や効果を強調するために、キャッチコピーを活用して商品ページや広告に掲載しましょう。

2. カスタマーレビューの活用：
ヒット商品の多くは、多数のカスタマーレビューを集めています。これは消費者の信頼を高めるために重要です。積極的にカスタマーレビューを集めるために、購入後のフォローアップメールやSNSでレビューの投稿を促すなどの施策を実施しましょう。また、商品ページにおすすめのレビューを掲載することで、消費者の購買意欲を高めることができます。

3. プロモーション・セールの活用：
ヒット商品の売上を伸ばすためには、プロモーションやセールの活用が有効です。特に価格帯の高い商品に対して、期間限定の割引や特典を提供することで、消費者の購買意欲を刺激しましょう。また、特定の商品をセット販売することで、購買額を増やすことも考えてみてください。

4. 新商品の開発・取り扱い拡大：
ヒット商品の分析から、特定のジャンルや商品名が人気であることが分かりました。このトレンドを踏まえて、新商品の開発や既存商品の取り扱い拡大を検討してください。消費者の需要に合わせた商品を提供することで、売上を伸ばすことができます。

以上のアドバイスを参考に、該当のショップの売上向上に向けた施策を展開してください。

1. 新ランク入り商品のジャンルの特徴：
- 生活家電が最も多く、洗濯機や洗濯乾燥機が主要な商品としてランク入りしています。
- 住宅設備家電も一定の割合でランク入りしており、特に給湯器が注目されています。

2. 新ランク入り商品の商品名の特徴：
- ブランド名やメーカー名が商品名に含まれることが多く、信頼性や品質に重きが置かれています。
- 商品名には商品の特徴や機能が記載されており、消費者に直感的に商品の魅力を伝えています。

3. 新ランク入り商品の価格帯の特徴：
- 価格帯は非常に幅広く、10,000円台から数十万円まで様々です。
- 一部の高価格帯の商品がランク入りしており、高品質や高機能を求める消費者が存在していることが分かります。

1. ヒット商品のジャンルの特徴：
最近のヒット商品は、主にシェーバー・バリカン、脱毛器、マッサージ機器、ドライヤー・ヘアアイロン、キッチン家電用アクセサリー・部品、扇風機・サーキュレーター、掃除機・クリーナー、美容・健康家電用アクセサリー・部品、エアコン、洗濯機のジャンルが多いです。

2. ヒット商品の商品名の特徴：
最近のヒット商品の商品名は、ブランド名や特徴を強調したものが多く、キャッチーで覚えやすいものが多いです。また、商品の特徴や効果を具体的に表現しているものもあります。

3. ヒット商品の価格帯の特徴：
最近のヒット商品の価格帯は、高価なものから手頃なものまで幅広いです。特に脱毛器やドライヤー・ヘアアイロンなどの美容家電は、高価な商品が多い傾向があります。一方、扇風機や洗濯機などの生活家電は、比較的手頃な価格帯の商品が多いです。
`)

const hotItemData = () => {
  const lastDay = new Date().setDate(new Date().getDate() - 1)
  const last7Day = new Date().setDate(new Date().getDate() - 7)
  const rkDate = dayjs(new Date().setDate(new Date().getDate() - 3)).format(
    'YYYY-MM-DD'
  )
  const data = {
    total_num: 300,
    info: {
      market: 'rakuten',
      date_range: '2023/6/18~2023/6/24',
      date_type: '最近7日間'
    },
    list: []
  }
  data.info.date_range =
    dayjs(last7Day).format('YYYY/M/DD') +
    '~' +
    dayjs(lastDay).format('YYYY/M/DD')
  for (let i = 0; i < 300; i++) {
    data.list.push({
      market: 'Rakuten',
      unique_item_code: 'xx',
      item_image: '~assets/img/sample_img_4@1x.png',
      item_title:
        'ノートパソコン 新品 Microsoft TFZ-00011 Surface Go 2 LTE m3 8GB 128GB プラチナ ノートpc ノート パソコン',
      item_url: 'xx',
      cid_path: 'xxx',
      cid_name: 'ノートPC',
      platform_shop_code: 'xx',
      shop_title: 'shop' + i,
      shop_url: 'xx',
      free_postage: 'xx',
      sold_out: 'xx',
      point: '10',
      price: 104184,
      last_7_days_sales_index: 23094000,
      last_7_days_sales_num: 'xx',
      review_num: 1,
      review_rate: 4,
      rank_date: rkDate
    })
  }
  console.log(data)

  return data
}

// const emptyReport = {
//   type: 'copy',
//   reportId: 5,
//   reportTitle: state.copyReportTitle,
//   reportType: props.reportType
// }

// 表示に使用するテキスト
const showingText = ref('')
const cardHeight = ref(550)
const chartHeight = ref(550)
const scrollHeight = ref(550)
const chartScrollHeight = ref(550)
const cartTable = ref()

onMounted(() => {
  if (!state.isMain) {
    isCreating.value = false
    showingText.value = initText.value
  } else {
    showingText.value = resultText.value
  }
  showingText.value = showingText.value.replace(/\r?\n/g, '<br>')

  cardHeight.value = cartTable.value.clientHeight * 0.92
  chartHeight.value = cartTable.value.clientHeight * 1
  scrollHeight.value = cartTable.value.clientHeight * 0.9
  chartScrollHeight.value = cartTable.value.clientHeight * 0.94
})
</script>

<style scoped>
.el-card {
  background-color: #f2f3f5;
  margin: 10px;
  max-height: 500px;
  width: 98%;
}

.box-card {
  height: 100%;
  width: 98%;
}
</style>
