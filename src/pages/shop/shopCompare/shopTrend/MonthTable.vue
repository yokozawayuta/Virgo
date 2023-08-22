<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$shop_compareShop_21') }}
        </div>
      </template>
      <template #content>
        <NTable :tableName="tableName" :tableData="result" border>
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable'
export default {
  name: 'TrendTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {}
  },
  emits: ['download', 'jump'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      market: route.query?.Cpage || 'rakuten'
    })

    function geneData() {
      state.result = []
      const list = props.data?.list || []
      if (list.length === 0) {
        return
      }
      list.forEach((shop) => {
        const shopDetail = {
          platform_shop_code: shop.platform_shop_code,
          shop_url: shop.shop_url,
          shop_title: shop.shop_title
        }
        shop.trend.forEach((trend) => {
          shopDetail[trend.date] = numFormat(trend.sales / 1000)
        })
        state.result.push(shopDetail)
      })
    }

    const tableNameList = [
      {
        label: $t('$shop_compareShop_22'),
        fixed: true,
        render(h, row) {
          return (
            <div>
              <NButton
                colorType="white"
                onClick={() => jump(row.platform_shop_code)}
              >
                {$t('$shop_compareShop_21')}
              </NButton>
            </div>
          )
        },
        width: 100
      },
      {
        label: $t('$shop_compareShop_23'),
        width: 'auto',
        minWidth: 300,
        fixed: true,
        render(h, row) {
          return h(
            <div>
              <a
                class="shop-hover-underline"
                href={row.shop_url}
                target="_blank"
                v-html={row.shop_title}
              ></a>
            </div>
          )
        }
      }
    ]

    function geneHeader() {
      const arrObj = {}
      props.data?.dates?.forEach((item) => {
        const year = item.substring(0, 4)
        const month = item.substring(5, 7)
        if (arrObj[year]) {
          arrObj[year].push(month)
        } else {
          arrObj[year] = [month]
        }
      })
      state.tableName = cloneDeep(tableNameList)
      Object.keys(arrObj).forEach((year) => {
        const obj = {
          label: year,
          children: []
        }
        arrObj[year].forEach((month) => {
          obj.children.push({
            label: month + $t('$shop_compareShop_24'),
            align: 'right',
            width: 100,
            prop: year + '-' + month
          })
        })
        state.tableName.push(obj)
      })
    }

    watch(
      () => props.data,
      () => {
        geneData()
        geneHeader()
      },
      {
        immediate: true,
        deep: true
      }
    )

    function emitDownload(type) {
      emit('download', type)
    }

    function jump(platformShopCode) {
      const routeData = router.resolve({
        query: {
          platform_shop_code: encodeURIComponent(platformShopCode),
          Cpage: state.market
        },
        name: 'itemList'
      })
      window.open(routeData.href, '_blank')
    }
    return {
      ...toRefs(state),
      emitDownload
    }
  }
}
</script>
