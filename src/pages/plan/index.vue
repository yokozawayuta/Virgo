<template>
  <BannerLayout>
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span>{{ item }}</span>
      </template>
      <el-button
        plain
        class="allReadButton"
        @click="store.dispatch('plan/markAllRead')"
      >
        {{ $t('$markAllAsRead') }}
      </el-button>
    </div>
  </BannerLayout>

  <div class="container">
    <el-container ref="totalBox">
      <el-aside class="planBox">
        <planBox />
      </el-aside>
      <detailBox :autoHeight="autoHeight" />
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'

import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

import { $t } from '@/boot/i18n'
import BannerLayout from '@/layouts/BannerLayout.vue'
import store from '@/store/index.js'

const breadCrumb = ref([])
const totalBox = ref()
const autoHeight = ref()

onMounted(() => {
  breadCrumbInit()
})

// fetch and parser plan list
const pageInit = async () => {
  try {
    await Promise.all([
      store.dispatch('plan/fetchDataPlanning'),
      store.dispatch('plan/fetchDataDone')
    ])
    store.dispatch('plan/initUnreadCount')
    store.dispatch('plan/initContentBox')
  } catch (e) {
    ElMessage($t('$communicationFailed'))
  }
  // get planBox size and set detailBox size
  autoHeight.value = totalBox.value.$el.clientHeight - 10
}

const breadCrumbInit = () => {
  breadCrumb.value = []
  breadCrumb.value.push($t('$all'), $t('$plan'))
}

pageInit()

const langStore = useStore()
watch(
  () => langStore.state.lang.language,
  () => {
    pageInit()
    breadCrumbInit()
  }
)
</script>

<style lang="scss" scoped>
/* stylelint-disable-next-line at-rule-no-unknown */
@mixin reset-card {
  :deep(.el-main) {
    overflow: visible;
    padding: 0 10px 10px 0;
    width: 100%;
  }

  :deep(.el-card) {
    border: 0;
    border-radius: 4px;
    box-shadow: 0 4px 8px #0003;
    width: 100%;

    .el-card__header {
      padding: 16px;

      .boxTitleText {
        color: #777;
        font-size: 18px;
        font-weight: 500;
        margin-left: 8px;
      }

      .fa-sliders-h {
        color: #777;
        font-size: 16px;
        position: relative;
        top: -2px;
      }
    }

    .el-card__body {
      padding: 2px 16px 8px;
      width: 100%;
    }
  }
}

.breadCrumb {
  .allReadButton {
    margin-left: 16px;
  }
}

.container {
  margin: 0 auto;
  max-width: 1920px;

  .planBox {
    max-width: 700px !important;
    overflow: visible;
    width: 50%;

    /* stylelint-disable-next-line at-rule-no-unknown */
    @include reset-card;
  }

  #detailBox {
    max-width: 1220px !important;
    width: 50%;

    /* stylelint-disable-next-line at-rule-no-unknown */
    @include reset-card;
  }
}
</style>
