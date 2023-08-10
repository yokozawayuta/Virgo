<template>
  <div class="chart-table">
    <div v-if="state.isCreating">
      <AIAnalyzeEmpty />
    </div>
    <div ref="cardContent" v-else>
      <el-card class="box-card">
        <el-scrollbar :height="cardHeight">
          <div>
            <p v-html="showingText"></p>
          </div>
        </el-scrollbar>
      </el-card>
    </div>
    <div class="dashboard-pagination" v-if="isMain">
      <el-button @click="openData">{{ openButtonText }}</el-button>
    </div>
  </div>
</template>

<script setup>
import { defineProps, onMounted, reactive, ref, watch } from 'vue'

import AIAnalyzeEmpty from './AIAnalyzeEmpty.vue'
const props = defineProps(['isMain'])

const state = reactive({
  ...props
})

const isCreating = ref(true)
const isOpenAll = ref(false)
const openButtonText = ref('全て開く')

const openData = () => {
  // result.list.concat(allListData)
  if (isOpenAll.value === true) {
    showingText.value = initText.value
    openButtonText.value = '全て開く'
  } else {
    showingText.value = resultText.value
    openButtonText.value = '閉じる'
  }
  isOpenAll.value = !isOpenAll.value
  showingText.value = showingText.value.replace(/\r?\n/g, '<br>')
}

// 初期表示用のテキスト
const initText = ref(`
売上向上のための商品に関する施策について、以下の4点のアドバイスを提案します。

1. 商品のラインナップの見直し：売上の推移や成長率を分析し、上位ショップのジャンル内シェアを参考にして、現在の商品ラインナップを見直しましょう。競合他社との差別化を図るために、需要の高い商品やトレンドに合った商品を追加し、売上を伸ばすチャンスをつかみましょう。

2. 商品の価格戦略の見直し：競争が激しい市場では、価格が売上に大きな影響を与えます。競合他社との価格比較や市場価格の調査を行い、競争力のある価格設定を行いましょう。また、セールやキャンペーンなどのプロモーション活動を通じて、消費者にとって魅力的な価格を提供しましょう。

3. 商品ページの改善：商品ページは購買意欲を高める重要な要素です。商品の特徴や利点を明確に伝えるために、魅力的な商品画像や詳細な商品説明を掲載しましょう。また、顧客のレビューや評価も重要な要素となるため、積極的に顧客の声を集め、商品の評判を高める取り組みを行いましょう。

4. 顧客ニーズの把握と新商品開発：顧客のニーズを把握するために、アンケート調査や顧客とのコミュニケーションを活用しましょう。顧客の声から新たな商品開発のアイデアを得ることができます。また、競合他社の商品やトレンドにも注目し、市場の需要に合わせた新商品の開発を行いましょう。

以上の施策を実施することで、商品に関する改善点を把握し、売上向上につなげることができるでしょう。ただし、施策の効果を評価するためには、データの収集と分析が重要です。定期的な売上データのモニタリングと顧客のフィードバックの収集を行い、施策の効果を評価し続けましょう。
`)
// APIで取得したテキスト
const resultText = ref(`
売上向上のための商品に関する施策について、以下の4点のアドバイスを提案します。

1. 商品のラインナップの見直し：売上の推移や成長率を分析し、上位ショップのジャンル内シェアを参考にして、現在の商品ラインナップを見直しましょう。競合他社との差別化を図るために、需要の高い商品やトレンドに合った商品を追加し、売上を伸ばすチャンスをつかみましょう。

2. 商品の価格戦略の見直し：競争が激しい市場では、価格が売上に大きな影響を与えます。競合他社との価格比較や市場価格の調査を行い、競争力のある価格設定を行いましょう。また、セールやキャンペーンなどのプロモーション活動を通じて、消費者にとって魅力的な価格を提供しましょう。

3. 商品ページの改善：商品ページは購買意欲を高める重要な要素です。商品の特徴や利点を明確に伝えるために、魅力的な商品画像や詳細な商品説明を掲載しましょう。また、顧客のレビューや評価も重要な要素となるため、積極的に顧客の声を集め、商品の評判を高める取り組みを行いましょう。

4. 顧客ニーズの把握と新商品開発：顧客のニーズを把握するために、アンケート調査や顧客とのコミュニケーションを活用しましょう。顧客の声から新たな商品開発のアイデアを得ることができます。また、競合他社の商品やトレンドにも注目し、市場の需要に合わせた新商品の開発を行いましょう。

以上の施策を実施することで、商品に関する改善点を把握し、売上向上につなげることができるでしょう。ただし、施策の効果を評価するためには、データの収集と分析が重要です。定期的な売上データのモニタリングと顧客のフィードバックの収集を行い、施策の効果を評価し続けましょう。

1. 売上の推移：
- エムロック楽天市場店の売上は、2023年14週目から急増し、15週目にピークを迎えた後、一定の変動を繰り返している。
- 売上は一時的に減少したり増加したりしているが、全体的には増加傾向にある。
- 特に2023年22週目に大きな増加があり、その後も高い売上を維持している。

2. シェアの推移：
- エムロック楽天市場店の週次シェアは、2023年14週目から増加し、15週目にピークを迎えた後、一定の変動を繰り返している。
- シェアは一時的に減少したり増加したりしているが、全体的には増加傾向にある。
- 特に2023年22週目に大きな増加があり、その後も高いシェアを維持している。

成長ショップテーブルのデータを分析して、上位と下位のショップの違いを見つけるために、以下のカラム項目を比較しました。

1. 売上/千円
2. 売上増減/千円
3. 販売数量
4. 成長率
5. ジャンル内シェア
6. シェア増減

まず、上位ショップと下位ショップの売上や売上増減を比較すると、上位ショップの方が明らかに高い数字を示しています。上位ショップの売上や売上増減は、下位ショップと比べて数十倍以上も高いです。

また、販売数量も上位ショップの方が圧倒的に多く、成長率も上位ショップの方が高いです。これは、上位ショップがより多くの商品を売り上げ、成長していることを示しています。

さらに、ジャンル内シェアも上位ショップの方が高く、シェア増減も上位ショップの方がプラスの値を示しています。これは、上位ショップが市場でのシェアを拡大していることを意味しています。

以上の結果から、上位ショップと下位ショップの違いは、売上や販売数量、成長率、ジャンル内シェアなどの指標で明確に現れています。上位ショップは、より多くの商品を売り上げ、市場シェアを拡大し、成長していることが分かります。これらの要素を参考にして、下位ショップが成長するための戦略を検討することが重要です。
`)
// 表示に使用するテキスト
const showingText = ref('')
const cardContent = ref()
const cardHeight = ref(450)
onMounted(() => {
  if (!state.isMain) {
    isCreating.value = false
    showingText.value = initText.value
  } else {
    showingText.value = initText.value
  }
  showingText.value = showingText.value.replace(/\r?\n/g, '<br>')

  // cardHeight.value = cardContent.value.clientHeight
  console.log(cardContent.value.clientHeight)
})

watch(
  cardContent.value ? cardContent.value.clientHeight : cardContent.value,
  (_) => {
    if (cardContent.value) {
      console.log(cardContent)
    }
  }
)
// const cardContent = ref()
// const cardHeight = ref(cardContent.value.clientHeight)
// console.log(cardContent.value)
// console.log(cardHeight)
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
