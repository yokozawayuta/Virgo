<template>
  <Toggle>
    <template #title>{{ $t('$standardParams') }}</template>
    <template #content>
      <div class="standard-flex">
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
        <div>
          <div class="standard-flex standard-margin-bottom">
            <div
              class="form-col-md"
              :class="currentLang == 'en-us' ? 'en-us' : ''"
            >
              <div class="field-wrapper standard-margin-bottom">
                <label class="field-label" style="line-height: 34px">
                  {{ $t('$aggregationGranularity') }}
                </label>
                <NCustomSelect
                  :modelValue="periodType"
                  :dataList="periodOptions"
                  class="form-md"
                  @update:modelValue="handlePeriodTypeChange"
                ></NCustomSelect>
              </div>
              <div
                class="field-wrapper standard-margin-bottom"
                :class="currentLang == 'en-us' ? 'en-us' : ''"
              >
                <label
                  class="field-label"
                  :class="currentLang == 'en-us' ? 'en-us-80' : ''"
                  style="line-height: 34px"
                >
                  {{ $t('$condition40') }}
                </label>
                <template v-if="periodType === 1">
                  <!--週次A-->
                  <DatePickerWeek
                    key="week-a-start"
                    v-model:startDate="date_start"
                    v-model:dateType="date_type"
                    :periodType="periodType"
                    :market="condition.market"
                    class="form-md"
                  />
                </template>
                <template v-if="periodType === 2">
                  <!--週次B-->
                  <DatePickerDateRangeStart
                    key="week-b-start"
                    v-model:startDate="date_start"
                    :market="condition.market"
                    :monthList="monthList"
                    class="form-md"
                    @update:dateType="date_type = $event"
                  />
                </template>
                <template v-if="periodType === 30">
                  <!--月次-->
                  <DatePickerMonthRange
                    key="month"
                    v-model:startMonth="date_start"
                    v-model:endMonth="date_end"
                    v-model:dateType="date_type"
                    :monthList="monthList"
                    class="form-md"
                  />
                </template>
              </div>
              <!--週次だけフォーム2つ-->
              <div
                class="field-wrapper"
                :class="currentLang == 'en-us' ? 'en-us' : ''"
              >
                <!--週次A-->
                <label
                  v-if="periodType === 1"
                  class="field-label"
                  :class="currentLang == 'en-us' ? 'en-us-80' : ''"
                  style="line-height: 34px"
                >
                  {{ $t('$condition41') }}
                </label>
                <template v-if="periodType === 1">
                  <DatePickerWeek
                    key="week-a-end"
                    v-model:endDate="date_end"
                    v-model:dateType="date_type"
                    :monthList="monthList"
                    :periodType="periodType"
                    :market="condition.market"
                    class="form-md"
                  ></DatePickerWeek>
                </template>
                <!--週次B-->
                <label
                  v-if="periodType === 2"
                  class="field-label"
                  :class="currentLang == 'en-us' ? 'en-us-80' : ''"
                  style="line-height: 34px"
                >
                  {{ $t('$condition41') }}
                </label>
                <template v-if="periodType === 2">
                  <DatePickerDateRangeEnd
                    key="week-b-end"
                    :startDate="date_start"
                    v-model:endDate="date_end"
                    :market="condition.market"
                    :monthList="monthList"
                    class="form-md"
                    @update:dateType="date_type = $event"
                    ref="endPicker"
                  />
                </template>
              </div>
            </div>
            <div
              class="form-col-sm"
              :class="currentLang == 'en-us' ? 'en-us' : ''"
            >
              <div
                class="field-wrapper standard-margin-bottom"
                v-if="showList.length > 0"
              >
                <div>
                  <label
                    class="field-label double"
                    :class="currentLang == 'en-us' ? 'en-us' : ''"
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
              <div class="field-wrapper-center" v-if="['1', '2'].includes(tab)">
                <label class="field-label">
                  {{ $t('$trend_index1') }}
                </label>
                <NSelect
                  v-model="segment_type"
                  :dataList="segmentList"
                  @change="handleChangePanelCondition"
                  class="form-sm"
                ></NSelect>
              </div>
              <div class="field-wrapper-center" v-else-if="tab === '7'">
                <label class="field-label">{{ $t('$trend_index1') }}</label>
                <NSelect
                  v-model="group_type"
                  :dataList="groupList"
                  @change="handleChangePanelCondition"
                  class="form-sm"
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
import { ref, reactive, toRefs, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'

import { $t } from '@/boot/i18n'
import DatePickerDateRangeEnd from '@/components/DatePickerDateRangeEnd.vue'
import DatePickerDateRangeStart from '@/components/DatePickerDateRangeStart.vue'
import DatePickerMonthRange from '@/components/DatePickerMonthRange'
import DatePickerWeek from '@/components/DatePickerWeek'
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
    DatePickerWeek,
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
  emits: ['onChangeBasicState', 'onChangeMonthList'],

  setup(props, { emit }) {
    const { locale } = useI18n()
    const state = reactive(getInitialState(props))
    const endPicker = ref(null)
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
            value: 1, // 週間統計の場合、日付形式は「DatePicker-ymd」形式に設定させる 周起始日（1～7） monday
            label: $t('$weekly') + 'A',
            remark: $t('$52weeks') + ':' + $t('$monday') + '~' + $t('$sunday')
          },
          {
            // 情報の集計粒度のリスト
            value: 2, // 週間統計の場合、日付形式は「DatePicker-ymd」形式に設定させる 周起始日（1～7） monday
            label: $t('$weekly') + 'B',
            remark: $t('$freeSelect')
          },
          {
            value: 30, // 月次 月間統計の場合、日付形式は「DatePicker-ym」形式に設定させる
            label: $t('$monthly'),
            remark: $t('$startOfMonth') + '~' + $t('$endOfMonth')
          }
        ],
        periodType:
          props.condition.date_type === 'month'
            ? 30
            : props.condition.date_type === 'week_b'
            ? 2
            : 1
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
      () => [state.date_start, state.date_end],
      () => {
        handleChangePanelCondition()
      }
    )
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

      // ジャンル選択時に日付選択可能範囲をリセット
      resetSelectableMonthRange(selectedMenu.dateStart, selectedMenu.dateEnd)

      state.genreArr = newGenreArr
      emit('onChangeBasicState', state)
    }

    function resetSelectableMonthRange(dateStart, dateEnd) {
      const monthRange = getMonthsInRange(dateStart, dateEnd)
      state.genreMonthList = monthRange

      // もし選択されている月が選択可能範囲外の場合、範囲内の月に変更する
      if (!monthRange.find((month) => month === state.date_start)) {
        state.date_start = monthRange[0]
      }
      if (!monthRange.find((month) => month === state.date_end)) {
        state.date_end = monthRange[monthRange.length - 1]
      }
    }

    const showList = computed(() => {
      if ([1, 2, 4, 7].includes(Number(props.tab))) {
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
      emit('onChangeBasicState', state)
    }

    function handleSelectTag(tagData) {
      state.tagData = tagData
      emit('onChangeBasicState', state)
    }

    function handleChangePanelCondition() {
      emit('onChangeBasicState', state)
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

    // ① セレクタ変更時
    watch(
      () => state.periodType,
      (val) => {
        // FIXME: とりあえず week にしている
        // state.date_type = val === 1 ? 'week_a' : val === 2 ? 'week_b' : 'month'
        state.date_type = val === 1 ? 'week' : val === 2 ? 'week' : 'month'
        emit('onChangeBasicState', { ...state })
      }
    )
    // ② 日付選択後
    watch([() => state.date_start, () => state.date_end], () => {
      // FIXME: とりあえず week にしている
      // state.date_type =
      //   state.periodType === 1
      //     ? 'week_a'
      //     : state.periodType === 2
      //     ? 'week_b'
      //     : 'month'
      state.date_type =
        state.periodType === 1
          ? 'week'
          : state.periodType === 2
          ? 'week'
          : 'month'
      emit('onChangeBasicState', { ...state })
    })

    const isPriceSegmentNumActivated = computed(() => {
      return (
        state.segment_type === 'price_segment' &&
        [1, 2].includes(Number(props.tab))
      )
    })

    const currentLang = computed(() => {
      return locale.value
    })

    /**
     * periodType が変わったら
     * 1→week_a, 2→week_b, 30→month にマッピングして:
     *  1) ローカル state.date_type を差し替え
     *  2) 親に文字列を emit
     */
    function handlePeriodTypeChange(val) {
      state.periodType = val
      // FIXME: とりあえず week にしてるだけ
      // const map = {
      //   1: 'week_a',
      //   2: 'week_b',
      //   30: 'month'
      // }
      const map = {
        1: 'week',
        2: 'week',
        30: 'month'
      }
      const newDateType = map[val] || 'month'
      state.date_type = newDateType

      emit('onChangeBasicState', state)
    }

    // 7日区切りか？を判定するヘルパー
    function isValid7DayBlock(start, end) {
      const s = dayjs(start, 'YYYY-MM-DD')
      const e = dayjs(end, 'YYYY-MM-DD')
      const diff = e.diff(s, 'day')
      return diff >= 6 && (diff + 1) % 7 === 0
    }

    // ————— watch: state.date_start が変わったら state.date_end をチェック —————
    watch(
      () => state.date_start,
      (newStart) => {
        // end が未設定なら何もしない
        if (!state.date_end) return
        // ルール外なら start+6日 をセット
        if (!isValid7DayBlock(newStart, state.date_end)) {
          // const resetEnd = dayjs(newStart).add(6, 'day').format('YYYY-MM-DD')
          // state.date_end = resetEnd
          // state.date_type = 'week_b'
          // emit('onChangeBasicState', { ...state })
          endPicker.value?.reset()
        }
      }
    )

    // ————— watch: state.date_end が変わったら state.date_start をチェック —————
    watch(
      () => state.date_end,
      (newEnd) => {
        if (!state.date_start) return

        if (!isValid7DayBlock(state.date_start, newEnd)) {
          const resetStart = dayjs(newEnd)
            .subtract(6, 'day')
            .format('YYYY-MM-DD')
          state.date_start = resetStart
          state.date_type = 'week_b'
          emit('onChangeBasicState', { ...state })
        }
      }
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
      priceSegmentList,
      isPriceSegmentNumActivated,
      currentLang,
      handlePeriodTypeChange,
      endPicker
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
  gap: 10px;
}

.form-col-lg {
  width: 300px;

  &.en-us {
    width: 250px;
  }
}

.form-col-md {
  width: 240px;

  &.en-us {
    width: 280px;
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

.form-sm {
  width: 150px;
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
    min-width: 90px;
  }

  &.en-us-80 {
    display: inline-block;
    min-width: 80px;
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

.standard-margin-bottom {
  margin-bottom: 10px;
}
</style>
