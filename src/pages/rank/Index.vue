<template>
  <div class="b-flex stat-tab-content q-mt-md">
    <div
      v-for="item in tabList"
      :key="item.type"
      :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
      @click="switchTab1(item.type, item.routerName, $event)"
    >
      <i :class="item.icon" class="b-mr-5"></i>
      {{ item.name }}
    </div>
  </div>
  <div class="tab-content" v-if="tabList.length > 0">
    <router-view />
  </div>
</template>
<script>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
export default {
  name: 'Index',
  components: {},
  props: {},
  setup() {
    const tab = ref('')
    const route = useRoute()
    const router = useRouter()

    if (route.path.indexOf('/rank/index') > -1) {
      tab.value = 'index'
    } else {
      tab.value = 'search'
    }
    const tabList = [
      {
        type: 'index',
        routerName: 'rankIndex',
        name: '首页',
        icon: 'fas fa-chart-bar'
      },
      {
        type: 'search',
        routerName: 'rankSearch',
        name: 'こだわり検索',
        icon: 'fas fa-chart-bar'
      }
    ]

    function switchTab1(tab1, name) {
      tab.value = tab1
      router.push({ name, query: { Cpage: route.query?.Cpage || 'rakuten' } })
    }
    return {
      tabList,
      tab,
      switchTab1
    }
  }
}
</script>
<style lang="scss" scoped></style>
