<template>
  <div style="width: 100%; height: 100%; position: absolute">
    <iframe
      :src="'/report/info.html?reportid=' + reportid"
      style="width: 100%; height: 100%"
    ></iframe>
  </div>
</template>
<script>
import { toRefs, reactive } from 'vue'
import { useRoute } from 'vue-router'
export default {
  name: 'Info',
  setup() {
    const route = useRoute()
    const state = reactive({
      reportid: route.query.reportid
    })
    return {
      ...toRefs(state)
    }
  }
}
</script>
