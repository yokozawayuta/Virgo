<template>
  <el-row v-if="tab !== StatType.CATEGORY_PRICE">
    <el-col
      :span="3"
      style="min-width: 160px"
      v-if="tab === StatType.SCALE || tab === StatType.TREND"
    >
      <NStatSelect
        v-model="segment_type"
        :dataList="filteredSegments"
        :size="5"
        :title="$t('$trend_index1')"
        Id="segment_type"
      ></NStatSelect>
    </el-col>
    <el-col
      :span="3"
      v-if="
        segment_type === 'price_segment' &&
        (tab === StatType.SCALE || tab === StatType.TREND)
      "
      style="min-width: 200px"
    >
      <NStatSelect
        v-model="price_segment_num"
        :dataList="priceSegment"
        :size="5"
        :title="$t('$trend_index2')"
        Id="price_segment_num"
      ></NStatSelect>
    </el-col>
    <el-col :span="3" style="min-width: 150px">
      <NStatSelect
        v-model="show_type"
        :dataList="showTypeList"
        :size="3"
        :title="$t('$trend_index3')"
        Id="show_type"
      ></NStatSelect>
    </el-col>
    <el-col
      :span="3"
      class="stat-rank"
      style="min-width: 150px"
      v-if="
        tab === StatType.JAN_ASIN_HOT_ITEM ||
        tab === StatType.HOT_ITEM ||
        tab === StatType.SHOP ||
        (tab === StatType.TREND && segment_type === 'maker')
      "
    >
      <NStatSelect
        :title="$t('$stat_rank')"
        size="3"
        v-model="sort_type"
        :dataList="sortList"
        Id="showSortId"
      ></NStatSelect>
    </el-col>
    <el-col
      :span="11"
      v-if="tab === StatType.JAN_ASIN_HOT_ITEM || tab === StatType.HOT_ITEM"
    >
      <div class="search-condition">
        <span class="title">{{ $t('$stat_search_key') }}</span>
        <div class="keyWord">
          <el-input
            v-model="keyword.key"
            :placeholder="placeholderValue"
          ></el-input>
        </div>
      </div>
    </el-col>
    <el-col
      :span="4"
      v-if="tab === StatType.JAN_ASIN_HOT_ITEM || tab === StatType.HOT_ITEM"
    >
      <div class="search-condition">
        <span class="title">&nbsp;</span>
        <span class="search-key" @click="openDialog">
          {{ $t('$stat_search_btn') }}
        </span>
      </div>
    </el-col>
  </el-row>
  <el-row v-if="tab === StatType.CATEGORY_PRICE">
    <el-col :span="4">
      <NStatSelect
        :title="$t('$stat_segment')"
        size="2"
        v-model="group_type"
        :dataList="groupTypeList"
        Id="groupType"
      ></NStatSelect>
    </el-col>
    <el-col :span="4">
      <NStatSelect
        :title="
          group_type === 'maker' ? $t('$stat_maker_num') : $t('$stat_brand_num')
        "
        :disabled="disabled"
        size="4"
        v-model="show_num"
        :dataList="makerList"
        Id="makerListId"
      ></NStatSelect>
    </el-col>
    <el-col :span="4">
      <NStatSelect
        :title="$t('$stat_show_unit')"
        size="2"
        v-model="show_type"
        :dataList="showTypeList"
        Id="showListId"
      ></NStatSelect>
    </el-col>
    <el-col :span="4" style="min-width: 160px">
      <NStatSelect
        :title="$t('$stat_cut_way')"
        size="4"
        v-model="cutType"
        :dataList="cutList"
        Id="cutListId"
      ></NStatSelect>
    </el-col>
    <el-col :span="4">
      <NStatSelect
        :title="$t('$stat_cut_num')"
        size="4"
        v-model="differ_num"
        :dataList="differList"
        :disabled="differNumDisabled"
        Id="differListId"
      ></NStatSelect>
    </el-col>
    <el-col :span="4">
      <div class="search-condition">
        <span class="title">{{ $t('$stat_money_scope') }}</span>
        <el-input
          v-model="differ_price"
          :disabled="differPriceDisabled"
          @input="changeDifferPrice"
          :placeholder="$t('$stat_differPrice_placeholder')"
        ></el-input>
        <NStatSelect
          :title="$t('$stat_statistics_value')"
          size="2"
          v-model="other_price"
          :dataList="priceList"
          Id="priceListId"
        ></NStatSelect>
      </div>
    </el-col>
    <el-col :span="4">
      <NStatSelect
        :title="
          group_type === 'maker'
            ? $t('$stat_other_maker')
            : $t('$stat_other_brand')
        "
        size="2"
        v-model="is_include_others"
        :dataList="priceList"
        Id="priceListId1"
      ></NStatSelect>
    </el-col>
    <el-col :span="4">
      <div class="search-condition">
        <span class="title">{{ $t('$stat_min') }}</span>
        <el-input
          v-model="priceStart"
          @input="changePriceMin"
          :placeholder="$t('$stat_priceStart_placeholder')"
        ></el-input>
        <span class="title">{{ $t('$stat_max') }}</span>
        <el-input
          v-model="priceEnd"
          :disabled="priceMaxDisabled"
          @input="changePriceMax"
          :placeholder="$t('$stat_priceEnd_placeholder')"
        ></el-input>
      </div>
    </el-col>
  </el-row>
  <div class="search-btn">
    <div class="btn">
      <span @click="getDefault(true)" v-if="tab === StatType.CATEGORY_PRICE">
        {{ $t('$stat_reset') }}
      </span>
      <span @click="submit(false)">{{ $t('$stat_search') }}</span>
    </div>
  </div>
  <el-dialog-v2
    v-model="showKey"
    width="600px"
    :show-close="true"
    align-center
    id="notice"
  >
    <template #header>
      <div>{{ $t('$stat_search_btn') }}</div>
    </template>
    <div>
      <div class="key-dialog">
        <div class="key-input">
          <span>{{ $t('$stat_key_like') }}</span>
          <el-input
            v-model="keywordLike"
            :placeholder="$t('$stat_key_like_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_all') }}</span>
          <el-input
            v-model="keywordAll"
            :placeholder="$t('$stat_key_all_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_or') }}</span>
          <el-input
            v-model="keywordOr"
            :placeholder="$t('$stat_key_or_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_not') }}</span>
          <el-input
            v-model="keywordNot"
            :placeholder="$t('$stat_key_not_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <span class="keyword-btn b-pointer" @click="getKeyWord">
          {{ $t('$stat_sure') }}
        </span>
        <div class="key-content">
          <span
            v-for="(item, index) in keywordList"
            :key="index"
            class="keyList"
          >
            <span @click="setKeyWord(item)">
              {{ item.key }}
            </span>
            <i class="fas fa-times" @click="deleteKey(index)"></i>
          </span>
        </div>
      </div>
    </div>
  </el-dialog-v2>
  <el-dialog-v2
    v-model="changePriceDialog"
    width="350px"
    :title="$t('$warning')"
    :show-close="true"
    :append-to-body="true"
    modal-class="nint-dialog"
    @keyup.enter="callback"
  >
    <p>{{ $t('$changePrice') }}</p>
    <template #footer>
      <el-button @click="changePrice">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
