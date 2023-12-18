<template>
  <el-container id="detailBox">
    <el-main>
      <el-card class="cardBody" shadow="hover">
        <template #header>
          <p class="boxTitle">
            <q-icon name="fas fa-sliders-h"></q-icon>
            <span class="boxTitleText">{{ $t('$planDetail') }}</span>
          </p>
          <div class="cardHeader">
            <el-tag
              :type="store.getters['plan/getTagType'][contentHeader.label]"
            >
              {{ contentHeader.label }}
            </el-tag>
            <p class="contentTitle">{{ contentHeader.title }}</p>
            公開日：{{ contentHeader.date }}
          </div>
        </template>
        <el-scrollbar
          always
          class="cardContent"
          :height="store.getters['plan/getContentSize']"
        >
          <p
            class="notionBlock"
            v-for="block in contentBlocks"
            :key="block"
            v-html="block"
          ></p>
        </el-scrollbar>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'

import store from 'src/store/index.js'

const contentHeader = computed(() => {
  return store.state.plan.contentHeader
})

const contentBlocks = computed(() => {
  return store.state.plan.contentBlocks
})
</script>

<style lang="scss" scoped>
.cardBody {
  border-radius: 8px;
}

.boxTitleText {
  color: #777;
  font-size: 15px;
  font-weight: bold;
  margin-left: 8px;
}

.contentTitle {
  color: #333;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
  margin-top: 8px;
}

// centering img
.notionBlock :deep(.notion-image) {
  text-align: center;
}
</style>
