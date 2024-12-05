<template>
  <Breadcrumb
    :breadcrumb="breadcrumb"
  />
  <Calculation
    :market="market"
    :syncLocal="true"
    @change="windowReload"
    classType="save-to-local-type"
  />
  <div class="b-flex">
    <a
      class="stat-tab"
      :class="{
        link: currentTab !== 'sales',
        'stat-tab-active': currentTab === 'sales'
      }"
      @click.prevent="linkTo('sales', $event)"
      :href="keywordRegisterUrl"
    >
      <span>
        <q-icon name="fas fa-folder"></q-icon>
        {{ $t('$sales') }}
      </span>
    </a>
    <a
      class="stat-tab"
      :class="{
        link: currentTab !== 'keyword-register',
        'stat-tab-active': currentTab === 'keyword-register'
      }"
      @click.prevent="linkTo('keyword-register', $event)"
      :href="salesUrl"
    >
      <span>
        <q-icon name="fas fa-search"></q-icon>
        {{ $t('$registerKeyword') }}
      </span>
    </a>
  </div>
  <div class="main-box item">
    <div class="condition-frame">
      <div class="title" data-v-6d4dfa42="" style="display: flex!important; margin-top: 0">
        <i class="q-icon fas fa-search"></i>
        <span data-v-6d4dfa42="">{{$t('$detailedConditions')}}</span>
      </div>
      <ConditionFrame>
        <div>
          <el-form
            label-position="left"
          >
            <el-row
              v-if="currentTab !== 'search'"
              class="items-center"
              :gutter="0"
            >
              <el-col :span="12">
                <el-form-item
                  class="add"
                  :label="$t('$addKeywordList')"
                >
                  <el-input
                    v-model="keyword"
                    name="keyword"
                    :placeholder="$t('$keywordPlaceholder')"
                    style="width: 60%"
                  ></el-input>
                  <NButton
                    class="row justify-center"
                    type="default"
                    colorType="blue"
                    @click.stop="submitKeyword"
                  >
                    {{ $t('$add') }}
                  </NButton>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <div class="container" v-loading="loading">
                    <img v-if="itemInfo.item_image" class="img" :src="itemInfo.item_image" alt="Item Image"/>
                    <div v-else class="img" style="background-color: #fff;" alt="sample"></div>
                    <div v-if="itemInfo.item_image" class="item-detail">
                      <div class="item-title">
                        {{$t('productName')}}：{{ trimmedTitle }}
                      </div>
                    </div>
                    <div v-else class="item-detail">
                      <div class="item-title">Loading...</div>
                    </div>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </ConditionFrame>
    </div>
    <el-row class="q-mb-sm q-mt-sm">
      <el-col :span="9">
        <div class="sales-wrapper">
          <div class="title" data-v-5596dd60="">
            <i class="q-icon fas fa-tachometer-alt"></i>
            <span data-v-5596dd60="">{{$t('$result')}}</span>
          </div>
          <div class="item-detail">
            <div class="sales-container">
              <div class="sales-count sales-count--1day">
                {{$t('$salesInTheLastFewDays',{num : 7})}}
                <p class="sales-num">
                  {{ formatNumber(itemInfo.last_7_num) }}
                </p>
              </div>
              <div class="sales-count sales-count--7days">
                {{$t('$salesInTheLastFewDays',{num : 14})}}
                <p class="sales-num">
                  {{ formatNumber(itemInfo.last_14_num) }}
                </p>
              </div>
              <div class="sales-count sales-count--7days">
                {{$t('$salesInTheLastFewDays',{num : 30})}}
                <p class="sales-num">
                  {{ formatNumber(itemInfo.last_30_num) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="3"></el-col>
      <el-col :span="12"></el-col>
    </el-row>
    <div class="keyword-register-table">
    <KeywordRegisterTable
      :uniqueItemCode="uniqueItemCode"
    />
    </div>
  </div>
</template>

<script>

import { defineComponent, reactive, toRefs, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getSeoItemDetail, addSeoKeyWord } from 'src/api/seo'
import { $t } from 'src/boot/i18n'
import { breadcrumbUtils } from 'src/util'

import { ConditionFrame, Breadcrumb, NButton } from 'src/components/'
import Calculation from 'src/components/Calculation'
import KeywordRegisterTable from 'src/components/pages/seo/KeywordRegisterTable.vue'

export default defineComponent({
  name: 'KeyWordRegister',
  components: {
    Breadcrumb,
    Calculation,
    KeywordRegisterTable,
    ConditionFrame,
    NButton,
  },
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()

    const market = route.query?.Cpage || 'rakuten'
    const path = route.path.split('/').filter(segment => segment)
    const kit = breadcrumbUtils()

    const state = reactive({
      loading: true,
      market,
      params: {},
      itemInfo: {},
      currentTab: route.name || 'search',
      keywordRegisterUrl: `${process.env.BASEURL}/v/seo/keyword-register`,
      salesUrl: `${process.env.BASEURL}/v/seo/sales`,
      uniqueItemCode: '',
      keyword: '',
      breadcrumb: [
        // ...kit.getBreadcrumb(market, path, route.query),
        {
          label: kit.getLv1(market, path),
          link: {
            name: 'mall',
            path: '/',
            query: {
              Cpage: market
            },
          }
        },
        {
          label: kit.getLv2(market, path[0]),
          link: {
            name: 'analysis',
            path: `/${path[0]}/`,
            query: {
              Cpage: market
            },
          }
        },
        {
          label: $t('$trackingList'),
          link: {
            name: 'tracked-items',
            path: `/seo/tracked-items`,
            query: {
              Cpage: market
            },
          }
        },
        {
          label: $t('$registerKeyword'),
          link: {
            name: 'current'
          }
        }
      ]
    })

    const trimmedTitle = computed(()=>{
      return trim(state.itemInfo.item_title, 160)
    })

    const getUniqueItemCodeFromUrl = () => {
      const decodedPath = decodeURIComponent(window.location.href)

      // 正規表現を使って unique_item_code の値を取得
      const match = decodedPath.match(/unique_item_code=([^&]+)/)
      return match ? match[1] : null
    }

    const linkTo = (name, $event) => {
      if (!state.uniqueItemCode) {
        return
      }

      const baseUrl = name === 'keyword-register'
        ? state.trackedItemsUrl
        : state.salesUrl

      const urlWithQuery = `${baseUrl}?unique_item_code=${encodeURIComponent(state.uniqueItemCode)}`

      if ($event.ctrlKey || $event.metaKey) {
        window.open(urlWithQuery)
      } else {
        router.push({
          name,
          query: {
            unique_item_code: state.uniqueItemCode
          }
        })
        state.currentTab = name
      }
    }

    const formatNumber = (num) => {
      const number = Number(num)
      return number ? number.toLocaleString() : '-'
    }

    const windowReload = () => {
      // reload deal
    }

    const trim = (string, num) => {
      if (string) {
        if(string.length > num) {
          return string.substr(0, num)+'...'
        } else {
          return string
        }
      }
    }

    const forceReset = () => {
      setTimeout(() => {
        router.go({path: router.currentRoute.path, force: true})
      }, 3000)
    }

    const submitKeyword = async () => {
      try {
        await addSeoKeyWord({
          market: state.market,
          unique_item_code: state.uniqueItemCode,
          keyword: state.keyword
        })
        ElMessage.success($t('$addKeyWordSuccess'))
        // FIXME: more smart reload
        forceReset()
      } catch(e) {
        ElMessage.warning($t('addKeyWordFailed'))
      }
    }

    onMounted(async () => {
      const uniqueItemCode = getUniqueItemCodeFromUrl()
      const itemDetailRes = await getSeoItemDetail({
        market: state.market,
        unique_item_code: uniqueItemCode
      })
      state.itemInfo = itemDetailRes.data.data
      state.breadcrumb.push({
        label: trim(itemDetailRes.data.data.item_title, 56),
        link: {name: 'current'}
      })
      state.uniqueItemCode = uniqueItemCode
    })

    watch(
      () => state.itemInfo,
      () => {
        setTimeout(() => {
          state.loading = false
        }, 300)
      }
    )

    return {
      ...toRefs(state),
      trimmedTitle,
      linkTo,
      windowReload,
      getUniqueItemCodeFromUrl,
      formatNumber,
      submitKeyword
    }
  },
})
</script>

<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;

  .title {
    align-items:center ;
    color: #777;
    display: flex;
    flex-flow: row nowrap;
    font-size: 18px;
    font-weight: normal;
    line-height: 26px;
    margin: 10px 0;

    i{
      font-size: 16px;
    }

    span {
      margin-left: 8px;
    }
  }

  .sales-wrapper {
    .item-detail {
      .sales-container{
        display: flex;
        justify-content: space-between;

        .sales-count {
          color: #212121;
          font-size: 12px;
          font-weight: 700;

          &+.sales-count {
            margin-left: 40px;
          }

          .sales-num {
            color: #3e9dea;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 0;
            margin-top: 0;
          }
        }
      }
    }
  }

  .container {
    // background-color: #F5F6FA;
    // border: 1px solid #f0f1f8;
    border-radius: 0;
    display: flex;
    min-height: 86px;
    // padding: 12px;

    .img {
      height: 86px;
      width: 86px;
    }

    .item-detail {
      align-items: center;
      display: flex;
      margin-left: 16px;

      .item-title {
        color:#131523;
        font-size: 12px;
        font-weight: 400;
        line-height: 179%;
      }
    }
  }
}

.condition-frame {
  :deep(.title) {
    display: none;
  }

  :deep(.el-form-item__label) {
    color: #333;
    font-weight: 700;
  }

  :deep(.el-button) {
    height: 32px!important;
    margin-left: 8px;
  }
}

.keyword-register-table {
  :deep(.title) {
    display: none;
  }
}

:deep(.el-form-item){
  margin-bottom: 0;
}

.stat-tab {
  // FIXME: unknown color
  // background: #E6E9F4;

  &-active {
    background: #fff;
  }
}

.select-container {
  margin: 24px 32px 0;
}

.keyword-select {
  margin-left: 24px;
}
</style>
