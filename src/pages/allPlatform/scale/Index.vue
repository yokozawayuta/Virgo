<template>
  <div>
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
      :segmentType="segmentType"
      @download="handleDownload"
    ></Result>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

import { STATALL_URL } from 'src/api/statAll.js'
import { NDownLoad } from 'src/util/download'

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
      searchType: 'maker',
      showType: 'sales',
      segmentType: 'market',
      data: {
        data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-02-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 1111,
                num: 11111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 2222,
                num: 22222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 3333,
                num: 33333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 4444,
                num: 44444,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 5555,
              num: 1214412,
              share: 0.757
            },
            yahoo: {
              title: 'yahoo',
              sales: 6666,
              num: 12144333312,
              share: 0.0757
            }
          }
        },
        compare_data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-10-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 11111,
                num: 111111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 22222,
                num: 222222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 33333,
                num: 333333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 2222222222222222,
                num: 22222222222222,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 55555,
              num: 1214412,
              share: 0.1757
            },
            yahoo: {
              title: 'yahoo',
              sales: 66666,
              num: 1214412,
              share: 0.6577
            }
          }
        }
      }
    })

    function search() {
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      state.segmentType = condition.value.segment_type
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

    function handleDownload(type) {
      const params = {
        ...condition.value,
        dl_type: type
      }
      console.log(params)
      NDownLoad(params, STATALL_URL.GETJANDATA, type)
    }
    return { condition, search, ...toRefs(state), handleDownload }
  }
}
</script>
