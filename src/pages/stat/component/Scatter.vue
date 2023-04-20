<template>
  <ChartFrame :chartId="chartId" @resize="resize" @download="getData" class="stat-chartFrame" :collapse="true">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
      {{ title }}
    </template>
    <template #content>
      <charts v-if="showcharts" :options='lineCompareOption'  height='660px' style='width: 100%;'></charts>
      <div v-else style="height: 20px"></div>
    </template>
  </ChartFrame>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import charts from 'src/components/charts.vue'
export default {
  name: 'Scatter',
  components: { ChartFrame, charts },
  props: ['lineCompareOption', 'title', 'showcharts'],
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
