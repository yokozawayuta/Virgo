<template>
  <div class="genre-selector" id="genre-selector">
    <div class="grid-item-flex spacing">
      <label class="label">{{ $t('$trend_index5') }}</label>
      <NestedDropDownMenu
        :menuData="convertMenuData(menuData)"
        :placeholder="$t('$trend_index19')"
        :selectedMenu="selectedMenu"
        @onSelect="handleSelect"
        @onExpandMenuData="handleExpandMenuData"
        :loadingValue="loadingCid"
      />
    </div>
    <div class="spacing">
      <SearchableDropdownTree
        :menuData="convertMenuData(searchedMenuData)"
        :loading="searching"
        :placeholder="$t('$trend_index20')"
        @onSelect="handleSelect"
        @onSearch="handleSearch"
      />
    </div>

    <div class="grid-item-flex flex-end spacing">
      <el-switch size="small" v-model="showDeleted" />
      <div>{{ $t('$trend_index21') }}</div>
    </div>

    <div class="grid-item-flex">
      <label class="label">{{ $t('$tagInfo') }}</label>
      <NestedDropDownMenu :menuData="tagData" />
    </div>
    <div class="grid-item-flex flex-end">
      <button class="delete-tag-button">{{ $t('$deleteTag') }}</button>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, defineComponent, watch } from 'vue'

import { getChildrenList, searchCategory } from '@/api/genre.js'
import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import SearchableDropdownTree from '@/components/SearchableDropdownTree/index.vue'

export default defineComponent({
  name: 'GenreSelector',
  components: { NestedDropDownMenu, SearchableDropdownTree },

  props: {
    initialMenuData: {
      type: Array,
      required: true
    },
    market: {
      type: String,
      required: true
    },
    isEnt: {
      type: Boolean,
      required: false
    },
    // {name: string, value: string}
    selectedMenu: {
      type: Object,
      required: false
    }
  },

  emits: ['onSelect'],

  setup(props, { emit }) {
    const state = reactive({
      menuData: props.initialMenuData,
      loadingCid: '',
      searchedMenuData: [],
      searching: false,
      showDeleted: false
    })

    watch(
      () => props.initialMenuData,
      (newMenuData) => {
        state.menuData = newMenuData
      }
    )

    function convertMenuData(apiMenuData) {
      if (!apiMenuData || apiMenuData.length === 0) {
        return []
      }

      const converted = apiMenuData.map((item) => {
        const isDeleted = item.status?.type === 1
        if (isDeleted && !state.showDeleted) {
          return null
        }

        return {
          name: item.title,
          value: item.cid_path,
          uniqueKey: item.unique_key,
          hasChildren: item.is_parent === 1,
          children: convertMenuData(item.children),
          isDeleted
        }
      })

      return converted.filter((item) => item)
    }

    function handleSelect(menuItem, menuArr) {
      emit('onSelect', menuItem, menuArr)
    }

    async function handleExpandMenuData(cid) {
      try {
        const params = {
          market: props.market,
          product_type: props.isEnt ? 'ent' : 'pro',
          cid_path: cid
        }
        state.loadingCid = cid
        const res = await getChildrenList(params)

        if (res.data.code === 20000) {
          const data = res.data.data.children

          function insertMenuData(menuData) {
            return menuData.map((item) => {
              if (item.cid_path === cid) {
                item.children = data
              } else if (item.children) {
                item.children = insertMenuData(item.children)
              }
              return item
            })
          }

          state.menuData = insertMenuData(state.menuData)
        }
      } catch (e) {
      } finally {
        state.loadingCid = ''
      }
    }

    async function handleSearch(keyword) {
      try {
        const params = {
          market: props.market,
          product_type: props.isEnt ? 'ent' : 'pro',
          keyword
        }
        state.searching = true
        const res = await searchCategory(params)

        if (res.data.code === 20000) {
          state.searchedMenuData = res.data.data.list
        }
      } catch (e) {
      } finally {
        state.searching = false
      }
    }

    return {
      ...toRefs(state),
      convertMenuData,
      handleSelect,
      handleExpandMenuData,
      handleSearch
    }
  }
})
</script>
<style scoped>
.genre-selector {
  width: 200px;
}

.spacing {
  margin-bottom: 10px;
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
}

.flex-end {
  justify-content: flex-end;
}

.label {
  font-size: 12px;
  font-weight: bold;
  word-break: keep-all;
}

.delete-tag-button {
  color: #007bff;
  cursor: pointer;
  background-color: transparent;
  border: none;
}
</style>
