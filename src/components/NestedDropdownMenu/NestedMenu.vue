<template>
  <ul class="menu">
    <li
      v-for="item in menuData"
      :key="item.value"
      @click="handleClickMenu(item)"
    >
      <span class="nested-item">
        <span class="nested-label">
          {{ item.name }}
          {{ item.isDeleted ? ' (削除済)' : '' }}
        </span>
        <font-awesome-icon
          v-if="item.value === loadingValue"
          :icon="['fas', 'spinner']"
          class="nested-icon"
          spin
        />
        <font-awesome-icon
          v-else-if="item.hasChildren"
          :icon="['fas', 'caret-right']"
          class="nested-icon caret"
          @click.stop.prevent="handleExpand(item)"
        />
      </span>
      <!-- 子要素が存在する場合、再帰的にレンダリング -->
      <NestedMenu
        v-if="item.children && dropdownValue === item.value"
        :menuData="item.children"
        :loadingValue="loadingValue"
        @onSelect="handleClickMenu"
        @onExpandMenuData="emitExpandMenuData"
        class="menu sub-menu"
      />
    </li>
  </ul>
</template>

<script>
import { defineComponent, reactive, toRefs, watch } from 'vue'

export default defineComponent({
  name: 'NestedMenu',
  props: {
    menuData: {
      type: Array,
      required: true
    },
    loadingValue: {
      type: String,
      default: ''
    }
  },
  emits: ['onSelect', 'onExpandMenuData'],
  setup(props, { emit }) {
    const state = reactive({
      dropdownValue: null,
      expandingValue: null
    })

    function toggleDropdown(value) {
      state.dropdownValue = state.dropdownValue === value ? null : value
    }

    function emitExpandMenuData(value) {
      emit('onExpandMenuData', value)
    }

    function handleExpand(item) {
      if (item.children?.length > 0) {
        toggleDropdown(item.value)
      } else {
        state.expandingValue = item.value
        emit('onExpandMenuData', item.value)
      }
    }

    function handleClickMenu(menuItem) {
      emit('onSelect', menuItem)
    }

    watch(
      () => props.loadingValue,
      (newVal, oldVal) => {
        if (oldVal && !newVal && state.expandingValue) {
          state.dropdownValue = state.expandingValue
        }
      }
    )

    return {
      ...toRefs(state),
      handleExpand,
      handleClickMenu,
      emitExpandMenuData
    }
  }
})
</script>

<style lang="scss" scoped>
.menu {
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  list-style: none;
  margin: 0;
  padding: 0;
  position: relative;
  white-space: nowrap;
  width: 240px;
}

.nested-item {
  align-items: center;
  box-sizing: border-box;
  color: #666;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  padding: 2px 0;
  white-space: normal;
  word-wrap: break-word;
}

.nested-label {
  padding: 8px 0 8px 16px;
  white-space: normal;
  width: 100%;
  word-wrap: break-word;
}

.nested-label:hover {
  background-color: #f5f7fa;
}

.nested-icon {
  border-radius: 3px;
  margin-left: auto;
  padding: 10px 12px 10px 10px;
  width: 18px;
}

.caret {
  border-left: 1px solid #bebebe;
}

.caret:hover {
  background-color: #e1e1e1;
}

/* サブメニューのスタイル */
.sub-menu {
  display: block;
  height: auto;
  left: 100%;
  margin: 0;
  min-height: 100%; /* 親メニューと同じ高さを最低限に設定 */
  padding: 0;
  position: absolute;
  top: 0;
}
</style>
