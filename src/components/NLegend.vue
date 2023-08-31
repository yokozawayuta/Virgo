<template>
  <div :class="align === 'horizontal' ? 'b-flex' : ''">
    <div style="display: flex; flex-wrap: wrap; padding: 10px">
      <div
        v-for="(item, index) in legend"
        :key="index"
        class="b-pointer"
        @click="legendToggleSelect(item)"
      >
        <div
          class="circle"
          v-bind:style="{
            background: item.isActive
              ? item.color
                ? item.color
                : colorArr[index]
              : 'rgb(201 201 201)'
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
        >
          {{ item.title }}
        </span>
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
  background: red;
  border-radius: 50%;
  display: inline-block;
  height: 10px;
  margin-left: 5px;
  margin-right: 3px;
  width: 10px;
}
</style>
