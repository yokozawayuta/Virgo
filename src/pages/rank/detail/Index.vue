<template>
  <div class="b-flex main-content">
    <div class="left-content" style="margin-top: 20px">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @changeBreadcrumb="changeBreadcrumb"
        @search="jumpToIndex"
      ></Category>
    </div>
    <div class="right-content">
      <BannerLayout>
        <el-row>
          <div class="stat-breadCrumb">
            <template v-for="(item, index) in breadCrumb" :key="index">
              <span class="split" v-if="index !== 0">></span>
              <span
                :class="
                  index < breadCrumb.length - 2 && index > 0 ? 'active' : ''
                "
                @click="
                  index < breadCrumb.length - 2 && index > 0 ? jumpTo(item) : ''
                "
              >
                {{ item.title }}
              </span>
            </template>
          </div>
        </el-row>
      </BannerLayout>

      <div class="tab-content">
        <Right v-if="mountedSearch"></Right>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, reactive, toRefs, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Category from '../components/Category.vue'
import Right from './Right'

import BannerLayout from '@/layouts/BannerLayout.vue'
export default {
  name: 'Index',
  components: { Category, Right, BannerLayout },
  props: {},
  setup() {
    const route = useRoute()
    const router = useRouter()
    const keywords = ref([])
    const state = reactive({
      conditionRef: null,
      market: route.query?.Cpage || 'rakuten',
      linkToType: route.query?.type || 'index'
    })
    const condition = ref({
      market: route.query?.Cpage || 'rakuten',
      cid_path: route.query?.cid_path || ''
    })

    const mountedSearch = ref(false)

    function jumpToIndex(value) {
      if (!mountedSearch.value) {
        mountedSearch.value = true
        changeBreadcrumb(value)
      } else {
        const cid = value[value.length - 1].cid_path
        nextTick(() => {
          router.push({
            name: 'rankIndex',
            query: {
              cid_path: cid,
              Cpage: route.query.Cpage || 'rakuten'
            }
          })
        })
      }
    }

    function jumpToSearch(keyword) {
      router.push({ name: 'rankSearch', query: { keyword } })
    }

    const breadCrumb = ref([])

    function changeBreadcrumb(value) {
      breadCrumb.value = []
      breadCrumb.value = value
      breadCrumb.value.push({
        title: state.linkToType === 'index' ? 'ランキング' : 'こだわり検索'
      })
      breadCrumb.value.push({ title: '商品詳細' })

      breadCrumb.value.unshift({
        title: state.market.replace(
          state.market[0],
          state.market[0].toUpperCase()
        )
      })
    }

    function jumpTo(item) {
      if (state.linkToType === 'index') {
        router.push({
          name: 'rankIndex',
          query: {
            Cpage: route.query.Cpage || 'rakuten',
            cid_path: item.cid_path
          }
        })
      } else {
        router.push({
          name: 'rankSearch',
          query: {
            Cpage: route.query.Cpage || 'rakuten',
            cid_path: item.cid_path
          }
        })
      }
    }

    return {
      ...toRefs(state),
      condition,
      jumpToIndex,
      mountedSearch,
      jumpToSearch,
      keywords,
      breadCrumb,
      jumpTo,
      changeBreadcrumb
    }
  }
}
</script>
<style lang="scss" scoped>
.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px #00000026;
  min-height: 666px;
  padding: 20px;
}
</style>
