<template>
  <div :class="[vertical ? 'dateRangeLayout_vertical' : 'dateRangeLayout_horizontal']">
    <el-select v-model="startMonth">
      <el-option
        v-for="item in monthArr"
        :key="item"
        :label="item"
        :value="item"
        @click="validate"
      />
    </el-select>
    <span class="margin_10"> ~ </span>
    <el-select v-model="endMonth">
      <el-option
        v-for="item in monthArr"
        :key="item"
        :label="item"
        :value="item"
        @click="validate"
      />
    </el-select>
    <div class="errorMsg" v-if="!passValidate">{{ $t('$errorMsg') }}</div>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'

export default {
  name: 'DateRange',
  props: {
    monthArr: {
      default() {
        return ['2021-01', '2021-02', '2021-03']
      }
    },
    modelValue: {
      //   default() {
      //     return {
      //       startMonth: '2021-01',
      //       endMonth: '2021-02'
      //     }
      //   }
    },
    vertical: {
      default: false
    }
  },
  emits: ['update:modelValue', 'validate'],
  setup(props, { emit }) {
    const state = reactive({
      startMonth: '',
      endMonth: '',
      passValidate: true
    })

    function initDefaultValue() {
      if (props.modelValue.startMonth || props.modelValue.endMonth) {
        state.startMonth = props.modelValue.startMonth
        state.endMonth = props.modelValue.endMonth
      } else {
        state.startMonth = props.monthArr[0]
        state.endMonth = props.monthArr[props.monthArr.length - 1]
        emit('update:modelValue', {
          startMonth: state.startMonth,
          endMonth: state.endMonth
        })
      }
    }

    function validate() {
      state.passValidate = true
      if (state.startMonth && state.endMonth) {
        const date1 = new Date(state.startMonth)
        const date2 = new Date(state.endMonth)
        if (Date.parse(date1) > Date.parse(date2)) {
          state.passValidate = false
        }
      }
      emit('validate')
      emit('update:modelValue', {
        startMonth: state.startMonth,
        endMonth: state.endMonth
      })
    }

    watch(
      () => props.modelValue,
      () => {
        initDefaultValue()
      }
    )

    initDefaultValue()
    return {
      ...toRefs(state),
      validate
    }
  }
}
</script>
<style scoped lang="scss">
.dateRangeLayout_horizontal {
  display: flex;
  align-items: center;
}
.dateRangeLayout_vertical {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.margin_10 {
  margin: 10px;
}
.errorMsg {
  color: red;
}
</style>
