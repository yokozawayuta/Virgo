<template>
  <div class="dropdown-container">
    <NInput
      type="text"
      :value="selectedName"
      @focus="toggleOpen"
      readonly
      :placeholder="placeholder"
      :NDisabled="disabled"
    />
    <div class="nested-menu-container" v-if="isOpen && !disabled">
      <NestedMenu
        :menuData="menuData"
        :loadingValue="loadingValue"
        @onSelect="handleSelect"
        @onExpandMenuData="handleExpandMenuData"
        :selectedMenu="selectedMenu"
        :autoOpenDeepNested="autoOpenDeepNested"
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
  computed
} from 'vue'

import NestedMenu from './NestedMenu.vue'

import NInput from '@/components/form/NInput.vue'

export default defineComponent({
  name: 'NestedDropDownMenu',
  components: {
    NestedMenu,
    NInput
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
    selectedMenu: {
      type: Object,
      default: null
    },
    loadingValue: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    autoOpenDeepNested: {
      type: Boolean,
      default: false
    }
  },
  emits: ['onSelect', 'onExpandMenuData'],
  setup(props, { emit }) {
    const state = reactive({
      isOpen: false
    })

    const selectedName = computed(() => props.selectedMenu?.name || '')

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

    function handleClickOutside(event) {
      if (!event.target.closest('.dropdown-container')) {
        closeMenu()
      }
    }

    function handleExpandMenuData(value) {
      emit('onExpandMenuData', value)
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      ...toRefs(state),
      selectedName,
      handleSelect,
      toggleOpen,
      selectedValue: props.value,
      handleExpandMenuData
    }
  }
})
</script>

<style lang="scss" scoped>
.dropdown-container {
  position: relative;
}

.nested-menu-container {
  background: white;
  left: 0;
  margin-top: 2px;
  position: absolute;
  top: 100%;
  z-index: 3000;
}
</style>
