<template>
  <div style="width: 100%; height: 100%; position: absolute">
    <!-- // if dev,add base url here -->
    <iframe
      :src="'/v/report/info.html?reportid=' + reportid"
      style="width: 100%; height: calc(100% - 5px); border: none"
      id="iframePage"
    ></iframe>
  </div>
</template>
<script>
import { toRefs, reactive, nextTick, computed, onUnmounted,getCurrentInstance } from 'vue'
import { useRoute } from 'vue-router'

import store from 'src/store/index.js'
export default {
  name: 'Info',
  setup() {
    const vue3GlobalProperties = getCurrentInstance().appContext.config.globalProperties
    window.vue3GlobalProperties = vue3GlobalProperties
    const route = useRoute()
    const state = reactive({
      reportid: route.query.reportid
    })
    const reportLayoutVisible = computed(() => {
      return store.state.example.reportLayoutVisible
    })
    nextTick(() => {
      const page = document.getElementById('iframePage')?.contentWindow
      page.onscroll = function (e) {
        const ifm = page.document.documentElement
        if (ifm.scrollTop === 0) {
          if (!reportLayoutVisible.value) {
            store.commit('example/setReportLayoutVisible', true)
          }
        } else {
          if (reportLayoutVisible.value) {
            store.commit('example/setReportLayoutVisible', false)
          }
        }
      }
    })

    onUnmounted(() => {
      store.commit('example/setReportLayoutVisible', true)
    })

    return {
      ...toRefs(state)
    }
  }
}
</script>
