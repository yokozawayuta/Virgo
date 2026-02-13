<template>
  <div>
    <Toggle fullWidth="true">
      <template #title>
        {{ $t('$detailParams') }}
      </template>
      <template #content>
        <!-- JAN別人気商品・人気商品・人気ショップタブ -->
        <div
          v-if="
            tab === StatType.JAN_ASIN_HOT_ITEM ||
            tab === StatType.SHOP ||
            tab === StatType.HOT_ITEM
          "
          class="popular-container-flex"
        >
          <div class="grid-item-column-1-vertical-center">
            <label class="bold">{{ $t('$stat_rank') }}</label>
            <NSelect
              v-model="sort_type"
              :dataList="sortList"
              Id="showSortId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <!-- JAN別人気商品・人気商品タブのみキーワード検索を表示 -->
          <div
            v-if="
              tab === StatType.JAN_ASIN_HOT_ITEM || tab === StatType.HOT_ITEM
            "
            class="keyword-option-container"
          >
            <div>
              <div class="label-bottom-margin">
                <label class="bold">
                  {{ $t('$stat_search_btn') }}
                </label>
              </div>
              <p class="search-option-warning">{{ $t('$stat_search_option_warning') }}</p>

              <div class="grid-item-flex">
                <el-input
                  v-model="keyword.key"
                  :placeholder="placeholderValue"
                  class="keyword-input"
                  @input="onChangeDetailState"
                ></el-input>

                <div>
                  <button
                    class="keyword-option-button"
                    @click="showKeywordOptionDialog = true"
                  >
                    {{ $t('$stat_search_btn') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- ジャンル価格分布タブ -->
        <div
          v-if="tab === StatType.CATEGORY_PRICE"
          class="grid-container-5column"
        >
          <div class="grid-item">
            <label class="bold">
              {{
                group_type === 'maker'
                  ? $t('$stat_maker_num')
                  : $t('$stat_brand_num')
              }}
            </label>

            <NSelect
              v-model="show_num"
              :disabled="makerDisplayNumDisabled"
              :dataList="makerDisplayNumList"
              id="makerDisplayNumId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <label class="bold">
              {{ $t('$stat_cut_way') }}
            </label>
            <NSelect
              v-model="cutType"
              :dataList="cutList"
              id="cutType"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <label class="bold">
              {{ $t('$stat_cut_num') }}
            </label>
            <NSelect
              v-model="differ_num"
              :dataList="differList"
              :disabled="differNumDisabled"
              id="differNum"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <label class="bold">{{ $t('$stat_money_scope') }}</label>
            <el-input
              v-model="differ_price"
              @input="changeDifferPrice"
              :disabled="differPriceDisabled"
              :placeholder="$t('$stat_differPrice_placeholder')"
              @change="onChangeDetailState"
            ></el-input>
          </div>
          <div class="grid-item">
            <label class="bold">{{ $t('$stat_statistics_value') }}</label>

            <NSelect
              v-model="other_price"
              :dataList="isIncludeLabelList"
              id="includeThresholdStatId"
              @change="onChangeDetailState"
            ></NSelect>

            <label class="bold">
              {{
                group_type === 'maker'
                  ? $t('$stat_other_maker')
                  : $t('$stat_other_brand')
              }}
            </label>
            <NSelect
              v-model="is_include_others"
              :dataList="isIncludeLabelList"
              id="isIncludeOthersId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
        </div>
        <div
          :class="{
            'partial-border-container':
              tab !== StatType.SCALE && tab !== StatType.TREND
          }"
        >
          <SelectAlgorithmsRadio :market="market" v-model="algorithm" />
        </div>
      </template>
    </Toggle>
  </div>
  <KeywordOptionDialog
    v-model="showKeywordOptionDialog"
    :keyword="keyword"
    :keywordList="keywordList"
    @onChangeKeyword="onChangeKeyWord"
    @onDeleteKeywordHistory="handleDeleteKeywordHistory"
  />
</template>
<script>
import { ref, reactive, toRefs, computed, watch, onMounted } from 'vue'

import { cloneDeep } from 'lodash'

import Toggle from 'src/components/Toggle.vue'

import SelectAlgorithmsRadio from '../component/SelectAlgorithmsRadio.vue'
import { StatType } from '../statType'
import KeywordOptionDialog from './KeywordOptionDialog.vue'

import { $t } from '@/boot/i18n'
import NSelect from '@/components/form/NSelect.vue'

export default {
  name: 'EntSearchConditionDetail',
  components: {
    Toggle,
    SelectAlgorithmsRadio,
    NSelect,
    KeywordOptionDialog
  },
  props: {
    market: {
      type: String,
      default: () => 'rakuten'
    },
    tab: {
      type: String,
      default: () => '1'
    },
    condition: {
      type: Object,
      default: () => ({})
    },
    searchPanelCondition: {
      type: Object,
      default: () => ({})
    },
    group_type: {
      type: String,
      default: 'maker'
    },
    price_start: {
      type: Number,
      default: 0
    },
    price_end: {
      type: Number,
      default: 0
    },
    entConditionPanelDifferPrice: {
      type: Number,
      default: 0
    },
    keywordList: {
      type: Array,
      default: () => []
    },
    initAlgorithm: {
      type: String,
      default: ''
    }
  },
  emit: [
    'onChangeDetailState',
    'onChangePriceMaxDisabled',
    'onCulculatePriceEnd',
    'onChangeKeywordList'
  ],

  setup(props, { emit }) {
    function getInitialState() {
      return {
        // 基本項目のパラメータ 表示や切り替える用途
        group_type: computed(() => props.condition.group_type || 'maker'),
        show_type: computed(() => props.condition.show_type || '0'),

        // 詳細条件のパラメータ
        // 詳細条件：Jan別人気標品
        sort_type:
          typeof props.condition.sort_type === 'string' &&
          props.condition.sort_type.trim() !== ''
            ? cloneDeep(props.condition.sort_type)
            : 'total',
        keyword: props.condition.keyword
          ? cloneDeep(props.condition.keyword)
          : {
              key: '',
              value: {
                have: '',
                all: '',
                or: '',
                not: ''
              }
            },
        keywordLike: props.condition.keyword?.value.have || '',
        keywordOr: props.condition.keyword?.value.or || '',
        keywordAll: props.condition.keyword?.value.all || '',
        keywordNot: props.condition.keyword?.value.not || '',

        // 詳細条件：ジャンル価格分布
        show_num: cloneDeep(props.condition.show_num) || 10,
        makerDisplayNumList:
          cloneDeep(props.condition.makerDisplayNumList) ||
          Array.from({ length: 20 }, (_, i) => ({
            value: i + 1,
            label: i + 1
          })),
        cutType: cloneDeep(props.condition.cutType) || '0',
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
        differ_price:
          cloneDeep(props.condition.differ_price) ||
          props.entConditionPanelDifferPrice,
        culculatePriceEnd: null,
        // other_price は other_price または include_threshold_statistics から読み込む（互換性のため）
        other_price: props.condition.other_price !== undefined && props.condition.other_price !== null
          ? cloneDeep(props.condition.other_price)
          : (props.condition.include_threshold_statistics !== undefined && props.condition.include_threshold_statistics !== null
            ? cloneDeep(props.condition.include_threshold_statistics)
            : 1),
        isIncludeLabelList: computed(() => [
          { label: $t('$stat_include'), value: 1 },
          { label: $t('$stat_not_include'), value: 0 }
        ]),
        is_include_others: props.condition.is_include_others !== undefined && props.condition.is_include_others !== null
          ? cloneDeep(props.condition.is_include_others)
          : 1,
        makerDisplayNumDisabled: false,
        differNumDisabled: false,
        differPriceDisabled: false,
        priceMaxDisabled: false,
        // アルゴリズム
        algorithm: '',
        showKeywordOptionDialog: false
      }
    }

    const state = reactive(getInitialState(props))

    const dateType = ref(props.condition.dateType)
    const sortList = computed(() => {
      const isWeek = dateType.value === 'week_a' || dateType.value === 'week_b'
      return [
        {
          value: 'first_month',
          label: isWeek ? $t('$stat_first_week') : $t('$stat_first_month')
        },
        {
          value: 'last_month',
          label: isWeek ? $t('$stat_last_week') : $t('$stat_last_month')
        },
        {
          value: 'total',
          label: $t('$stat_total')
        }
      ]
    })

    watch(
      () => state.algorithm,
      () => {
        onChangeDetailState()
      }
    )

    // tab３．5,７JAN別人気商品・人気商品・人気ショップの処理ーーーーー

    function onChangeKeyWord(obj) {
      state.keyword = obj
      onChangeDetailState()
    }

    // tab7のジャンル価格分布の処理ーーーーー
    function changeDifferPrice() {
      state.differ_price = state.differ_price.replace(/\D/g, '')
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }

    // フィルタ側の最低価格が変更されたときこれをキック
    function changePriceMin() {
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '2') {
        // 分割数指定
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }

    // フィルタ側の最高価格が変更されたときこれをキック
    function changePriceMax() {
      if (state.cutType === '2') {
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }

    // 金額範囲の自動計算
    function watchDifferPrice() {
      if (state.other_price * 1 > 0) {
        if (props.price_start > 0) {
          state.differ_price =
            Math.floor(
              (props.price_end - props.price_start) /
                (state.differ_num - 2) /
                100
            ) * 100
        } else {
          state.differ_price =
            Math.floor(
              (props.price_end - props.price_start) /
                (state.differ_num - 1) /
                100
            ) * 100
        }
      } else {
        state.differ_price =
          Math.floor(
            (props.price_end - props.price_start) / state.differ_num / 100
          ) * 100
      }
    }

    // 価格の最大値を自動設定
    function watchPriceEnd() {
      if (state.other_price * 1 > 0) {
        if (props.price_start > 0) {
          state.culculatePriceEnd =
            (props.price_start * 1 +
              (state.differ_num - 2) * state.differ_price) *
            1
        } else {
          state.culculatePriceEnd =
            (props.price_start * 1 +
              (state.differ_num - 1) * state.differ_price) *
            1
        }
      } else {
        state.culculatePriceEnd =
          (props.price_start * 1 + state.differ_num * state.differ_price * 1) *
          1
      }
      emit('onCulculatePriceEnd', state.culculatePriceEnd)
    }

    // 分割数の自動計算
    function watchDifferNum() {
      if (state.other_price * 1 > 0) {
        if (props.price_start > 0) {
          state.differ_num =
            Math.ceil(
              (props.price_end - props.price_start) / (state.differ_price * 1)
            ) +
              2 >
            10
              ? 10
              : Math.ceil(
                  (props.price_end - props.price_start) /
                    (state.differ_price * 1)
                ) + 2
        } else {
          state.differ_num =
            Math.ceil(
              (props.price_end - props.price_start) / (state.differ_price * 1)
            ) +
              1 >
            10
              ? 10
              : Math.ceil(
                  (props.price_end - props.price_start) /
                    (state.differ_price * 1)
                ) + 1
        }
      } else {
        state.differ_num =
          Math.ceil(
            (props.price_end - props.price_start) / (state.differ_price * 1)
          ) > 10
            ? 10
            : Math.ceil(
                (props.price_end - props.price_start) / (state.differ_price * 1)
              )
        if (state.differ_num < 2) {
          state.differ_num = 2
        }
      }
    }

    function onChangeDetailState() {
      emit('onChangeDetailState', state)
    }

    function changePriceMaxDisabled() {
      emit('onChangePriceMaxDisabled', state.priceMaxDisabled)
    }

    function initEntPanelCondition() {
      emit('onChangeDetailState', state)
    }

    onMounted(() => {
      initEntPanelCondition()
    })

    watch(
      () => props.condition.maker_title,
      (newVal, oldVal) => {
        if (
          props.condition.maker_title &&
          props.condition.segment_type === 'maker'
        ) {
          // state.show_num = 1
          state.makerDisplayNumDisabled = true
        } else {
          state.makerDisplayNumDisabled = false
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    watch(
      () => state.cutType,
      (newVal, oldVal) => {
        if (state.cutType === '0') {
          // 不计算
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = false
          changePriceMaxDisabled()
        } else if (state.cutType === '1') {
          // 最大值计算
          state.priceMaxDisabled = true
          state.differNumDisabled = false
          state.differPriceDisabled = false
          changePriceMaxDisabled()
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = true
          changePriceMaxDisabled()
          watchDifferPrice()
        } else if (state.cutType === '3') {
          // 金额指定
          state.priceMaxDisabled = false
          state.differNumDisabled = true
          state.differPriceDisabled = false
          changePriceMaxDisabled()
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

    // タブ切り替え後、検索が走る前に、親側のstateを更新する
    watch(
      () => props.tab,
      () => {
        emit('onChangeDetailState', state)
      }
    )

    watch(
      () => props.entConditionPanelDifferPrice,
      (newVal, oldVal) => {
        state.differ_price = newVal
      }
    )

    watch(
      () => props.price_start,
      (newVal, oldVal) => {
        changePriceMin()
      }
    )

    watch(
      () => props.price_end,
      (newVal, oldVal) => {
        changePriceMax()
      }
    )

    // 保存条件が適応された際に、stateを更新する
    watch(
      () => props.condition,
      () => {
        state.show_num = props.condition.show_num
        state.cutType = props.condition.cutType
        state.differ_num = props.condition.differ_num
        state.differ_price = props.condition.differ_price
        // other_price は other_price または include_threshold_statistics から読み込む（互換性のため）
        if (props.condition.other_price !== undefined && props.condition.other_price !== null) {
          state.other_price = props.condition.other_price
        } else if (props.condition.include_threshold_statistics !== undefined && props.condition.include_threshold_statistics !== null) {
          state.other_price = props.condition.include_threshold_statistics
        }
        if (props.condition.is_include_others !== undefined && props.condition.is_include_others !== null) {
          state.is_include_others = props.condition.is_include_others
        }
        state.sort_type =
          typeof props.condition.sort_type === 'string' &&
          props.condition.sort_type.trim() !== ''
            ? props.condition.sort_type
            : 'total'
        state.keyword = props.condition.keyword
          ? props.condition.keyword
          : state.keyword || {
              key: '',
              value: {
                have: '',
                all: '',
                or: '',
                not: ''
              }
            }
        state.keywordLike = props.condition.keyword?.value.have || ''
        state.keywordOr = props.condition.keyword?.value.or || ''
        state.keywordAll = props.condition.keyword?.value.all || ''
        state.keywordNot = props.condition.keyword?.value.not || ''
        dateType.value = props.condition.date_type || ''
      }
    )

    watch(
      () => props.initAlgorithm,
      () => {
        state.algorithm = props.initAlgorithm
      }
    )

    function handleDeleteKeywordHistory(keywordList) {
      localStorage.setItem('keyWordList', JSON.stringify(keywordList))
      emit('onChangeKeywordList', keywordList)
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

    return {
      ...toRefs(state),
      changeDifferPrice,
      changePriceMin,
      changePriceMax,
      onChangeDetailState,
      onChangeKeyWord,
      handleDeleteKeywordHistory,
      placeholderValue,
      sortList,
      StatType
    }
  }
}
</script>

<style scoped>
.popular-container-flex {
  display: flex;
  gap: 40px;
  margin-bottom: 20px;
}

.label-bottom-margin {
  margin-bottom: 5px;
}

.grid-item {
  text-align: center;
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.keyword-input {
  width: 100%;
}

.grid-item-flex label {
  white-space: nowrap; /* テキストの折り返しを防止 */
}

.grid-item-column-1-vertical {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.grid-item-column-1-vertical-center {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: center;
}

.grid-container-5column {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(5, 1fr);
  justify-items: start;
}

.partial-border-container {
  display: flex;
  gap: 40px;
  position: relative;
}

.partial-border-container::before {
  border-top: 1px solid #dcdfe6;
  content: '';
  left: 0;
  position: absolute;
  top: 0;
  width: 40%; /* 左側 30% のみ */
}

.bold {
  font-weight: bold;
}

.keyword-option-container {
  width: 600px;
}

.search-option-warning {
  color: red;
  font-size: 12px;
  margin: 5px 0;
}

.keyword-option-button {
  background: #f0f0f0;
  background-image: none;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  display: inline-block;
  font-size: 14px;
  font-weight: normal;
  line-height: 1.428;
  padding: 6px 12px 7px;
  padding: 6px 12px;
  text-align: center;
  touch-action: manipulation;
  vertical-align: middle;
  white-space: nowrap;
}
</style>
