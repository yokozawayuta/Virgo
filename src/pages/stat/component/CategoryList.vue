<template>
  <ChartFrame :chartId="chartId" @resize="resize" :collapse="true">
    <template #title>
      <div class="category">
        <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th"></q-icon>
        <span>{{ $t('$stat_category_constitute') }}</span>
        <span class="question-mark">
          <q-tooltip
            class="bg-pink text-black"
            max-width="300px"
            anchor="bottom right"
          >
            <slot>
              <span>{{ $t('$stat_category_tootip') }}</span>
              <br />
              <span>{{ $t('$stat_category_tootip1') }}</span>
            </slot>
          </q-tooltip>
        </span>
      </div>
    </template>
    <template #content>
      <div class="categoryNum">
        <span
          v-for="item in categoryNum"
          :key="item.cidPath"
          class="category"
          @click="goToPath(item)"
        >
          {{ item.cid_name }}
          <span>{{ item.num }}</span>
        </span>
      </div>
    </template>
    <template #btns>
      <span></span>
    </template>
  </ChartFrame>
</template>
<script>
import { useRouter } from 'vue-router'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryList',
  components: { ChartFrame },
  props: ['categoryNum'],
  setup() {
    const route = useRouter()
    function goToPath(item) {
      route.push({
        name: route.currentRoute.value.name,
        query: { cid_path: item.cid_path, ...route.currentRoute.value.query }
      })
    }
    return {
      goToPath
    }
  }
}
</script>
<style lang="scss" scoped>
.categoryNum {
  padding: 15px;
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  justify-content: flex-start;
  .category {
    display: inline-block;
    margin-right: 8px;
    padding: 6px 12px 7px 12px;
    color: #333;
    background-color: #fff;
    text-align: center;
    font-size: 14px;
    border: 1px solid #ccc;
    border-radius: 4px;
    height: 36px;
    margin-bottom: 8px;
    span {
      display: inline-block;
      color: #fff;
      background-color: #333;
      min-width: 10px;
      padding: 3px 7px;
      font-size: 12px;
      font-weight: bold;
      color: #fff;
      line-height: 1;
      vertical-align: middle;
      white-space: nowrap;
      text-align: center;
      border-radius: 10px;
      margin-left: 2px;
    }
  }
}
.question-mark {
  display: inline-block;
  width: 19px;
  height: 22px;
  margin: 0 2px;
  background: url(src/assets/img/question-mark.png) no-repeat;
  cursor: pointer;
  vertical-align: middle;
}
</style>
