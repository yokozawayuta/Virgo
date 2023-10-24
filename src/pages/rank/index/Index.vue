<template>
  <div class="b-flex">
    <div class="left">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @search="changeBreadcrumbAndSearch"
        @changeBreadcrumb="changeBreadcrumb"
        @loadFinish="handleLoadFinish"
      ></Category>
    </div>

    <div class="right">
      <el-row class="index-search">
        <el-col :span="3">
          <div class="index-search-item" style="padding: 0 11px">
            <font-awesome-icon :icon="['fas', 'fa-trophy']" class="q-mr-md" />
            <span>デイリー</span>
          </div>
        </el-col>
        <el-col :span="8" style="margin-left: 40px">
          <el-date-picker
            :disabled-date="disabledDate"
            v-model="condition.date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            type="date"
            :clearable="false"
            style="width: 100%"
          ></el-date-picker>
        </el-col>
        <div class="b-flex b-align-center" style="margin-left: 40px">
          <el-button @click="search">
            <font-awesome-icon :icon="['fas', 'fa-search']" />
          </el-button>
        </div>
      </el-row>
      <el-row class="breadCrumbs-container">
        <font-awesome-icon :icon="['fas', 'fa-location-dot']" />

        <div class="stat-breadCrumb">
          <template v-for="(item, index) in breadCrumb" :key="index">
            <span class="split" v-if="index !== 0">></span>
            <span
              :class="index < breadCrumb.length - 1 ? 'active' : ''"
              @click="index < breadCrumb.length - 1 ? changeCid(item) : ''"
            >
              {{ item.title }}
            </span>
          </template>
        </div>
      </el-row>

      <List :condition="condition" :api="getIndexData" ref="listRef"></List>
    </div>
  </div>
</template>
<script>
import { ref, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import { getIndexData } from 'src/api/rank.js'

import Category from '../components/Category.vue'
import List from '../components/List'
export default {
  name: 'Index',
  components: { Category, List },
  props: {},
  setup() {
    const route = useRoute()
    const state = reactive({
      conditionRef: null,
      listRef: null,
      conditionFinish: false,
      market: route.query?.Cpage || 'rakuten'
    })
    const condition = ref({
      date: dayjs(new Date().getTime() - 3600 * 48 * 1000).format('YYYY-MM-DD'),
      market: route.query?.Cpage || 'rakuten',
      cid_path: route.query?.cid_path || ''
    })
    const breadCrumb = ref([])
    function changeBreadcrumb(value) {
      breadCrumb.value = value
    }

    function changeCid(param, flag = true) {
      if (!param.unique_key) {
        state.conditionRef.clickAll()
      } else {
        state.conditionRef.expandAndNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      }
    }

    function handleLoadFinish() {
      state.conditionFinish = true
    }

    function search() {
      state.listRef.queryData(1, true)
    }
    function changeBreadcrumbAndSearch(value) {
      changeBreadcrumb(value)
      search()
    }

    const disabledDate = (time) => {
      const last2day = new Date().getTime() - 3600 * 48 * 1000
      const last1year = new Date()
      last1year.setFullYear(last1year.getFullYear() - 1)
      if (time.getTime() < last1year.getTime() || time.getTime() > last2day) {
        return true
      }
      return false
    }
    return {
      ...toRefs(state),
      condition,
      breadCrumb,
      changeBreadcrumb,
      changeCid,
      handleLoadFinish,
      search,
      disabledDate,
      changeBreadcrumbAndSearch,
      getIndexData
    }
  }
}
</script>
<style lang="scss" scoped>
.index-search {
  background: #e9e9e9;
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
