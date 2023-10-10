<template>
  <div class="chart-table">
    <div class="chart-table-content">
      <div v-if="isCreating" class="table-content empty-box">
        <AIAnalyzeEmpty />
      </div>
      <div v-else class="table-content" ref="aiAnalyzeTable">
        <el-row>
          <el-col :span="12">
            <el-card
              class="box-card box-narrative"
              :style="{ height: cardHeight + 'px' }"
            >
              <el-scrollbar :height="scrollHeight" :always="true">
                <div>
                  <p class="text-padding" v-html="showingText"></p>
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
                  <AINewRankOrHotItemChart
                    v-if="hotItems.list.length > 0"
                    :emptyReport="emptyReport"
                    :data="hotItems"
                    :reportType="5"
                  />
                  <AINewRankOrHotItemChart
                    v-else
                    :emptyReport="emptyReport"
                    :data="hotItems"
                    :reportType="5"
                  />
                </el-card>
                <el-card class="box-card">
                  <AINewRankOrHotItemChart
                    v-if="newItems.list.length > 0"
                    :data="newItems"
                    :reportType="6"
                    :emptyReport="emptyReport"
                  />
                  <AINewRankOrHotItemChart
                    v-else
                    :reportType="6"
                    :data="newItems"
                    :emptyReport="emptyReport"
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
import { computed, defineProps, onMounted, reactive, ref, watch } from 'vue'

import dayjs from 'dayjs'

import imgURL from 'src/assets/img/sample_img_4@1x.png'

import AIAnalyzeEmpty from './AIAnalyzeEmpty.vue'
import AINewRankOrHotItemChart from './AINewRankOrHotItemChart.vue'
const props = defineProps(['isMain', 'data'])

const state = reactive({
  ...props
})

const aiAnalyzeTable = ref(null)

const isCreating = ref(false)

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
      item_image: imgURL,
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
  return data
}

const hotItems = reactive({
  total_num: 300,
  info: {
    market: 'rakuten',
    date_range: '2023/6/18~2023/6/24',
    date_type: '最近7日間'
  },
  list: [],
  report_type: 5
})
const newItems = reactive({
  total_num: 300,
  info: {
    market: 'rakuten',
    date_range: '2023/6/18~2023/6/24',
    date_type: '最近7日間'
  },
  list: [],
  report_type: 6
})

// 表示に使用するテキスト
const showingText = ref('')
const cardHeight = ref(550)
const chartHeight = ref(550)
const scrollHeight = ref(550)
const chartScrollHeight = ref(550)

const emptyReport = computed(() => {
  if (!props.reportId) {
    return true
  } else {
    return false
  }
})

onMounted(() => {
  if (!state.isMain) {
    isCreating.value = false
    showingText.value = initText.value
    hotItems.total_num = hotItemData().total_num
    hotItems.info = hotItemData().info
    hotItems.list = hotItemData().list
    hotItems.report_type = hotItemData().report_type
    newItems.total_num = hotItemData().total_num
    newItems.info = hotItemData().info
    newItems.list = hotItemData().list
    newItems.report_type = hotItemData().report_type
  } else {
    if (state.data) {
      showingText.value =
        state.data.suggest +
        '<br>------------------------------<br>' +
        state.data.analysis_recent_hot_item +
        '<br>------------------------------<br>' +
        state.data.analysis_recent_rank_item

      if (state.data.recent_hot_item_data) {
        hotItems.total_num = state.data.recent_hot_item_data.total_num
        hotItems.info = state.data.recent_hot_item_data.info
        hotItems.list = state.data.recent_hot_item_data.list
        hotItems.report_type = state.data.recent_hot_item_data.report_type
      }
      if (state.data.recent_rank_item_data) {
        const items = state.data.recent_rank_item_data
        newItems.total_num = items.total_num
        newItems.info = items.info
        newItems.list = items.list
        newItems.report_type = items.report_type
      }
      if (state.data.isProgress === true) {
        isCreating.value = true
      } else {
        isCreating.value = false
      }
    }
  }
  showingText.value = showingText.value.replace(/\r?\n/g, '<br>')

  if (aiAnalyzeTable.value) {
    cardHeight.value = aiAnalyzeTable.value.clientHeight * 0.92
    chartHeight.value = aiAnalyzeTable.value.clientHeight * 1
    scrollHeight.value = aiAnalyzeTable.value.clientHeight * 0.9
    chartScrollHeight.value = aiAnalyzeTable.value.clientHeight * 0.94
  }
})

watch(aiAnalyzeTable.value, (_) => {
  console.log(aiAnalyzeTable)
  console.log('変更')
})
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

.box-narrative {
  height: 98%;
}

.empty-box {
  height: 100%;
  width: 100%;
}

.text-padding {
  padding-right: 20px;
}
</style>
