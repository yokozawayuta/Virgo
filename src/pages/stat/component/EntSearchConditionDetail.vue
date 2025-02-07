<template>
  <div>
    <Toggle fullWidth="true">
      <template #title>
        {{ $t('$stat_show_category') }}
      </template>
      <template #content>
        <!-- ジャンル価格分布 -->
        <div v-if="tab === '7'" class="grid-container-6column">
          <div class="grid-item">
            <label>
              {{
                group_type === 'maker'
                  ? $t('$stat_maker_num')
                  : $t('$stat_brand_num')
              }}
            </label>

            <NSelect
              v-model="makerDisplayNum"
              :disabled="makerDisplayNumDisabled"
              :dataList="makerDisplayNumList"
              id="makerDisplayNumId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <label>
              {{ $t('$stat_cut_way') }}
            </label>
            <NSelect
              v-model="cutType"
              :dataList="cutList"
              id="showTypeId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <label>
              {{ $t('$stat_cut_num') }}
            </label>
            <NSelect
              v-model="differ_num"
              :dataList="differList"
              :disabled="differNumDisabled"
              id="cutListId"
              @change="onChangeDetailState"
            ></NSelect>
          </div>
          <div class="grid-item">
            <span class="title">{{ $t('$stat_money_scope') }}</span>
            <el-input
              v-model="differ_price"
              @input="changeDifferPrice"
              :disabled="differPriceDisabled"
              :placeholder="$t('$stat_differPrice_placeholder')"
              @change="onChangeDetailState"
            ></el-input>
          </div>

          <div class="grid-item">
            <span class="title">{{ $t('$stat_min') }}</span>
            <el-input
              v-model="priceStart"
              @input="changePriceMin"
              :placeholder="$t('$stat_priceStart_placeholder')"
              @change="onChangeDetailState"
            ></el-input>
            <span class="title">{{ $t('$stat_max') }}</span>
            <el-input
              v-model="priceEnd"
              @input="changePriceMax"
              :disabled="priceMaxDisabled"
              :placeholder="$t('$stat_priceEnd_placeholder')"
              @change="onChangeDetailState"
            ></el-input>
          </div>
          <div class="grid-item">
            <label>{{ $t('$stat_statistics_value') }}</label>

            <NSelect
              v-model="other_price"
              :dataList="isIncludeLabelList"
              id="includeThresholdStatId"
              @change="onChangeDetailState"
            ></NSelect>

            <label>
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
        <div class="partial-border-container">
          <label class="algo-label">{{ $t('$condition25') }}</label>
          <SelectAlgorithmsRadio :market="market" v-model="algorithm" />
        </div>
      </template>
    </Toggle>
  </div>
</template>
<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { cloneDeep } from 'lodash'

import Toggle from 'src/components/Toggle.vue'

import SelectAlgorithmsRadio from '../component/SelectAlgorithmsRadio.vue'

import { $t } from '@/boot/i18n'
import NSelect from '@/components/form/NSelect.vue'
import store from '@/store/index.js'

export default {
  name: 'EntSearchConditionPanel',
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
    }
  },
  emit: ['onChangeDetailState'],

  setup(props, { emit }) {
    function getInitialState() {
      return {
        // 基本項目のパラメータ 表示や切り替える用途
        group_type: computed(() => props.condition.group_type || 'maker'),
        show_type: computed(() => props.condition.show_type || '0'),
        // 詳細条件のパラメータ
        makerDisplayNum: cloneDeep(props.condition.makerDisplayNum) || 10,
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
        differ_price: cloneDeep(props.condition.differ_price) || 0,
        priceStart: cloneDeep(props.condition.priceStart) || 0,
        priceEnd: cloneDeep(props.condition.priceEnd) || null,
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

    function changeDifferPrice() {
      state.differ_price = state.differ_price.replace(/\D/g, '')
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '3') {
        watchDifferNum()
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

    function changePriceMax() {
      state.priceEnd = state.priceEnd.replace(/\D/g, '')
      if (state.cutType === '2') {
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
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

    function reflectAlgorithmToStore() {
      store.commit('example/setCalculation', {
        market: props.market,
        calculation: state.algorithm
      })
    }

    function onChangeDetailState() {
      reflectAlgorithmToStore()
      emit('onChangeDetailState', state)
    }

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
          // state.show_num = cloneDeep(props.condition.show_num) || 10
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

    return {
      ...toRefs(state),
      changeDifferPrice,
      changePriceMin,
      changePriceMax,
      onChangeDetailState
    }
  }
}
</script>

<style scoped>
.grid-item {
  text-align: center;
}
.grid-item-flex {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.grid-item-flex label {
  white-space: nowrap; /* テキストの折り返しを防止 */
}

.grid-item-column-1-vertical {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.grid-container-6column {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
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

.algo-label {
  margin-top: 6px;
}
</style>
