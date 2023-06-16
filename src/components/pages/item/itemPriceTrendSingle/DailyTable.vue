<template>
  <NTable
    :tableName="state.tableName"
    :tableData="state.data"
    :multipleSelect="false"
    border
    stripe
  />
</template>

<script>
import { computed, defineComponent } from 'vue'

import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
    NTable
  },
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const state = computed(() => {
      const sales = props.resultState.sales
      const prices = props.resultState.prices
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
          price: prices[index].value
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

    return {
      state
    }
  }
})
</script>
