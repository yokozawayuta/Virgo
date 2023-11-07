<template>
  <div v-loading2="loading" class="main q-mt-md">
    <ChartFrame :chartId="chartId" @resize="resize" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        売上詳細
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
        <div class="table-content">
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
  </div>
  <p class="q-mt-xs caption" :class="[market == 'amazon' ? 'hide' : '']">
    {{ $t('$compareCaption') }}
  </p>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'

import { ChartFrame, NButton, NTable } from 'src/components/'
import { Vhtml } from 'src/components/pages/item/'

export default defineComponent({
  name: 'CompareResult',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  provides: [],
  props: ['isShop', 'loading'],
  emits: ['download', 'emitSearch'],
  injects: ['monthlySalesResult', 'checkedUniqueItemCodes'],
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: '',
      result: inject('monthlySalesResult'),
      tableData: [],
      tableName: [],
      unique_item_codes: inject('checkedUniqueItemCodes'),
      trendRankResult: inject('trendRankResult')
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
          index: index + 1,
          unique_item_code: item.info.unique_item_code,
          item_title: item.info.item_title,
          item_url: item.info.item_url,
          item_image: item.info.item_image,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          asin: item.info.asin,
          parent_asin: item.info.parent_asin,
          ...sales
        })
      })
      return all
    }
    const generateName = () => {
      const all = []
      if (state.market !== 'amazon') {
        all.push({
          label: $t('$choose'),
          width: 50,
          fixed: true,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(scope, event.srcElement.checked)
              },
              value: scope.item_code,
              class: 'each-check',
              style: 'transform: scale(1.4);'
            })
            return h(() => [h(vnode)])
          }
        })
      }
      all.push({
        label: $t('$operate'),
        width: 60,
        fixed: true,
        render(h, scope) {
          return h(() => [
            h(
              'span',
              {
                class: 'shop-operate',
                onClick: () => {
                  const myState = {
                    catalogId: state.catalogId,
                    catalogTitle: state.catalogTitle,
                    item_title: scope.item_title,
                    unique_item_code: scope.unique_item_code,
                    itemTitle: scope.item_title
                  }
                  const query = {
                    Cpage: state.market,
                    catalogId: state.catalogId,
                    unique_item_code: scope.unique_item_code,
                    platform_shop_code: '',
                    asin: scope.asin
                  }
                  if (state.market !== 'amazon') {
                    linkTo('itemRankTrend', myState, query)
                  } else {
                    linkTo('itemPriceTrend', myState, query)
                  }
                }
              },
              $t('$shop_operate')
            )
          ])
        }
      })
      if (state.market === 'amazon') {
        all.push({
          label: $t('$group_asin'),
          width: 100,
          fixed: true,
          prop: 'parent_asin',
          fitColumn: true,
          headerRender(h) {
            return h(
              <div class="b-flex flex-column flex-align-center">
                <span>グループ</span>
                <span>ASIN</span>
              </div>
            )
          }
        })
      }
      all.push({
        label: $t('$itemNumber'),
        width: 70,
        fixed: true,
        prop: 'shop_url',
        render(h, scope) {
          return h('div', {}, [h('span', {}, '商品' + scope.index)])
        }
      })
      if (state.market === 'amazon' && !(route.query?.is_asin_group * 1 > 0)) {
        all.push({
          label: $t('$asin'),
          width: 80,
          fixed: true,
          prop: 'asin',
          fitColumn: true
        })
      }
      all.push(
        {
          label: $t('$itemImg'),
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
        {
          label: $t('$itemName'),
          width: 'auto',
          minWidth: 300,
          fixed: true,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 100
                ? scope?.item_title?.substring(0, 100) + '...'
                : scope.item_title
            return h(() => [
              h(
                'a',
                {
                  href: scope.item_url,
                  target: '_blank',
                  title: scope.item_title
                },
                [
                  h(Vhtml, {
                    msg: trimmed
                  })
                ]
              )
            ])
          }
        }
      )
      if (
        route.query.platform_shop_code === undefined &&
        state.market === 'amazon'
      ) {
        //
      } else {
        all.push({
          label: $t('$shopName'),
          width: 80,
          fixed: true,
          prop: 'shop_title',
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  href: scope.shop_url,
                  target: '_blank',
                  title: scope.shop_title
                },
                [
                  h(Vhtml, {
                    msg: scope.shop_title
                  })
                ]
              )
            ])
          }
        })
      }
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
          align: 'right',
          prop: month
        }
        all.push(template)
      })

      return all
    }
    const countChecked = () => {
      const el = document.getElementsByClassName('each-check')
      let count = 0
      for (const element of el) {
        if (element.checked === true) {
          count++
        }
      }
      return count
    }

    const selectEachCheckBox = (item, checked) => {
      if (checked) {
        state.unique_item_codes.push(item.unique_item_code)
      } else {
        const index = state.unique_item_codes.indexOf(item.unique_item_code)
        state.unique_item_codes.splice(index, 1)
      }
      if (countChecked() > 5) {
        ElMessage.warning(
          countChecked() + '個選択されました。同時に5つ以上選択できません。'
        )
      }
    }
    const checkAllCheckbox = () => {
      state.unique_item_codes = []
      for (const element of state.tableData) {
        state.unique_item_codes.push(element?.unique_item_code)
      }

      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const checkFiveCheckbox = () => {
      const count = () => {
        if (state.result?.list?.length < 5) {
          return state.result.list.length
        } else {
          return 5
        }
      }
      if (state.market !== 'amazon') {
        state.unique_item_codes = []
        for (let i = 0, length = count(); i < length; i++) {
          state.unique_item_codes.push(state.tableData[i]?.unique_item_code)
        }
        const el = document.getElementsByClassName('each-check')
        for (let i = 1, length = count() + 1; i < length; i++) {
          el[i].checked = true
        }
      }
    }

    let i = 0
    const count = () => {
      return i++
    }
    const linkTo = (name, state, query) => {
      router.push({ name, state, query })
    }

    const emitSearch = () => {
      emit('emitSearch')
    }

    const disabledCheckbox = () => {
      const count = state.result?.list?.length
      if (state.market !== 'amazon') {
        const el = document.getElementsByClassName('each-check')
        for (let i = 1, length = count + 1; i < length; i++) {
          if (el[i].checked !== true) {
            el[i].disabled = true
          }
        }
      }
    }

    const availableCheckbox = () => {
      const count = state.result?.list?.length
      if (state.market !== 'amazon') {
        const el = document.getElementsByClassName('each-check')
        for (let i = 1, length = count + 1; i < length; i++) {
          if (el[i].checked !== true) {
            el[i].disabled = false
          }
        }
      }
    }
    watch(
      () => state.result,
      () => {
        if (state.result) {
          state.tableData = generateData()
          state.tableName = generateName()
          setTimeout(() => {
            checkFiveCheckbox()
          }, 100)
        }
      }
    )
    watch(
      () => state?.unique_item_codes?.length,
      (newVal) => {
        if (newVal >= 5) {
          disabledCheckbox()
        } else {
          availableCheckbox()
        }
      }
    )

    return {
      checkAllCheckbox,
      count,
      resize,
      generateData,
      emitDownload,
      emitSearch,
      getAllAuthPro,
      checkFiveCheckbox,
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

.caption {
  color: #666;
  font-size: 12px;
  margin-bottom: 0;
}

.hide {
  display: none;
}
</style>
