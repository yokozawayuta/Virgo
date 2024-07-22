<template>
  <ChartFrame :chartId="chartId" @resize="resize" :collapse="true">
    <template #title>
      <div class="category">
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        <span>{{ $t('$stat_category_constitute') }}</span>
        <span class="question-mark">
          <q-tooltip
            class="bg-pink text-black"
            max-width="300px"
            anchor="bottom right"
          >
            <slot>
              <span>{{ $t('$stat_category_tooltip') }}</span>
              <br />
              <span>{{ $t('$stat_category_tooltip1') }}</span>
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
import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryList',
  components: { ChartFrame },
  props: ['categoryNum'],
  setup(prop, { emit }) {
    function goToPath(item) {
      emit('callback', item.cid_path)
    }
    return {
      goToPath
    }
  }
}
</script>
<style lang="scss" scoped>
.categoryNum {
  align-items: center;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  padding: 15px;

  .category {
    background-color: #fff;
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #333;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    height: 36px;
    margin-bottom: 8px;
    margin-right: 8px;
    padding: 6px 12px 7px;
    text-align: center;

    span {
      background-color: #333;
      border-radius: 10px;
      color: #fff;
      display: inline-block;
      font-size: 12px;
      font-weight: bold;
      line-height: 1;
      margin-left: 2px;
      min-width: 10px;
      padding: 3px 7px;
      text-align: center;
      vertical-align: middle;
      white-space: nowrap;
    }
  }
}

.question-mark {
  background: url("src/assets/img/question-mark.png") no-repeat;
  cursor: pointer;
  display: inline-block;
  height: 22px;
  margin: 0 2px;
  vertical-align: middle;
  width: 19px;
}
</style>
