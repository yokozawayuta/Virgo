<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      :collapse="false"
      class="q-mb-lg"
    >
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$detail') }}
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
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
        <div class="table-content" v-loading="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            :tableName="tableName"
            :tableData="tableData"
          ></NTable>
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  watch,
  onMounted,
  inject
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { ElTooltip } from 'element-plus'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'

import { ResultFrame, ChartFrame, NButton, NTable } from 'src/components/'

export default defineComponent({
  name: 'CompareResult',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton
  },
  provides: [],
  props: {},
  emits: ['download'],
  setup(prop, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: '',
      loading: false,
      result: inject('result'),
      tableData: [],
      tableName: []
    })

    const resize = () => {
      //
    }

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const generateData = () => {
      const list = state.result.list
      const dates = state.result.dates

      const all = []
      list.forEach((item, index) => {
        const sales = {}
        dates.forEach((item2, index2) => {
          const keyName = item2
          sales[keyName] = numFormat(item.trend[index2].sales / 1000)
        })
        all.push({
          unique_item_code: item.info.unique_item_code,
          item_title: item.info.shop_title,
          item_url: item.info.item_url,
          item_image: item.info.item_image,
          shop_title: item.info.shop_title,
          // FIXME: there is no shop_url in response
          shop_url: '',
          ...sales
        })
      })
      return all
    }
    const generateName = () => {
      const all = []
      all.push(
        // checkbox
        {
          headerRender(h) {
            const vnode = h('div', [
              h(
                'span',
                { style: 'display: inline-block; margin-bottom: 4px;' },
                $t('$choose')
              ),
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style: 'margin-right: 0px; transform: scale(1.4);'
              })
            ])
            return vnode
          },
          label: $t('$choose'),
          width: 50,
          fixed: true,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.unique_item_code,
                  scope.item_title,
                  event.srcElement.checked
                )
              },
              value: scope.item_code,
              class: 'each-check',
              style: 'transform: scale(1.4);'
            })
            return vnode
          }
        },
        // operation
        {
          label: $t('$operate'),
          width: 70,
          fixed: true,
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$gotoItemDetail'),
                effect: 'light',
                offset: 1
              },
              () => [
                h(
                  'span',
                  {
                    class: 'shop-operate',
                    onClick: () => {
                      const query = {
                        Cpage: state.market,
                        catalogId: state.catalogId,
                        unique_item_code: scope.unique_item_code,
                        platform_shop_code: ''
                      }
                      linkTo('itemRankTrend', query)
                    }
                  },
                  $t('$shop_operate')
                )
              ]
            )
          }
        },
        // shop name
        {
          label: '商品No',
          width: 100,
          fixed: true,
          prop: 'shop_url',
          render(h, scope) {
            return h('div', {}, [h('span', {}, '商品' + count())])
          }
        },
        // image
        {
          width: 80,
          fixed: true,
          prop: 'item_image',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              class: 'search-image'
            })
          }
        },
        // itemTitle
        {
          label: $t('$itemName'),
          width: 'auto',
          minWidth: 375,
          fixed: true,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 100
                ? scope?.item_title?.substring(0, 100) + '...'
                : scope.item_title
            return h(
              'a',
              {
                href: scope.item_url,
                target: '_blank',
                title: trimmed
              },
              trimmed
            )
          }
        },
        // shop name
        {
          label: $t('$shopName'),
          width: 100,
          fixed: true,
          prop: 'shop_url',
          render(h, scope) {
            return h('div', {}, [
              h(
                'a',
                { target: '_blank', href: scope.shop_url },
                scope.shop_title
              )
            ])
          }
        }
      )
      const dates = state.result.dates
      const monthsObject = {}
      dates.forEach((month, index) => {
        monthsObject[month] = new Date(month + '-01')
          .toLocaleString('ja-JP', {
            year: 'numeric',
            month: 'long'
          })
          .replace(' ', '')
        const template = {
          label: monthsObject[month],
          width: 100,
          prop: month
        }
        all.push(template)
      })

      return all
    }

    /**
     * checkbox
     * */
    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (uniqueItemCode, name, checked) => {
      if (checked) {
        checkCheckbox(uniqueItemCode, name)
      } else {
        clearCheckbox(uniqueItemCode, name)
      }
    }
    const checkAllCheckbox = () => {
      state.unique_item_codes = []
      state.checkedName = []

      for (const element of state.tableData) {
        state.unique_item_codes.push(element?.unique_item_code)
        state.checkedName.push(element?.item_title)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.unique_item_codes = []
      state.checkedName = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const checkCheckbox = (uniqueItemCode, name) => {
      state.unique_item_codes.push(uniqueItemCode)
      state.checkedName.push(name)
    }
    const clearCheckbox = (uniqueItemCode, name) => {
      const index = state.unique_item_codes.indexOf(uniqueItemCode)
      state.unique_item_codes.splice(index, 1)
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
    }
    /**
     * end of checkbox
     * */

    let i = 0
    const count = () => {
      return i++
    }
    const linkTo = (name, query) => {
      router.push({ name, query })
    }
    watch(
      () => state.result,
      () => {
        if (state.result) {
          state.tableData = generateData()
          state.tableName = generateName()
        }
      }
    )

    onMounted(() => {
      //
    })

    return {
      count,
      resize,
      generateData,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.search-image) {
  height: auto;
  max-height: 60px !important;
  max-width: 60px;
  vertical-align: middle;
  width: auto;
}
</style>
