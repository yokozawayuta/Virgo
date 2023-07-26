<template>
  <div class="notice-panel" id="panel" v-if="isShow">
    <div class="notice-header">
      {{ $t('$hint') }}
      <i class="remove-notice-icon" @click="deletePanel">×</i>
    </div>
    <div class="notice-body">
      {{ $t('$hintDescription') }}
    </div>
    <div class="notice-footer">
      <button type="button" class="btn btn-sm" @click="deleteAndSave">
        {{ $t('$dismissHint') }}
      </button>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, reactive } from 'vue'
import { useRoute } from 'vue-router'
export default defineComponent({
  name: 'MyNoticePanel',
  setup(_) {
    const route = useRoute()
    const isShow = ref(true)
    const status = localStorage.getItem('searchHint-' + route.path)
    const state = reactive({
      market: route?.query.Cpage || 'rakuten'
    })
    const deletePanel = () => {
      isShow.value = false
    }
    const deleteAndSave = () => {
      isShow.value = false
      localStorage.setItem('searchHint-' + route.path, '0')
    }
    onMounted(() => {
      if (status === '0') {
        isShow.value = false
      }
      const targetElement = document.getElementsByClassName('table-content')[0]
      const clientRect = targetElement.getBoundingClientRect()
      const x = clientRect.left
      const y = clientRect.top
      const target = document.getElementById('panel')
      target.style.top = `${y - 0}px`
      if (state.market === 'rakuten' || state.market === 'yahoo') {
        target.style.left = `${x - 30}px`
      } else {
        target.style.left = `${x + 80}px`
      }
    })
    return {
      isShow,
      deletePanel,
      deleteAndSave
    }
  }
})
</script>
<style scoped lang="scss">
.notice {
  &-panel {
    animation: notice-show 0.75s ease-in-out;
    background: rgb(75 75 75);
    border-radius: 10px;
    color: white;
    cursor: default;
    font-size: 12px;
    padding: 10px;
    position: absolute;
    transform: translateY(-100%);
    transition: opacity 0.3s;
    width: 200px;
    z-index: 99999;

    &::before {
      border-color: transparent;
      border-style: solid;
      border-top-color: rgb(75 75 75);
      border-width: 10px 13px;
      bottom: -19px;
      content: '';
      display: inline-block;
      height: 0;
      position: absolute;
      right: calc(100% - 65px);
      width: 0;
    }
  }

  &-header {
    text-align: center;

    .remove-notice-icon {
      cursor: pointer;
      float: right;
      font-size: 14px;
      font-style: normal;
      position: absolute;
      right: 10px;
      top: 5px;
    }
  }

  &-body {
    animation: notice-body 1.5s ease-in-out;
  }

  &-footer {
    display: flex;
    justify-content: center;

    .btn-sm {
      align-items: center;
      background-color: #5bc0de;
      border-color: #46b8da;
      border-radius: 3px;
      color: #fff;
      cursor: pointer;
      display: flex;
      font-size: 12px;
      height: 1.4em;
      justify-content: center;
      line-height: 1;
      padding: 2px 5px;
    }
  }
}

@keyframes notice-show {
  0%,
  50% {
    opacity: 0;
    transform: translateY(-150%);
  }

  100% {
    opacity: 1;
    transform: translateY(-100%);
  }
}
</style>
