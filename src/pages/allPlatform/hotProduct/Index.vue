<template>
  <div>
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
    ></Result>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

// import { getJanData } from 'src/api/statAll.js'

import Result from './Result'
import TopCondition from './TopCondition'

export default {
  name: 'Index',
  components: { TopCondition, Result },
  props: { modelValue: {} },

  setup(props, { emit }) {
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    const state = reactive({
      loading: false,
      searchType: 'jan',
      showType: 'sales',
      data: [
        {
          rank: 1,
          title: 'xxx',
          maker_title: '222sssss',
          jan: 'xxx22222',
          rakuten: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          yahoo: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          amazon: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          total: {
            data: {
              start_date: '2023-06',
              end_date: '2023-10',
              sales: 123,
              avg_price: 345
            },
            compare_data: {
              start_date: '2023-07',
              end_date: '2023-08',
              sales: 234,
              avg_price: 678
            }
          }
        },
        {
          rank: 2,
          title: 'xxx',
          maker_title: '222sssss',
          jan: 'xxx22222',
          rakuten: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          yahoo: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          amazon: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          total: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 333,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3044400,
              avg_price: 2564
            }
          }
        }
      ]
    })

    function search() {
      console.log(condition)
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      // getJanData(condition.value)
      //   .then((res) => {
      //     if (res.data.code === 20000) {
      //       state.data = res.data.data
      //     }
      //   })
      //   .finally(() => {
      //     state.loading = false
      //   })

      setTimeout(() => {
        state.loading = false
      }, 2000)
    }
    return { condition, search, ...toRefs(state) }
  }
}
</script>
