<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-bar"></q-icon>
          {{ title}}
        </div>
      </template>
      <template #content>
        <div :id="chartId + 'pie' + (containOther ? '1' : '0')" style="height: 400px" v-if="!showNoData"></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import { reactive, toRefs, onMounted } from 'vue'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'
export default {
  name: 'Pie1',
  components: {
    ChartFrame
  },
  props: {
    data: {
      default() {
        return {
          summary: {
            condition_total: 100001, // 元/个
            top_total: 3000000, // 元/个
            top_share: 0.3161,
            shop_num: 1000,
            item_num: 1000, // 制品数 / 商品数
            avg_price: 3016
          },
          list: [
            {
              index: 1,
              title: '类目1',
              info: {
                // 规模
                cid_path: '1#0@1#1@',
                maker_title: 'maker1',
                price_start: 0,
                price_end: 20000,
                age: 1,
                tag_id: 10000,
                gender: 1
              },
              sales: 1700000, // 元
              num: 1200,
              sales_share: 0.1936,
              num_share: 0.0361,
              sales_dod: 1.5634,
              sales_yoy: 1.5634,
              num_dod: 1.5634,
              num_yoy: 1.5634
            },
            {
              index: 2,
              title: '类目2',
              info: {
                // 规模
                cid_path: '1#0@1#1@',
                maker_title: 'maker1',
                price_start: 0,
                price_end: 20000,
                age: 1,
                tag_id: 10000,
                gender: 1
              },
              sales: 1700000, // 元
              num: 1200,
              sales_share: 0.1936,
              num_share: 0.0361,
              sales_dod: 1.5634,
              sales_yoy: 1.5634,
              num_dod: 1.5634,
              num_yoy: 1.5634
            }
          ],
          total_data: {
            top_sum: {
              index: 201,
              title: 'top200累计',
              sales: 1700000, // 元
              num: 1200
            },
            other_sum: {},
            condition_sum: {},
            category_sum: {},
            category_sum_cut: {}
          }
        }
      }
    },
    segmentType: {},
    showType: {
      default: 'sales'
    },
    containOther: {
      default: false
    },
    title: {
      default: ' ジャンル別シェア'
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })

    const { mergeOption, init, resize } = useChart({
      type: 'pie',
      id: state.chartId + 'pie' + (props.containOther ? '1' : '0')
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `<div>
                           <div>${params.name}:</div>
                        </div>
                        <div style="display:flex">
                          <div>${props.showType === 'sales' ? '売上シェア' : '販売シェア'} </div>
                         <div style="margin-left:30px">${
                           props.showType === 'sales'
                             ? numFormat(params.data.value / 1000) + $t('$trend_bar4')
                             : numFormat(params.data.value) + $t('$trend_bar5')
                         }</div>
                        </div>
                        `
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' + data + '</div>'
          return html
        }
      },
      series: []
    }

    function geneData() {
      const seriesData = []
      const list = cloneDeep(props.data.list)
      const data = []
      if (props.containOther) {
        list.push(props.data.total_data.other_sum)
      }
      list.forEach((item) => {
        data.push({ value: item[props.showType], name: item.title })
      })
      seriesData.push({
        name: 'NoSense',
        data,
        label: {
          normal: {
            formatter: '{b}:{d}%'
          }
        }
      })

      console.log(seriesData)

      return {
        seriesData
      }
    }

    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      const { seriesData } = geneData()
      option.series = seriesData

      mergeOption(option)
      init()
    })
    return {
      ...toRefs(state),
      resize,
      emitDownload
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  display: flex;
  align-items: center;
}
.total {
  padding-top: 20px;
  text-align: center;
  font-weight: 600;
}
</style>
