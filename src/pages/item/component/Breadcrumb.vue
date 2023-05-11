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
import Render from './Render'

export default defineComponent({
  name: 'itemBreadcrumb',
  components: { Render },
  props: {
    // Filter by Keyword
    filterKeyword: {
      default: ''
    },
    // All or FolderName
    catalogTitle: {
      default: $t('$folderName')
    }
  },
  setup(props) {
    const route = useRouter()
    const market = computed(() => {
      return (
        route.query?.Cpage?.replace(
          route.query?.Cpage?.[0],
          route.query?.Cpage?.[0].toUpperCase()
        ) || 'Rakuten'
      )
    })
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      route.push({ name, state: param, query: mall })
    }
    const state = reactive({
      data: [
        {
          style: { cursor: 'unset', color: '#333' },
          linkName: '',
          linkParam: { catalogId: 0 },
          title: market
        },
        {
          style: { cursor: 'pointer', color: '#337ab7' },
          linkName: 'catalogList',
          linkParam: { catalogId: 0 },
          title: $t('$itemAnalysis')
        }
      ]
    })
    const path = route.currentRoute.value.path
    const query = route.currentRoute.value.query
    switch (path) {
      case '/item/catalogList':
        state.data.pop()
        state.data.push(
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: 'catalogList',
            linkParam: { catalogId: 0 },
            title: $t('$itemAnalysis')
          },
          {
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: $t('$allFolders')
          }
        )
        // filter by Keyword
        if (props.filterKeyword !== '') {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: `「${props.filterKeyword}」で検索`
          })
        }
        break

      case '/item/search':
        state.data.push({
          style: { cursor: 'unset', color: '#333' },
          linkName: 'searchItem',
          linkParam: { catalogId: 0 },
          title: $t('$searchItem')
        })
        break

      case '/item/itemList':
        if (
          query.catalogId === 0 ||
          history.state.catalogId === 0 ||
          typeof query.catalogId === 'undefined'
        ) {
          state.data.pop()
          state.data.push(
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: $t('$itemAnalysis')
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: 'ALL'
            }
          )
        } else {
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: 0 },
              title: props.catalogTitle
            }
          )
        }
        state.data.push({
          style: { cursor: 'unset', color: '#333' },
          linkName: '',
          linkParam: { catalogId: 0 },
          title: $t('$itemAll')
        })
        // filter by Keyword
        if (props.filterKeyword !== '') {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: `「${props.filterKeyword}」で検索`
          })
        }
        break

      case '/item/trend':
        state.data.push({
          style: { cursor: 'pointer', color: '#337ab7' },
          linkName: 'catalogList',
          linkParam: { catalogId: 0 },
          title: $t('$allFolders')
        })
        if (
          query.catalogId === 0 ||
          history.state.catalogId === 0 ||
          typeof query.catalogId === 'undefined'
        ) {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: 'ALL'
          })
        } else {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: props.catalogTitle
          })
        }
        state.data.push({
          style: { cursor: 'unset', color: '#333' },
          linkName: 'searchItem',
          linkParam: { catalogId: 0 },
          title: $t('$trendItem')
        })
        break
      case '/item/track':
        state.data.push({
          style: { cursor: 'pointer', color: '#337ab7' },
          linkName: 'catalogList',
          linkParam: { catalogId: 0 },
          title: $t('$allFolders')
        })
        if (
          query.catalogId === 0 ||
          history.state.catalogId === 0 ||
          typeof query.catalogId === 'undefined'
        ) {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: 'ALL'
          })
        } else {
          state.data.push({
            style: { cursor: 'unset', color: '#333' },
            linkName: '',
            linkParam: { catalogId: 0 },
            title: props.catalogTitle
          })
        }
        state.data.push({
          style: { cursor: 'unset', color: '#333' },
          linkName: 'searchItem',
          linkParam: { catalogId: 0 },
          title: $t('$trackItem')
        })
        break

      case '/item/itemListTrack':
        if (query.type === 'price' || history.state.type === 'price') {
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: 0 },
              title: $t('$itemListTrackPrice')
            }
          )
        } else if (query.type === 'title') {
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: 0 },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: 0 },
              title: $t('$itemListTrackTitle')
            }
          )
        }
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
