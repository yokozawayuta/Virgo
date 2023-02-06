<template>
  <div>notice设置页面</div>
  {{routeName}}
  <NoticeSetting></NoticeSetting>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
import NoticeSetting from './NoticeSetting'
export default defineComponent({
  name: 'IndexPage',
  components: {
    NoticeSetting
  },
  setup() {
    const route = useRouter()
    const routeName = computed(() => route.currentRoute.value.name)
    return { routeName }
  }
})
</script>
<style scoped></style>
