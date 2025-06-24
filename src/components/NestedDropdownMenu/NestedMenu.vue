<template>
  <div class="menu-container">
    <ul class="menu scroll-area">
      <div v-if="menuData.length === 0" class="all-deleted-genre-message">
        {{ $t('$allGenreIsDeleted') }}
      </div>
      <li
        v-for="item in menuData"
        :key="item.value"
        @click="handleClickMenu(item)"
      >
        <span class="nested-item">
          <span
            :class="[
              'nested-label',
              {
                partOfSelectedMenu: isPartOfSelectedMenu(item)
              }
            ]"
          >
            {{ item.name }}
            {{ item.isDeleted ? ' (削除済)' : '' }}
          </span>
          <span class="nested-icon-container" v-if="item.hasChildren">
            <font-awesome-icon
              v-if="item.value === loadingValue"
              :icon="['fas', 'spinner']"
              class="nested-icon"
              spin
            />
            <font-awesome-icon
              v-else-if="item.hasChildren"
              :icon="['fas', 'caret-right']"
              :class="['nested-icon caret']"
              @click.stop.prevent="handleExpand(item)"
            />
          </span>
        </span>
      </li>
    </ul>
    <div v-if="dropdownChildren" class="sub-menu-container">
      <NestedMenu
        :menuData="dropdownChildren"
        :loadingValue="loadingValue"
        @onSelect="handleClickMenu"
        @onExpandMenuData="emitExpandMenuData"
        class="menu sub-menu"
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
  watch,
  computed,
  onMounted
} from 'vue'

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
    },
    selectedMenu: {
      type: Object,
      default: null
    },
    autoOpenDeepNested: {
      type: Boolean,
      default: false
    }
  },
  emits: ['onSelect', 'onExpandMenuData'],
  setup(props, { emit }) {
    const state = reactive({
      dropdownValue: null,
      expandingValue: null
    })

    onMounted(() => {
      for (const item of props.menuData) {
        if (
          item.value !== props.selectedMenu?.value &&
          isPartOfSelectedMenu(item)
        ) {
          toggleDropdown(item.value)
        }
      }
    })

    function isPartOfSelectedMenu(item) {
      if (!props.autoOpenDeepNested) return false
      return props.selectedMenu?.value.startsWith(item.value)
    }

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

    const dropdownChildren = computed(() => {
      if (!state.dropdownValue) return null
      const item = props.menuData.find((m) => m.value === state.dropdownValue)
      return item?.children
    })

    return {
      ...toRefs(state),
      handleExpand,
      handleClickMenu,
      emitExpandMenuData,
      dropdownChildren,
      isPartOfSelectedMenu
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
  width: 280px;
}

.scroll-area {
  max-height: 400px;
  overflow-y: auto;
}

.nested-item {
  align-items: center;
  box-sizing: border-box;
  color: #666;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  line-height: 100%;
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

.nested-label:hover,
.partOfSelectedMenu {
  background-color: #e4eeff;
}

.nested-icon-container {
  width: 60px;
}

.nested-icon {
  border-radius: 0 3px 3px 0;
  margin-left: auto;
  padding: 10px 14px 10px 10px;
  width: 18px;
}

.caret {
  border-left: 1px solid #e8e8e8;
}

.caret:hover {
  background-color: #ccdaf2;
}

/* サブメニューのスタイル */
.sub-menu {
  display: block;
  height: auto;
  left: 0;
  margin: 0;
  min-height: 100%; /* 親メニューと同じ高さを最低限に設定 */
  padding: 0;
  position: absolute;
  top: 0;
}

.menu-container {
  position: relative;
}

.sub-menu-container {
  left: 100%;
  position: absolute;
  top: 0;
}

.all-deleted-genre-message {
  padding: 10px;
  overflow-wrap: break-word;
}
</style>
