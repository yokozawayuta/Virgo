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
        <h4>
          <slot name="title"></slot>
        </h4>
        <q-space />

        <slot name="btns">
          <NormalBtn
            class="btn"
            label="XLS DL"
            iconLeft="fas fa-download"
            v-if="getAllAuthEnt('CsvDownload')"
            @click.stop="emitDownload('xls')"
          ></NormalBtn>
          <NormalBtn
            class="btn"
            label="CSV DL"
            iconLeft="fas fa-download"
            v-if="getAllAuthEnt('CsvDownload')"
            @click.stop="emitDownload('csv')"
          ></NormalBtn>
        </slot>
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
import { useRouter } from 'vue-router'

import store from 'src/store/index.js'

import NormalBtn from './NormalBtn'
export default {
  name: 'chartFrame',
  props: {
    chartId: {
      type: String
    },
    collapse: {
      default: false
    }
  },
  components: {
    NormalBtn
  },
  emits: ['download', 'resize'],
  setup(props, { emit }) {
    function emitDownload(type) {
      emit('download', type)
    }
    const route = useRouter()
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
    function getAllAuthEnt(auth) {
      if (
        route.currentRoute.value.fullPath.indexOf('statEnt') > -1 ||
        route.currentRoute.value.fullPath.indexOf('growth') > -1
      ) {
        return store.getters['example/getAllAuthEnt'](auth)
      } else {
        if (auth === 'CsvDownload') {
          return !store.getters['example/getAllAuthPro']('CsvDownloadForbidden')
        } else {
          return store.getters['example/getAllAuthPro'](auth)
        }
      }
    }

    const isCollapse = ref(false)
    function handleClick() {
      if (props.collapse) {
        isCollapse.value = !isCollapse.value
        emit('resize')
      }
    }
    return {
      getAllAuthEnt,
      emitDownload,
      handleClick,
      isCollapse
    }
  }
}
</script>
<style lang="scss" scoped>
.header {
  background-image: linear-gradient(to right bottom, #116bdb 0%, #0d54ac 100%);
  background-repeat: repeat-x;

  border: 1px solid #ddd;
  box-sizing: border-box;
  border-radius: 8px 8px 0px 0px;
  height: 52px;
  display: flex;
  align-items: center;
}

h4 {
  color: white;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
  margin-left: 15px;
  :deep(.q-icon) {
    color: rgba(13, 84, 172, 0.1) !important;
    text-shadow: 1px 1px 2px #116bdb, 0 0 0 #0a4186;
  }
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

.main {
  margin: 1px;
  border-top: unset;
  border-radius: 0px 0px 8px 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
.slide-up {
  cursor: url(src/assets/img/cursor-slideup-gray.ico), auto;
}
.slide-down {
  cursor: url(src/assets/img/cursor-slidedown-gray.ico), auto;
}
</style>
