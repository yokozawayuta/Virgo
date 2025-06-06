<template>
  <div class="genre-selector" id="genre-selector">
    <div class="grid-item-flex spacing">
      <label class="label">{{ $t('$trend_index5') }}</label>
      <div class="flex-grow">
        <NestedDropDownMenu
          :menuData="convertMenuData(menuData)"
          :placeholder="$t('$trend_index19')"
          :selectedMenu="selectedMenu"
          @onSelect="handleSelect"
          @onExpandMenuData="handleExpandMenuData"
          :loadingValue="loadingCid"
          :autoOpenDeepNested="true"
        />
      </div>
    </div>
    <div class="spacing">
      <SearchableDropdownTree
        :menuData="convertMenuData(searchedMenuData)"
        :loading="searching"
        :placeholder="$t('$trend_index20')"
        @onSelect="handleSelectSearchedGenre"
        @onSearch="handleSearch"
      />
    </div>

    <div class="grid-item-flex flex-end spacing">
      <el-switch size="small" v-model="showDeleted" />
      <div class="switch-label">{{ $t('$trend_index21') }}</div>
    </div>

    <div v-if="isShowTagSelector">
      <div class="grid-item-flex">
        <label class="label">{{ $t('$tagInfo') }}</label>
        <div class="flex-grow">
          <NestedDropDownMenu
            :menuData="tagMenuData"
            :selectedMenu="selectedTagMenu"
            @onSelect="handleSelectTag"
            :disabled="loadingTag || tagData.length === 0"
          />
        </div>
      </div>
      <div class="grid-item-flex flex-end">
        <button class="delete-tag-button" @click="resetTagData">
          {{ $t('$deleteTag') }}
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, defineComponent, watch, computed } from 'vue'

