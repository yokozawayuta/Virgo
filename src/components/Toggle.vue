<template>
  <div class="toggle-component">
    <div class="toggle-header" @click="toggle">
      <div :class="{ rotated: isOpen }" class="toggle">
        <img
          :class="{ rotated: isOpen }"
          class="icon"
          src="@/assets/img/chevron.svg"
          alt="Icon"
        />
      </div>
      <div class="title-box">
        <div class="title">
          <slot name="title"></slot>
          <span class="colon">:</span>
        </div>
        <div class="selected">
          {{ selectedCondition }}
        </div>
      </div>
    </div>
    <transition name="slide-fade">
      <div v-if="isOpen" class="toggle-content">
        <slot name="content"></slot>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  props: {
    selected: {
      type: String,
      default: ''
    }
  },
  setup(props) {
    const isOpen = ref(true)
    const selectedCondition = computed(() => props.selected)
    console.log(selectedCondition.value)
    const toggle = () => {
      isOpen.value = !isOpen.value
    }

    return {
      isOpen,
      toggle,
      selectedCondition
    }
  }
}
</script>

<style scoped>
.toggle-component {
  overflow: hidden;
  margin-bottom: 1rem;
}

.toggle-header {
  display: flex;
  justify-content: flex-start;
  /* align-items: center; */
  cursor: pointer;
}

.toggle-header .title-box {
  /* ここにスタイルを追加 */
  display: flex;
  align-items: center;
  border-bottom: 1px solid #dcdfe6;
  width: 100%;
  /* 他のスタイルも追加可能 */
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
  padding: 1rem;
  background-color: #fff;
}
</style>
