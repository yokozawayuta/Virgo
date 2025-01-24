<template>
  <div class="toggle-component">
    <div class="toggle-header" @click="toggle">
      <span :class="{ rotated: isOpen }" class="toggle-icon">
        <font-awesome-icon :icon="['fas', 'chevron-up']" />
      </span>
      <slot name="header"></slot>
    </div>
    <transition name="slide-fade">
      <div v-if="isOpen" class="toggle-content">
        <slot name="content"></slot>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  setup() {
    const isOpen = ref(true)

    const toggle = () => {
      isOpen.value = !isOpen.value
    }

    return {
      isOpen,
      toggle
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
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #dcdfe6;
  cursor: pointer;
}

.toggle-icon {
  transform: rotate(90deg);
  transition: transform 0.3s ease;
}

.toggle-icon.rotated {
  transform: rotate(180deg);
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.1s ease;
}

.slide-fade-enter {
  opacity: 0;
  transform: translateY(-50px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-50px);
}

.toggle-content {
  padding: 1rem;
  background-color: #fff;
}
</style>
