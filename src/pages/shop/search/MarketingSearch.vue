<template>
  <div class="shop-content">
    <div>
      <BannerLayout>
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
      </BannerLayout>

      <div class="shop-condition-content">
        <ConditionFrame icon="fas fa-sliders-h">
          <el-form
            label-width="200px"
            label-position="left"
            :model="ruleForm"
            :rules="rules"
            ref="formRef"
          >
            <el-row>
              <el-form-item :label="$t('$shop_search_1')">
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

            <el-row v-if="getAllAuth('SearchRakutenPlan')">
              <el-form-item :label="$t('$shop_search_2')">
                <el-select v-model="mainType">
                  <el-option
                    v-for="item in adTypeOptions[condition.market]
                      .adTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <el-select
                  v-model="subType"
                  v-if="
                    adTypeOptions[condition.market]?.subAdTypeOptions?.[
                      mainType
                    ]
                  "
                >
                  <el-option
                    v-for="item in adTypeOptions[condition.market]
                      ?.subAdTypeOptions?.[mainType]"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-row>

            <el-row
              v-if="
                condition.market === 'rakuten' &&
                getAllAuth('SearchRakutenPlan')
              "
            >
              <el-form-item :label="$t('$shop_search_3')">
                <el-select
                  v-model="condition.rakuten_event"
                  class="autoWidth-select"
                >
                  <template #prefix>
                    {{
                      (
                        eventOptions.find(
                          (s) => s.value === condition.rakuten_event
                        ) || {}
                      ).label
                    }}
                  </template>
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
              <el-form-item :label="$t('$shop_search_4')">
                <el-select
                  v-model="condition.cid_path"
                  class="autoWidth-select"
                >
                  <template #prefix>
                    {{
                      (
                        categoryOptions.find(
                          (s) => s.value === condition.cid_path
                        ) || {}
                      ).label
                    }}
                  </template>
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
              <el-form-item :label="$t('$shop_search_5')">
                <el-input v-model="condition.shop_keyword_like"></el-input>
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item :label="$t('$shop_search_6')">
                <el-input v-model="condition.shop_url"></el-input>
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item :label="$t('$shop_search_7')">
                <el-input
                  v-model="condition.cur_month_sales_start"
                  class="align-right"
                ></el-input>
                <span class="itemLabel">{{ $t('$shop_search_8') }}</span>
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item
                :label="$t('$shop_search_9')"
                prop="explosive_index"
              >
                <el-input
                  v-model="condition.explosive_index_start"
                  class="align-right"
                ></el-input>
                &nbsp;〜&nbsp;
                <el-input
                  v-model="condition.explosive_index_end"
                  class="align-right"
                ></el-input>
              </el-form-item>
            </el-row>

            <div class="q-ml-md">
              <NButton colorType="green" @click="submitForm('ruleForm')">
                <q-icon name="fas fa-search"></q-icon>
                {{ $t('$shop_search_10') }}
              </NButton>
            </div>
          </el-form>
        </ConditionFrame>

        <ResultFrame>
          <ChartFrame @download="download" chartId="searchTable">
            <template #title>
              <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
              <span class="title">{{ $t('$shop_search_11') }}</span>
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
                  :total="totalNum * 1"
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
          v-model="dialogShow"
          modal-class="nint-dialog"
          :modal="false"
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
              <span class="add-text">{{ resData.notice_shop_count }}</span>
              {{ $t('$shop_search_15') }}
            </p>
            <p>
              {{ $t('$shop_search_16') }}
              <span class="add-text">
                {{ resData.notice_shop_limit - resData.notice_shop_count }}
              </span>
              {{ $t('$shop_search_17') }}
            </p>
            <p style="margin-bottom: none">
              {{ $t('$shop_search_18') }}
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
          v-model="apiDialogShow"
          modal-class="nint-dialog"
          :modal="false"
          @keyup.enter="apiDialogBtnFunc"
          style="width: 360px"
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
import { reactive, toRefs, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'
import { cloneDeep, debounce } from 'lodash'

import { colorExplosive } from '../commonJs/colorExplosive.js'
import AdIcon from '../component/adIcon/AdIcon.vue'
import RakutenPlanIcon from '../component/rakutenPlanIcon/RakutenPlanIcon'

import { getChildrenList as getCategoryApi } from '@/api/genre.js'
import {
  searchShop,
  addNoticeShop as addNoticeShopApi,
  getRakutenEvent,
  MARKETING_URL
} from '@/api/marketing.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { getMonthsInRange } from '@/util/date.js'
import { isAmazonSelfShop } from '@/util/diff.js'
import { NDownLoad } from '@/util/download'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat.js'

// import { open, close } from '@/util/loading.js'

export default {
  name: 'MarketingSearch',
  components: {
    ConditionFrame,
    NButton,
    ResultFrame,
    ChartFrame,
    NTable,
    BannerLayout
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      condition: {
        market: route.query?.Cpage || 'rakuten',
        cid_path: '',
        shop_keyword_like: '',
        shop_url: '',
        cur_month_sales_start: '',
        explosive_index_start: '',
        explosive_index_end: '',
        ad_type: '',
        notice_month: '',
        rakuten_event: ''
      },
      ruleForm: {
        explosive_index_start: '',
        explosive_index_end: ''
      },
      formRef: null,
      mainType: '',
      subType: '',
      tableName: [],
      tableRef: null,
      checked: [],
      pageTotal: 0,
      dialogShow: false,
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
        { title: $t('$shop_search_55') }
      ]),
      mixParams: {},
      screenWidth: window.innerWidth / 1218,
      tableNameList: []
    })

    function setMixParams(params) {
      Object.keys(params).forEach((key) => {
        state.mixParams[key] = params[key]
      })
    }
    const geneValidatePass = (type) => {
      const start = type + '_start'
      const end = type + '_end'
      const validatePass = (rule, value, callback) => {
        if (
          ![undefined, ''].includes(state.condition[start]) &&
          !(state.condition[start] + '').match(/^(-)?\d+(\.\d+)?$/g)
        ) {
          callback(new Error($t('$shop_search_24')))
          return
        }
        if (
          ![undefined, ''].includes(state.condition[end]) &&
          !(state.condition[end] + '').match(/^(-)?\d+(\.\d+)?$/g)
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
      explosive_index: [
        { validator: geneValidatePass('explosive_index'), trigger: 'blur' }
      ]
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
      option.forEach((item) => {
        optionsState.categoryOptions.push({
          label: geneTreeLabel(item.title, item.status),
          value: item.cid_path
        })
      })
    }
    function initOptions() {
      const promiseArr = []
      const promise1 = new Promise((resolve) => {
        getCategoryApi({
          market:
            state.condition.market === 'amazon'
              ? 'amazontree'
              : state.condition.market,
          product_type: 'pro'
        }).then((res) => {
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
      const times = 13
      // if (getAllAuth('Check2YearsData')) {
      //   times = 23
      // }
      for (let i = 1; i <= times; i++) {
        startDate.setMonth(startDate.getMonth() - 1)
      }
      const endDate = new Date()
      getMonthsInRange(startDate, endDate).forEach((item) => {
        optionsState.dateOptions.push({
          label: item,
          value: item
        })
      })

      if (state.condition.market === 'rakuten') {
        const promise2 = new Promise((resolve) => {
          getRakutenEvent().then((res) => {
            if (res.data.code === 20000) {
              res.data.data.list.forEach((item) => {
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
      state.mainType = null
      state.subType = 'all'
      state.condition.cid_path = all0()
      state.condition.notice_month =
        optionsState.dateOptions[optionsState.dateOptions.length - 2].value
      if (state.condition.market === 'rakuten') {
        state.condition.rakuten_event = optionsState.eventOptions[0].value
      }
      state.condition.cur_month_sales_start = '5000'
      state.condition.explosive_index_start = '2'
      setMixParams(state.condition)
    }
    function formatterTableName() {
      state.tableNameList = [
        {
          label: $t('$shop_search_25'),
          minWidth: 150,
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
          label: $t('$shop_search_26'),
          minWidth: 150,
          prop: 'main_category_title'
        },
        {
          label: $t('$shop_search_27'),
          width: 50,
          prop: 'region'
        },
        {
          label: $t('$shop_search_28'),
          width: 60 * state.screenWidth > 100 ? 100 : 60 * state.screenWidth,
          prop: 'date'
        },
        {
          label: $t('$shop_search_29'),
          width: 70 * state.screenWidth,
          align: 'right',
          fitColumn: true,
          render(h, row) {
            return (
              <div class={colorExplosive(row.explosive_index)}>
                {row.explosive_index}
              </div>
            )
          }
        },
        {
          label: $t('$shop_search_30'),
          width: 70 * state.screenWidth,
          render(h, row) {
            if (row.rakuten_event && row.rakuten_event.length > 0) {
              const result = []
              row.rakuten_event.forEach((item) => {
                result.push(
                  <RakutenPlanIcon
                    type={item.type}
                    title={item.title}
                  ></RakutenPlanIcon>
                )
              })
              return result
            }
          }
        },
        {
          label: $t('$shop_search_31'),
          minWidth: 110,
          render(h, row) {
            const result = []
            Object.keys(row.shop_ad || {}).forEach((key) => {
              result.push(<AdIcon type={key} value={row.shop_ad[key]}></AdIcon>)
            })
            return result
          }
        },
        {
          label: $t('$shop_search_32'),
          minWidth: 160,
          render(h, row) {
            const result = []
            Object.keys(row.item_ad || {}).forEach((key) => {
              result.push(<AdIcon type={key} value={row.item_ad[key]}></AdIcon>)
            })
            return result
          }
        },
        {
          label: $t('$shop_search_33'),
          minWidth: 70,
          align: 'right',
          prop: 'title_change_count'
        },
        {
          label: $t('$shop_search_34'),
          minWidth: 70,
          align: 'right',
          prop: 'price_change_count'
        },
        {
          minWidth: 70,
          align: 'right',
          prop: 'point_change_count',
          label: $t('$shop_search_35')
        },
        {
          width: 100,
          headerRender() {
            return (
              <div>
                <label for="checkAll">{$t('$shop_search_36')}</label>
                <input
                  type="checkbox"
                  id="checkAll"
                  onChange={(e) =>
                    toggleRowAllSelection(e.currentTarget.checked)
                  }
                ></input>
              </div>
            )
          },
          render(h, row) {
            if (isAmazonSelfShop(row.platform_shop_code)) {
              return <div></div>
            } else {
              if (row.shop_noticed) {
                return <span> {$t('$shop_search_37')}</span>
              } else {
                if (row.shop_noticeable > 0) {
                  return (
                    <div style="display:flex; flex-flow: row nowrap;align-items:center; justify-content: center;">
                      <input
                        type="checkbox"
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
                      <input type="checkbox" disabled={true}></input>
                      <Tooltip msg={$t('$stat_shopAnalysis_tooltip')}></Tooltip>
                    </div>
                  )
                }
              }
            }
          }
        }
      ]
    }

    function getTableName() {
      formatterTableName()
      state.tableName = cloneDeep(state.tableNameList)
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
          item2.explosive_index = numFormat(item2.explosive_index, 2)
          item2.title_change_count = numFormat(item2.title_change_count)
          item2.price_change_count = numFormat(item2.price_change_count)
          item2.point_change_count = numFormat(item2.point_change_count)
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
        step: 1,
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
        } catch (error) {}
      }
    }, 1000)
    function handleNotice() {
      if (state.checked.length === 0) {
        // apiDialogState.apiDialogHeader = $t('$shop_search_38')
        // apiDialogState.apiDialogMsg = $t('$shop_search_39')
        // apiDialogState.apiDialogBtnFunc = () => {
        //   cancelDialog('apiDialogShow')
        // }
        // apiDialogState.apiDialogShow = true
        ElMessage.warning('最低一件ショップを選択して下さい。')
        return
      }
      state.dialogShow = true
    }

    function toggleRowSelection(row, value) {
      if (value) {
        if (
          !state.checked.some(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
        ) {
          row.is_checked = true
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
    function spanMethod({ row, column, rowIndex, columnIndex }) {
      let colmap = []
      if (state.condition.market === 'yahoo') {
        colmap = [0, 1, 2, 10]
      } else {
        colmap = [0, 1, 2, 11]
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

    watch(
      () => state.mainType,
      () => {
        state.subType = 'all'
        state.condition.ad_type = state.mainType + '-' + state.subType
        if (state.mainType === null || '') {
          delete state.condition.ad_type
        }
      }
    )
    watch(
      () => state.subType,
      () => {
        state.condition.ad_type = state.mainType + '-' + state.subType
        if (state.mainType === null || state.mainType === undefined) {
          delete state.condition.ad_type
        }
      }
    )

    function goToPath() {
      router.push({
        name: 'marketingList',
        query: { Cpage: state.condition.market }
      })
    }

    onMounted(() => {
      window.onresize = () => {
        return (() => {
          state.screenWidth =
            window.innerWidth / 1218 ||
            document.documentElement.clientWidth / 1218 ||
            document.body.clientWidth / 1218
          getTableName()
        })()
      }
      // open()
      initOptions()
        .then(() => {
          initCondition()
        })
        .finally(() => {
          // close()
        })
    })

    function handleDownload(type) {
      const param = {
        ...state.mixParams,
        dl_type: type
      }
      if (param.cur_month_sales_start !== '') {
        param.cur_month_sales_start = param.cur_month_sales_start * 1000
      }

      NDownLoad(param, MARKETING_URL.SEARCHSHOP, type)
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    function scrollIntoView() {
      const element = document.getElementById('searchTable' + 'Frame')
      element.scrollIntoView()
      clearAllCheckboxStyle(false)
    }

    function clearAllCheckboxStyle(type) {
      const el2 = document.getElementById('checkAll')
      el2.checked = type
    }
    return {
      ...toRefs(state),
      ...toRefs(optionsState),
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
      cancelDialog,
      addNoticeShop,
      rules,
      goToPath,
      handleDownload,
      getAllAuth,
      scrollIntoView,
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

:deep(.el-form-item .el-form-item__label),
.itemLabel {
  color: #333;
  font-weight: 900;
}

.autoWidth-select {
  min-width: 200px;
}

:deep(.autoWidth-select .el-input__prefix) {
  border: 1px solid #fff0;
  box-sizing: border-box;
  height: 32px;
  left: 0;
  line-height: 32px;
  min-width: 142px;
  position: relative;
  visibility: hidden;
}

:deep(.autoWidth-select input) {
  left: 20px;
  position: absolute;
}

:deep(.autoWidth-select .el-input) {
  width: unset !important;
}

:deep(.align-right .el-input__inner) {
  text-align: right;
}
</style>