import { getChildrenList, searchCategory, getAllList } from '@/api/genre.js'
import { getTags } from '@/api/stat.js'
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
    },
    selectedTagMenu: {
      type: Object,
      required: false
    },
    tab: {
      type: String,
      default: ''
    }
  },

  emits: ['onSelect', 'onSelectTag'],

  setup(props, { emit }) {
    const state = reactive({
      menuData: props.initialMenuData,
      loadingCid: '',
      searchedMenuData: [],
      searching: false,
      showDeleted: false,
      tagData: [],
      loadingTag: false
    })

    const TabTypeRelatedTag = {
      // 人気ショップ
      SHOP: '4',
      // 人気商品
      HOT_ITEM: '5',
      // タグシェア
      MAKER_SCALE: '8',
      // タグ情勢
      MAKER_TREND: '9'
    }

    const isShowTagSelector = computed(() => {
      const isTagRelatedTab = [
        TabTypeRelatedTag.SHOP,
        TabTypeRelatedTag.HOT_ITEM,
        TabTypeRelatedTag.MAKER_SCALE,
        TabTypeRelatedTag.MAKER_TREND
      ].includes(props.tab)
      const isRakuten = props.market === 'rakuten'

      return isTagRelatedTab && isRakuten
    })

    watch(
      () => props.initialMenuData,
      (newMenuData) => {
        state.menuData = newMenuData
      }
    )

    watch(
      () => props.selectedMenu,
      (newSelectedMenu, oldSelectedMenu) => {
        if (
          JSON.stringify(newSelectedMenu) !== JSON.stringify(oldSelectedMenu)
        ) {
          fetchTagData()
        }
      }
    )
    if (props.selectedMenu) {
      fetchTagData()
    }

    function convertMenuData(apiMenuData) {
      if (!apiMenuData || apiMenuData.length === 0) {
        return []
      }

      const converted = apiMenuData.map((item) => {
        const isDeleted = item.status?.type === 1 || item.status?.type === 2
        if (isDeleted && !state.showDeleted) {
          return null
        }

        return {
          name: item.title,
          value: item.cid_path,
          uniqueKey: item.unique_key,
          hasChildren: Number(item.is_parent) === 1,
          children: convertMenuData(item.children),
          dateStart: item.date_start,
          dateEnd: item.date_end,
          isDeleted
        }
      })

      return converted.filter((item) => item)
    }

    function handleSelect(menuItem, menuArr) {
      resetTagData()
      emit('onSelect', menuItem, menuArr)
    }

    async function handleSelectSearchedGenre(menuItem, menuArr) {
      handleSelect(menuItem, [])

      try {
        const params = {
          // getAllList() の amazon は amazontree です。
          market: transformMarket(props.market),
          product_type: getProduceType(),
          cid_path: menuItem.value
        }
        const res = await getAllList(params)

        if (res.data.code === 20000) {
          state.menuData = res.data.data.list

          // menuDataを再起的に掘り下げてmenuArrを作成
          const newMenuArr = []
          function createMenuArr(menuData) {
            for (const item of menuData) {
              if (item.children && item.children.length > 0) {
                newMenuArr.push({
                  name: item.title,
                  value: item.cid_path,
                  uniqueKey: item.unique_key
                })
                createMenuArr(item.children)
              }
              if (item.cid_path === menuItem.value) {
                newMenuArr.push({
                  name: item.title,
                  value: item.cid_path,
                  uniqueKey: item.unique_key
                })
              }
            }
          }
          createMenuArr(res.data.data.list)
          handleSelect(menuItem, newMenuArr)
        }
      } catch (e) {}
    }

    async function handleExpandMenuData(cid) {
      try {
        // getChildrenList() の amazon は amazontree です。
        const params = {
          market: transformMarket(props.market),
          product_type: getProduceType(),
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
          // searchCategory() の amazon は amazontree です。
          market: transformMarket(props.market),
          product_type: getProduceType(),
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

    function getProduceType() {
      return props.isEnt ? 'ent' : 'pro'
    }

    async function fetchTagData() {
      state.tagData = []

      const cid = props.selectedMenu?.value
      if (!cid) return

      if (props.market !== 'rakuten') {
        return
      }

      state.loadingTag = true

      try {
        const res = await getTags({
          cid_path: cid,
          product_type: getProduceType()
        })

        if (res.data.code === 20000) {
          state.tagData = res.data.data.list
        }
      } catch (e) {
        state.tagData = []
      }

      state.loadingTag = false
    }

    function convertTagMenuData(apiMenuData, tagGroupId, tagGroupLabel) {
      if (!apiMenuData || apiMenuData.length === 0) {
        return []
      }

      return apiMenuData.map((item) => {
        const isNestedAvailable = props.tab === '4' || props.tab === '5'
        return {
          name: item.tg_title ?? item.title,
          value: item.tg_id ?? item.id,
          uniqueKey: item.tg_id ?? item.id,
          hasChildren: !!item.tags && isNestedAvailable,
          children: convertTagMenuData(item.tags, item.tg_id, item.tg_title),
          isDeleted: false,
          isTagGroup: !!item.tg_id,
          tagGroupId,
          tagGroupLabel
        }
      })
    }

    function handleSelectTag(menuItem) {
      emit('onSelectTag', menuItem)
    }

    function resetTagData() {
      emit('onSelectTag', null)
    }

    const tagMenuData = computed(() => convertTagMenuData(state.tagData))

    function transformMarket(value) {
      if (value === 'amazon') {
        return 'amazontree'
      } else {
        return value
      }
    }

    return {
      ...toRefs(state),
      convertMenuData,
      handleSelect,
      handleExpandMenuData,
      handleSearch,
      handleSelectTag,
      resetTagData,
      tagMenuData,
      handleSelectSearchedGenre,
      isShowTagSelector
    }
  }
})
</script>
<style scoped>
.genre-selector {
  width: auto;
}

.spacing {
  margin-bottom: 10px;
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
}

.flex-grow {
  flex-grow: 1;
}

.flex-end {
  justify-content: flex-end;
}

.label {
  font-size: 12px;
  font-weight: bold;
  word-break: keep-all;
}

.switch-label {
  font-size: 12px;
}

.delete-tag-button {
  color: #007bff;
  cursor: pointer;
  background-color: transparent;
  border: none;
  font-size: 12px;
}
</style>
