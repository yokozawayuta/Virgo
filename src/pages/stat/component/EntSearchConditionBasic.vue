<template>
  <Toggle :fullWidth="true">
    <template #title>{{ $t('$standardParams') }}</template>
    <template #content>
      <div class="standard-flex standard-flex--outer">
        <div class="form-col-lg" :class="currentLang == 'en-us' ? 'en-us' : ''">
          <GenreSelector
            :initialMenuData="genreMenuData"
            :selectedMenu="genreData"
            :selectedTagMenu="tagData"
            :market="condition.market"
            :isEnt="true"
            @onSelect="handleSelectGenre"
            @onSelectTag="handleSelectTag"
            :tab="tab"
          />
          <div class="field-wrapper-center" v-if="isPriceSegmentNumActivated">
            <label class="field-label">{{ $t('$trend_index2') }}</label>
            <NSelect
              v-model="price_segment_num"
              :dataList="priceSegmentList"
              @change="handleChangePanelCondition"
            ></NSelect>
          </div>
        </div>
        <div class="standard-right-pane">
          <div class="standard-flex standard-flex--inner mb10">
            <div
              class="form-col-md"
              :class="currentLang == 'en-us' ? 'en-us' : ''"
            >
              <div class="field-wrapper mb10">
                <el-tooltip
                  class="box-item"
                  :content="$t('$weeklyTooltip')"
                  placement="bottom"
                  effect="light"
                  :offset="1"
                >
                  <label class="field-label" style="line-height: 34px">
                    {{ $t('$aggregationGranularity') }}
                  </label>
                </el-tooltip>
                <NCustomSelect
                  :model-value="periodType"
                  :dataList="periodOptions"
                  class="form-md"
                  @update:model-value="handlePeriodTypeChange"
                  :language="currentLang"
                ></NCustomSelect>
              </div>
              <div
                class="field-wrapper mb10"
                :class="currentLang == 'en-us' ? 'en-us' : ''"
              >
                <label
                  v-if="date_type === DATE.MONTH"
                  class="field-label leading-34"
                  :class="currentLang == 'en-us' ? 'en-us' : ''"
                >
                  {{ $t('$condition42') }}
                </label>
                <label
                  v-else
                  class="field-label leading-34"
                  :class="currentLang == 'en-us' ? 'en-us' : ''"
                >
                  {{ $t('$condition40') }}
                </label>

                <template v-if="date_type === DATE.WEEK_A">
                  <!--週次A-->
                  <DatePickerWeekStart
                    v-model:startDate="date_start"
                    :market="condition.market"
                    :monthList="monthList"
                    :periodType="periodType"
                    class="form-md deep"
                    ref="startPicker"
                  />
                </template>
                <template v-if="date_type === DATE.WEEK_B">
                  <!--週次B-->
                  <DatePickerDateRangeStart
                    key="week-b-start"
                    v-model:startDate="date_start"
                    :market="condition.market"
                    :monthList="monthList"
                    class="form-md deep"
                    @update:dateType="date_type = $event"
                    ref="startPicker"
                  />
                </template>
                <template v-if="date_type === DATE.MONTH">
                  <div>
                    <!--月次-->
                    <DatePickerMonthRange
                      key="month"
                      v-model:startMonth="selectedStartDate"
                      v-model:endMonth="selectedEndDate"
                      v-model:dateType="date_type"
                      :market="condition.market"
                      :monthList="genreMonthList ?? monthList"
                      class="form-md mb10"
                      @onChange="handleChangePanelCondition"
                    />
                    <!-- 「比較する」. ジャンル規模,ジャンル情勢,ジャンル価格分布, の場合に表示する -->
                    <div
                      v-if="
                        [
                          StatType.SCALE,
                          StatType.TREND,
                          StatType.CATEGORY_PRICE
                        ].includes(tab)
                      "
                      class="grid-item-flex flex-end spacing"
                      style="width: 100%"
                    >
                      <el-switch
                        size="small"
                        v-model="isComparisonActive"
                        @change="handleComparisonChange"
                      />
                      <div class="switch-label">
                        {{ $t('$stat_comparison_switch_label') }}
                      </div>
                    </div>
                  </div>
                </template>
              </div>
              <!--週次だけフォーム2つ-->
              <div
                class="field-wrapper"
                :class="currentLang == 'en-us' ? 'en-us' : ''"
              >
                <!--週次A-->
                <label
                  v-if="date_type === DATE.WEEK_A"
                  class="field-label"
                  :class="currentLang == 'en-us' ? 'en-us' : ''"
                  style="line-height: 34px"
                >
                  {{ $t('$condition41') }}
                </label>
                <template v-if="date_type === DATE.WEEK_A">
                  <DatePickerWeekEnd
                    v-model:endDate="date_end"
                    :market="condition.market"
                    :monthList="monthList"
                    :periodType="periodType"
                    :startDate="date_start"
                    class="form-md deep"
                    ref="endPicker"
                  />
                </template>
                <!--週次B-->
                <label
                  v-if="date_type === DATE.WEEK_B"
                  class="field-label"
                  :class="currentLang == 'en-us' ? 'en-us' : ''"
                  style="line-height: 34px"
                >
                  {{ $t('$condition41') }}
                </label>
                <template v-if="date_type === DATE.WEEK_B">
                  <DatePickerDateRangeEnd
                    key="week-b-end"
                    :startDate="date_start"
                    v-model:endDate="date_end"
                    :market="condition.market"
                    :monthList="monthList"
                    class="form-md deep"
                    @update:dateType="date_type = $event"
                    ref="endPicker"
                  />
                </template>
              </div>
            </div>
            <div
              class="form-col-md"
              :class="currentLang == 'en-us' ? 'en-us' : ''"
            >
              <div class="field-wrapper mb10" v-if="showList.length > 0">
                <div>
                  <label
                    class="field-label double"
                    :class="
                      currentLang === 'en-us'
                        ? 'en-us-90'
                        : currentLang === 'zh-cn'
                        ? 'zh-cn'
                        : ''
                    "
                  >
                    {{ $t('$salesEstimate') }}
                    <br />
                    ({{ $t('$indicator') }})
                  </label>
                </div>
                <div>
                  <el-select
                    :modelValue="show_type"
                    @update:modelValue="handleChangeShowType"
                    class="form-sm"
                  >
                    <el-option
                      v-for="item in showList"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </div>
              </div>
              <div
                class="field-wrapper-center"
                v-if="[StatType.SCALE, StatType.TREND].includes(tab)"
              >
                <label
                  class="field-label"
                  :class="
                    currentLang === 'en-us'
                      ? 'en-us-90'
                      : currentLang === 'zh-cn'
                      ? 'zh-cn'
                      : ''
                  "
                >
                  {{ $t('$trend_index1') }}
                </label>
                <NSelect
                  v-model="segment_type"
                  :dataList="segmentList"
                  @change="handleChangePanelCondition"
                  class="form-sm deep"
                ></NSelect>
              </div>
              <div
                class="field-wrapper-center"
                v-else-if="tab === StatType.CATEGORY_PRICE"
              >
                <label class="field-label">{{ $t('$trend_index1') }}</label>
                <NSelect
                  v-model="group_type"
                  :dataList="groupList"
                  @change="handleChangePanelCondition"
                  class="form-sm deep"
                ></NSelect>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Toggle>
