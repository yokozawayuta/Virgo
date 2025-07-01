<template>
  <div>
    <div class="dateRangeLayout_vertical">
      <div class="field-wrapper spacing">
        <div class="field-label">
          <label for="start-date" class="margin_10">
            {{ $t('$search_startDate') }}
          </label>
        </div>
        <div>
          <el-select
            :modelValue="startMonth"
            @update:modelValue="updateStartMonth"
          >
            <el-option
              v-for="item in monthArr"
              :key="item"
              :label="item"
              :value="item"
              @click="validate"
            />
          </el-select>
        </div>
      </div>
      <div class="field-wrapper spacing">
        <div>
          <label for="end-date" class="margin_10 field-label">
            {{ $t('$search_endDate') }}
          </label>
        </div>
        <div>
          <el-select :modelValue="endMonth" @update:modelValue="updateEndMonth">
            <el-option
              v-for="item in monthArr"
              :key="item"
              :label="item"
              :value="item"
              @click="validate"
            />
          </el-select>
        </div>
      </div>
    </div>
    <div class="errorMsg1" v-if="!passValidate && needError">
      {{ $t('$errorMsg') }}
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'

export default {
  name: 'SearchConditonDateRange',
  props: {
    monthArr: {
      default() {
        return ['2021-01', '2021-02', '2021-03']
      }
    },
    needError: {
      default: true
    },
    startMonth: {},
    endMonth: {}
  },
  emits: ['update:endMonth', 'update:startMonth', 'validate', 'onChange'],
  setup(props, { emit }) {
    const { locale } = useI18n()
    const state = reactive({
      passValidate: true
    })

    function initDefaultValue() {
      if (!props.startMonth && !props.endMonth) {
        if (props.monthArr.length !== 0) {
          updateStartMonth(props.monthArr[props.monthArr.length - 1])
          updateEndMonth(props.monthArr[props.monthArr.length - 1])
        }
      }
    }

    function validate() {
      nextTick(() => {
        state.passValidate = true
        if (props.startMonth && props.endMonth) {
          const date1 = new Date(props.startMonth)
          const date2 = new Date(props.endMonth)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }

    function updateStartMonth(e) {
      emit('update:startMonth', e)
      emit('onChange')
    }
    function updateEndMonth(e) {
      emit('update:endMonth', e)
      emit('onChange')
    }

    const currentLang = computed(() => {
      return locale.value
    })

    initDefaultValue()
    watch(
      () => props.startMonth,
      () => {
        validate()
      }
    )
    watch(
      () => props.endMonth,
      () => {
        validate()
      }
    )
    return {
      ...toRefs(state),
      validate,
      updateStartMonth,
      updateEndMonth,
      currentLang
    }
  }
}
</script>
<style scoped lang="scss">
.dateRangeLayout_vertical {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.margin_10 {
  margin: 0 10px;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  color: red;
  display: flex;
  font-size: 12px;
  height: 12px;
  justify-content: flex-end;
  margin-top: 5px;
}

.field-wrapper {
  align-items: center;
  display: flex;
  gap: 10px;
}

.field-label {
  font-size: 12px;
  font-weight: bold;
  word-break: keep-all;
}

.spacing {
  margin-bottom: 10px;
}
</style>
