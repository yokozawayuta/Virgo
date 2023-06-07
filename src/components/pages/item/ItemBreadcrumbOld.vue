<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in data" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <Render
        :render="
          (h, scope, $index) => {
            return h(
              'span',
              {
                id: 'contentLevel' + ($index + 1),
                style: scope.style,
                onClick: () => {
                  linkTo(scope.name, scope.param)
                }
              },
              scope.title
            )
          }
        "
        :params="{
          cursor: item.cursor,
          style: item.style,
          name: item.linkName,
          param: item.linkParam,
          title: item.title
        }"
        :index="index"
      />
    </template>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'

import Render from 'src/components/pages/item/RenderOld'

export default defineComponent({
  name: 'itemBreadcrumb',
  components: { Render },
  props: {
    // Filter by Keyword
    filterKeyword: {
      default: ''
    },
    catalogId: {
      default: 0
    },
    // All or FolderName
    catalogTitle: {
      default: 'ALL'
    }
  },
  setup(props) {
    const router = useRouter()
    const market = computed(() => {
      return (
        router.query?.Cpage?.replace(
          router.query?.Cpage?.[0],
          router.query?.Cpage?.[0].toUpperCase()
        ) || 'Rakuten'
      )
    })
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      router.push({ name, state: param, query: mall })
    }
    const state = reactive({
      data: [
        {
          style: { cursor: 'unset', color: '#333' },
          linkName: '',
          linkParam: { catalogId: props.CatalogId },
          title: market
        },
        {
          style: { cursor: 'pointer', color: '#337ab7' },
          linkName: 'catalogList',
          linkParam: { catalogId: props.CatalogId },
          title: $t('$itemAnalysis')
        }
      ]
    })
    const path = router.currentRoute.value.path
    const query = router.currentRoute.value.query
    switch (path) {
      case '/item/catalogList':
        state.data.push({
          style: { cursor: 'unset', color: '#333' },
          linkName: '',
          linkParam: { catalogId: props.CatalogId },
          title: $t('$allFolders')
        })
        // filter by Keyword
        if (props.filterKeyword !== '') {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: `「${props.filterKeyword}」で検索`
          })
        }
        break

      case '/item/search':
        state.data.push(
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$allFolders')
          },
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: props.catalogTitle
          },
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'itemListItem',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$itemAll')
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: 'searchItem',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$searchItem')
          }
        )

        break

      case '/item/itemList':
        state.data.push(
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$allFolders')
          },
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: props.catalogTitle
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$itemAll')
          }
        )
        // filter by Keyword
        if (props.filterKeyword !== '') {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: `「${props.filterKeyword}」で検索`
          })
        }
        break

      case '/item/trend':
        state.data.push(
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$allFolders')
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: props.catalogTitle
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: 'searchItem',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$trendItem')
          }
        )
        break

      case '/item/track':
        state.data.push(
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$allFolders')
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: 'ALL'
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: 'searchItem',
            linkParam: { catalogId: 0 },
            title: $t('$trackItem')
          }
        )
        break

      case '/item/itemListTrack':
        if (query.type === 'price' || history.state.type === 'price') {
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.CatalogId },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.CatalogId },
              title: $t('$itemListTrackPrice')
            }
          )
        } else if (query.type === 'title') {
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.CatalogId },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.CatalogId },
              title: $t('$itemListTrackTitle')
            }
          )
        }
        break

      case '/item/compareItem':
        state.data.push(
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$allFolders')
          },
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.CatalogId },
            title: props.catalogTitle
          },
          {
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'itemListItem',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$itemAll')
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: props.CatalogId },
            title: $t('$pastData')
          }
        )
        break
    }

    return {
      market,
      linkTo,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
