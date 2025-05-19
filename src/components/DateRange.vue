<template>
  <div>
    <div
      :class="[
        vertical ? 'dateRangeLayout_vertical' : 'dateRangeLayout_horizontal'
      ]"
    >
      <el-select :modelValue="startMonth" @update:modelValue="updateStartMonth">
        <el-option
          v-for="item in monthArr"
          :key="item"
          :label="item"
          :value="item"
          @click="validate"
        />
      </el-select>
      <span class="margin_10">〜</span>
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
    <div class="errorMsg1" v-if="!passValidate && needError">
      {{ $t('$errorMsg') }}
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick, watch } from 'vue'

export default {
  name: 'DateRange',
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
    endMonth: {},
    vertical: {
      default: false
    }
  },
  emits: ['update:endMonth', 'update:startMonth', 'validate'],
  setup(props, { emit }) {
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
        emit('validate')
      })
    }

    function updateStartMonth(e) {
      emit('update:startMonth', e)
    }
    function updateEndMonth(e) {
      emit('update:endMonth', e)
    }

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
      updateEndMonth
    }
  }
}
</script>
<style scoped lang="scss">
.dateRangeLayout_horizontal {
  align-items: center;
  display: flex;
}

.dateRangeLayout_vertical {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.margin_10 {
  margin: 6px;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  color: red;
  font-size: 12px;
  height: 12px;
  line-height: 12px;
  margin-left: 5px;
}
</style>
