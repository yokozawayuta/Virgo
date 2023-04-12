<template>
  <div class="content">
    <div class="left-content">
      <p class="category-search">
        <i class="fa fa-fw fa-search"></i>
        {{$t('$stat_show_category')}}
      </p>
      <LeftCondition :market="market" type="pro" v-model="condition" ref="conditionRef"></LeftCondition>
    </div>
    <div class="right-content">
      <div class="breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0"> > </span>
          <span>{{ item }}</span>
        </template>
      </div>
      <div class="b-flex">
        <div v-for="item in tabList" :key="item.type" :class="[tab === item.type ? 'active' : '', 'tab']" @click="switchTab(item.type)">
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="tab-content">
        <template v-if="isTagGroup">
          <MakerScale v-if="tab === '1' && !isTag" :condition="condition" @research="handleResearch" ref="scaleRef" :isSimple="isSimple"></MakerScale>
          <MakerTrend v-if="tab === '2' && !isTag" :condition="condition" :isSimple="isSimple"></MakerTrend>
        </template>
        <template v-else>
          <Scale v-if="tab === '1' && !isTag && !isSimple" :condition="condition" @research="handleResearch" ref="scaleRef" :isSimple="isSimple"></Scale>
          <Trend v-if="tab === '2' && !isTag" :condition="condition" :isSimple="isSimple"></Trend>
        </template>

        <HotShop v-if="tab === '4'" :condition="condition" :isTag="isTag" :isSimple="isSimple"></HotShop>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'
import LeftCondition from '../component/LeftCondition.vue'
import Tooltip from 'src/components/Tooltip.vue'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'
import Trend from './trend/TrendIndex'
import HotShop from './shop/ShopIndex'
import Scale from './scale/ScaleIndex'
import MakerScale from './scale/MakerScaleIndex'
import MakerTrend from './trend/MakerTrendIndex'
import store from 'src/store/index.js'
export default {
  components: { LeftCondition, Tooltip, Trend, HotShop, Scale, MakerScale, MakerTrend },
  setup() {
    const route = useRouter()
    const state = reactive({
      conditionRef: null,
      scaleRef: null,
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.query?.type || '1',
      tabList: [
        { type: '1', name: $t('$stat_shopScale'), icon: 'fa fa-fw fa-cubes' },
        { type: '2', name: $t('$stat_shopSituation'), icon: 'fas fa-chart-line' },
        { type: '3', name: $t('$stat_hotItem'), icon: 'fa fa-fw fa-eye', tootip: true, msg: $t('$stat_hotItem_tootip') },
        { type: '4', name: $t('$stat_hotShop'), icon: 'fa fa-fw fa-info-circle' },
        { type: '5', name: $t('$stat_shopPrice'), icon: 'fas fa-chart-line' },
        { type: '6', name: $t('$stat_janHotItem'), icon: 'far fa-hdd', tootip: true, msg: $t('$stat_janHotItem_tootip') },
        { type: '7', name: $t('$stat_asinHotItem'), icon: 'far fa-hdd', tootip: true, msg: $t('$stat_asinHotItem_tootip') }
      ],
      condition: {
      }
    })
    state.condition.product_type = 'pro'
    if (route.currentRoute.value.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(route.currentRoute.value.query.cid_path)
    }

    state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$stat_stat'))
    function switchTab(type) {
      state.tab = type
    }
    function handleResearch(params) {
      console.log(params)
      if (params.segmentType === 'category') {
        state.conditionRef.nextCid(params.info.cid_path)
      } else if (params.segmentType === 'maker') {
        state.condition.maker = params.info.maker_title
      } else if (params.segmentType === 'age') {
        state.condition.age = params.info.age_key
      } else if (params.segmentType === 'gender') {
        state.condition.gender = params.info.gender_key
      } else if (params.segmentType === 'price_segment') {
        state.condition.price_start = params.info.price_start
        state.condition.price_end = params.info.price_end
      }
      state.scaleRef.getData()
    }

    const isTag = computed(() => {
      return state.condition.tag_id
    })

    const isTagGroup = computed(() => {
      return state.condition.tag_group_id
    })

    const isSimple = store.getters['example/getAllAuthPro']('StatSimpleController')
    if (isSimple.value) {
      state.tabList.splice(0, 1)
    }

    return {
      ...toRefs(state),
      switchTab,
      handleResearch,
      isTag,
      isTagGroup,
      isSimple
    }
  }
}
</script>
<style scoped lang="scss">
.content{
  display: flex;
  flex-flow: row nowrap;
  align-items: stretch;
  justify-content: center;

  .left-content {
    width: 285px ;
    margin: 0 15px 0 0;
    .category-search{
      color: #777;
      font-size: 18px;
      margin: 26px 0 10px 0;
    }
  }
  .right-content {
    width: 0;
    flex:1;
    min-height: 766px;
  }
}
.tab-content{
  min-height: 666px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding:20px;
}
</style>
