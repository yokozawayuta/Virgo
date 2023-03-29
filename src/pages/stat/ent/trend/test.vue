<template>
 <Line1 v-if="finish" :data="data"></Line1>
 <Line2 v-if="finish" :data="data"></Line2>
 <Bar1 v-if="finish" :data="data"></Bar1>
</template>
<script>
import Line1 from './Line1'
import Line2 from './Line2'
import Bar1 from './Bar1'
import { getTrendData } from 'src/api/stat.js'
import { reactive, toRefs, onMounted } from 'vue'
export default {
  name: 'test',
  components: {
    Line1,
    Line2,
    Bar1
  },
  setup() {
    const state = reactive({
      loading: false,
      finish: false,
      data: {}
    })
    function getData() {
      state.loading = true
      getTrendData({}).then(res => {
        if (res.data.code === 20000) {
          state.data = res.data.data
        }
      }).finally(() => {
        state.loading = false
        state.finish = true
      })
    }

    onMounted(getData)
    return {
      getData,
      ...toRefs(state)
    }
  }
}
</script>
