<template>
  <div>notice设置页面</div>
  {{routeName}}
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
export default defineComponent({
  name: 'IndexPage',
  components: {},
  setup() {
    const route = useRouter()
    const routeName = computed(() => route.currentRoute.value.name)
    return { routeName }
  }
})
</script>
<style scoped></style>
