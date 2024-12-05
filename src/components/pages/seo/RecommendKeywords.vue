<template>
  <el-collapse v-model="isOpen" >
    <el-collapse-item
      class="custom-collapse-item"
      :title="$t('$recommendedKeywords')"
      name="1"
    >
      <div v-if="recommendKeywords.length !== 0">
        <el-row :gutter="20" :class="isMore ? 'open' : 'close'">
          <el-col
            v-for="(item, index) in recommendKeywords"
            :key="index"
            :span="4"
          >
            <el-tag class="keyword-tag" type="info">
              {{ item.keyword }}
              ({{ item.item_count }})
            </el-tag>
          </el-col>
        </el-row>
        <el-button type="default" size="small" round @click=toggle v-if="recommendKeywords.length > 18">
          <span v-if="isMore">{{$t('$compare_close')}}</span>
          <span v-else>{{ $t('$seeMore') }}</span>
        </el-button>
      </div>
      <el-row v-else>
        <el-col :span="24" class="alt-text">
          {{ $t('$recommendKeyword') }}
        </el-col>
      </el-row>
    </el-collapse-item>
  </el-collapse>
</template>

<script>
import { reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'RecommendKeywords',
  props: {
    recommendKeywords: {
      type: Array,
      required: true
    }
  },
  setup(props) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      keyword: '',
      showCategory: false,
      cidPath: '',
      itemName: '',
      group: '',
      rpp: 1,
      isOpen: ['1'],
      isMore: false
    })

    const toggle = () => {
      state.isMore = !state.isMore
    }

    return {
      ...toRefs(state),
      toggle
    };
  }
};
</script>

<style scoped lang="scss">
:deep(.el-collapse-item__content) {
  border: 1px solid var(--el-collapse-border-color);
  border-bottom: 0;
  padding: 24px;

  .el-row {
    overflow: hidden;

    &.open {
      height: auto
    }

    &.close {
      height: 102px;
    }

    .el-col {
      &.alt-text {
        text-align: center;
      }
    }
  }
}

:deep(.el-button) {
  width: 100%;

  &.el-button--small{
    height: 24px!important;

    &:active{
      background-color: #fff
    }

    &:hover{
      background-color: #fff;
    }

    &:focus{
      background-color: #fff;
    }
  }
}

.keyword-tag {
  align-items: center;
  display: flex;
  justify-content: center;
  margin-bottom: 10px;
  width: 100%;

  :deep(.el-tag__content) {
    overflow: hidden;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    width:100%;
  }
}

.custom-collapse-item {
  :deep(.el-collapse-item__header) {
    align-items: center;
    // FIXME: unknown color
    // background-color: #E6E9F4;
    background: #dcdcdc;
    display: flex;
    font-weight: 700;
    height: 2.4em;
    justify-content: flex-start;
    width: 100%;

    .el-collapse-item__arrow {
      margin: 0 8px;
      order: -1;
    }
  }
}

:deep(.el-tag.el-tag--info) {
  background-color: #fff;
}
</style>
