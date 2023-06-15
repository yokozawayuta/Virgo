<template>
  <div class="notice-panel" id="panel" v-if="isShow">
    <div class="notice-header">
      {{ $t('$hint') }}
      <i @click="deletePanel">×</i>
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
import { defineComponent, ref, onMounted } from 'vue'

export default defineComponent({
  name: 'MyNoticePanel',
  setup(_) {
    const isShow = ref(true)
    const status = localStorage.getItem('searchHint')

    const deletePanel = () => {
      isShow.value = false
    }
    const deleteAndSave = () => {
      isShow.value = false
      localStorage.setItem('searchHint', '0')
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
      target.style.left = `${x - 30}px`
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
    animation: noticeShow 1s ease-in-out;
    background: rgb(75, 75, 75);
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
      content: '';
      display: inline-block;
      width: 0;
      height: 0;
      border-style: solid;
      border-color: transparent;
      border-width: 10px 13px 10px 13px;
      position: absolute;
      border-top-color: rgb(75, 75, 75);
      bottom: -19px;
      right: calc(100% - 65px);
    }
  }

  &-header {
    text-align: center;
  }

  &-body {
    animation: notice-body 1.5s ease-in-out;
  }

  &-footer {
    display: flex;
    justify-content: center;

    .btn-sm {
      padding: 2px 5px;
      line-height: 1;
      height: 1.4em;
      display: flex;
      align-items: center;
      font-size: 12px;
      justify-content: center;
      color: #fff;
      background-color: #5bc0de;
      border-color: #46b8da;
      border-radius: 3px;
    }
  }
}

@keyframes noticeShow {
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
