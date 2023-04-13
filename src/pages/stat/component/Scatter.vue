<template>
  <ChartFrame  @resize="resize" @download="getData" class="stat-chartFrame">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
      {{ title }}
    </template>
    <template #content>
      <charts :options='lineCompareOption'  height='660px' style='width: 100%;'></charts>
    </template>
  </ChartFrame>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import charts from 'src/components/charts.vue'
export default {
  name: 'Scatter',
  components: { ChartFrame, charts },
  props: ['lineCompareOption', 'title'],
  setup(prop, { emit }) {
    function getData(param) {
      emit('getData', param)
    }
    return {
      getData
    }
  }
}
</script>
