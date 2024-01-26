<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$detail') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <NTable
          border
          stripe
          scrollbar-always-on
          :tableName="tableName"
          :tableData="tableData"
          :defaultSort="defaultSort"
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
    <p class="q-mt-xs caption">
      {{ $t('$itemRankTrendCaption') }}
    </p>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { numFormat } from 'src/util/'

import { ChartFrame, NButton, NTable, Tooltip } from 'src/components/'

export default defineComponent({
  name: 'TitleTable',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    data: {},
    type: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const defaultSort = ref({
      prop: 'dates',
      order: 'ascending'
    })
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      tableName: []
    })

    const tableData = ref()

    const generateData = () => {
      const data = prop.data
      const all = []

      for (const days of data.dates) {
        const cat = {}
        for (const ranks of data.category_rank) {
          const day = data.dates.indexOf(days)
          const rank = data.category_rank.indexOf(ranks)
          const key = `cid_path_level${rank}`
          if (ranks.trend[day].rank === 0) {
            cat[key] = '--'
          } else {
            cat[key] = ranks.trend[day].rank
          }
          cat[`cid_path_level${rank}_title`] = ranks.cid_path_title
        }
        const each = {
          date: days,
          ...cat,
          price: numFormat(data.price[data.dates.indexOf(days)].value),
          point: data.point[data.dates.indexOf(days)].value
        }

        all.push(each)
      }

      const table = [{ label: $t('$logDate'), prop: 'date' }]
      data?.category_rank?.forEach((category, index) => {
        table.push({
          prop: `cid_path_level${index}`,
          headerRender(h, scope) {
            const rankMessage = () => {
              if (index === 0) {
                return $t('$dailyTotalRankingDescrioption')
              } else if (index === 1) {
                return $t('$dailyRankingDescrioption', {
                  index: '一'
                })
              } else if (index === 2) {
                return $t('$dailyRankingDescrioption', {
                  index: '二'
                })
              } else if (index === 3) {
                return $t('$dailyRankingDescrioption', {
                  index: '三'
                })
              } else if (index === 4) {
                return $t('$dailyRankingDescrioption', {
                  index: '四'
                })
              } else if (index === 5) {
                return $t('$dailyRankingDescrioption', {
                  index: '五'
                })
              } else {
                return $t('$dailyRankingDescrioption', {
                  index
                })
              }
            }
            return h('div', {}, [
              h('span', {}, category.cid_path_title),
              h(Tooltip, {
                msg: rankMessage()
              })
            ])
          }
        })
      })
      table.push({
        label: $t('$price2'),
        prop: 'price',
        align: 'right',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$price2')}</span>
              <Tooltip msg={$t('$item_price_tooltip')}></Tooltip>
            </div>
          )
        }
      })
      table.push({
        label: $t('$point'),
        prop: 'point',
        headerRender(h, scope) {
          const pointContent = [h('span', {}, $t('$point'))]
          if (state.market === 'rakuten') {
            pointContent.push(
              h(Tooltip, {
                msg: $t('$rakutenPointDescription')
              })
            )
          }
          return h('div', {}, pointContent)
        }
      })

      state.tableName = table
      return all
    }

    const emitDownload = (type) => {
      emit('download', type)
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    watch(
      () => prop.data,
      (newVal) => {
        if (newVal !== null) {
          init()
        }
      }
    )
    const init = () => {
      tableData.value = generateData()
    }

    return {
      tableData,
      getAllAuthPro,
      defaultSort,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
.caption {
  color: #666;
  font-size: 12px;
  margin-bottom: 0;
}
</style>
