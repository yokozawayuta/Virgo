<template>
  <div class="b-flex">
    <div class="left">
      <Category
        ref="conditionRef"
        market="rakuten"
        type="rank"
        v-model="condition"
        @search="changeBreadcrumb"
        @changeBreadcrumb="changeBreadcrumb"
      ></Category>
    </div>

    <div class="right">
      <div class="index-search">
        <el-row>
          <el-col :span="12">
            <div>
              <span>検索範囲</span>
              <el-radio-group v-model="key_word_type" class="ml-4">
                <el-radio label="item" size="large">商品名</el-radio>
                <el-radio label="shop" size="large">ショップ名</el-radio>
              </el-radio-group>
            </div>
          </el-col>

          <el-col :span="12">
            <div>
              <span class="title">{{ $t('$stat_search_key') }}</span>
              <div class="keyWord">
                <el-input
                  v-model="keyword.key"
                  :placeholder="placeholderValue"
                ></el-input>
              </div>
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <div>
              <span>集計期間</span>
              <span>デイリー</span>
            </div>
          </el-col>
        </el-row>
        <el-row>
          <div class="b-flex b-align-center" style="margin-left: 40px">
            <el-button>
              <font-awesome-icon :icon="['fas', 'fa-search']" />
              ランキング検索
            </el-button>
          </div>
        </el-row>
      </div>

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

      <List :condition="condition"></List>
    </div>
  </div>
  <el-dialog-v2
    v-model="showKey"
    width="600px"
    :show-close="true"
    align-center
    id="notice"
  >
    <template #header>
      <div>{{ $t('$stat_search_btn') }}</div>
    </template>
    <div>
      <div class="key-dialog">
        <div class="key-input">
          <span>{{ $t('$stat_key_like') }}</span>
          <el-input
            v-model="keywordLike"
            :placeholder="$t('$stat_key_like_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_all') }}</span>
          <el-input
            v-model="keywordAll"
            :placeholder="$t('$stat_key_all_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_or') }}</span>
          <el-input
            v-model="keywordOr"
            :placeholder="$t('$stat_key_or_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_not') }}</span>
          <el-input
            v-model="keywordNot"
            :placeholder="$t('$stat_key_not_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <span class="keyword-btn b-pointer" @click="getKeyWord">
          {{ $t('$stat_sure') }}
        </span>
        <div class="key-content">
          <span
            v-for="(item, index) in keywordList"
            :key="index"
            class="keyList"
          >
            <span @click="setKeyWord(item)">
              {{ item.key }}
            </span>
            <i class="fas fa-times" @click="deleteKey(index)"></i>
          </span>
        </div>
      </div>
    </div>
  </el-dialog-v2>
</template>
<script>
import { ref, reactive, toRefs } from 'vue'

import Category from '../components/Category.vue'
import List from '../components/List'
export default {
  name: 'Index',
  components: { Category, List },
  props: {},
  setup() {
    const state = reactive({
      conditionRef: null
    })
    const condition = ref({})
    const breadCrumb = ref([])
    function changeBreadcrumb(value) {
      breadCrumb.value = value
    }

    function changeCid(param, flag = true) {
      if (!param.unique_key) {
        condition.value.cid_path = param.cid_path
        state.conditionRef.setCurrentKey(null)
        Object.keys(state.conditionRef.treeRef.store.nodesMap).forEach(
          (key) => {
            state.conditionRef.treeRef.store.nodesMap[key].expanded = false
          }
        )
      } else {
        state.conditionRef.expandAndNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      }
    }
    return {
      ...toRefs(state),
      condition,
      breadCrumb,
      changeBreadcrumb,
      changeCid
    }
  }
}
</script>
<style lang="scss" scoped>
.index-search {
  background: #eeeeee;
  padding: 20px 5px;
  font-size: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  margin-bottom: 10px;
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
