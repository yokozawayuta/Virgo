<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="personalInformationTitle">
      &nbsp;&nbsp;{{ $t('$personalList') }}
    </span>
  </div>
  <div class="main" v-loading="loading">
    <table>
      <thead>
        <tr>
          <th style="width: 20px"></th>
          <th style="width: 210px"></th>
          <th style="width: 210px"></th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>■</td>
          <td>{{ $t('$memberId') }}</td>
          <td>{{ data?.name }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>{{ $t('$company') }}</td>
          <td>{{ data?.company }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>{{ $t('$email') }}</td>
          <td>{{ data?.email }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>{{ $t('$featureInUse') }}</td>
          <td>{{ data?.role }}</td>
          <td></td>
        </tr>
        <tr v-for="item in rakutenItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td><div class="divide"></div></td>
          <td><div class="divide"></div></td>
        </tr>
        <tr v-for="item in yahooItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td><div class="divide"></div></td>
          <td><div class="divide"></div></td>
        </tr>
        <tr v-for="item in amazonItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td>■</td>
          <td>{{ $t('$startDate') }}</td>
          <td>{{ data?.created }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>{{ $t('$endDate') }}</td>
          <td>{{ data?.expire_time }}</td>
          <td></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import { reactive, toRefs, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { getInformation } from '@/api/personalInformation.js'
import { $t } from '@/boot/i18n'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined,
      data: {},
      rakutenItems: [],
      yahooItems: [],
      amazonItems: []
    })

    const loading = ref(true)

    const getInformationData = () => {
      getInformation().then((res) => {
        if (res.data.code === 20000) {
          state.data = res.data.data
          state.rakutenItems = []
          state.yahooItems = []
          state.amazonItems = []

          state.rakutenItems.push(
            {
              title: $t('$rakutenIndustryAnalysisPro'),
              value: state.data.rakuten_pro_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$rakutenIndustryAnalysisEnt'),
              value: state.data.rakuten_ent_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$shopAnalysis'),
              value: state.data.rakuten_shop,
              unit: $t('$unitBook')
            },
            {
              title: $t('$productAnalysis'),
              value: state.data.rakuten_item,
              unit: $t('$unitItem')
            },
            {
              title: $t('$adAnalysis'),
              value: state.data.rakuten_marketing,
              unit: $t('$unitBook')
            }
          )

          state.yahooItems.push(
            {
              title: $t('$yahooIndustryAnalysisPro'),
              value: state.data.yahoo_pro_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$yahooIndustryAnalysisEnt'),
              value: state.data.yahoo_ent_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$yahooShopAnalysis'),
              value: state.data.yahoo_shop,
              unit: $t('$unitBook')
            },
            {
              title: $t('$yahooProductAnalysis'),
              value: state.data.yahoo_item,
              unit: $t('$unitItem')
            },
            {
              title: $t('$yahooAdAnalysis'),
              value: state.data.yahoo_marketing,
              unit: $t('$unitBook')
            }
          )

          state.amazonItems.push(
            {
              title: $t('$amazonIndustryAnalysisPro'),
              value: state.data.amazon_pro_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$amazonIndustryAnalysisEnt'),
              value: state.data.amazon_ent_category,
              unit: $t('$unitBook')
            },
            {
              title: $t('$amazonShopAnalysis'),
              value: state.data.amazon_shop,
              unit: $t('$unitBook')
            },
            {
              title: $t('$amazonProductAnalysis'),
              value: state.data.amazon_item,
              unit: $t('$unitItem')
            },
            {
              title: $t('$amazonAdAnalysis'),
              value: state.data.amazon_marketing,
              unit: $t('$unitBook')
            }
          )
        }
        loading.value = false
      })
    }

    getInformationData()

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        getInformationData()
      }
    )

    return {
      loading,
      ...toRefs(state)
    }
  }
}
</script>
<style lang="scss" scoped>
.main {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin: 0 10px;
  padding: 15px;
}

.title {
  color: #777;
  font-size: 18px;
  margin: 20px 0;
}

.divide {
  border-top: 1px dashed #d9e5ed;
  height: 1px;
  padding-top: 5px;
}
</style>
