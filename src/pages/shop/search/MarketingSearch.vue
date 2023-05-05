<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="200px">
      <el-row>
        <el-form-item label="期間">
          <el-select v-model="condition.notice_month">
            <el-option
              v-for="item in dateOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-row>

      <el-row>
        <el-form-item label="広告種類">
          <el-select v-model="condition.mainType">
            <el-option
              v-for="item in adTypeOptions[condition.market].adTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-select v-model="condition.subType" v-if="adTypeOptions[condition.market].adTypeOptions[condition.mainType]">
            <el-option
              v-for="item in subAdTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-row>

      <el-row>
        <el-form-item label="楽天企画">
          <el-select v-model="condition.rakuten_event">
            <el-option
              v-for="item in eventOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-row>

      <el-row>
        <el-form-item label="ジャンル">
          <el-select v-model="condition.cid_path">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="ショップ名">
          <el-input v-model="condition.shop_title"></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="ショップURL">
          <el-input v-model="condition.shop_url"></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="当月売上指数(千円)">
          <el-input v-model="condition.cur_month_sales_start"></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="上昇指数">
          <el-input v-model="condition.explosive_index_start"></el-input>
          -
          <el-input v-model="condition.explosive_index_end"></el-input>
        </el-form-item>
      </el-row>

      <div class="b-flex b-justify-center">
        <NButton colorType="green" @click="getData">
          <q-icon name="fas fa-search"></q-icon>上昇ショップ検索
        </NButton>
      </div>
    </el-form>
  </ConditionFrame>

  <ResultFrame>
    <ChartFrame @download="download">
      <template #title>
        <div class="title">
         リスト
        </div>
      </template>
      <template #btns>
        <NButton colorType="white" class="btn-margin-left" @click="hanldeDownload('xls')">
          <q-icon name="fas fa-download"></q-icon>XLS DL
        </NButton>
        <NButton colorType="white" class="btn-margin-left" @click="hanldeDownload('csv')">
          <q-icon name="fas fa-download"></q-icon>CSV DL
        </NButton>
        <NButton
          colorType="white"
          class="btn-margin-left btn-margin-left2"
          @click="handleNotice"
          >追迹
        </NButton>
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          :arraySpanMethod="spanMethod"
          v-loading="loading"
          border
          ref="tableRef"
        >
        </NTable>
        <el-pagination
          background
          layout="prev, pager, next"
          :total="totalNum"
          v-model:current-page="curPage"
          :pageSize="pageSize"
          class="b-justify-end q-mt-md"
        />
      </template>
    </ChartFrame>
  </ResultFrame>
  <NDialog v-model="dialogShow" style="width: 360px" :show-close="false" top="30vh">
    <template #header>
      <div class="dialog-title">要注意!</div>
    </template>
    <div class="dialog-text">
      <p>既に{{ resData.notice_shop_count }}店舗が登録されており、</p>
      <p>
        残り{{
          resData.notice_shop_limit - resData.notice_shop_count
        }}店舗を追加することができます。
      </p>
      <p style="marign-bottom: none">
        ショップ分析に追加登録しますか？<br />
        (追加後30日間は一覧から削除できません。)
      </p>
      <div class="dialog-footer" style="margin-bottom: 1.75em">
        <NButton
          colorType="orange"
          style="width: 120px; color: black"
          @click="cancelDialog('dialogShow')"
        >
          Cancel
        </NButton>
        <NButton
          colorType="orange"
          style="width: 120px; color: black"
          @click="addNoticeShop"
          class="q-ml-md"
        >
          OK
        </NButton>
      </div>
    </div>
  </NDialog>
  <NDialog v-model="apiDialogShow" style="width: 360px" :show-close="false" top="30vh">
    <template #header>
      <div class="dialog-title">{{ apiDialogHeader }}</div>
    </template>
    <div class="dialog-text">{{ apiDialogMsg }}</div>
    <template #footer>
      <div class="dialog-footer">
        <NButton
          colorType="orange"
          style="width: 120px; color: black"
          @click="apiDialogBtnFunc"
        >
          OK
        </NButton>
      </div>
    </template>
  </NDialog>
</template>

<script>
import ConditionFrame from 'src/components/ConditionFrame'
import { reactive, toRefs, onMounted, computed } from 'vue'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import { searchShop, addNoticeShopApi, getRakutenEvent } from 'src/api/marketing.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat.js'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'
import NTable from 'src/components/NTable'
import Tooltip from 'src/components/ToolTip'
import { useRouter } from 'vue-router'
import NDialog from 'src/components/NDialog'

import { getChildrenList as getCategoryApi } from 'src/api/genre.js'
import { getMonthsInRange } from 'src/util/date.js'