</template>
<script>
import { reactive, computed, toRefs, watch } from 'vue'

import { ElMessage } from 'element-plus'
import { trim, cloneDeep, debounce } from 'lodash'

import { StatType } from '../statType'

import { getDefaultMaxPrice } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import NStatSelect from '@/components/NStatSelect.vue'
import store from '@/store/index.js'
import { numFormat } from '@/util/numFormat'

export default {
  components: { NStatSelect },
  props: ['tab', 'condition'],
  setup(props, { emit }) {
    const state = reactive({
      brand_id: cloneDeep(props.condition.brand_id) || '',
      brand_title: cloneDeep(props.condition.brand_title) || '',
      segment_type: cloneDeep(props.condition.segment_type) || 'category',
      price_segment_num: cloneDeep(props.condition.price_segment_num) || 10,
      show_type: cloneDeep(props.condition.show_type) || 'sales',
      showTypeList: [],
      changePriceDialog: false,
      priceStart: cloneDeep(props.condition.priceStart) || 0,
      priceEnd: cloneDeep(props.condition.priceEnd) || null,
      defaultPrice: cloneDeep(props.condition.defaultPrice) || null,
      show_num: cloneDeep(props.condition.show_num) || 10,
      makerList: [],
      cutType: cloneDeep(props.condition.cutType) || 0,
      cutList: computed(() => [
        { label: $t('$stat_cut_auto_calculate'), value: '0' },
        { label: $t('$stat_cut_auto_max'), value: '1' },
        { label: $t('$stat_cut_auto_num'), value: '2' },
        { label: $t('$stat_cut_money'), value: '3' }
      ]),
      differ_num: cloneDeep(props.condition.differ_num) || 10,
      differList: computed(() => {
        return Array.from({ length: 9 }, (_, i) => {
          const value = i + 2
          return { value, label: value + $t('$stat_cut') }
        })
      }),
      differ_price: cloneDeep(props.condition.differ_price) || 0,
      other_price: cloneDeep(props.condition.other_price) || 0,
      priceList: computed(() => [
        { label: $t('$stat_include'), value: 1 },
        { label: $t('$stat_not_include'), value: 0 }
      ]),
      is_include_others: cloneDeep(props.condition.is_include_others) || 0,
      group_type: cloneDeep(props.condition.group_type) || 'maker',
      groupTypeList: computed(() => {
        const initialGroupTypeList = [
          { label: $t('$condition10'), value: 'maker' },
          { label: $t('$condition3'), value: 'brand' }
        ]

        return initialGroupTypeList.filter((item) => {
          if (item.value === 'brand') {
            return !(
              (props.condition.market === 'rakuten' &&
                !getAllAuth('StatEntRakutenBrandAnalysis')) ||
              (props.condition.market === 'yahoo' &&
                !getAllAuth('StatEntYahooBrandAnalysis')) ||
              (props.condition.market === 'amazon' &&
                !getAllAuth('StatEntAmazonBrandAnalysis')) ||
              (props.condition.market === 'amazontree' &&
                !getAllAuth('StatEntAmazonBrandAnalysis'))
            )
          }
          return true
        })
      }),
      priceMaxDisabled: false,
      differNumDisabled: false,
      differPriceDisabled: false,
      sort_type: cloneDeep(props.condition.sort_type) || 'total',
      sortList: computed(() => [
        { value: 'first_month', label: $t('$stat_first_month') },
        { value: 'last_month', label: $t('$stat_last_month') },
        { value: 'total', label: $t('$stat_total') }
      ]),
      keyword: {},
      keywordList: [],
      showKey: false,
      disabled: false
    })
    watch(
      () => props.condition.maker_title,
      (newVal, oldVal) => {
        if (
          props.condition.maker_title &&
          props.condition.segment_type === 'maker'
        ) {
          state.show_num = 1
          state.disabled = true
        } else {
          state.show_num = cloneDeep(props.condition.show_num) || 10
          state.disabled = false
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    state.keyword = props.condition.keyword
      ? cloneDeep(props.condition.keyword)
      : {
          key: '',
          value: {
            have: '',
            all: '',
            or: '',
            not: ''
          }
        }
    const dialogObj = reactive({
      keywordLike: '',
      keywordOr: '',
      keywordAll: '',
      keywordNot: ''
    })
    state.keywordList = JSON.parse(localStorage.getItem('keyWordList'))
    for (let i = 1; i <= 20; i++) {
      state.makerList.push({ value: i, label: i })
    }

    const segment = computed(() => [
      {
        value: 'category',
        label: $t('$trend_index5')
      },
      {
        value: 'maker',
        label: $t('$trend_index6')
      },
      {
        value: 'brand',
        label: $t('$trend_index18')
      }
    ])

    const filteredSegments = computed(() => {
      // ブランド権限でセグメントをフィルター
      const filteredSegmentsByBrandAuth =
        (props.condition.market === 'rakuten' &&
          !getAllAuth('StatEntRakutenBrandAnalysis')) ||
        (props.condition.market === 'yahoo' &&
          !getAllAuth('StatEntYahooBrandAnalysis')) ||
        (props.condition.market === 'amazon' &&
          !getAllAuth('StatEntAmazonBrandAnalysis')) ||
        (props.condition.market === 'amazontree' &&
          !getAllAuth('StatEntAmazonBrandAnalysis'))
          ? segment.value.filter((item) => item.value !== 'brand')
          : segment.value

      const updatedSegments = [
        ...filteredSegmentsByBrandAuth,
        // 楽天の場合は、性別を選択可能にする
        ...(props.condition.market === 'rakuten'
          ? [{ value: 'gender', label: $t('$trend_index8') }]
          : []),
        { value: 'price_segment', label: $t('$trend_index9') }
      ]

      return updatedSegments
    })

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    function reset() {
      state.priceStart = 0
      // state.priceEnd = state.defaultPrice
      state.show_num = 10
      state.show_type = 'sales'
      state.cutType = '0'
      state.differ_num = 10
      state.differ_price =
        parseInt(
          state.priceEnd ? numFormat(state.priceEnd / 1000).replace(',', '') : 0
        ) * 100
      state.other_price = 0
      state.is_include_others = 0
      emit('changeCondition', state)
    }

    const showTypeList = computed(() => {
      if (
        [
          StatType.SCALE,
          StatType.TREND,
          StatType.SHOP,
          StatType.CATEGORY_PRICE
        ].includes(props.tab)
      ) {
        return [
          {
            value: 'sales',
            label: $t('$trend_index10')
          },
          {
            value: 'num',
            label: $t('$trend_index11')
          },
          {
            value: 's_item_count',
            label: $t('$sku'),
            tooltip: $t('$sku_tooltip')
          }
        ]
      } else {
        return [
          {
            value: 'sales',
            label: $t('$trend_index10')
          },
          {
            value: 'num',
            label: $t('$trend_index11')
          }
        ]
      }
    })

    function fixShowType(value) {
      if ([StatType.JAN_ASIN_HOT_ITEM, StatType.HOT_ITEM].includes(value)) {
        if (props.condition.show_type === 's_item_count') {
          state.show_type = 'sales'
        }
      }
    }
    watch(
      () => props.tab,
      (value) => {
        fixShowType(value)
      },
      {
        immediate: true
      }
    )

    const priceSegment = [
      {
        value: 2,
        label: $t('$trend_index15', { num: 2 })
      },
      {
        value: 3,
        label: $t('$trend_index15', { num: 3 })
      },
      {
        value: 4,
        label: $t('$trend_index15', { num: 4 })
      },
      {
        value: 5,
        label: $t('$trend_index15', { num: 5 })
      },
      {
        value: 6,
        label: $t('$trend_index15', { num: 6 })
      },
      {
        value: 7,
        label: $t('$trend_index15', { num: 7 })
      },
      {
        value: 8,
        label: $t('$trend_index15', { num: 8 })
      },
      {
        value: 9,
        label: $t('$trend_index15', { num: 9 })
      },
      {
        value: 10,
        label: $t('$trend_index15', { num: 10 })
      }
    ]
    // 改变最大值
    function watchPriceEnd() {
      if (state.other_price * 1 > 0) {
        if (state.priceStart > 0) {
          state.priceEnd =
            (state.priceStart * 1 +
              (state.differ_num - 2) * state.differ_price) *
            1
        } else {
          state.priceEnd =
            (state.priceStart * 1 +
              (state.differ_num - 1) * state.differ_price) *
            1
        }
      } else {
        state.priceEnd =
          (state.priceStart * 1 + state.differ_num * state.differ_price * 1) * 1
      }
    }
    // 改变金额
    function watchDifferPrice() {
      if (state.other_price * 1 > 0) {
        if (state.priceStart > 0) {
          state.differ_price =
            Math.floor(
              (state.priceEnd - state.priceStart) / (state.differ_num - 2) / 100
            ) * 100
        } else {
          state.differ_price =
            Math.floor(
              (state.priceEnd - state.priceStart) / (state.differ_num - 1) / 100
            ) * 100
        }
      } else {
        state.differ_price =
          Math.floor(
            (state.priceEnd - state.priceStart) / state.differ_num / 100
          ) * 100
      }
    }
    // 改变分割数
    function watchDifferNum() {
      if (state.other_price * 1 > 0) {
        if (state.priceStart > 0) {
          state.differ_num =
            Math.ceil(
              (state.priceEnd - state.priceStart) / (state.differ_price * 1)
            ) +
              2 >
            10
              ? 10
              : Math.ceil(
                  (state.priceEnd - state.priceStart) / (state.differ_price * 1)
                ) + 2
        } else {
          state.differ_num =
            Math.ceil(
              (state.priceEnd - state.priceStart) / (state.differ_price * 1)
            ) +
              1 >
            10
              ? 10
              : Math.ceil(
                  (state.priceEnd - state.priceStart) / (state.differ_price * 1)
                ) + 1
        }
      } else {
        state.differ_num =
          Math.ceil(
            (state.priceEnd - state.priceStart) / (state.differ_price * 1)
          ) > 10
            ? 10
            : Math.ceil(
                (state.priceEnd - state.priceStart) / (state.differ_price * 1)
              )
        if (state.differ_num < 2) {
          state.differ_num = 2
        }
      }
    }
    function changePriceMin() {
      state.priceStart = state.priceStart.replace(/\D/g, '')
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '2') {
        // 分割数指定
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    function changeDifferPrice() {
      state.differ_price = state.differ_price.replace(/\D/g, '')
      // if (!state.differ_price) {
      //   state.differ_price =
      //     Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100 > 100
      //       ? Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100
      //       : 100
      // }
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    function changePriceMax() {
      state.priceEnd = state.priceEnd.replace(/\D/g, '')
      // if (!state.priceEnd) {
      //   state.priceEnd = state.defaultPrice
      // }
      if (state.cutType === '2') {
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    watch(
      () => state.cutType,
      (newVal, oldVal) => {
        if (state.cutType === '0') {
          // 不计算
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = false
        } else if (state.cutType === '1') {
          // 最大值计算
          state.priceMaxDisabled = true
          state.differNumDisabled = false
          state.differPriceDisabled = false
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = true
          watchDifferPrice()
        } else if (state.cutType === '3') {
          // 金额指定
          state.priceMaxDisabled = false
          state.differNumDisabled = true
          state.differPriceDisabled = false
          watchDifferNum()
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    watch(
      () => state.differ_num,
      (newVal, oldVal) => {
        if (state.cutType === '1') {
          // 最大值计算
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          watchDifferPrice()
        }
      }
    )
    watch(
      () => state.other_price,
      (newVal, oldVal) => {
        if (state.cutType === '1') {
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          watchDifferPrice()
        } else if (state.cutType === '3') {
          // 金额指定
          watchDifferNum()
        }
      }
    )

    // メモ SearchData（）のとき、propsがない場合、最大価格を計算して再検索する
    function getDefault(flag) {
      if (!props.condition.priceEnd || flag) {
        getDefaultMaxPrice({
          ...props.condition,
          market:
            props.condition.market === 'amazon'
              ? 'amazontree'
              : props.condition.market,
          show_type: state.show_type
        }).then((res) => {
          if (res.data.code === 20000) {
            state.defaultPrice = res.data.data.max_price * 1
            state.priceEnd = res.data.data.max_price * 1
            state.differ_price =
              Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100 > 100
                ? Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100
                : 100
            reset()
            searchData()
          }
        })
      } else {
        searchData()
      }
    }
    const placeholderValue = computed(() => {
      let str = ''
      if (props.tab === StatType.HOT_ITEM) {
        if (
          props.condition.market !== 'amazon' &&
          props.condition.market !== 'amazontree'
        ) {
          str = $t('$stat_placholder_item')
        } else {
          str = $t('$stat_key_placholder1')
        }
      } else if (props.tab === StatType.JAN_ASIN_HOT_ITEM) {
        if (
          props.condition.market !== 'amazon' &&
          props.condition.market !== 'amazontree'
        ) {
          str = $t('$stat_placholder_jan')
        } else {
          str = $t('$stat_key_placholder')
        }
      }
      return str
    })
    function searchData(flag) {
      if (flag) {
        getDefault()
        return
      }
      if (props.tab === StatType.CATEGORY_PRICE) {
        if (state.priceEnd * 1 > 1000000000) {
          return ElMessage({
            showClose: true,
            message: $t('$stat_priceEnd_max'),
            type: 'error',
            duration: 0
          })
        }
        if (state.differ_price <= 0) {
          return ElMessage({
            showClose: true,
            message: $t('$stat_messageError1'),
            type: 'error',
            duration: 0
          })
        } else if (state.differ_price % 100 > 0) {
          return ElMessage({
            showClose: true,
            message: $t('$stat_messageError'),
            type: 'error',
            duration: 0
          })
        }
        if (state.priceStart * 1 > state.priceEnd * 1) {
          return ElMessage({
            showClose: true,
            message: $t('$stat_priceEnd_placeholder1'),
            type: 'error',
            duration: 0
          })
        }
        if (
          state.differ_price * 1 >=
          state.priceEnd * 1 - state.priceStart * 1
        ) {
          return ElMessage({
            showClose: true,
            message: $t('$stat_differPrice_error'),
            type: 'error',
            duration: 0
          })
        }
      }
      if (
        props.tab === StatType.HOT_ITEM ||
        props.tab === StatType.JAN_ASIN_HOT_ITEM
      ) {
        if (state.keyword.key !== '') {
          const keywordList =
            JSON.parse(localStorage.getItem('keyWordList')) || []
          if (keywordList.length < 1) {
            keywordList.unshift(state.keyword)
          } else {
            let flag = true
            keywordList.forEach((item) => {
              if (item.key === state.keyword.key) {
                flag = false
              }
            })
            if (flag) {
              keywordList.unshift(state.keyword)
            }
          }
          keywordList.forEach((item, index) => {
            if (item.key === '') {
              keywordList.splice(index, 1)
            }
          })
          localStorage.setItem('keyWordList', JSON.stringify(keywordList))
        }
      }

      fixShowType(props.tab)
      emit('searchData', state)
    }

    emit('changeCondition', state)

    function openDialog() {
      state.showKey = true
      state.keywordList = []
      JSON.parse(localStorage.getItem('keyWordList')).forEach((item) => {
        if (
          item.value.have ||
          item.value.all ||
          item.value.or ||
          item.value.not
        ) {
          state.keywordList.push(item)
        }
      })
      dialogObj.keywordAll = state.keyword.value.all
      dialogObj.keywordLike = state.keyword.value.have
      dialogObj.keywordOr = state.keyword.value.or
      dialogObj.keywordNot = state.keyword.value.not
    }
    function getKeyWord() {
      const obj = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
      if (dialogObj.keywordLike !== '') {
        obj.key += trim(dialogObj.keywordLike)
        obj.value.have = trim(dialogObj.keywordLike)
      }
      if (dialogObj.keywordAll !== '') {
        if (obj.key) {
          obj.key += '&&' + '"' + dialogObj.keywordAll + '"'
        } else {
          obj.key += '"' + dialogObj.keywordAll + '"'
        }

        obj.value.all = trim(dialogObj.keywordAll)
      }
      if (dialogObj.keywordOr !== '') {
        dialogObj.keywordOr = dialogObj.keywordOr.replace(/\s/gi, ' ')
        const arr = dialogObj.keywordOr.split(' ')
        obj.value.or = trim(dialogObj.keywordOr)
        arr.forEach((item, index) => {
          if (item !== '') {
            if (obj.key) {
              if (index === 0) {
                obj.key += '&&' + item
              } else {
                obj.key += '||' + item
              }
            } else {
              obj.key += item
            }
          }
        })
      }
      if (dialogObj.keywordNot !== '') {
        dialogObj.keywordNot = dialogObj.keywordNot.replace(/\s/gi, ' ')
        obj.value.not = trim(dialogObj.keywordNot)
        const arr = dialogObj.keywordNot.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0 && obj.key) {
              obj.key += '&& -' + item
            } else {
              obj.key += '-' + item
            }
          }
        })
      }
      state.keyword = obj
      state.showKey = false
    }
    function setKeyWord(param) {
      dialogObj.keywordAll = trim(param.value.all)
      dialogObj.keywordOr = trim(param.value.or)
      dialogObj.keywordLike = trim(param.value.have)
      dialogObj.keywordNot = trim(param.value.not)
    }
    function deleteKey(index) {
      state.keywordList.splice(index, 1)
      state.keywordList.forEach((item, index) => {
        if (item === '') {
          state.keywordList.splice(index, 1)
        }
      })
      localStorage.setItem('keyWordList', JSON.stringify(state.keywordList))
    }
    const submit = debounce(function () {
      if (props.condition.price_start || props.condition.price_end) {
        if (
          props.tab === StatType.CATEGORY_PRICE &&
          (props.condition.price_start > state.priceStart ||
            props.condition.price_end < state.priceEnd)
        ) {
          openPriceChangeDialog()
        } else {
          searchData(false)
        }
      } else {
        searchData(false)
      }
    }, 500)
    function openPriceChangeDialog() {
      state.changePriceDialog = true
    }
    const changePrice = debounce(function () {
      state.changePriceDialog = false
      emit('changePrice', state)
    }, 500)

    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      filteredSegments,
      priceSegment,
      showTypeList,
      searchData,
      getDefault,
      changePriceMin,
      changeDifferPrice,
      changePriceMax,
      openDialog,
      deleteKey,
      setKeyWord,
      getKeyWord,
      submit,
      placeholderValue,
      changePrice
    }
  }
}
</script>
<style lang="scss" scoped>
.search-condition {
  align-items: flex-start;
  display: flex;
  flex-flow: column;
  height: 150px;
  justify-content: flex-start;

  .title {
    color: rgb(0 0 0 / 40%);
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    text-align: center;
    width: 100%;
  }

  .keyWord {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    height: 34px;
    justify-content: flex-start;
    margin-top: 20px;
    width: 100%;

    .el-input {
      margin-right: 30px;
      min-width: 285px;
    }
  }

  .search-key {
    background: #f0f0f0;
    background-image: none;
    border: 1px solid transparent;
    border-radius: 4px;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    font-weight: normal;
    line-height: 1.42857;
    padding: 6px 12px 7px;
    padding: 6px 12px;
    text-align: center;
    touch-action: manipulation;
    vertical-align: middle;
    white-space: nowrap;
  }

  .select {
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    height: auto;
    margin-bottom: 10px;
    overflow-y: scroll;
    width: 100%;

    option {
      color: #666;
      padding: 4px 10px;
      text-shadow: none;
    }
  }

  .select:focus {
    border-color: #66afe9;
    outline: none;
  }
}

.el-col {
  font-size: 12px;
  padding: 0 15px;
}

.btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: #fff;
    border-radius: 6px;
    color: black;
    cursor: pointer;
    display: inline-block;
    font-size: 18px;
    height: 45px;
    padding: 10px 16px;
  }

  span:first-child {
    border: 1px solid #46b8da;
    margin-right: 20px;
  }

  span:first-child:hover {
    background: #5bc0de;
    color: #fff;
  }

  span:last-child {
    background: #5bc0de;
    color: #fff;
  }

  span:last-child:hover {
    background-color: #31b0d5;
  }
}

.search-key {
  background: #f0f0f0;
  background-image: none;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  display: inline-block;
  font-size: 14px;
  font-weight: normal;
  line-height: 1.4286;
  margin-top: 20px;
  padding: 6px 12px 7px;
  padding: 6px 12px;
  text-align: center;
  touch-action: manipulation;
  vertical-align: middle;
  white-space: nowrap;
  width: 120px;
}

.key-dialog {
  align-items: flex-end;
  display: flex;
  flex-flow: column;
  justify-content: flex-start;

  .key-input {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    justify-content: flex-start;
    margin-bottom: 20px;
    width: 100%;

    span {
      background-color: #eee;
      border: 1px solid #ccc;
      border-radius: 4px 0 0 4px;
      color: #555;
      display: inline-block;
      font-size: 14px;
      font-weight: normal;
      height: 34px;
      line-height: 34px;
      text-align: center;
      width: 205px;
    }

    .search-select {
      border-radius: 0 4 4 0;
      margin-left: -2px;
      width: calc(100% - 205px);
    }
  }

  .keyword-btn {
    background-color: #337ab7;
    border-color: #2e6da4;
    border-radius: 4px;
    color: #fff;
    display: block;
    display: inline-block;
    float: right;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 20px;
    padding: 6px 12px 7px;
    width: 54px;
  }
}

.key-content {
  align-items: center;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  width: 100%;
}

.keyList {
  background: #e6e6e6;
  border-radius: 6px;
  cursor: pointer;
  display: block;
  line-height: 26px;
  margin-bottom: 6px;
  margin-right: 6px;
  min-height: 26px;
  padding: 0 10px 0 15px;

  i {
    font-size: 12px;
    margin-left: 15px;
  }
}

.keyWord {
  align-items: center;
  display: flex;
  flex-flow: row;
  height: 34px;
  justify-content: flex-start;
  margin-top: 20px;
  width: 100%;

  .el-input {
    min-width: 285px;
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 6px;
    height: 40px;
  }
}
</style>
