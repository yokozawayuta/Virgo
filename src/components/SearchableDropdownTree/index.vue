<template>
  <div
    class="searchable-dropdown-tree-container"
    :aria-expanded="isOpen.toString()"
  >
    <div class="search-container">
      <input
        class="el-input__inner"
        type="text"
        @focus="toggleOpen"
        :placeholder="placeholder"
        v-model="word"
      />
      <button @click="handleSearch" :disabled="!word || loading">
        <font-awesome-icon :icon="['fas', 'magnifying-glass']" />
      </button>
    </div>
    <div class="tree-menu-container" v-if="loading">
      <font-awesome-icon :icon="['fas', 'spinner']" spin />
    </div>
    <div
      class="tree-menu-container scroll-box"
      v-if="isOpen && menuData.length && !loading"
    >
      <TreeMenu
        v-for="(menuItem, index) in menuData"
        :key="index"
        :menuData="menuItem"
        @onSelect="handleSelect"
      />
    </div>
  </div>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  onBeforeUnmount,
  watch
} from 'vue'

import TreeMenu from './TreeMenu.vue'

export default defineComponent({
  name: 'SearchableDropdownTree',
  components: {
    TreeMenu
  },
  props: {
    menuData: {
      type: Array,
      required: true
    },
    placeholder: {
      type: String,
      default: ''
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['onSelect', 'onSearch'],
  setup(props, { emit }) {
    const state = reactive({
      isOpen: false,
      word: ''
    })

    function closeMenu() {
      state.isOpen = false
    }

    function getMenuArr(menuItem) {
      const path = []
      function traverse(items) {
        for (const item of items) {
          path.push({
            name: item.name,
            value: item.value,
            uniqueKey: item.uniqueKey
          })
          if (item.value === menuItem.value) {
            return true
          }
          if (item.children && traverse(item.children)) {
            return true
          }
          path.pop()
        }
        return false
      }
      traverse(props.menuData)
      return path
    }

    function handleSelect(menuItem) {
      const menuArr = getMenuArr(menuItem)
      emit('onSelect', menuItem, menuArr)
      closeMenu()
    }

    function toggleOpen() {
      state.isOpen = !state.isOpen
    }

    function handleSearch() {
      emit('onSearch', state.word)
    }

    function handleClickOutside(event) {
      if (!event.target.closest('.searchable-dropdown-tree-container')) {
        closeMenu()
      }
    }

    watch(
      () => props.loading,
      (newVal, oldVal) => {
        if (oldVal === false && newVal === true) {
          state.isOpen = true
        }
      }
    )

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      ...toRefs(state),
      handleSelect,
      toggleOpen,
      handleSearch
    }
  }
})
</script>

<style lang="scss" scoped>
.searchable-dropdown-tree-container {
  position: relative;
}

.search-container {
  align-items: center;
  border: 1px solid #ccc;
  border-radius: 5px;
  display: flex;
  overflow: hidden;
  box-sizing: border-box;
  padding: 1px 0px 1px 11px;
}

.search-container input {
  border: none;
  flex: 1;
  outline: none;
  width: 100%;
}

.search-container button {
  align-items: center;
  background: none;
  background-color: white;
  border: none;
  border-left: 1px solid #ccc;
  cursor: pointer;
  display: flex;
  justify-content: center;
  padding: 5px 10px;
  width: 32px;
}

.tree-menu-container {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  left: 0;
  margin-top: 2px;
  padding: 10px;
  position: absolute;
  top: 100%;
  white-space: nowrap;
  z-index: 1000;
}

.scroll-box {
  max-height: 400px;
  overflow-y: auto;
}
</style>
