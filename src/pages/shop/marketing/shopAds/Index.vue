<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        class="shop-form"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item :label="$t('$shop_marketing_11')">
          <el-select v-model="mainType" @change="setSubType">
            <el-option
              v-for="item in adTypeOptions[market].adTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              @click="setCheckedTypeStr(item.label)"
            />
          </el-select>
          <el-select
            v-model="subType"
            v-if="adTypeOptions[market]?.subAdTypeOptions?.[mainType]"
          >
            <el-option
              v-for="item in adTypeOptions[market]?.subAdTypeOptions?.[
                mainType
              ]"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              @click="setCheckedTypeStr(item.label)"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('$shop_marketing_14')" prop="date">
          <NDatePicker v-model="dateStart"></NDatePicker>
          &nbsp;〜&nbsp;
          <NDatePicker v-model="dateEnd"></NDatePicker>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click="submitForm">
            {{ $t('$shop_marketing_13') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <AdTable
        :data="data"
        :searchType="searchType"
        v-loading2="loading"
        @download="handleDownload"
      ></AdTable>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { noticeShopAdDetail, MARKETING_URL } from 'src/api/marketing'
import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore, dayRangInMonth } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker.vue'

import { disabledDate, initDate } from '../../commonJs/date.js'
import { getLocal } from '../../list/compare/compare.js'
import AdTable from './AdTable'

export default {
  name: 'Index',
  components: {
    NButton,
    ConditionFrame,
    ResultFrame,
    AdTable,
    NDatePicker
  },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      data: {},
      ...initDate(route.query?.Cpage || 'rakuten'),
      mainType: '',
      subType: '',
      loading: false,
      adTypeOptions: {
        rakuten: {
          adTypeOptions: [
            {
              label: 'WEB広告',
              value: 1
            },
            {
              label: 'メール広告',
              value: 3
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
            ]
          }
        },
        yahoo: {
          adTypeOptions: [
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
      platform_shop_code: decodeURIComponent(route.query.platform_shop_code),
      market: route.query?.Cpage || 'rakuten',
      searchType: 1,
      date: route.query?.date,
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 2)
        if (!flag2) {
          callback(new Error($t('$compare_info5')))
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
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          search()
        } catch (error) {}
      }
    }, 1000)
    function search() {
      state.searchType = state.mainType
      state.loading = true
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        ad_type: state.mainType ? state.mainType + '-' + state.subType : ''
      }
      noticeShopAdDetail(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    function initCondition() {
      if (route.query.date_start && route.query.date_end) {
        state.dateEnd = route.query.date_end
        state.dateStart = route.query.date_start
      } else {
        const now = new Date(state.date)
        let year = now.getFullYear()
        let month = now.getMonth()
        const dateEnd = new Date(year, month + 1, 0)
        state.dateEnd = dayjs(dateEnd).format('YYYY-MM-DD')
        if (
          getLocal(state.market + 'shop-dateRange')?.dayRange?.end &&
          new Date(state.dateEnd).getTime() >
            new Date(
              getLocal(state.market + 'shop-dateRange')?.dayRange?.end
            ).getTime()
        ) {
          state.dateEnd = getLocal(
            state.market + 'shop-dateRange'
          )?.dayRange?.end
        }
        if (month === 0) {
          // 如果是0，则说明是1月份，上一个月就是去年的12月
          year -= 1
          month = 12
        }
        month = month < 10 ? '0' + month : month // 月份格式化：月份小于10则追加个0

        state.dateStart = year + '-' + month + '-01'
        if (
          getLocal(state.market + 'shop-dateRange')?.dayRange?.start &&
          new Date(state.dateStart).getTime() <
            new Date(
              getLocal(state.market + 'shop-dateRange')?.dayRange?.start
            ).getTime()
        ) {
          state.dateStart = dayjs(
            getLocal(state.market + 'shop-dateRange')?.dayRange?.start
          ).format('YYYY-MM-DD')
        }
      }

      if (route.query.type) {
        if (!route.query.type.includes('-')) {
          const subAdTypeOptions =
            state.adTypeOptions[state.market].subAdTypeOptions
          Object.keys(subAdTypeOptions).forEach((key) => {
            subAdTypeOptions[key].forEach((item) => {
              if (route.query.type === item.value) {
                state.mainType = key * 1
                state.subType = item.value
                emit('addBreadCrumb', item.label)
              }
            })
          })
        } else {
          state.mainType = route.query.type.split('-')[0] * 1
          state.subType = route.query.type.split('-')[1]

          state.adTypeOptions[state.market].subAdTypeOptions[
            state.mainType
          ].forEach((item) => {
            if (state.subType === item.value) {
              emit('addBreadCrumb', item.label)
            }
          })
        }
      } else {
        state.mainType =
          state.adTypeOptions[state.market].adTypeOptions[0].value
        state.subType = 'all'
        emit(
          'addBreadCrumb',
          state.adTypeOptions[state.market].adTypeOptions[0].label
        )
      }
    }

    onMounted(() => {
      initCondition()
      search()
    })

    function setSubType() {
      state.subType = 'all'
    }
    function setCheckedTypeStr(label) {
      emit('addBreadCrumb', label)
    }

    function handleDownload(type) {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        ad_type: state.mainType ? state.mainType + '-' + state.subType : '',
        dl_type: type
      }
      NDownLoad(params, MARKETING_URL.SHOPADDETAIL, type)
    }

    return {
      ...toRefs(state),
      search,
      handleDownload,
      disabledDate,
      setSubType,
      setCheckedTypeStr,
      rules,
      submitForm
    }
  }
}
</script>