import { colorExplosive } from '../commonJs/colorExplosive.js'
export default {
  name: 'shopSearch',
  components: {
    ConditionFrame,
    NButton,
    ResultFrame,
    ChartFrame,
    NTable,
    NDialog
  },
  setup() {
    const route = useRouter()

    const state = reactive({
      condition: {
        market: route.query?.Cpage || 'rakuten',
        cid_path: '',
        shop_title: '',
        shop_url: '',
        cur_month_sales_start: '',
        explosive_index_start: '',
        explosive_index_end: '',
        ad_type: '',
        mainType: '',
        subType: '',
        notice_month: '',
        rakuten_event: ''
      },
      tableName: [],
      tableRef: null,
      checked: [],

      checkedAll: false,
      pageTotal: 0,
      dialogShow: false
    })

    const apiDialogState = reactive({
      apiDialogShow: false,
      apiDialogHeader: '',
      apiDialogMsg: '',
      apiDialogBtnFunc: null
    })

    const optionsState = reactive({
      adTypeOptions: {
        rakuten: {
          adTypeOptions: [
            {
              label: '制限がない',
              value: null
            },
            {
              label: 'WEB広告',
              value: 1
            },
            {
              label: 'メール広告',
              value: 3
            },
            {
              label: 'サーチ広告',
              value: 2
            }
          ],

          subAdTypeOptions: {
            1: [
              { label: '全て', value: 'all' },
              {
                label: 'トップ',
                value: 'top'
              },
              {
                label: 'トップ(スマホ)',
                value: 'm_top'
              },
              {
                label: 'トップ特集',
                value: 'topevent'
              },
              {
                label: '特集',
                value: 'event'
              },
              {
                label: '特集(スマホ)',
                value: 'm_event'
              },
              {
                label: 'ジャンル',
                value: 'category'
              },
              {
                label: 'ジャンル(スマホ)',
                value: 'm_category'
              },
              {
                label: 'クーポン',
                value: 'coupon'
              },
              {
                label: 'あす楽',
                value: 'asuraku'
              },
              {
                label: '送料無料',
                value: 'freeshipping'
              },
              {
                label: '定期購入',
                value: 'regular'
              },
              {
                label: 'プロダクト',
                value: 'product'
              },
              {
                label: 'ランキング',
                value: 'ranking'
              }
            ],
            3: [
              { label: '全て', value: 'all' },
              {
                label: '楽天メルマガ',
                value: 'email_0'
              },
              {
                label: 'ショップメルマガ',
                value: 'email_1'
              }
            ],
            2: [
              { label: '全て', value: 'all' },
              {
                label: 'サーチ広告',
                value: 'cpc'
              },
              {
                label: 'サーチ広告(スマホ)',
                value: 'm_cpc'
              }
            ]
          }
        },
        yahoo: {
          adTypeOptions: [
            {
              label: '制限がない',
              value: null
            },
            {
              label: 'WEB広告',
              value: 1
            },
            {
              label: 'メール広告',
              value: 3
            },
            {
              label: 'サーチ広告',
              value: 2
            }
          ],

          subAdTypeOptions: {
            1: [
              { label: '全て', value: 'all' },
              {
                label: 'トップ',
                value: 'top'
              },
              {
                label: 'トップ(スマホ)',
                value: 'm_top'
              },
              {
                label: '検索結果',
                value: 'search'
              },
              {
                label: '検索結果(スマホ)',
                value: 'm_search'
              },
              {
                label: '特集',
                value: 'event'
              },
              {
                label: '特集(スマホ)',
                value: 'm_event'
              },
              {
                label: 'ジャンル',
                value: 'category'
              },
              {
                label: 'ジャンル(スマホ)',
                value: 'm_category'
              },
              {
                label: 'クーポン',
                value: 'coupon'
              },
              {
                label: 'クーポン(スマホ)',
                value: 'm_coupon'
              },
              {
                label: 'レビュー',
                value: 'review'
              },
              {
                label: 'レビュー(スマホ)',
                value: 'm_review'
              },
              {
                label: 'ランキング',
                value: 'ranking'
              },
              {
                label: 'ランキング(スマホ)',
                value: 'm_ranking'
              },
              {
                label: 'クリック',
                value: 'clk'
              },
              {
                label: 'クリック(スマホ)',
                value: 'm_clk'
              }
            ],
            3: [
              { label: '全て', value: 'all' },
              {
                label: 'Yhaooメルマガ',
                value: 'email_0'
              },
              {
                label: 'ショップメルマガ',
                value: 'email_1'
              }
            ],
            2: [
              { label: '全て', value: 'all' },
              {
                label: 'サーチ広告',
                value: 'cpc'
              }
            ]
          }
        }
      },

      categoryOptions: [],
      dateOptions: [],
      eventOptions: []
    })

    function all0() {
      const map = {
        rakuten: '1#0@',
        yahoo: '2#0@',
        amazon: '3#0@'
      }
      return map[state.condition.market]
    }
    function geneTreeLabel(label, status) {
      if (status.type === 0) {
        return label
      } else if (status.type === 1) {
        // state.time  = '2014-09-01'
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (status.type === 2) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition27') + ')'
      }
    }

    function geneOption(option) {
      option.forEach(item => {
        optionsState.categoryOptions.push({
          label: geneTreeLabel(item.title, item.status),
          value: item.cid_path
        })
      })
    }
    function initOptions() {
      const promiseArr = []
      const promise1 = new Promise(resolve => {
        getCategoryApi({ market: state.condition.market, product_type: 'pro' }).then((res) => {
          if (res.data?.code === 20000) {
            res.data.data.children.unshift({
              cid_path: all0(),
              title: 'All',
              is_parent: false,
              status: {
                type: 0,
                time: ''
              },
              children: []
            })
            geneOption(res.data.data.children)
            resolve()
          }
        })
      })
      promiseArr.push(promise1)

      const startDate = new Date()
      startDate.setMonth(startDate.getMonth() - 13)
      const endDate = new Date()
      optionsState.dateOptions = getMonthsInRange(startDate, endDate)

      if (state.condtion.market === 'rakuten') {
        const promise2 = new Promise(resolve => {
          getRakutenEvent().then(res => {
            if (res.data.code === 20000) {
              res.data.data.list.forEach(item => {
                optionsState.eventOptions.push({
                  label: item.title,
                  value: item.id
                })
              })
              resolve()
            }
          })
        })
        promiseArr.push(promise2)
      }

      return Promise.all(promiseArr)
    }

    function initCondition() {
      state.condition.mainType = 'all'
      state.condtion.subType = 'all'
      state.condition.cid_path = all0()
      state.condition.notice_month = optionsState.dateOptions[optionsState.dateOptions.length - 2]
      state.condition.cur_month_sales_start = 5000
      state.condition.explosive_index_start = 2
    }

    const tableNameList = [
      {
        label: 'ショップ名',
        width: 'auto',
        render(h, row) {
          return h(
            <div>
              <a href={row.shop_url}>{row.shop_title}</a>
            </div>
          )
        }
      },

      {
        label: 'ジャンル',
        width: 150,
        prop: 'main_category_title'
      },
      {
        label: '地域',
        width: 150,
        prop: 'region'
      },
      {
        label: '日時',
        width: 150,
        prop: 'date'
      }, {
        label: '上昇指数',
        width: 150,
        render(h, row) {
          return (
            <div class={colorExplosive(row.explosive_index)}>{row.explosive_index}</div>
          )
        }
      }, {
        label: '楽天企画',
        width: 150,
        render(h, row) {
          if (row.rakuten_event_type) {
            return (
              <RakutenPlanIcon
                type={row.rakuten_event_type}
                title={row.rakuten_event_title}
              ></RakutenPlanIcon>
            )
          }
        }
      },
      {
        label: 'ショップ広告',
        width: 150,
        render(h, row) {
          const result = []
          Object.keys(row.shop_ad || {}).forEach((key) => {
            result.push(<AdIcon type={key} value={row.shop_ad[key]}></AdIcon>)
          })
          return result
        }
      },
      {
        label: '商品広告',
        width: 150,
        render(h, row) {
          const result = []
          Object.keys(row.item_ad || {}).forEach((key) => {
            result.push(<AdIcon type={key} value={row.item_ad[key]}></AdIcon>)
          })
          return result
        }
      },
      {
        label: '商品名変更数',
        width: 150,
        prop: 'title_change_count'

      },
      {
        label: '価格変更数',
        width: 150,
        prop: 'price_change_count'
      },
      {
        width: 150,
        prop: 'point_change_count',
        label: 'ポイント変更数'
      },
      {
        width: 60,
        headerRender() {
          return (
            <div>追跡<input type="checkbox" checked={state.checkedAll} onChange={(e) => toggleRowAllSelection(e.currentTarget.checked)}></input></div>
          )
        },
        render(h, row) {
          if (row.shop_noticeable > 0) {
            if (row.shop_noticed) {
              return <span>追跡済み</span>
            }
            return (
              <div style="display:flex; flex-flow: row nowrap;align-item:center; justify-content: center;">
                <input
                  type="checkbox"
                  checked={row.is_checked}
                  onChange={(e) => toggleRowSelection(row, e.currentTarget.checked)}
                ></input>
              </div>
            )
          } else {
            return (
              <div style="display:flex; flex-flow: row nowrap;align-item:center;overflow:hidden;">
                <input type="checkbox" disabled={true}></input>
                <Tooltip msg={$t('$stat_shopAnalysis_tootip')}></Tooltip>
              </div>
            )
          }
        }
      }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (state.condition.market === 'yahoo') {
        state.tableName.splice(5, 1)
      }
    }
    getTableName()

    function format(result) {
      const resultTmp = []
      let flag = false
      result.forEach((item) => {
        flag = true
        const rowSpan = item.ad_list.length
        const resultObj = {
          platform_shop_code: item.platform_shop_code,
          shop_title: item.shop_title,
          shop_url: item.shop_url,
          region: item.region,
          main_category_title: item.main_category_title,
          shop_noticeable: item.shop_noticeable,
          shop_noticed: item.shop_noticed,
          is_checked: false
        }
        item.ad_list.forEach((item2) => {
          item.title_change_count = numFormat(item.title_change_count)
          item.price_change_count = numFormat(item.price_change_count)
          item.point_change_count = numFormat(item.point_change_count)
          resultTmp.push({ ...resultObj, ...item2, rowSpan: flag ? rowSpan : null })
          flag = false
        })
      })
      return resultTmp
    }

    function resultFunc(result) {
      state.pageTotal = result.filter(item => item.shop_noticeable && !item.shop_noticed).length
      result = format(result)
      return result
    }

    const params = computed(() => {
      const param = { ...state.condition }
      param.ad_type = param.mainType + '_' + param.subType
      delete param.mainType
      delete param.subType
      return param
    })

    let loading,
      result,
      queryData,
      curPage,
      pageSize,
      totalNum,
      resData

    function getData() {
      queryData(1, true)
    }

    function handleNotice() {
      state.dialogShow = true
    }

    function toggleRowSelection(row, value) {
      if (value) {
        if (!state.checked.includes(row)) {
          state.checked.push(row)
        }
      } else {
        if (state.checked.includes(row)) {
          const index = state.checked.indexOf(row)
          state.checked.splice(index, 1)
        }
      }

      if (state.checked.length === state.pageTotal) {
        state.checkedAll = true
      } else {
        state.checkedAll = false
      }
    }

    function toggleRowAllSelection(value) {
      if (value) {
        result.value.forEach(item => {
          item.is_checked = true
          if (!state.checked.some(e => e.platform_shop_code === item.platform_shop_code)) {
            state.checked.push(item)
          }
        })
      } else {
        result.value.forEach(item => { item.is_checked = false })
        state.checked = []
      }
    }
    function spanMethod({ row, column, rowIndex, columnIndex }) {
      const colmap = [0, 1, 2, 10, 11]
      if (state.condition.market === 'yahoo') {
        colmap.splice(4, 1)
      }
      if (colmap.includes(columnIndex)) {
        if (row.rowSpan) {
          return [row.rowSpan, 1]
        } else {
          return [0, 0]
        }
      }
    }

    function cancelDialog(dialog) {
      state[dialog] = false
    }

    function addNoticeShop() {
      const queryParams = {
        market: state.condition.market,
        platform_shop_codes: state.checked.map(item => item.platform_shop_code)
      }

      const addNoticeShopAPI = addNoticeShopApi

      addNoticeShopAPI(queryParams).then((res) => {
        if (res.data.code === 20000) {
          apiDialogState.apiDialogHeader = ''
          apiDialogState.apiDialogMsg = '追跡に成功しました！'
          apiDialogState.apiDialogBtnFunc = () => {
            queryData(1, true)
            cancelDialog('apiDialogShow')
          }
          apiDialogState.apiDialogShow = true
        }
      })
      cancelDialog('dialogShow')
    }
    onMounted(() => {
      initOptions().then(() => {
        initCondition()
        const obj = useMixPagination({
          step: 10,
          apiFunc: searchShop,
          params,
          resultFunc
        })
        loading = obj.loading
        result = obj.result
        queryData = obj.queryData
        curPage = obj.curPage
        pageSize = obj.pageSize
        totalNum = obj.totalNum
        resData = obj.resData
      })
    })

    return {
      ...toRefs(state),
      getData,
      handleNotice,
      loading,
      result,
      queryData,
      curPage,
      pageSize,
      totalNum,
      resData,
      spanMethod,
      cancelDialog,
      addNoticeShop
    }
  }
}
</script>
<style scoped lang="scss">
@import url(./search.scss);
:deep(.el-input) {
  width: 200px;
}
</style>
