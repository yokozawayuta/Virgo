<template>
  <div :id="chartId + 'Frame'">
    <div class="Frameborder">
      <div
        :class="[
          'header',
          collapse && isCollapse ? 'slide-down' : '',
          collapse && !isCollapse ? 'slide-up' : ''
        ]"
        @click="handleClick"
      >
        <h4 :class="[isTitleSmall ? 'small-chart-title' : '']">
          <slot name="title"></slot>
        </h4>
        <q-space />

        <slot name="btns">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
            v-if="!hideDefaultBtns && getAllAuth('Download')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>

          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
            v-if="!hideDefaultBtns && getAllAuth('Download')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </slot>
        <div class="dl-info-container" v-if="$slots['dl-info']">
          <slot name="dl-info"></slot>
        </div>
      </div>
      <div class="main" v-show="!isCollapse">
        <slot name="content"></slot>
      </div>
      <div class="b-flex b-justify-center main" v-if="collapse && isCollapse">
        <q-icon name="fas fa-chevron-down" style="color: #ccc"></q-icon>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, onMounted, onBeforeUnmount } from 'vue'

import NButton from './NButton'

import store from '@/store/index.js'

export default {
  name: 'chartFrame',
  props: {
    chartId: {
      type: String
    },
    collapse: {
      default: false
    },
    isTitleSmall: {
      type: Boolean,
      default: false
    },
    hideDefaultBtns: {
      type: Boolean,
      default: false
    }
  },
  components: {
    NButton
  },
  emits: ['download', 'resize'],
  setup(props, { emit }) {
    function emitDownload(type) {
      emit('download', type)
    }
    const observer = ref(null)
    onMounted(() => {
      let dom
      if (props.chartId) {
        dom = document.querySelector('#' + props.chartId + 'Frame')
      } else {
        dom = document.querySelector('.Frameborder')
      }

      observer.value = new ResizeObserver(function (entries) {
        emit('resize')
      })
      // 观察文本域元素
      if (dom) {
        observer.value.observe(dom)
      }
    })
    onBeforeUnmount(() => {
      if (observer.value) {
        observer.value.disconnect()
        observer.value = null
      }
    })
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    const isCollapse = ref(false)
    function handleClick() {
      if (props.collapse) {
        isCollapse.value = !isCollapse.value
        emit('resize')
      }
    }
    return {
      getAllAuth,
      emitDownload,
      handleClick,
      isCollapse
    }
  }
}
</script>
<style lang="scss" scoped>
.header {
  align-items: center;
  background-image: linear-gradient(to right bottom, #116bdb 0%, #0d54ac 100%);
  background-repeat: repeat-x;
  border: 1px solid #ddd;
  border-radius: 8px 8px 0 0;
  box-sizing: border-box;
  display: flex;
  height: 52px;
}

h4 {
  color: white;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.2;
  margin: 0;
  margin-left: 15px;

  :deep(.q-icon) {
    color: rgb(13 84 172 / 10%) !important;
    text-shadow: 1px 1px 2px #116bdb, 0 0 0 #0a4186;
  }
}

.small-chart-title {
  font-size: 12px;
}

.btn {
  margin-left: 3px;

  :deep(span) {
    font-size: 14px;
  }
}

.btn:last-of-type {
  margin-right: 15px;
}

.dl-info-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 15px;
}

.main {
  border-radius: 0 0 8px 8px;
  border-top: unset;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin: 1px;
}

.slide-up {
  cursor: url('src/assets/img/cursor-slideup-gray.ico'), auto;
}

.slide-down {
  cursor: url('src/assets/img/cursor-slidedown-gray.ico'), auto;
}
</style>
