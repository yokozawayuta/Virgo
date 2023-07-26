<template>
  <ChartFrame @download="download">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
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
        :tableName="state.tableName"
        :tableData="state.data"
        :multipleSelect="false"
        border
        stripe
      />
    </template>
  </ChartFrame>
</template>

<script>
import { computed, defineComponent } from 'vue'

import { ChartFrame } from 'src/components'
import store from 'src/store/index.js'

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
    const state = computed(() => {
      const sales = props.resultState.sales
      const prices = props.resultState.prices
      const minPrices = props.resultState.minPrices
      const categoryRanks = props.resultState.categoryRanks

      if (categoryRanks.length === 0) {
        return {
          data: [],
          tableName: [
            {
              label: '日時',
              prop: 'date'
            },
            {
              label: '売上指数',
              prop: 'sales'
            },
            {
              label: '価格',
              prop: 'price'
            },
            {
              label: '最低価格',
              prop: 'minPrice'
            },
            {
              label: 'ジャンルランク',
              children: [
                {
                  label: 'TOPジャンル',
                  children: [
                    {
                      label: '',
                      prop: 'genre_rank_0'
                    }
                  ]
                },
                {
                  label: 'その他下層ジャンル',
                  children: []
                }
              ]
            }
          ]
        }
      }

      // 下層ジャンルのヘッダー
      const allGenresHeader = categoryRanks
        .map((element, index) => {
          return {
            label: element.cid_path_title,
            prop: `genre_rank_${index}`
          }
        })
        .splice(1, categoryRanks.length - 1)

      // Tableに必要な数字を作成
      const result = sales.map((element, index) => {
        const data = {
          ...element,
          price: prices[index].value,
          minPrice: minPrices[index].value
        }

        for (let i = 0; i < categoryRanks.length; i++) {
          const rankIndex = `genre_rank_${i}`
          data[rankIndex] =
            categoryRanks[i].trend[index].rank === 0
              ? '圏外'
              : categoryRanks[i].trend[index].rank
        }
        return data
      })

      const tableName = [
        {
          label: '日時',
          prop: 'date'
        },
        {
          label: '売上指数',
          prop: 'sales'
        },
        {
          label: '価格',
          prop: 'price'
        },
        {
          label: '最低価格',
          prop: 'minPrice'
        },
        {
          label: 'ジャンルランク',
          children: [
            {
              label: 'TOPジャンル',
              children: [
                {
                  label: categoryRanks[0].cid_path_title,
                  prop: 'genre_rank_0'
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

      return {
        data: result,
        tableName
      }
    })

    const download = (type) => {
      const params = {
        type,
        isDay: true
      }
      emit('download', params)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>
