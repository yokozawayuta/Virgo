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
                },
                class: scope.name ? 'b-hover-underline' : ''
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
import { defineComponent, reactive, toRefs, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { $t } from '@/boot/i18n'
import Render from '@/components/pages/item/RenderOld'
import { toCamelize } from '@/util'
import {
  buildKeywordAnalysisQuery,
  resolveKeywordAnalysisQuery
} from '@/util/keywordAnalysisToken'

export default defineComponent({
  name: 'itemBreadcrumb',
  components: { Render },
  props: {
    filterKeyword: {
      default: ''
    },
    catalogId: {
      default: 0
    },
    catalogTitle: {
      default: 'ALL'
    },
    itemTitle: {
      default: '(not set)'
    },
    track_type: {
      default: 'price'
    }
  },
  setup(props) {
    const router = useRouter()
    const route = useRoute()
    const market =
      resolveKeywordAnalysisQuery(route.query).Cpage ||
      route.query?.Cpage ||
      'rakuten'

    const langStore = useStore()

    const linkTo = (name, param) => {
      const market =
        resolveKeywordAnalysisQuery(route.query).Cpage ||
        route.query?.Cpage ||
        'rakuten'
      if (name !== '') {
        if (name === 'itemKeywordAnalysis') {
          let query = {}
          if (param?.token) {
            query = { token: param.token }
          } else if (param?.unique_item_code || param?.unique_item_codes) {
            query = buildKeywordAnalysisQuery({
              Cpage: market,
              ...param,
              tab: param?.tab || 'track'
            })
          }
          router.push({
            name,
            state: { ...param, Cpage: market },
            query
          })
          return
        }
        router.push({
          name,
          state: { ...param, Cpage: market },
          query: { ...param, Cpage: market }
        })
      }
    }
    const state = reactive({
      data: []
    })
    const path = router.currentRoute.value.path
    const query = route.query

    const analysisName = (market) => {
      if (market === 'rakuten' || market === 'yahoo') {
        return $t('$itemAnalysis')
      } else {
        return $t('$asinAnalysis')
      }
    }

    const init = () => {
      const resolvedKeywordAnalysisQuery = resolveKeywordAnalysisQuery(route.query)
      const historyCatalogId =
        history.state?.catalogId !== 0
          ? history.state?.catalogId
          : props.catalogId

      const historyCatalogTitle =
        history.state?.catalogTitle !== undefined
          ? history.state.catalogTitle
          : props.catalogTitle !== 'ALL'
          ? props.catalogTitle
          : 'ALL'

      const keyword =
        props.filterKeyword !== ''
          ? props.filterKeyword
          : route.query?.catalogName
          ? route.query.catalogName
          : ''

      state.data.push(
        {
          style: { cursor: 'unset', color: '#333' },
          linkName: '',
          linkParam: { catalogId: props.catalogId },
          title: toCamelize(market)
        },
        {
          // style: { cursor: 'pointer', color: '#337ab7' },
          // linkName: 'catalogList',
          // linkParam: { catalogId: props.catalogId },
          title: analysisName(market)
        }
      )
      switch (path) {
        case '/item/catalogList':
          if (keyword !== '') {
            state.data.push(
              {
                style: { cursor: 'unset', color: '#337ab7' },
                linkName: 'catalogList',
                linkParam: { catalogId: 0 },
                title: $t('$allFolders')
              },
              {
                style: { cursor: 'unset', color: '#333' },
                linkName: '',
                linkParam: { catalogId: props.catalogId },
                title: `「${keyword}」で検索`
              }
            )
          } else {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            })
          }
          break

        case '/item/search':
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            },
            {
              // style: { cursor: 'pointer', color: '#337ab7' },
              // linkName: 'catalogList',
              // linkParam: { catalogId: props.catalogId },
              title: props.catalogTitle
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: { catalogId: props.catalogId },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: $t('$searchItem')
            }
          )

          break

        case '/item/itemList':
          state.data.push({
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: {},
            title: $t('$allFolders')
          })
          if (props.catalogTitle !== 'ALL') {
            state.data.push({
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogName: props.catalogTitle },
              title: props.catalogTitle
            })
          } else {
            state.data.push({
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: {},
              title: historyCatalogTitle
            })
          }

          if (market !== 'amazon') {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: {},
              title: $t('$itemAll')
            })
          } else {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: {},
              title: $t('$asinList')
            })
          }

          if (props.filterKeyword !== '') {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: `「${props.filterKeyword}」で検索`
            })
          }
          break

        case '/item/trend':
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'unset', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogName: props.catalogTitle },
              title: props.catalogTitle
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: $t('$trendItem')
            }
          )
          break

        case '/item/track':
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: 'ALL'
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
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
                linkParam: { catalogId: props.catalogId },
                title: $t('$allFolders')
              },
              {
                style: { cursor: 'unset', color: '#333' },
                linkName: '',
                linkParam: { catalogId: props.catalogId },
                title: $t('$itemListTrackPrice')
              }
            )
          } else if (query.type === 'title') {
            state.data.push(
              {
                style: { cursor: 'pointer', color: '#337ab7' },
                linkName: 'catalogList',
                linkParam: { catalogId: props.catalogId },
                title: $t('$allFolders')
              },
              {
                style: { cursor: 'unset', color: '#333' },
                linkName: '',
                linkParam: { catalogId: props.catalogId },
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
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: props.catalogTitle
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: { catalogId: props.catalogId },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: $t('$compareItem')
            }
          )
          break

        case '/item/detail':
          state.data.push({
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.catalogId },
            title: $t('$allFolders')
          })
          if (props.catalogTitle !== 'ALL') {
            state.data.push({
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogName: props.catalogTitle },
              title: props.catalogTitle
            })
          } else {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: 'ALL'
            })
          }
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: {
                catalogId: resolvedKeywordAnalysisQuery?.catalogId
                  ? resolvedKeywordAnalysisQuery?.catalogId
                  : historyCatalogId,
                catalogTitle: historyCatalogTitle
              },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: props.itemTitle
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: $t('$itemDetail')
            }
          )
          break

        case '/item/searchKeyword':
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: $t('$allFolders')
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogId: props.catalogId },
              title: props.catalogTitle
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: { catalogId: props.catalogId },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: { catalogId: props.catalogId },
              title: $t('$searchKeyword')
            }
          )
          break

        case '/item/keywordAnalysis':
          state.data.push({
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.catalogId },
            title: $t('$allFolders')
          })
          if (props.catalogTitle !== 'ALL') {
            state.data.push({
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogName: props.catalogTitle },
              title: props.catalogTitle
            })
          } else {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: 'ALL'
            })
          }
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: {
                catalogId: resolvedKeywordAnalysisQuery?.catalogId
                  ? resolvedKeywordAnalysisQuery?.catalogId
                  : historyCatalogId,
                catalogTitle: historyCatalogTitle
              },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: props.itemTitle
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: 'キーワード追跡'
            }
          )
          break

        case '/item/keywordApearDetail':
          state.data.push({
            style: { cursor: 'pointer', color: '#337ab7' },
            linkName: 'catalogList',
            linkParam: { catalogId: props.catalogId },
            title: $t('$allFolders')
          })
          if (props.catalogTitle !== 'ALL') {
            state.data.push({
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'catalogList',
              linkParam: { catalogName: props.catalogTitle },
              title: props.catalogTitle
            })
          } else {
            state.data.push({
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: 'ALL'
            })
          }
          state.data.push(
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemListItem',
              linkParam: {
                catalogId: route.query?.catalogId
                  ? route.query?.catalogId
                  : historyCatalogId,
                catalogTitle: historyCatalogTitle
              },
              title: $t('$itemAll')
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: props.itemTitle
            },
            {
              style: { cursor: 'pointer', color: '#337ab7' },
              linkName: 'itemKeywordAnalysis',
              linkParam: buildKeywordAnalysisQuery({
                Cpage: market,
                catalogId: props.catalogId,
                unique_item_code:
                  resolvedKeywordAnalysisQuery?.unique_item_code ||
                  resolvedKeywordAnalysisQuery?.unique_item_codes,
                platform_shop_code: resolvedKeywordAnalysisQuery?.platform_shop_code,
                item_code: resolvedKeywordAnalysisQuery?.item_code,
                type_local: resolvedKeywordAnalysisQuery?.type_local,
                catalogTitle: props.catalogTitle,
                tab: 'track'
              }),
              title: 'キーワード追跡'
            },
            {
              style: { cursor: 'unset', color: '#333' },
              linkName: '',
              linkParam: '',
              title: 'キーワード詳細'
            }
          )
          break      }
    }
    init()

    watch(
      () => [
        props.itemTitle,
        props.catalogTitle,
        langStore.state.lang.language
      ],
      (newVal) => {
        state.data = []
        init()
      }
    )

    return {
      market,
      linkTo,
      ...toRefs(state)
    }
  }
})
</script>