</template>
<script>
import {
  ref,
  reactive,
  toRefs,
  computed,
  watch,
  onMounted,
  nextTick
} from 'vue'
import { useI18n } from 'vue-i18n'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import { StatType } from '../statType'

import { $t } from '@/boot/i18n'
import DatePickerDateRangeEnd from '@/components/DatePickerDateRangeEnd.vue'
import DatePickerDateRangeStart from '@/components/DatePickerDateRangeStart.vue'
import DatePickerMonthRange from '@/components/DatePickerMonthRange'
import DatePickerWeekEnd from '@/components/DatePickerWeekEnd'
import DatePickerWeekStart from '@/components/DatePickerWeekStart'
import Toggle from '@/components/Toggle.vue'
import NCustomSelect from '@/components/form/NCustomSelect'
import NSelect from '@/components/form/NSelect'
import { getMonthsInRange } from '@/util/date.js'
export default {
  name: 'EntSearchConditionBasic',
  components: {
    Toggle,
    GenreSelector,
    NSelect,
    NCustomSelect,
    DatePickerWeekStart,
    DatePickerWeekEnd,
    DatePickerMonthRange,
    DatePickerDateRangeStart,
    DatePickerDateRangeEnd
  },

  props: {
    condition: {
      type: Object,
      required: true,
      default: () => ({})
    },
    monthList: {
      type: Array,
      default: () => []
    },
    genreMenuData: {
      type: Array,
      default: () => []
    },
    initialGenreData: {
      type: Object,
      default: () => null
    },
    initialTagData: {
      type: Object,
      default: () => null
    },
    tab: {
      type: String,
      default: ''
    }
  },
  emits: [
    'onChangeBasicState',
    'onChangeMonthList',
    'onComparisonActivated',
    'onMonthlyReset'
  ],

  setup(props, { emit, expose }) {
    const { locale } = useI18n()
    const state = reactive(getInitialState(props))
    const endPicker = ref(null)
    const startPicker = ref(null)
    const hasMounted = ref(false)
    function getInitialState() {
      return {
        date_start: cloneDeep(props.condition.date_start),
        date_end: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthList),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        tagData: cloneDeep(props.initialTagData),
        segment_type: cloneDeep(props.condition.segment_type) || 'category',
        group_type: cloneDeep(props.condition.group_type) || 'maker',
        price_segment_num: cloneDeep(props.condition.price_segment_num) || 10,
        genreMonthList: null,
        date_type: props.condition.date_type,
        periodOptions: [
          {
            // 情報の集計粒度のリスト
            value: 1,
            label: `${$t('$weekA')}`,
            remark: `${$t('$monday')}~${$t('$sunday')}`
          },
          {
            // 情報の集計粒度のリスト
            value: 2,
            label: `${$t('$weekB')}`,
            remark: $t('$freeSelect')
          },
          {
            value: 30, // 月次 月間統計の場合、日付形式は「DatePicker-ym」形式に設定させる
            label: $t('$monthly'),
            remark: `${$t('$startOfMonth')}~${$t('$endOfMonth')}`
          }
        ],
        periodType:
          props.condition.date_type === 'month'
            ? 30
            : props.condition.date_type === 'week_b'
            ? 2
            : 1,
        isComparisonActive:
          cloneDeep(props.condition.isComparisonActive) || false,
        isWeekToMonth: cloneDeep(props.condition.isWeekToMonth)
      }
    }

    const segmentList = computed(() => [
      { value: 'category', label: $t('$trend_index5') },
      { value: 'maker', label: $t('$trend_index6') },
      { value: 'brand', label: $t('$trend_index18') },
      { value: 'gender', label: $t('$trend_index8') },
      { value: 'price_segment', label: $t('$trend_index9') }
    ])

    const groupList = computed(() => [
      { value: 'maker', label: $t('$condition10') },
      { value: 'brand', label: $t('$condition3') }
    ])

    const priceSegmentList = [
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

    const TYPE_MAP = {
      1: 'week_a', // 週次A
      2: 'week_b', // 週次B
      30: 'month' // 月次
    }

    const DATE = {
      WEEK_A: TYPE_MAP[1],
      WEEK_B: TYPE_MAP[2],
      MONTH: TYPE_MAP[30]
    }

    const selectedStartDate = computed({
      get: () => state.date_start,
      set: (newVal) => {
        state.date_start = newVal
      }
    })

    const selectedEndDate = computed({
      get: () => state.date_end,
      set: (newVal) => {
        state.date_end = newVal
      }
    })

    function handleSelectGenre(selectedMenu, menuArr) {
      state.genreData = selectedMenu
      const newGenreArr = menuArr.map((item) => ({
        cid_path: item.value,
        unique_key: item.uniqueKey,
        title: item.name
      }))
      newGenreArr.unshift({
        cid_path: '',
        unique_key: '',
        title: $t('$condition5')
      })
      resetSelectableMonthRange(selectedMenu.dateStart, selectedMenu.dateEnd)
      state.genreArr = newGenreArr
      emit('onChangeBasicState', { ...state })
      // 通知
      if (!state.date_start || !state.date_end) {
        ElMessage.error($t('$failedToResetPeriod'))
      }
    }

    function resetSelectableMonthRange(dateStart, dateEnd) {
      const monthRange = getMonthsInRange(dateStart, dateEnd)
      state.genreMonthList = monthRange

      const normalizeToMonth = (val) =>
        /^\d{4}-\d{2}-\d{2}$/.test(val)
          ? dayjs(val, 'YYYY-MM-DD').format('YYYY-MM')
          : val

      const baseMonthList = state.genreMonthList ?? state.monthList
      const extendedMonthList = Array.from(
        new Set([
          ...baseMonthList,
          dayjs().subtract(1, 'month').format('YYYY-MM'),
          dayjs().format('YYYY-MM')
        ])
      )

      if (state.date_type === DATE.MONTH) {
        const currStartMonth = normalizeToMonth(state.date_start)
        if (!baseMonthList.includes(currStartMonth)) {
          state.date_start = baseMonthList[baseMonthList.length - 1]
        }
        const currEndMonth = normalizeToMonth(state.date_end)
        if (!baseMonthList.includes(currEndMonth)) {
          state.date_end = baseMonthList[baseMonthList.length - 1]
        }
      } else if (
        state.date_type === DATE.WEEK_A ||
        state.date_type === DATE.WEEK_B
      ) {
        const currStartMonth = normalizeToMonth(state.date_start)
        const currEndMonth = normalizeToMonth(state.date_end)

        const isStartOutOfRange = !extendedMonthList.includes(currStartMonth)
        const isEndOutOfRange = !extendedMonthList.includes(currEndMonth)

        const gapTooLargeOrReversed = (() => {
          if (!state.date_start || !state.date_end) return false
          const start = dayjs(state.date_start, 'YYYY-MM-DD')
          const end = dayjs(state.date_end, 'YYYY-MM-DD')
          const diff = end.diff(start, 'day')
          return diff < 0 || diff > 183
        })()

        if (isStartOutOfRange || isEndOutOfRange || gapTooLargeOrReversed) {
          if (state.date_type === DATE.WEEK_A) {
            startPicker.value?.initDefaultDate()
            endPicker.value?.initDefaultDate()
          } else if (state.date_type === DATE.WEEK_B) {
            startPicker.value?.reset()
            endPicker.value?.initDefaultDate()
          }

          ElMessage({
            message: $t('$resetByChanges'),
            duration: 3000,
            type: 'info'
          })
        }
      }
    }

    const showList = computed(() => {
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

    function handleChangeShowType(value) {
      state.show_type = value
      emit('onChangeBasicState', { ...state })
    }

    function handleSelectTag(tagData) {
      state.tagData = tagData
      emit('onChangeBasicState', { ...state })
    }

    function handleChangePanelCondition() {
      if (!hasMounted.value) return
      emit('onChangeBasicState', { ...state })
    }

    function handleComparisonChange(value) {
      state.isComparisonActive = value
      emit('onComparisonActivated', state)
    }

    onMounted(() => {
      handleChangePanelCondition()
    })

    // 保存条件が適応された際に、stateを更新する
    watch(
      () => props.condition,
      () => {
        state.date_start = props.condition.date_start
        state.date_end = props.condition.date_end
        state.show_type = props.condition.show_type
        state.segment_type = props.condition.segment_type
        state.group_type = props.condition.group_type
        state.price_segment_num = props.condition.price_segment_num
      }
    )

    // 特定属性の変化を監視し、深層属性の更新を確実に検出する
    watch(
      () => props.condition.segment_type,
      (newVal) => {
        if (newVal !== undefined) {
          state.segment_type = newVal
        }
      }
    )

    const isPriceSegmentNumActivated = computed(() => {
      return (
        state.segment_type === 'price_segment' &&
        [StatType.SCALE, StatType.TREND].includes(props.tab)
      )
    })

    const currentLang = computed(() => {
      return locale.value
    })

    function mapPeriodToDateType(val) {
      return TYPE_MAP[val] || DATE.MONTH
    }

    function handlePeriodTypeChange(val) {
      return new Promise((resolve) => {
        const prevDateType = state.date_type
        const newDateType = mapPeriodToDateType(val)
        if (prevDateType === newDateType) return

        // 「週から月」への遷移かどうかを判定
        state.isWeekToMonth =
          prevDateType !== DATE.MONTH && newDateType === DATE.MONTH
        if (state.isWeekToMonth) {
          emit('onMonthlyReset')
        }
        if (val === state.periodType && newDateType === state.date_type) {
          return
        }
        state.date_type = newDateType
        Object.assign(state, {
          periodType: val,
          date_type: newDateType,
          date_start: '',
          date_end: '',
          isComparisonActive:
            newDateType === DATE.MONTH ? state.isComparisonActive : false
        })
        emit('onChangeBasicState', { ...state })
        if (!state.periodType) {
          ElMessage.error($t('$failedToResetType'))
        } else {
          ElMessage({
            message: $t('$resetByPeriodType'),
            duration: 3000,
            type: 'info'
          })
        }
        nextTick(() => {
          resolve()
        })
      })
    }
    expose({ handlePeriodTypeChange })

    function isValid7DayBlock(start, end) {
      const s = dayjs(start, 'YYYY-MM-DD')
      const e = dayjs(end, 'YYYY-MM-DD')
      const diff = e.diff(s, 'day')
      return diff >= 6 && (diff + 1) % 7 === 0
    }

    onMounted(() => {
      hasMounted.value = true
    })

    watch(
      () => props.initialGenreData,
      (newGenreData) => {
        state.genreData = newGenreData
      }
    )

    watch(
      () => props.initialTagData,
      (newTagData) => {
        state.tagData = newTagData
      }
    )

    watch(
      () => [state.date_start, state.date_end, state.periodType],
      ([newStart, newEnd, period]) => {
        if (period === 30) {
          let updated = false
          if (newStart && /^\d{4}-\d{2}-\d{2}$/.test(newStart)) {
            const fixed = dayjs(newStart, 'YYYY-MM-DD').format('YYYY-MM')
            state.date_start = fixed
            updated = true
          }
          if (newEnd && /^\d{4}-\d{2}-\d{2}$/.test(newEnd)) {
            const fixed = dayjs(newEnd, 'YYYY-MM-DD').format('YYYY-MM')
            state.date_end = fixed
            updated = true
          }
          if (updated) {
            state.date_type = TYPE_MAP[period]
            handleChangePanelCondition()
          }
          return
        }
        if (!newStart || !newEnd) return
        state.date_type = TYPE_MAP[period]
        handleChangePanelCondition()
      }
    )

    watch(
      () => props.condition,
      (newCond, oldCond) => {
        state.show_type = props.condition.show_type
        state.segment_type = props.condition.segment_type
        state.group_type = props.condition.group_type
        state.price_segment_num = props.condition.price_segment_num
      }
    )

    watch(
      () => state.periodType,
      (newType) => {
        state.date_type = TYPE_MAP[newType]
        state.date_start = ''
        state.date_end = ''
        emit('onChangeBasicState', { ...state })
      }
    )

    watch(
      () => state.date_start,
      (newStart, oldStart) => {
        if (newStart === '') {
          emit('onChangeBasicState', { ...state })
          return
        }
        if (
          !isValid7DayBlock(newStart, state.date_end) &&
          state.date_type !== DATE.MONTH
        ) {
          state.date_end = ''
          endPicker.value?.initDefaultDate()
          emit('onChangeBasicState', { ...state })
          if (
            oldStart &&
            newStart &&
            oldStart.length !== newStart.length &&
            state.date_type !== DATE.MONTH &&
            state.date_type !== DATE.WEEK_A
          ) {
            state.date_start = ''
            state.date_end = ''
            startPicker.value?.reset()
            endPicker.value?.initDefaultDate()
            emit('onChangeBasicState', { ...state })
          }
        }
      }
    )

    watch(
      () => state.date_end,
      (newEnd) => {
        if (newEnd === '') {
          emit('onChangeBasicState', { ...state })
          return
        }
        if (!state.date_start) return
        if (state.date_type === DATE.WEEK_A || state.date_type === DATE.WEEK_B)
          return
        if (
          !isValid7DayBlock(state.date_start, newEnd) &&
          state.date_type !== DATE.MONTH
        ) {
          const resetStart = dayjs(newEnd)
            .subtract(6, 'day')
            .format('YYYY-MM-DD')
          state.date_start = resetStart
          emit('onChangeBasicState', { ...state })
        }
      }
    )

    watch(
      () => [state.date_start, state.date_end],
      ([newStart, newEnd], [oldStart, oldEnd]) => {
        if (!hasMounted.value) return
        if (newStart === '' && newEnd === '') {
          emit('onChangeBasicState', { ...state })
          return
        }
        if (
          newStart &&
          newEnd &&
          (newStart !== oldStart || newEnd !== oldEnd)
        ) {
          state.date_type = TYPE_MAP[state.periodType]
          emit('onChangeBasicState', { ...state })
        }
      },
      { immediate: false }
    )

    return {
      ...toRefs(state),
      segmentList,
      groupList,
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      handleSelectTag,
      showList,
      handleChangeShowType,
      handleChangePanelCondition,
      handleComparisonChange,
      priceSegmentList,
      isPriceSegmentNumActivated,
      currentLang,
      handlePeriodTypeChange,
      endPicker,
      startPicker,
      DATE,
      StatType
    }
  }
}
</script>
<style scoped>
.search-condition-frame {
  display: flex;
  gap: 50px;
}

.standard-flex {
  display: flex;
  gap: 24px;
}

.standard-flex--outer {
  flex-wrap: wrap;
  min-width: 0;
}

.standard-flex--inner {
  flex-wrap: nowrap;
  min-width: 0;
}

.standard-right-pane {
  min-width: 0;
}

.form-col-lg {
  flex: 1 1 300px;
  max-width: 100%;
  min-width: 0;

  &.en-us {
    flex-basis: 250px;
  }
}

.form-col-md {
  flex: 1 1 240px;
  max-width: 100%;
  min-width: 0;

  &.en-us {
    flex-basis: 260px;
  }
}

.form-col-sm {
  width: 220px;

  &.en-us {
    width: 260px;
  }
}

.form-md {
  width: 180px;
}

:deep(.form-md.deep) {
  width: 180px;
}

.form-sm {
  width: 170px;
}

:deep(.form-sm.deep) {
  width: 170px;
}

.leading-34 {
  line-height: 34px;
}

.field-wrapper {
  display: flex;
  gap: 10px;
}

.field-wrapper-center {
  align-items: center;
  display: flex;
  gap: 10px;
}

.field-label {
  font-size: 12px;
  font-weight: bold;
  word-break: keep-all;

  &.double {
    display: inline-block;
    line-height: 110%;
    margin-top: 4px;
    min-width: 59px;
  }

  &.en-us {
    display: inline-block;
    min-width: 70px;
  }

  &.en-us-80 {
    display: inline-block;
    min-width: 80px;
  }

  &.en-us-90 {
    display: inline-block;
    min-width: 90px;
  }

  &.en-us-110 {
    display: inline-block;
    min-width: 110px;
  }

  &.zh-cn {
    display: inline-block;
    min-width: 50px;
  }
}

.blue-text {
  color: #007bff;
  cursor: pointer;
  font-size: 12px;

  &:hover {
    text-decoration: underline;
  }
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
}

.flex-end {
  justify-content: flex-end;
}

.spacing {
  margin-bottom: 10px;
}

.switch-label {
  font-size: 12px;
}

.mb10 {
  margin-bottom: 10px;
}

@media (width <= 1320px) {
  .standard-flex--inner {
    flex-wrap: wrap;
  }
}
</style>
