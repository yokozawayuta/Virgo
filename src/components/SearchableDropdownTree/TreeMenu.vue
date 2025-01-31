<template>
  <div>
    <div class="tree-menu-item">
      <div @click="toggleOpen" class="tree-menu-caret">
        <font-awesome-icon
          v-if="hasChildren"
          :icon="isOpen ? ['fas', 'caret-down'] : ['fas', 'caret-right']"
        />
      </div>
      <div @click="handleSelect" class="tree-menu-label">
        {{ menuData.name }}
        {{ menuData.isDeleted ? ' (削除済)' : '' }}
      </div>
    </div>
    <div v-if="isOpen" class="tree-menu-children">
      <TreeMenu
        v-for="(child, index) in menuData.children"
        :key="index"
        :menuData="child"
        @onSelect="emitSelect"
      />
    </div>
  </div>
</template>

<script>
import { computed, reactive, toRefs } from 'vue'

export default {
  name: 'TreeMenu',
  props: {
    menuData: {
      type: Object,
      required: true
    }
  },
  emits: ['onSelect'],
  setup(props, { emit }) {
    const state = reactive({
      isOpen: false
    })

    const hasChildren = computed(() => {
      return props.menuData.children && props.menuData.children.length > 0
    })

    const toggleOpen = () => {
      if (hasChildren.value && !state.isOpen) {
        state.isOpen = true
      } else if (hasChildren.value && state.isOpen) {
        state.isOpen = false
      }
    }

    const handleSelect = () => {
      emit('onSelect', props.menuData)
    }

    const emitSelect = (menuItem) => {
      emit('onSelect', menuItem)
    }

    return {
      ...toRefs(state),
      hasChildren,
      toggleOpen,
      handleSelect,
      emitSelect
    }
  }
}
</script>

<style scoped>
.tree-menu-item {
  align-items: center;
  color: #666;
  cursor: pointer;
  display: flex;
  min-width: 200px;
}

.tree-menu-caret {
  align-items: center;
  display: flex;
  flex-grow: 0;
  justify-content: center;
  width: 24px;
}

.tree-menu-label {
  flex-grow: 1;
  padding: 4px 0;
  white-space: normal;
  word-wrap: break-word;
}

.tree-menu-label:hover {
  background-color: #f5f7fa;
}

.tree-menu-children {
  padding-left: 16px;
}
</style>
