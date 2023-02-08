<template>
  <div>notice设置页面</div>
  {{ routeName }}
  <NoticeSetting></NoticeSetting>
  <!-- <NoticeLog></NoticeLog> -->
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
import NoticeSetting from './NoticeSetting'
// import NoticeLog from './NoticeLog'
export default defineComponent({
  name: 'IndexPage',
  components: {
    NoticeSetting
    // NoticeLog
  },
  setup() {
    const route = useRouter()
    const routeName = computed(() => route.currentRoute.value.name)
    return { routeName }
  }
})
</script>
<style scoped></style>
