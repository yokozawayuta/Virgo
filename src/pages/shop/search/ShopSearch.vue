<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="
              index > 1 && index < breadCrumb.length - 1
                ? 'shop-hover-underline'
                : ''
            "
            @click="index === 2 ? goToPath() : ''"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <Calculation
        :market="condition.market"
        :syncLocal="true"
        @change="submitForm"
        classType="save-to-local-type"
      ></Calculation>
      <div class="shop-condition-content">
        <ConditionFrame icon="fas fa-sliders-h">
          <el-form
            label-width="300px"
            label-position="left"
            :model="ruleForm"
            :rules="rules"
            ref="formRef"
          >
            <el-row>
              <el-col :span="12">
                <el-form-item :label="$t('$shop_search_5')">
                  <el-input v-model="condition.shop_keyword_like"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-form-item :label="$t('$shop_search_4')">
                <Category
                  v-model="category"
                  :market="condition.market"
                  ref="categoryRef"
                ></Category>
              </el-form-item>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item :label="$t('$shop_search_41')">
                  <el-input v-model="condition.item_keyword_like"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('$shop_search_42')">
                  <el-input v-model="condition.item_keyword_cut"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item
                  :label="$t('$shop_search_43')"
                  prop="last_30_sales"
                >
                  <el-input
                    v-model="condition.last_30_sales_start"
                    @input="formatterNum('last_30_sales_start')"
                  ></el-input>
                  &nbsp;〜&nbsp;
                  <el-input
                    v-model="condition.last_30_sales_end"
                    @input="formatterNum('last_30_sales_end')"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-form-item :label="$t('$shop_search_44')" prop="price">
                <el-input
                  v-model="condition.price_start"
                  @input="formatterNum('price_start')"
                ></el-input>
                &nbsp;〜&nbsp;
                <el-input
                  v-model="condition.price_end"
                  @input="formatterNum('price_end')"
                ></el-input>
              </el-form-item>
            </el-row>

            <div class="b-flex b-justify-center">
              <NButton colorType="green" @click="submitForm('ruleForm')">
                <q-icon name="fas fa-search"></q-icon>
                {{ $t('$shop_search_45') }}
              </NButton>
            </div>
            <div style="font-style: italic">
              {{ $t('$shop_search_46') }}
            </div>
          </el-form>
        </ConditionFrame>
        <ResultFrame>
          <ChartFrame @download="download" chartId="searchTable">
            <template #title>
              <div class="title">
                <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
                {{ $t('$shop_search_47') }}({{ resData?.notice_shop_count }}/{{
                  resData?.notice_shop_limit
                }})
              </div>
            </template>
            <template #btns>
              <NButton
                colorType="white"
                class="btn-margin-left"
                @click="handleDownload('xls')"
                v-if="getAllAuth('Download')"
              >
                <q-icon name="fas fa-download"></q-icon>
                XLS DL
              </NButton>
              <NButton
                colorType="white"
                class="btn-margin-left"
                @click="handleDownload('csv')"
                v-if="getAllAuth('Download')"
              >
                <q-icon name="fas fa-download"></q-icon>
                CSV DL
              </NButton>
              <NButton
                colorType="white"
                class="btn-margin-left btn-margin-left2"
                @click="handleNotice"
              >
                <q-icon name="fas fa-plus-circle"></q-icon>
                {{ $t('$shop_search_12') }}
              </NButton>
            </template>
            <template #content>
              <NTable
                :tableName="tableName"
                :tableData="result"
                :headerMethod="headerStyle"
                :arraySpanMethod="spanMethod"
                v-loading2="loading"
                border
                ref="tableRef"
              >
                <template #empty>
                  <div style="color: #000">
                    {{ $t('$scale_table9') }}
                  </div>
                </template>
              </NTable>
              <div class="shop-pagination-content">
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :total="totalNum"
                  v-model:current-page="curPage"
                  :pageSize="pageSize"
                  @click="scrollIntoView"
                />
              </div>
              <div class="margin-collapse"></div>
            </template>
          </ChartFrame>
        </ResultFrame>
        <el-dialog-v2
          @keyup.enter="addNoticeShop"
          modal-class="nint-dialog"
          :modal="false"
          v-model="dialogShow"
          style="width: 360px"
          :show-close="true"
          top="30vh"
        >
          <template #header>
            <div class="dialog-title">{{ $t('$shop_search_13') }}</div>
          </template>
          <div class="dialog-text">
            <p>
              {{ $t('$shop_search_14') }}
              <span class="add-text">{{ resData?.notice_shop_count }}</span>
              {{ $t('$shop_search_15') }}
            </p>
            <p>
              {{ $t('$shop_search_16') }}
              <span class="add-text">
                {{ resData?.notice_shop_limit - resData?.notice_shop_count }}
              </span>
              {{ $t('$shop_search_17') }}
            </p>
            <p style="margin-bottom: none">
              {{ $t('$shop_search_48') }}
              <br />
              ({{ $t('$shop_search_19') }}
              <span class="add-text">30</span>
              {{ $t('$shop_search_20') }})
            </p>
          </div>
          <template #footer>
            <el-button @click="cancelDialog('dialogShow')">
              {{ $t('$cancel') }}
            </el-button>
            <el-button @click="addNoticeShop" class="active">
              {{ $t('$confirm') }}
            </el-button>
          </template>
        </el-dialog-v2>
        <el-dialog-v2
          @keyup.enter="apiDialogBtnFunc"
          v-model="apiDialogShow"
          style="width: 360px"
          modal-class="nint-dialog"
          :modal="false"
          :show-close="true"
          top="30vh"
        >
          <template #header>
            <div class="dialog-title">{{ apiDialogHeader }}</div>
          </template>
          <div class="dialog-text" v-if="Array.isArray(apiDialogMsg)">
            <p v-for="item in apiDialogMsg" :key="item">{{ item }}</p>
          </div>
          <div class="dialog-text" v-else>{{ apiDialogMsg }}</div>
          <template #footer>
            <el-button @click="cancelDialog('dialogShow')">
              {{ $t('$cancel') }}
            </el-button>
            <el-button @click="apiDialogBtnFunc" class="active">
              {{ $t('$confirm') }}
            </el-button>
          </template>
        </el-dialog-v2>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs, onMounted, watch, nextTick, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'
