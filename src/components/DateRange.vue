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
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

export default {
  name: 'DateRange',
  props: {
    monthArr: {
      default() {
        return ['2021-01', '2021-02', '2021-03']
      }
    },
    defaultValue: {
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
  setup(props, { emit }) {
    const state = reactive({
      startMonth: '',
      endMonth: ''
    })

    function initDefaultValue() {
      if (props.defaultValue) {
        state.startMonth = props.defaultValue.startMonth
        state.endMonth = props.defaultValue.endMonth
      } else {
        state.startMonth = props.monthArr[0]
        state.endMonth = props.monthArr[props.monthArr.length - 1]
      }
    }
    initDefaultValue()
    return {
      ...toRefs(state)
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
  margin: 10;
}
</style>
