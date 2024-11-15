<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="70px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$trackType')">
        <NSelect
          v-model="type"
          :dataList="typeList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')" prop="date">
        <div class="table-checkbox-header">
          <NDatePicker v-model="dateStart" :clearable="false"></NDatePicker>
          <span class="b-margin10">〜</span>
          <NDatePicker v-model="dateEnd" :clearable="false"></NDatePicker>
        </div>
      </el-form-item>
      <span @click="submitForm" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :headerMethod="headerMethod"
          >
            <template #empty>
              {{ $t('$noData') }}
            </template>
          </NTable>
        </div>
        <div class=".shop-pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            @current-change="handleCurrentChange"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
    <ItemCompare
      :isShop="true"
      ref="compareRef"
      @compare="goToCompare"
    ></ItemCompare>
    <ItemNoticePanel
      v-if="tableData.length > 0"
      class="notice-track2"
    ></ItemNoticePanel>
  </ResultFrame>
</template>
<script>
// ショップ分析詳細 => ショップ追跡
import { computed, reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { debounce } from 'lodash'

import { initDate } from '../commonJs/date.js'
import HtmlText from '../component/htmlText.vue'
import ItemCompare from '../list/compare/itemCompare.vue'

import { getTrackData } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import NDatePicker from '@/components/form/NDatePicker.vue'
import NSelect from '@/components/form/NSelect.vue'
import { ItemNoticePanel } from '@/components/pages/item/'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { setShopSession } from '@/util'
import {
  getHtml,
  filterParams,
  dateIsSameOrBefore,
  dayRangInMonth
} from '@/util/diff'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

//  路由接收参数 platform_shop_code, cid_path：类目cid ，unique_item_code，type: [title, price],date_start, date_end
export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NDatePicker,
    ItemCompare,
    ItemNoticePanel
  },
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      ...initDate(route.query?.Cpage || 'rakuten'),
      market: route.query?.Cpage || 'rakuten',
      compareRef: null,
      typeList: [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' },
        { label: $t('$shop_rank'), value: 'rank' },
        { label: $t('$shop_new_item'), value: 'new_item' }
      ],
      type: route.query?.type || 'price',
      platform_shop_code: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      uniqueItemCode: route.query.unique_item_code
        ? decodeURIComponent(route.query.unique_item_code)
        : '',
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    if (store.getters['item/getShopDetailTime'].length > 0) {
      const [startTime, endTime] = store.getters['item/getShopDetailTime']
      state.dateStart = startTime
      state.dateEnd = endTime
    }
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 14)
        if (!flag2) {
          callback(new Error($t('$compare_info6')))
          return
        }
        callback()
      }
    }
    const rules = reactive({
      date: [
        {
          validator: validatePass,
          trigger: 'blur'
        }
      ]
    })
    if (state.market === 'yahoo') {
      state.typeList = [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' },
        { label: $t('$shop_rank'), value: 'rank' }
      ]
    }
    if (state.uniqueItemCode) {
      state.typeList.splice(2, 2)
    }
    const params = reactive({
      cid_path: state.cidPath,
      date_start: state.dateStart,
      date_end: state.dateEnd,
      track_type: state.type,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      market: state.market,
      unique_item_codes: state.uniqueItemCode ? [state.uniqueItemCode] : []
    })
    getTableName()
    function getTableName() {
      state.tableName = []
      if (params.track_type === 'price') {
        state.tableName = [
          // img 商品名 单品确认 category 旧价格 新价格 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return h(
                'div',
                { class: 'img-div' },
                [
                  h(
                    'img',
                    {
                      class: 'img-pointer',
                      src: scope.item_image,
                      width: '60',
                      height: '60',
                      onClick: () => addItem(scope)
                    }
                  )
                ]
              )
            }
          },
          {
            label: $t('$itemName'),
            width: 'auto',
            minWidth: 250,
            render(h, scope) {
              return h(
                'div',
                { class: 'table-title' },
                [
                  h(
                    'a',
                    {
                      href: scope.item_url,
                      target: '_blank',
                    },
                    scope.item_title
                  )
                ]
              )
            }
          },
          {
            label: $t('$confirmItem'),
            minWidth: 30,
            render(h, scope) {
              return h(
                'span',
                {
                  class: 'shop-hover-underline',
                  onClick: () => goToPath('confirm', scope)
                },
                $t('$confirmItem')
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 150,
            render(h, scope) {
              if (!scope?.category) return h(
                'div',
                { class: 'table-category' },
                ''
              )

              const items = Object.keys(scope?.category).map((item, index) =>
                h(
                  'span',
                  [
                    index > 0
                      ? h(
                          'span',
                          { class: 'red' },
                          '»'
                        )
                      : null,
                    h(
                      'span',
                      {
                        class: 'table-title',
                        onClick: () => goToPath('category', item)
                      },
                      scope?.category[item]
                    )
                  ]
                )
              )

              return h(
                'div',
                { class: 'table-category' },
                items
              )
            }
          },
          {
            label: $t('$oldPrice'),
            width: 100,
            align: 'right',
            prop: 'pre_price',
            fitColumn: true,
            render(h, scope) {
              return h(
                'span',
                { class: 'table-price' },
                [numFormat(scope.pre_price)]
              )
            }
          },
          {
            label: $t('$newPrice'),
            width: 100,
            prop: 'after_price',
            align: 'right',
            fitColumn: true,
            render(h, scope) {
              return h(
                'span',
                { class: 'table-price' },
                [
                  numFormat(scope.after_price),
                  h(
                    'i',
                    {
                      class: scope.after_price * 1 > scope.pre_price * 1
                        ? 'fa fa-2x fa-arrow-up up-icon'
                        : 'fa fa-2x fa-arrow-down down-icon'
                    }
                  )
                ]
              )
            }
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            width: 120
          }
        ]
      } else if (params.track_type === 'title') {
        state.tableName = [
          // img 商品名 单品确认 category 旧商品名， 現在価格 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return h(
                'img',
                {
                  class: 'img-pointer',
                  src: scope.item_image,
                  width: '60',
                  height: '60',
                  onClick: () => addItem(scope),
                }
              )
            }
          },
          {
            label: $t('$shop_tableName16'),
            minWidth: 250,
            render(h, scope) {
              return h(
                'div',
                { class: 'table-title' },
                [
                  h(
                    'a',
                    {
                      target: '_blank',
                      href: scope.item_url
                    },
                    [
                      h(
                        HtmlText,
                        {
                          text: getHtml(scope.pre_title, scope.after_title, 'new')
                        }
                      )
                    ]
                  )
                ]
              )
            }
          },
          {
            label: $t('$confirmItem'),
            minWidth: 40,
            render(h, scope) {
              return h(
                'span',
                {
                  class: 'shop-hover-underline',
                  onClick: () => goToPath('confirm', scope)
                },
                $t('$confirmItem')
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 150,
            render(h, scope) {
              const categoryElements = scope?.category
                ? Object.keys(scope?.category)?.map((item, index) => {
                    return h(
                      'span',
                      [
                        index > 0
                          ? h(
                            'span',
                            { class: 'red' },
                            '»'
                          )
                          : null,
                        h(
                          'span',
                          {
                            class: 'table-title',
                            onClick: () => goToPath('category', item)
                          },
                          scope?.category[item]
                        )
                      ]
                    )
                  })
                : null
              return h(
                'div',
                { class: 'table-category' },
                categoryElements
              )
            }
          },
          {
            label: $t('$shop_old_item_name'),
            minWidth: 250,
            prop: 'after_title',
            render(h, scope) {
              return h(
                HtmlText,
                {
                  text: getHtml(scope.pre_title, scope.after_title, 'pre')
                }
              )
            }
          },
          {
            label: $t('$shop_now_item_price'),
            width: 100,
            align: 'right',
            fitColumn: true,
            prop: 'price'
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            width: 100
          }
        ]
      } else {
        let msg = ''
        if (params.track_type === 'new_item') {
          msg = $t('$firstAcquisitionDate')
        } else if (params.track_type === 'rank') {
          msg = $t('$rankingEntryDate')
        }
        state.tableName = [
          // img 商品名 category 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return h(
                'img',
                {
                  class: 'img-pointer',
                  src: scope.item_image,
                  width: 60,
                  height: 60,
                  onClick: () => addItem(scope),
                }
              )
            }
          },
          {
            label: $t('$itemName'),
            minWidth: 250,
            render(h, scope) {
              return h(
                'div',
                { class: 'table-title' },
                [
                  h(
                    'a',
                    {
                      target: '_blank',
                      href: scope.item_url,
                    },
                    scope.item_title
                  )
                ]
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 200,
            render(h, scope) {
              const category = scope?.category

              return h(
                'div',
                { class: 'table-category' },
                category
                  ? Object.keys(category).map((item, index) => {
                      return h(
                        'span',
                        [
                          index > 0
                            ? h('span', { class: 'red' }, '»')
                            : null,
                          h(
                            'span',
                            {
                              class: 'table-title',
                              onClick: () => goToPath('category', item)
                            },
                            category[item]
                          ),
                        ]
                      );
                    })
                  : ''
              )
            }
          },
          {
            label: $t('$price2'),
            width: 100,
            prop: 'price',
            align: 'right',
            fitColumn: true
          },
          {
            label: msg,
            width: 100,
            prop: 'update_date',
            fitColumn: true
          }
        ]
      }
    }
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 10,
      apiFunc: getTrackData,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
      })
      return data
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad({ ...params, dl_type: info }, '/shop/get-track-data', info)
      } else if (type === 'search') {
        params.cid_path = ''
        state.cidPath = ''
        params.date_start = state.dateStart
        params.date_end = state.dateEnd
        params.track_type = state.type
        params.unique_item_codes = ''
        getTableName()
        queryData(1, true)
        if (params.track_type === 'title') {
          emit('changeBreadCrumb', 3, $t('$shop_change_name'))
        } else if (params.track_type === 'rank') {
          emit('changeBreadCrumb', 3, $t('$shop_rank'))
        } else if (params.track_type === 'new_item') {
          emit('changeBreadCrumb', 3, $t('$shop_new_item'))
        } else {
          emit('changeBreadCrumb', 3, $t('$price2'))
        }
        router.push({
          name: 'shopTrack',
          query: {
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          }
        })
      }
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      if (length > 0) {
        return $t('$shop_table_title', {
          value: totalNum.value,
          value1: (curPage.value - 1) * pageSize.value + 1,
          value2:
            curPage.value * pageSize.value > totalNum.value
              ? totalNum.value
              : curPage.value * pageSize.value
        })
      } else {
        return ''
      }
    })
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        if (columnIndex === 0) {
          return { display: 'none' }
        }
      }
    }
    function goToPath(type, code) {
      if (type === 'category') {
        params.cid_path = code
        queryData(1, true)
      } else if (type === 'confirm') {
        setShopSession(code.unique_item_code, code.item_title)
        router.push({
          name: 'shopTrack',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            type: params.track_type,
            unique_item_code: encodeURIComponent(code.unique_item_code),
            cid_path: params.cid_path ? encodeURIComponent(params.cid_path) : ''
          })
        })
      }
    }
    function addItem(row) {
      state.compareRef.addItem(row)
    }
    function goToCompare() {
      router.push({
        name: 'shopItemCompare',
        query: {
          platform_shop_code: route.query.platform_shop_code,
          Cpage: route.query.Cpage
        }
      })
    }
    function handleCurrentChange() {
      state.cidPath = params.cid_path
      state.type = params.track_type
      state.dateStart = params.date_start
      state.dateEnd = params.date_end
    }
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          store.commit('item/setShopDetailDayTime', [
            state.dateStart,
            state.dateEnd
          ])
          getData('search', '')
        } catch (error) {}
      }
    }, 1000)

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        getTableName()
      }
    )
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getData,
      goToCompare,
      headerMethod,
      handleCurrentChange,
      rules,
      submitForm
    }
  }
}
</script>
<style lang="scss" scoped>
.notice-track2 {
  left: 11px !important;
  top: 460px !important;
}
</style>