import { cloneDeep, debounce } from 'lodash'

import Category from './Category'

import {
  searchShop,
  addNoticeShop as addNoticeShopApi,
  SHOP_URL
} from '@/api/shop.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { isAmazonSelfShop } from '@/util'
import { NDownLoad, validateFileName } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat.js'

export default {
  name: 'shopSearch',
  components: {
    ConditionFrame,
    Category,
    NButton,
    ResultFrame,
    ChartFrame,
    NTable,
    Calculation
  },
  props:  {
    categoryTitles: {}
  },
  setup(props) {
    const route = useRoute()

    const shopKeywordLike = () => {
      if (route.query.shop_keyword_like !== undefined) {
        return decodeURIComponent(route.query?.shop_keyword_like)
      } else {
        return ''
      }
    }

    const state = reactive({
      condition: {
        shop_keyword_like: shopKeywordLike(),
        cid_path: '',
        item_keyword_like: '',
        item_keyword_cut: '',
        last_30_sales_start: '',
        last_30_sales_end: '',
        price_start: '',
        price_end: '',
        market: route.query?.Cpage || 'rakuten'
      },
      ruleForm: {
        last_30_sales_start: '',
        last_30_sales_end: '',
        price_start: '',
        price_end: ''
      },
      category: {},
      tableName: [],
      tableRef: null,
      checked: [],
      pageTotal: 0,
      dialogShow: false,
      categoryRef: null,
      formRef: null,
      breadCrumb: computed(() => [
        {
          title:
            route.query?.Cpage?.replace(
              route.query?.Cpage?.[0],
              route.query?.Cpage?.[0].toUpperCase()
            ) || 'Rakuten'
        },
        { title: $t('$shop_search_21') },
        { title: $t('$shop_search_22') },
        { title: $t('$shop_search_23') }
      ]),
      mixParams: {}
    })

    function setMixParams(params) {
      Object.keys(params).forEach((key) => {
        state.mixParams[key] = params[key]
      })
    }

    setMixParams(state.condition)

    watch(
      () => state.category,
      (newValue) => {
        state.condition.cid_path = newValue.value
      },
      {
        deep: true
      }
    )

    const geneValidatePass = (type) => {
      const start = type + '_start'
      const end = type + '_end'
      const validatePass = (rule, value, callback) => {
        if (
          ![undefined, ''].includes(state.condition[start]) &&
          !(state.condition[start] + '').match(/^[0-9]*$/g)
        ) {
          callback(new Error($t('$shop_search_24')))
          return
        }
        if (
          ![undefined, ''].includes(state.condition[end]) &&
          !(state.condition[end] + '').match(/^[0-9]*$/g)
        ) {
          callback(new Error($t('$shop_search_24')))
          return
        }

        if (
          ![undefined, ''].includes(state.condition[start]) &&
          ![undefined, ''].includes(state.condition[end])
        ) {
          if (state.condition[start] * 1 > state.condition[end] * 1) {
            callback(new Error($t('$shop_search_24')))
          } else {
            callback()
          }
        } else {
          callback()
        }
      }
      return validatePass
    }
    const rules = reactive({
      last_30_sales: [
        { validator: geneValidatePass('last_30_sales'), trigger: 'blur' }
      ],
      price: [{ validator: geneValidatePass('price'), trigger: 'blur' }]
    })

    const apiDialogState = reactive({
      apiDialogShow: false,
      apiDialogHeader: '',
      apiDialogMsg: '',
      apiDialogBtnFunc: null
    })

    const tableNameList = [
      {
        label: $t('$shop_search_25'),
        width: 140,
        render(h, row) {
          return h(
            <div>
              <a
                href={row.shop_url}
                class="shop-hover-underline"
                target="_blank"
                v-html={row.shop_title}
              ></a>
            </div>
          )
        }
      },
      {
        label: $t('$shop_search_27'),
        width: 40,
        prop: 'region'
      },
      {
        headerRender() {
          return (
            <div>
              {$t('$shop_search_49')}
              <Tooltip msg={$t('$shop_search_50')}></Tooltip>
            </div>
          )
        },
        width: '80',
        render(h, row) {
          return h(
            <div>
              <img src={row.item_image} style="width:60px"></img>
            </div>
          )
        }
      },
      {
        label: '',
        minWidth: 320,
        render(h, row) {
          return h(
            <div>
              <a
                href={row.item_url}
                class="shop-hover-underline"
                target="_blank"
                v-html={row.item_title}
              ></a>
            </div>
          )
        },
        align: 'left'
      },
      {
        label: $t('$shop_search_26'),
        minWidth: 120,
        render(h, row) {
          const arr = []
          row.cid_path_title?.forEach((item, index) => {
            if (index > 0) {
              arr.push(<span style="color: #FF8000;">»</span>)
            }
            arr.push(<span>{item}</span>)
          })
          return h(<div>{arr}</div>)
        }
      },
      {
        label: $t('$shop_search_51'),
        width: 60,
        align: 'right',
        prop: 'price',
        fitColumn: true
      },
      {
        width: 80,
        prop: 'last_30_sales',
        align: 'right',
        headerRender() {
          return (
            <div>
              <span>{$t('$shop_search_52')}</span>
              <Tooltip msg={$t('$shop_search_53')}></Tooltip>
            </div>
          )
        },
        fitColumn: true
      },
      {
        width: 70,
        align: 'right',
        prop: 'hot_item_sales',
        fitColumn: true
      },
      {
        width: 50,
        headerRender() {
          return (
            <div class="table-checkbox-header">
              <label for="checkAll">{$t('$choose')}</label>
              <input
                class="table-checkbox "
                id="checkAll"
                type="checkbox"
                onChange={(e) => toggleRowAllSelection(e.currentTarget.checked)}
              ></input>
            </div>
          )
        },
        render(h, row) {
          if (isAmazonSelfShop(row.platform_shop_code)) {
            // 亚马逊自营
            return <div></div>
          } else {
            if (row.shop_noticed) {
              // 已追击
              return <span>{$t('$shop_search_37')}</span>
            } else {
              // 未追击
              if (row.shop_noticeable > 0) {
                // 可追击
                return (
                  <div style="display:flex; flex-flow: row nowrap;align-items:center; justify-content: center;">
                    <input
                      type="checkbox"
                      class="table-checkbox"
                      checked={row.is_checked}
                      onChange={(e) =>
                        toggleRowSelection(row, e.currentTarget.checked)
                      }
                    ></input>
                  </div>
                )
              } else {
                return (
                  <div style="display:flex; flex-flow: row nowrap;align-items:center;overflow:hidden;">
                    <input
                      type="checkbox"
                      disabled={true}
                      class="table-checkbox"
                    ></input>
                    <Tooltip msg={$t('$stat_shopAnalysis_tooltip')}></Tooltip>
                  </div>
                )
              }
            }
          }
        }
      }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (state.condition.market === 'amazon') {
        state.tableName.splice(1, 1)
      }
    }
    getTableName()

    function format(result) {
      const resultTmp = []
      let flag = false
      result.forEach((item) => {
        flag = true
        const rowSpan = item.hot_items.length
        const resultObj = {
          platform_shop_code: item.platform_shop_code,
          shop_title: item.shop_title,
          shop_url: item.shop_url,
          region: item.region,
          hot_item_sales: numFormat(item.hot_item_sales / 1000),
          shop_noticeable: item.shop_noticeable,
          shop_noticed: item.shop_noticed,
          is_checked: false
        }
        item.hot_items.forEach((item2) => {
          item2.price = numFormat(item2.price)
          item2.item_image = getSmallImg(
            state.condition.market,
            item2.item_image
          )

          item2.last_30_sales = numFormat(item2.last_30_sales / 1000)

          resultTmp.push({
            ...resultObj,
            ...item2,
            rowSpan: flag ? rowSpan : null
          })
          flag = false
        })
      })
      return resultTmp
    }

    function resultFunc(result) {
      state.pageTotal = result.filter(
        (item) => item.shop_noticeable && !item.shop_noticed
      ).length
      result = format(result)
      return result
    }

    const { loading, result, queryData, curPage, pageSize, totalNum, resData } =
      useMixPagination({
        step: 10,
        apiFunc: searchShop,
        params: state.mixParams,
        resultFunc,
        cancelMountedQuery: true
      })

    function getData() {
      setMixParams(state.condition)
      queryData(1, true)
    }
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          setMixParams(state.condition)
          queryData(1, true)
        } catch (error) {
          loading.value = false
        }
      }
    }, 500)
    watch(
      () => loading,
      (newVal, oldVal) => {
        if (newVal === false) {
          nextTick(() => {
            state.tableRef.className = ''
          })
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    function handleNotice() {
      if (state.checked.length === 0) {
        // apiDialogState.apiDialogHeader = $t('$shop_search_38')
        // apiDialogState.apiDialogMsg = $t('$shop_search_39')
        // apiDialogState.apiDialogBtnFunc = () => {
        //   cancelDialog('apiDialogShow')
        // }
        // apiDialogState.apiDialogShow = true

        ElMessage.warning($t('$shop_search_39'))
        return
      }
      state.dialogShow = true
    }

    function toggleRowSelection(row, value) {
      if (value) {
        row.is_checked = true
        if (
          !state.checked.some(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
        ) {
          state.checked.push(row)
        }
      } else {
        row.is_checked = false
        if (
          state.checked.some(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
        ) {
          const index = state.checked.findIndex(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
          state.checked.splice(index, 1)
        }
      }

      if (state.checked.length === state.pageTotal) {
        clearAllCheckboxStyle(true)
      } else {
        clearAllCheckboxStyle(false)
      }
    }

    function toggleRowAllSelection(value) {
      if (value) {
        result.value.forEach((item) => {
          item.is_checked = true
          if (
            item.shop_noticeable &&
            !item.shop_noticed &&
            !state.checked.some(
              (e) => e.platform_shop_code === item.platform_shop_code
            )
          ) {
            state.checked.push(item)
          }
        })
      } else {
        result.value.forEach((item) => {
          item.is_checked = false
        })
        state.checked = []
      }

      clearAllCheckboxStyle(value)
    }

    function headerStyle({ row, rowIndex, columnIndex }) {
      let diff = 0
      if (state.condition.market === 'amazon') {
        diff = -1
      }
      if (rowIndex === 0) {
        row[2 + diff].colSpan = 2
        row[3 + diff].colSpan = 0
        if (columnIndex === 3 + diff) {
          return { display: 'none' }
        }
        row[6 + diff].colSpan = 2
        row[7 + diff].colSpan = 0
        if (columnIndex === 7 + diff) {
          return { display: 'none' }
        }
      }
    }

    function spanMethod({ row, column, rowIndex, columnIndex }) {
      let colmap = [0, 1, 7, 8]

      if (state.condition.market === 'amazon') {
        colmap = [0, 6, 7]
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
      if (state[dialog]) {
        state[dialog] = false
      } else {
        apiDialogState[dialog] = false
      }
    }

    function addNoticeShop() {
      const queryParams = {
        market: state.condition.market,
        platform_shop_codes: state.checked.map(
          (item) => item.platform_shop_code
        )
      }

      const addNoticeShopAPI = addNoticeShopApi

      addNoticeShopAPI(queryParams)
        .then((res) => {
          if (res.data.data.success) {
            ElMessage.success($t('$shop_search_40'))
          } else {
            let message = res.data.data.msg
            if (Array.isArray(message)) {
              message = res.data.data.msg.join('<br/>')
            }
            ElMessage({
              message,
              dangerouslyUseHTMLString: true,
              type: 'error'
            })
          }
          queryData(1, true)
        })
        .finally(() => {
          toggleRowAllSelection(false)
        })
      cancelDialog('dialogShow')
    }

    /**
     * ファイル名を生成する関数
     * state.categoryTitles のサンプル: "家電&カメラ>カメラ>デジタルカメラ"
     * @returns {string} 安全なファイル名
     */
    const getFileName = () => {
      try {
        // ジャンル
        const category = props.categoryTitles ? `${String(props.categoryTitles)}_` : ''
        const safeCategory = category.replace(/>/g, '-')
        // 入力値
        const shop = state.condition.shop_keyword_like ? `${String(state.condition.shop_keyword_like)}_` : ''
        const item = state.condition.item_keyword_like ? `${String(state.condition.item_keyword_like)}_` : ''
        // 日付
        const now = new Date()
        if (isNaN(now.getTime())) { throw new Error("Invalid Date detected") }
        const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
        // 結合
        let fileName = `${shop}${safeCategory}${item}${date}`
        // OSが利用できない記号を省く
        fileName = validateFileName(fileName)
        // ファイル名が長すぎる場合の制限（255文字以内）
        if (fileName.length > 255) {
          fileName = fileName.substring(0, 255)
        }
        return fileName
      } catch (error) {
        console.error("getFileName() Error:", error)
        return ''
      }
    }

    function handleDownload(type) {
      const param = {
        ...state.mixParams,
        dl_type: type
      }

      if (param.last_30_sales_start !== '') {
        param.last_30_sales_start = param.last_30_sales_start * 1000
      }

      if (param.last_30_sales_end !== '') {
        param.last_30_sales_end = param.last_30_sales_end * 1000
      }
      NDownLoad(param, SHOP_URL.SEARCHSHOP, type , getFileName())
    }

    function goToPath() {
      router.push({
        name: 'shopList',
        query: { Cpage: state.condition.market }
      })
    }

    onMounted(() => {
      // 今はURLのparameterにshop_keyword_likeが設定されている時だけ検索をかける
      // 後々は全てのparamsに対応した方がいい
      if (state.condition.shop_keyword_like !== '') {
        submitForm()
      }

      state.categoryRef
        .init()
        .then(() => {})
        .finally(() => {
          // close()
        })
    })

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    function scrollIntoView() {
      const element = document.getElementById('searchTable' + 'Frame')
      element.scrollIntoView()

      clearAllCheckboxStyle(false)
    }
    function formatterNum(key) {
      state.condition[key] = (state.condition[key] + '').replace(/\D/g, '')
    }

    function clearAllCheckboxStyle(type) {
      const el2 = document.getElementById('checkAll')
      el2.checked = type
    }

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      (newVal) => {
        getTableName()
      }
    )
    return {
      ...toRefs(state),
      ...toRefs(apiDialogState),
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
      headerStyle,
      cancelDialog,
      addNoticeShop,
      rules,
      handleDownload,
      goToPath,
      getAllAuth,
      scrollIntoView,

      formatterNum,
      submitForm
    }
  }
}
</script>
<style scoped lang="scss">
@import url('./search.scss');

:deep(.el-input) {
  width: 200px;
}

:deep(.el-form-item) {
  margin-bottom: 15px;
}

:deep(.el-form-item .el-form-item__label) {
  color: #333;
  font-weight: 900;
}
</style>
