<template>
  <div>
    <Condition />
    <Chart> </Chart>
    <DetailTable></DetailTable>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import Condition from 'src/pages/makerGrownth/Condition'
import Chart from 'src/pages/makerGrownth/Chart'
import DetailTable from 'src/pages/makerGrownth/DetailTable'
export default defineComponent({
  name: 'IndexPage',
  components: {
    Condition,
    Chart,
    DetailTable
  },
  setup() {
    function handleClick() {
      const a = this.$t('aa')
      console.log(a)
    }
    const options = [
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1
    ]
    return {
      handleClick,
      options
    }
  }
})
</script>
<style scoped></style>
