<template>
  <div class="charts-container">
    <div class="half-width" v-if="showComparisonChart">
      <slot name="comparison-chart"></slot>
    </div>
    <div :class="[showComparisonChart ? 'half-width' : 'full-width']">
      <slot name="main-chart"></slot>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'ComparisonChartsCommonLayout',
  props: {
    showComparisonChart: {
      type: Boolean,
      default: false
    }
  }
})
</script>
<style lang="scss" scoped>
.charts-container {
  display: flex;
  gap: 20px;
}

.full-width {
  width: 100%;
}

.half-width {
  width: 50%;
}
</style>
