<template>
  <ChartFrame @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      {{ $t('$detail') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <NTable
        :tableName="tableName"
        :tableData="data"
        :multipleSelect="false"
        border
        stripe
      />
    </template>
  </ChartFrame>
</template>

<script>
import { reactive, defineComponent, watch, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import { ChartFrame } from 'src/components'
import store from 'src/store/index.js'
import { numFormat } from 'src/util'

import NButton from 'src/components/NButton.vue'
import NTable from 'src/components/NTable.vue'
export default defineComponent({
  components: {
    NButton,
    NTable,
    ChartFrame
  },
  emits: ['download'],
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const state = reactive({
      prices: [],
      sales: [],
      minPrices: [],
      categoryRanks: [],
      data: [],
      tableName: []
    })

    const createTableData = () => {
      state.sales = props.resultState.sales
      state.prices = props.resultState.prices
      state.minPrices = props.resultState.minPrices
      state.categoryRanks = props.resultState.categoryRanks
      state.tableName = []
      // 下層ジャンルのヘッダー
      const allGenresHeader = state.categoryRanks
        .map((element, index) => {
          return {
            label: element.cid_path_title,
            prop: `genre_rank_${index}`,
            render(h, scope) {
              return h(() => [
                h(
                  'span',
                  {
                    style: getScopedValue(scope, index)[1]
                  },
                  getScopedValue(scope, index)[0]
                )
              ])
            }
          }
        })
        .splice(1, state.categoryRanks.length - 1)
      if (state.categoryRanks.length === 0) {
        state.tableName = [
          {
            label: '日時',
            prop: 'date'
          },
          {
            label: '売上指数',
            prop: 'sales',
            align: 'right'
          },
          {
            label: '価格',
            prop: 'price',
            align: 'right'
          },
          {
            label: '最低価格',
            prop: 'minPrice',
            align: 'right'
          }
        ]
      } else {
        state.tableName = [
          {
            label: '日時',
            prop: 'date'
          },
          {
            label: '売上指数',
            prop: 'sales',
            align: 'right'
          },
          {
            label: '価格',
            prop: 'price',
            align: 'right'
          },
          {
            label: '最低価格',
            prop: 'minPrice',
            align: 'right'
          },
          {
            label: 'ジャンルランク',
            children: [
              {
                label: 'TOPジャンル',
                children: [
                  {
                    label: state.categoryRanks[0].cid_path_title,
                    prop: 'genre_rank_0',
                    render(h, scope) {
                      const fontStyle =
                        scope.genre_rank_0 === $t('$outOfRange')
                          ? 'color:red'
                          : 'color:inherit'
                      return h(() => [
                        h(
                          'span',
                          {
                            style: fontStyle
                          },
                          scope.genre_rank_0
                        )
                      ])
                    }
                  }
                ]
              },
              {
                label: 'その他下層ジャンル',
                children: allGenresHeader
              }
            ]
          }
        ]
      }
      const getScopedValue = (scope, index) => {
        const fontStyle =
          scope['genre_rank_' + index] === $t('$outOfRange')
            ? 'color:red'
            : 'color:inherit'
        return [scope['genre_rank_' + index], fontStyle]
      }
      // Tableに必要な数字を作成
      state.data = state.sales.map((element, index) => {
        const data = {
          ...element,
          sales: numFormat(element.sales),
          price: numFormat(state.prices[index].value),
          minPrice: numFormat(state.minPrices[index].value)
        }
        for (let i = 0; i < state.categoryRanks.length; i++) {
          const rankIndex = `genre_rank_${i}`
          data[rankIndex] =
            state.categoryRanks[i].trend[index].rank === 0
              ? $t('$outOfRange')
              : state.categoryRanks[i].trend[index].rank
        }
        return data
      })
    }
    const download = (type) => {
      const params = {
        type,
        isDay: true
      }
      emit('download', params)
    }
    const route = useRoute()
    watch(
      () => props.resultState.prices,
      (newVal) => {
        if (route.query.asin && props.resultState?.prices) {
          createTableData()
        }
      },
      {
        deep: true
      }
    )
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      download,
      getAllAuthPro
    }
  }
})
</script>
