<template>
  <div>
    <Toggle fullWidth="true">
      <template #title>
        {{ $t('$stat_show_category') }}
      </template>
      <template #content>
        <!-- JAN別人気商品・人気商品・人気ショップタブ -->
        <div
          v-if="tab === '3' || tab === '4' || tab === '5'"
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
            v-if="tab === '3' || tab === '5'"
            class="keyword-option-container"
          >
            <div>
              <div class="label-bottom-margin">
                <label class="bold">
                  {{ $t('$stat_search_btn') }}
                </label>
                <label>（{{ $t('$stat_placholder_jan') }}）</label>
              </div>

              <div class="grid-container-2column">
                <div class="grid-item-flex">
                  <label>{{ $t('$stat_key_like') }}</label>
                  <el-input
                    v-model="keywordLike"
                    @input="onChangeKeyWord"
                    :placeholder="$t('$stat_key_like_placholder')"
                    class="keyword-input"
                  ></el-input>
                </div>
                <div class="grid-item-flex">
                  <label>{{ $t('$stat_key_or') }}</label>
                  <el-input
                    v-model="keywordOr"
                    :placeholder="$t('$stat_key_or_placholder')"
                    @input="onChangeKeyWord"
                    class="keyword-input"
                  ></el-input>
                </div>

                <div class="grid-item-flex">
                  <label>{{ $t('$stat_key_all') }}</label>
                  <el-input
                    v-model="keywordAll"
                    :placeholder="$t('$stat_key_all_placholder')"
                    @input="onChangeKeyWord"
                    class="keyword-input"
                  ></el-input>
                </div>
                <div class="grid-item-flex">
                  <label>{{ $t('$stat_key_not') }}</label>
                  <el-input
                    v-model="keywordNot"
                    :placeholder="$t('$stat_key_not_placholder')"
                    @input="onChangeKeyWord"
                    class="keyword-input"
                  ></el-input>
                </div>
              </div>
            </div>

            <div v-if="keywordList.length > 0">
              <div class="label-bottom-margin">
                <label class="bold">
                  {{ $t('$stat_key_search_history') }}
                </label>
              </div>
              <div class="key-content">
                <span
                  v-for="(item, index) in keywordList"
                  :key="index"
                  class="keyList"
                >
                  <span @click="handleClickKeywordHistory(item)">
                    {{ item.key }}
                  </span>
                  <i
                    class="fas fa-times"
                    @click="handleDeleteKeywordHistory(index)"
                  ></i>
                </span>
              </div>
            </div>
          </div>
        </div>
        <!-- ジャンル価格分布タブ -->
        <div v-if="tab === '7'" class="grid-container-5column">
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
            'partial-border-container': tab !== '1' && tab !== '2'
          }"
        >
          <SelectAlgorithmsRadio :market="market" v-model="algorithm" />
        </div>
      </template>
    </Toggle>
  </div>
</template>
<script>
import { reactive, toRefs, computed, watch, onMounted } from 'vue'

import { cloneDeep, trim } from 'lodash'

import Toggle from 'src/components/Toggle.vue'

import SelectAlgorithmsRadio from '../component/SelectAlgorithmsRadio.vue'

import { $t } from '@/boot/i18n'
import NSelect from '@/components/form/NSelect.vue'

export default {
  name: 'EntSearchConditionDetail',
  components: {
    Toggle,
    SelectAlgorithmsRadio,
    NSelect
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
        sort_type: cloneDeep(props.condition.sort_type) || 'total',
        sortList: computed(() => [
          { value: 'first_month', label: $t('$stat_first_month') },
          { value: 'last_month', label: $t('$stat_last_month') },
          { value: 'total', label: $t('$stat_total') }
        ]),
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
        other_price:
          cloneDeep(props.condition.include_threshold_statistics) || 0,
        isIncludeLabelList: computed(() => [
          { label: $t('$stat_include'), value: 1 },
          { label: $t('$stat_not_include'), value: 0 }
        ]),
        is_include_others: cloneDeep(props.condition.is_include_others) || 0,
        makerDisplayNumDisabled: false,
        differNumDisabled: false,
        differPriceDisabled: false,
        priceMaxDisabled: false,
        // アルゴリズム
        algorithm: ''
      }
    }

    const state = reactive(getInitialState(props))

    watch(
      () => state.algorithm,
      () => {
        onChangeDetailState()
      }
    )

    // tab３．5,７JAN別人気商品・人気商品・人気ショップの処理ーーーーー

    function onChangeKeyWord() {
      const obj = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
      if (state.keywordLike !== '') {
        obj.key += trim(state.keywordLike)
        obj.value.have = trim(state.keywordLike)
      }
      if (state.keywordAll !== '') {
        if (obj.key) {
          obj.key += '&&' + '"' + state.keywordAll + '"'
        } else {
          obj.key += '"' + state.keywordAll + '"'
        }

        obj.value.all = trim(state.keywordAll)
      }
      if (state.keywordOr !== '') {
        state.keywordOr = state.keywordOr.replace(/\s/gi, ' ')
        const arr = state.keywordOr.split(' ')
        obj.value.or = trim(state.keywordOr)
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
      if (state.keywordNot !== '') {
        state.keywordNot = state.keywordNot.replace(/\s/gi, ' ')
        obj.value.not = trim(state.keywordNot)
        const arr = state.keywordNot.split(' ')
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
        state.other_price = props.condition.other_price
        state.is_include_others = props.condition.is_include_others
        state.sort_type = props.condition.sort_type
        state.keyword = props.condition.keyword
        state.keywordLike = props.condition.keyword?.value.have || ''
        state.keywordOr = props.condition.keyword?.value.or || ''
        state.keywordAll = props.condition.keyword?.value.all || ''
        state.keywordNot = props.condition.keyword?.value.not || ''
      }
    )

    watch(
      () => props.initAlgorithm,
      () => {
        state.algorithm = props.initAlgorithm
      }
    )

    function handleClickKeywordHistory(param) {
      state.keywordLike = param.value.have
      state.keywordOr = param.value.or
      state.keywordAll = param.value.all
      state.keywordNot = param.value.not
      onChangeKeyWord()
    }

    function handleDeleteKeywordHistory(index) {
      const keywordList = cloneDeep(props.keywordList)
      keywordList.splice(index, 1)
      keywordList.forEach((item, index) => {
        if (item === '') {
          keywordList.splice(index, 1)
        }
      })
      localStorage.setItem('keyWordList', JSON.stringify(keywordList))
      emit('onChangeKeywordList', keywordList)
    }

    return {
      ...toRefs(state),
      changeDifferPrice,
      changePriceMin,
      changePriceMax,
      onChangeDetailState,
      onChangeKeyWord,
      handleClickKeywordHistory,
      handleDeleteKeywordHistory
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
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.keyword-input {
  width: 220px;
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
  gap: 10px;
  text-align: center;
}

.grid-container-2column {
  display: grid;
  grid-template-columns: 350px auto;
  gap: 20px;
  row-gap: 20px; /* 縦方向の間隔を20pxに */
}

.grid-container-5column {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  justify-items: start;
}

.partial-border-container {
  position: relative;
  display: flex;

  gap: 40px;
}

.partial-border-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 40%; /* 左側 30% のみ */
  border-top: 1px solid #dcdfe6;
}

.ent-search-condition-detail label {
  font-size: 12px;
}

.bold {
  font-weight: bold;
}

.keyword-option-container {
  display: flex;
  gap: 20px;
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
</style>
