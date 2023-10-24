<template>
  <div class="b-flex q-mt-md">
    <div class="left">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @search="jumpToIndex"
      ></Category>
    </div>

    <div class="right">
      <Right v-if="mountedSearch"></Right>
    </div>
  </div>
</template>
<script>
import { ref, reactive, toRefs } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Category from '../components/Category.vue'
import Right from './Right'
export default {
  name: 'Index',
  components: { Category, Right },
  props: {},
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      conditionRef: null,
      market: route.query?.Cpage || 'rakuten'
    })
    const condition = ref({
      market: route.query?.Cpage || 'rakuten',
      cid_path: route.query?.cid_path || ''
    })

    const mountedSearch = ref(false)

    function jumpToIndex(value) {
      if (!mountedSearch.value) {
        mountedSearch.value = true
      } else {
        const cid = value[value.length - 1].cid_path
        router.push({
          name: 'rankIndex',
          query: {
            cid_path: cid
          }
        })
      }
    }

    return {
      ...toRefs(state),
      condition,
      jumpToIndex,
      mountedSearch
    }
  }
}
</script>
<style lang="scss" scoped>
.index-search {
  background: #fafafa;
  padding: 20px;
  font-size: 16px;
  box-shadow: inset 0 0 4px #00000014;
  margin-bottom: 10px;
  border: 1px solid #eee;
  border-radius: 4px;
  .index-search-item {
    background: white;
    display: flex;
    align-items: center;
    font-size: 16px;
    height: 100%;
    border-radius: 16px;
    // padding: 0px 12px;
    svg {
      font-size: 14px !important;
      color: rgb(119, 119, 119);
    }
  }
  :deep(.el-input) {
    height: 100%;
  }
  :deep(.el-input__wrapper) {
    border: unset;
    border-radius: 16px;
    .el-icon {
      font-size: 14px !important;
      color: rgb(119, 119, 119);
    }
  }
}
.el-button {
  background-color: #08a0e3bd;
  padding: 6px 12px;
  border: 1px solid #ccc;
  svg {
    color: white;
  }
  &:hover {
    cursor: pointer;
    background-color: #0993d0;
  }
}

.breadCrumbs-container {
  margin: 10px 0px;
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  svg {
    font-size: 16px !important;
    color: rgb(119, 119, 119);
  }
}
.left {
  width: 300px;
}
.right {
  flex: 1;
  margin: 0 30px;
}
</style>
