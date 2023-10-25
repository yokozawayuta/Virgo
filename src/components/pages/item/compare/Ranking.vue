<template>
  <div :class="[market == 'amazon' ? 'hide' : '']">
    <ItemCompareRankingChart
      v-if="loading"
      :loading="loading"
      @download="handleDownload"
    />
    <ItemCompareRankingCondition @emitSearch="emitSearch" />
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, ref, provide, inject } from 'vue'
import { useRoute } from 'vue-router'

import { downloadCsv, downloadExcel } from 'src/util'

import ItemCompareRankingChart from 'src/components/pages/item/compare/partials/ItemCompareRankingChart.vue'
import ItemCompareRankingCondition from 'src/components/pages/item/compare/partials/ItemCompareRankingCondition.vue'

export default defineComponent({
  name: 'ItemCompareRanking',
  components: {
    ItemCompareRankingCondition,
    ItemCompareRankingChart
  },
  provides: [
    'month',
    'dayStart',
    'dayEnd',
    'trendRankResult',
    'checkedUniqueItemCodes'
  ],
  props: {
    uniqueItemCodes: {
      default: []
    },
    loading: {
      default: false
    }
  },
  emits: ['emitSearch'],
  setup(prop, { emit }) {
    const route = useRoute()
    const dateRef = ref('')
    provide('month', dateRef)

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: prop.uniqueItemCodes,
      result: inject('trendRankResult'),
      checkedUniqueItemCodes: inject('checkedUniqueItemCodes'),
      dayStart: inject('dayStart'),
      dayEnd: inject('dayEnd')
    })

    const emitSearch = () => {
      emit('emitSearch')
    }

    const getDownloadData = () => {
      const dateArray = state.result.dates.map((element) => {
        return `${element}ランク（位）`
      })
      const header = [
        '商品名',
        'ショップ名',
        'Name',
        'Category',
        'url',
        '画像URL',
        ...dateArray
      ]

      const outputData = []
      state.result.list.forEach((element, elementIndex) => {
        element.category_rank.forEach((categoryElement, categoryIndex) => {
          const rankingValues = categoryElement.trend.map((rankingElement) => {
            return rankingElement.rank
          })
          const contentData = [
            element.info.item_title,
            element.info.shop_title,
            `${elementIndex} ${element.info.shop_title} ${element.info.compare_title}_${categoryIndex}_${categoryElement.cid_path_title}`,
            categoryElement.cid_path_title,
            element.info.item_url,
            element.info.item_image,
            ...rankingValues
          ]
          outputData.push(contentData)
        })
      })
      return [header, ...outputData]
    }

    const handleDownload = (type) => {
      const downloadData = getDownloadData()
      if (type === 'csv') {
        downloadCsv(downloadData)
      } else {
        downloadExcel(downloadData)
      }
    }

    return {
      handleDownload,
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
<style scope lang="scss">
.hide {
  display: none;
}
</style>
