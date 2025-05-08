<template>
  <div :class="['toggle-component', fullWidth ? 'full-width' : 'fit-width']">
    <div class="toggle-header" @click="toggle">
      <div :class="{ rotated: isOpenToggle }" class="toggle">
        <font-awesome-icon
          :icon="['fas', 'angle-down']"
          :class="{ rotated: isOpenToggle }"
          class="icon"
        />
      </div>
      <div class="title-box" :style="{ width: titleWidth }">
        <div class="title">
          <slot name="title"></slot>
          <span class="colon">:</span>
        </div>
        <div class="selected">
          {{ selectedCondition }}
        </div>
      </div>
    </div>
    <div class="toggle-content-box">
      <transition name="slide-fade">
        <div v-show="isOpenToggle" class="toggle-content" ref="contentBoxRef">
          <slot name="content"></slot>
        </div>
      </transition>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch, nextTick } from 'vue'

export default {
  props: {
    selected: {
      type: String,
      default: ''
    },
    isOpen: {
      type: Boolean,
      default: true
    },
    fullWidth: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const isOpenToggle = ref(props.isOpen)
    const selectedCondition = computed(() => props.selected)
    const contentBoxRef = ref(null)
    const titleWidth = ref(props.fullWidth ? '100%' : 'auto')

    const toggle = () => {
      isOpenToggle.value = !isOpenToggle.value
    }

    const updateTitleWidth = () => {
      if (contentBoxRef.value?.scrollWidth > 0 && !props.fullWidth) {
        titleWidth.value = `${contentBoxRef.value.scrollWidth - 24}px`
      } else {
        titleWidth.value = '100%'
      }
    }

    onMounted(() => {
      // 初回読み込み時に幅を設定
      updateTitleWidth()
    })

    watch(
      isOpenToggle,
      async (open) => {
        if (open) {
          await nextTick()
          updateTitleWidth()
        }
      },
      { flush: 'post' }
    )

    return {
      isOpenToggle,
      toggle,
      selectedCondition,
      contentBoxRef,
      titleWidth
    }
  }
}
</script>

<style scoped>
.toggle-component {
  margin-bottom: 1rem;
}

.fit-width {
  width: fit-content;
}

.full-width {
  width: 100%;
}

.toggle-header {
  display: flex;
  justify-content: flex-start;
  width: 100%;
  cursor: pointer;
}

.toggle-header .title-box {
  display: inline-flex;
  align-items: center;
  border-bottom: 1px solid #dcdfe6;
  width: auto;
}

.toggle-header .title {
  margin: 0 10px 0px 10px;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
}

.toggle-header .selected {
  margin: 0 10px 0 10px;
  font-size: 14px;
  color: #333333;
  display: flex;
  align-items: center;
}

.toggle-header .colon {
  margin: 0 5px 0 5px;
}

.toggle {
  padding: 8px 5px;
  border: 1px solid #0d41a8;
}
.toggle.rotated {
  transition: transform 0.3s ease;
}

.toggle .icon {
  transform: rotate(-90deg);
  transition: transform 0.3s ease;
}

.toggle .icon.rotated {
  color: #0d41a8;
  transform: rotate(0deg);
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.1s ease;
}

.slide-fade-enter {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.toggle-content {
  padding: 1rem 1rem 0;
  background-color: #fff;
  width: 100%;
}
</style>
