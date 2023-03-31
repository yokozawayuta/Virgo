<template>
  <div :class="align === 'horizontal' ? 'b-flex' : ''">
    <div style="padding: 10px;display: flex;flex-wrap: wrap;">
      <div
        v-for="(item, index) in legend"
        :key="index"
        class="b-pointer"
        @click="legendToggleSelect(item)"
      >
        <div
          class="circle"
          v-bind:style="{
            background: item.isActive ? (item.color ? item.color :colorArr[index]) : 'rgb(201 201 201)'
          }"
        ></div>
        <span
          :style="{
            fontSize: '10px',
            fontWeight: 'bold',
            fontFamily: 'Noto Sans',
            color: item.isActive ? '#000' : 'rgb(201 201 201)',
            marginRight: '5px'
          }"
          >{{ item.title }}</span
        >
      </div>
    </div>
  </div>
</template>
<script>
import { colorArr } from 'src/util/chart.js'
export default {
  name: 'NLegend',
  props: {
    align: {
      default: 'vertical'
    },
    legend: {},
    legendToggleSelect: {}
  },
  setup() {
    return { colorArr }
  }
}
</script>
<style scoped lang="scss">
.circle {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: red;
  margin-right: 3px;
  margin-left: 5px;
  display: inline-block;
}
</style>
