<template>
  <el-container id="detailBox">
    <el-main>
      <el-card class="cardBody" shadow="hover" :style="contentHeight">
        <template #header>
          <div class="boxTitle">
            <q-icon name="fas fa-sliders-h"></q-icon>
            <span class="boxTitleText">{{ $t('$planDetail') }}</span>
          </div>
          <div class="cardHeader">
            <el-tag
              class="elTag"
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
          :style="blockHeight"
          v-loading="store.getters['plan/getLoading']"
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

const props = defineProps(['autoHeight'])

const contentHeader = computed(() => {
  return store.state.plan.contentHeader
})

const contentBlocks = computed(() => {
  return store.state.plan.contentBlocks
})

const contentHeight = computed(() => {
  const height = props.autoHeight > 400 ? props.autoHeight : 400
  return { height: height + 'px' }
})

const blockHeight = computed(() => {
  const height = props.autoHeight > 400 ? props.autoHeight : 400
  return { height: height - 163 + 'px' }
})
</script>

<style lang="scss" scoped>
/** reset */
p {
  margin: 0;
}

:deep(.el-main) {
  overflow: visible;
  padding-right: 0 !important;
  width: 100%;

  .cardBody {
    .boxTitle {
      margin-bottom: 16px;
    }

    .cardHeader {
      .elTag {
        border-radius: 13px;
        font-size: 14px;
        height: 25px;
        position: relative;
        text-align: center;
        top: -1px;
        width: 100px;
      }

      .contentTitle {
        color: #303133;
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 8px;
        margin-top: 8px;
      }
    }

    .cardContent {
      padding: 0 16px 16px;

      .el-scrollbar__wrap {
        padding-top: 16px;

        .notionBlock {
          font-size: 16px;
          margin-bottom: 1px;
          margin-top: 1px;

          > p {
            margin: 0;
            min-height: 24px;
            padding: 0 2px;
          }

          .notion-heading_1 {
            font-size: 24px;
            line-height: 150%;
          }

          .notion-heading_2 {
            font-size: 21px;
            line-height: 150%;
          }

          .notion-heading_3 {
            font-size: 18px;
            line-height: 150%;
          }

          .notion-color-red {
            color: #ff2525;
          }

          .notion-color-pink {
            color: #fe5d9f;
          }

          .notion-color-blue {
            color: #0eb7e4;
          }

          .notion-color-purple {
            color: #a842ec;
          }

          .notion-color-teal {
            color: #0f7b6c;
          }

          .notion-color-yellow {
            color: #f1db4b;
          }

          .notion-color-orange {
            color: #fe9920;
          }

          .notion-color-brown {
            color: #816868;
          }

          .notion-color-gray {
            color: #979797;
          }

          .notion-table {
            border: 1px solid #979797;

            .notion-table_row {
              .notion-table_cell {
                border: 1px solid #979797;
              }
            }
          }

          .notion-image {
            text-align: center;

            img {
              max-width: 100%;
            }
          }
        }
      }
    }
  }
}

:deep(.el-card) {
  .el-card__body {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}
</style>
