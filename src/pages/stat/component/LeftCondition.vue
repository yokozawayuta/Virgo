<template>
  <div class="condition">
    <div>
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
        <q-space />
        <el-select
          style="width: 110px"
          v-model="condition.market"
          v-if="authVisibleMap.get('amazontree').value"
        >
          <el-option
            v-for="item in amazontreeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </p>

      <h6 @click="clickAll" v-if="getAllAuth('AllCategory') || type === 'pro'">
        {{ $t('$condition5') }}
      </h6>
      <h6 v-else class="unClickAble">
        {{ $t('$condition5') }}
      </h6>
      {{ $t('$stat_add_item_title18') }}
      <el-switch
        v-model="filterTreeLabel"
        size="small"
        active-text=""
        inactive-text=""
      />

      <NInputWithBtn
        :buttonLabel="$t('$condition6')"
        class="btnInput"
        @click="searchCategory"
        :initValue="categoryName"
        ref="InputBtnRef"
      ></NInputWithBtn>
      <el-tree
        id="tree"
        ref="treeRef"
        :class="['tree', filterTreeLabel ? '' : 'needHidden']"
        :data="treeOption"
        :props="defaultProps"
        :highlight-current="true"
        :accordion="!isTreeByName"
        lazy
        node-key="unique_key"
        :render-after-expand="false"
        :default-expanded-keys="expandKeysArr"
        @node-expand="loadChildTree"
        @node-collapse="setTreeHeightAuto"
        :expand-on-click-node="false"
        @node-click="expandAndNodeClick"
        v-loading2="treeLoading"
      />
      <div @click="expandFunc" class="expand" v-if="treeOption.length > 0">
        <template v-if="!expand">
          {{ $t('$condition7') }}
          <img src="../../../assets/img/down-circle.png" alt="down" />
        </template>
        <template v-else>
          {{ $t('$condition8') }}
          <img src="../../../assets/img/up-circle.png" alt="up" />
        </template>
      </div>
    </div>

    <div v-if="authVisibleMap.get('date').value" class="q-mt-md">
      <p>
        <q-icon name="fas fa-calendar-alt"></q-icon>
        {{ $t('$condition9') }}
      </p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.date_start"
        v-model:endMonth="condition.date_end"
        :monthArr="monthOption"
      />
    </div>

    <div v-if="authVisibleMap.get('maker').value" class="q-mt-md">
      <p>{{ $t('$condition10') }}</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.maker_title"
          filterable
          remote
          :remote-method="remoteMaker"
          :loading="makerLoading"
          clearable
          @clear="clearMakerValue"
          placeholder=" "
          @visible-change="clearOption('makerOptions')"
        >
          <el-option
            v-for="item in makerOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div v-html="item.inner"></div>
          </el-option>
        </el-select>
        <div v-if="makerLoading" class="b-flex b-align-center">
          <div class="loaderWrapper-inline">
            <div class="loader-inline" style="height: 15px; width: 15px"></div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="authVisibleMap.get('brand').value"
      class="brand-container q-mt-md"
    >
      <div
        class="overlay"
        v-if="
          (condition.market === 'rakuten' &&
            !getAllAuth('StatEntRakutenBrandAnalysis')) ||
          (condition.market === 'yahoo' &&
            !getAllAuth('StatEntYahooBrandAnalysis')) ||
          (condition.market === 'amazontree' &&
            !getAllAuth('StatEntAmazonBrandAnalysis'))
        "
        @click="handleOpenDialog"
      >
        <font-awesome-icon :icon="['fas', 'lock']" class="b-mr-10" />
      </div>
      <p>{{ $t('$condition39') }}</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.brand_title"
          @change="updateBrandValue"
          filterable
          remote
          :remote-method="remoteBrand"
          :loading="brandLoading"
          clearable
          @clear="clearBrandValue"
          placeholder=" "
          @visible-change="clearOption('brandOptions')"
        >
          <el-option
            v-for="item in brandOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div v-html="item.inner"></div>
          </el-option>
        </el-select>
        <div v-if="brandLoading" class="b-flex b-align-center">
          <div class="loaderWrapper-inline">
            <div class="loader-inline" style="height: 15px; width: 15px"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="authVisibleMap.get('shop').value" class="q-mt-md">
      <p>{{ $t('$condition11') }}</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.shop_title"
          @change="updateShopValue"
          filterable
          remote
          :remote-method="remoteShop"
          :loading="shopLoading"
          clearable
          @clear="clearShopValue"
          placeholder=" "
          @visible-change="clearOption('shopOptions')"
        >
          <el-option
            v-for="item in shopOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div v-html="item.inner"></div>
          </el-option>
        </el-select>

        <div v-if="shopLoading" class="b-flex b-align-center">
          <div class="loaderWrapper-inline">
            <div class="loader-inline" style="height: 15px; width: 15px"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="authVisibleMap.get('price').value" class="q-mt-md">
      <p>{{ $t('$condition12') }}</p>
      <el-input
        v-model="condition.price_start"
        type="number"
        @change="clearPrice('price_start')"
      ></el-input>
      <p>〜</p>
      <el-input
        v-model="condition.price_end"
        type="number"
        @change="clearPrice('price_end')"
      ></el-input>
      <div class="errorMsg" v-if="!passValidate">{{ $t('$condition34') }}</div>
    </div>

    <div v-if="authVisibleMap.get('gender').value" class="q-mt-md">
      <p>{{ $t('$condition21') }}</p>
      <el-select v-model="condition.gender" placeholder="">
        <el-option
          v-for="option in options"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <Calculation
      :market="market"
      :syncLocal="true"
      classType="stat"
      ref="calculationComponent"
    ></Calculation>
  </div>
  <Tag
    :tags="tags"
    v-if="tags.length > 0"
    @getTags="handleGetTag"
    @resetTags="handleResetTags"
    ref="tagRef"
  ></Tag>

  <div class="condition" v-if="entTreeOption.length > 0">
    <div>
      <p>
        <q-icon name="fas fa-th"></q-icon>
        Enterprise
      </p>
      <div
        v-for="item in entTreeOption"
        :key="item.cid_path"
        class="item"
        @click="jumpToEnt(item.cid_path, item.jumpToType)"
      >
        <q-icon name="fas fa-caret-right"></q-icon>
        {{ item.label }}
      </div>
    </div>
  </div>
  <div class="condition" v-if="proTreeOption.length > 0">
    <div>
      <p>
        <q-icon name="fas fa-th"></q-icon>
        Professional
      </p>
      <div
        v-for="item in proTreeOption"
        :key="item.cid_path"
        class="item"
        @click="jumpToPro(item.cid_path)"
      >
        <q-icon name="fas fa-caret-right"></q-icon>
        {{ item.label }}
      </div>
    </div>
  </div>

  <a :href="npsUrl" target="_blank">
    <img
      src="../../../assets/img/nps.png"
      alt="アンケート"
      style="border-radius: 4px; width: 100%"
    />
  </a>

  <div class="condition" v-if="showSurveyFlag" style="padding: 0">
    <a :href="surveyUrl" target="_blank">
      <img
        src="../../../assets/img/survey.png"
        alt="アンケート"
        style="border-radius: 4px; width: 100%"
      />
    </a>
  </div>
  <button id="dummy-btn" style="position: absolute; top: -9999px">
    Dummy Button
  </button>
</template>
<script>
import {
  ref,
  toRefs,
  reactive,
  computed,
  onMounted,
  watch,
  nextTick,
  getCurrentInstance
} from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { StatType } from '../statType'
import Tag from './Tag'

import {
  getChildrenList,
  searchCategory as searchCategoryApi,
  getAllList,
  getAmazonNetTree
} from '@/api/genre.js'
import { searchShop, searchMaker, searchBrand, getTags } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import DateRange from '@/components/DateRange'
import NInputWithBtn from '@/components/NInputWithBtn'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { maxNumber } from '@/util'
import { getMonthsInRange } from '@/util/date.js'

export default {
  name: 'LeftCondition',
  components: {
    NInputWithBtn,
    DateRange,
    Tag,
    Calculation
  },

  props: {
    type: {
      // pro ent
    },
    market: {
      // rakuten yahoo amazon
    },

    modelValue: {}
  },

  emits: ['search', 'addTagBreadcrumb', 'changeBreadcrumb', 'updateTreeOption'],
  setup(props, { emit }) {
    // 如果是亚马逊amazon 网状结构，跳回老的ec
    const route = useRouter()

    const options = [
      { label: $t('$condition22'), value: '0' },
      { label: $t('$condition23'), value: '1' },
      { label: $t('$condition24'), value: '2' }
    ]

    if (props.type === 'ent') {
      if (route.currentRoute.value.query.amazontree !== undefined) {
        if (
          props.market === 'amazon' &&
          route.currentRoute.value.query?.amazontree * 1 !== 1
        ) {
          return
        } else if (
          props.market === 'amazon' &&
          !getAllAuth('StatEntAmazonTree') &&
          getAllAuth('StatEntAmazonNet')
        ) {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=${StatType.SCALE}&amazontree=0`
          return
        }
      } else {
        if (
          props.market === 'amazon' &&
          !getAllAuth('StatEntAmazonTree') &&
          getAllAuth('StatEntAmazonNet')
        ) {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=${StatType.SCALE}&amazontree=0`
          return
        }
      }
    }

    const state = reactive({
      monthOption: [],
      shopLoading: false,
      shopOptions: [],
      brandLoading: false,
      brandOptions: [],
      makerLoading: false,
      makerOptions: [],
      treeLoading: false,
      treeOption: [],
      expand: false,
      isTreeByName: false,
      categoryName: '',
      expandKeysArr: [],
      treeRef: null,
      InputBtnRef: null,
      tags: [],
      entTreeOption: [],
      proTreeOption: [],
      conditionFinish: false,
      amazontreeOptions: [],
      parentArr: [],
      filterTreeLabel: false,
      tagRef: null,
      npsUrl: 'https://share.hsforms.com/1hz9tVFQISBWacrJr-Apcng3vplx',
      surveyUrl: `${process.env.BASEURL}/survey/survey`,
      showSurveyFlag: false
    })

    // Get the user's survey status
    function getSurveyStatus() {
      const instance = getCurrentInstance()
      instance?.appContext.config.globalProperties
        .$axios({
          method: 'get',
          url: `${process.env.BASEURL}/survey/surveystatus`,
          headers: { 'Content-Type': 'application/json' }
        })
        .then(function (res) {
          if (res.data?.status) {
            state.showSurveyFlag = true
          }
        })
    }
    getSurveyStatus()

    const customNodeClass = (data, node) => {
      if (
        data.label.includes($t('$condition26')) ||
        data.label.includes($t('$condition27'))
      ) {
        return 'is-hidden'
      }
      return null
    }

    const defaultProps = {
      children: 'children',
      label: 'label',
      isLeaf: 'isLeaf',
      class: customNodeClass
    }

    function expandFunc() {
      state.expand = !state.expand
      setTreeHeight(state.expand)
    }

    function setTreeHeight(expand) {
      const dom = document.getElementById('tree')
      const nowHeight = window.getComputedStyle(dom).height
      dom.style.height = 'auto'
      dom.style.maxHeight = 'unset'
      const realHeight = window.getComputedStyle(dom).height
      if (realHeight.slice(0, -2) < 26 * 5) {
        return
      }
      let toHeight = ''
      if (expand) {
        toHeight = 'auto'
      } else {
        toHeight = 26 * 5 + 'px'
      }

      dom.style.height = nowHeight
      setTimeout(() => {
        dom.style.height = toHeight
      }, 100)
    }

    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    function getAllParent(obj) {
      if (obj.data.cid_path && obj.data.title) {
        state.parentArr.unshift({
          title: geneTreeLabel(obj.data.title, obj.data.status),
          cid_path: obj.data.cid_path,
          unique_key: obj.data.unique_key
        })
      }
      if (obj.parent !== null) {
        getAllParent(obj.parent)
      }
    }

    function initCondition(force = 0) {
      delete condition.value.calculation
      if (!force) {
        if (authVisibleMap.get('gender').value) {
          condition.value.gender = condition.value.gender || '0'
        }
        if (authVisibleMap.get('date').value) {
          if (!condition.value.date_start) {
            if (state.monthOption.length >= 6 && props.type === 'pro') {
              condition.value.date_start =
                state.monthOption[state.monthOption.length - 6]
            } else {
              condition.value.date_start =
                state.monthOption[state.monthOption.length - 1]
            }
          }
          condition.value.date_end =
            condition.value.date_end ||
            state.monthOption[state.monthOption.length - 1]
        }
      } else {
        Object.keys(condition.value).forEach((key) => {
          delete condition.value[key]
        })

        if (authVisibleMap.get('gender').value) {
          condition.value.gender = '0'
        }

        if (authVisibleMap.get('date').value) {
          if (state.monthOption.length >= 6) {
            condition.value.date_start =
              state.monthOption[state.monthOption.length - 6]
          } else {
            condition.value.date_start = state.monthOption[0]
          }

          condition.value.date_end =
            state.monthOption[state.monthOption.length - 1]
        }
      }
    }

    function geneTreeLabel(label, status) {
      if (String(status.type) === StatType.UNKNOWN) {
        return label
      } else if (String(status.type) === StatType.SCALE) {
        // state.time  = '2014-09-01'
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (String(status.type) === StatType.TREND) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition27') + ')'
      }
    }

    function correctDate() {
      const optionStartDate = new Date(state.monthOption[0])
      const optionEndDate = new Date(
        state.monthOption[state.monthOption.length - 1]
      )
      if (condition.value.date_start) {
        const startDate = new Date(condition.value.date_start)
        if (startDate < optionStartDate) {
          condition.value.date_start = state.monthOption[0]
        }
        if (startDate > optionEndDate) {
          condition.value.date_start =
            state.monthOption[state.monthOption.length - 1]
        }
      }
      if (condition.value.date_end) {
        const endDate = new Date(condition.value.date_end)
        if (endDate < optionStartDate) {
          condition.value.date_end = state.monthOption[0]
        }
        if (endDate > optionEndDate) {
          condition.value.date_end =
            state.monthOption[state.monthOption.length - 1]
        }
      }
    }

    async function initTreeAndDate() {
      setCurrentKey(null)

      const params = {
        market: condition.value.market,
        product_type: props.type
      }
      state.treeLoading = true
      delete condition.value.cid_path
      state.expandKeysArr = []
      try {
        const res = await getChildrenList(params)

        if (res.data.code === 20000) {
          const data = res.data.data.children
          data.forEach((item) => {
            item.label = geneTreeLabel(item.title, item.status)
            item.isLeaf = !(item.is_parent * 1)
          })
          state.treeOption = data

          if (props.type === 'ent') {
            const startDate = new Date(res.data.data.children[0].date_start)
            const endDate = new Date(res.data.data.children[0].date_end)
            state.monthOption = getMonthsInRange(startDate, endDate)
            correctDate()
          }

          if (!getAllAuth('AllCategory') && props.type === 'ent') {
            condition.value.cid_path = data[0].cid_path
            const startDate = new Date(res.data.data.children[0].date_start)
            const endDate = new Date(res.data.data.children[0].date_end)
            state.monthOption = getMonthsInRange(startDate, endDate)
            correctDate()
          }
        }
      } catch (e) {
      } finally {
        state.treeLoading = false
      }
    }

    async function initOption() {
      state.shopOptions = []
      state.makerOptions = []
      state.tags = []
      // 缺算法
      if (route.query?.cid_path) {
        await initTreeAndDate(decodeURIComponent(route.query?.cid_path))
      } else {
        await initTreeAndDate()
      }
    }

    const authVisibleMap = new Map([
      [
        'amazontree',
        computed(
          () =>
            ['amazon'].includes(props.market) &&
            ['ent'].includes(props.type) &&
            getAllAuth('StatEntAmazonTree')
        )
      ],
      [
        'gender',
        computed(
          () =>
            ['rakuten'].includes(props.market) && ['ent'].includes(props.type)
        )
      ],
      ['brand', computed(() => ['ent'].includes(props.type))],
      ['maker', computed(() => ['ent'].includes(props.type))],
      ['shop', computed(() => ['ent'].includes(props.type))],
      ['date', computed(() => ['ent'].includes(props.type))],
      ['price', computed(() => ['ent'].includes(props.type))]
    ])

    function handleOpenDialog() {
      emit('handleOpenDialog')
    }

    function getAmazontreeOption() {
      if (getAllAuth('StatEntAmazonNet')) {
        state.amazontreeOptions.push({ label: 'Original', value: 'amazon' })
      }
      if (getAllAuth('StatEntAmazonTree')) {
        state.amazontreeOptions.push({ label: 'New', value: 'amazontree' })
      }

      if (props.market === 'amazon') {
        condition.value.market = 'amazontree'
      } else {
        condition.value.market = props.market
      }

      if (props.type === 'pro' && props.market === 'amazon') {
        condition.value.market = 'amazontree'
      }
    }

    getAmazontreeOption()

    function updateShopValue(val) {
      state.shopOptions.forEach((item) => {
        if (item.value === val) {
          condition.value.shop_title = item.label
        }
      })
      condition.value.unique_shop_code = val
    }

    function updateBrandValue(val) {
      state.brandOptions.forEach((item) => {
        if (item.value === val) {
          condition.value.brand_title = item.label
        }
      })
      condition.value.brand_id = val
    }

    function clearShopValue() {
      delete condition.value.shop_title
      delete condition.value.unique_shop_code
    }

    function clearBrandValue() {
      delete condition.value.brand_title
      delete condition.value.brand_id
    }

    function clearMakerValue() {
      delete condition.value.maker_title
    }

    function clearPrice(key) {
      if (condition.value[key].trim() === '') {
        condition.value[key] = ''
      } else {
        condition.value[key] = condition.value[key].replace(/^(0+)|[^\d]+/g, '')
      }
    }

    function remoteShop(value) {
      delete condition.value.unique_shop_code
      if (value.length < 2) {
        return
      }
      state.shopLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }
      state.shopOptions = []
      searchShop(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.shopOptions.push({
                label: item.shop_title,
                value: item.unique_shop_code,
                inner: setHightLight(item.shop_title, value.trim())
              })
            })
          }
        })
        .finally(() => {
          state.shopLoading = false
        })
    }

    function clearOption(target) {
      state[target] = []
    }

    async function remoteBrand(value) {
      if (value.length < 2) {
        return
      }

      state.brandLoading = true

      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }

      state.brandOptions = []

      try {
        const res = await searchBrand(params)
        if (res.data.code === 20000) {
          const list = res.data.data.list
          state.brandOptions = list.map((item) => {
            return {
              label: item.name,
              value: item.id,
              inner: setHightLight(item.name, value.trim())
            }
          })
        }
      } finally {
        state.brandLoading = false
      }
    }

    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }
      state.makerLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }
      state.makerOptions = []
      searchMaker(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.makerOptions.push({
                label: item,
                value: item,
                inner: setHightLight(item, value.trim())
              })
            })
          }
        })
        .finally(() => {
          state.makerLoading = false
        })
    }

    async function searchCategory(val) {
      if (!val.trim()) {
        await initTreeAndDate()
        state.parentArr = []
        state.parentArr.unshift({
          title: $t(''),
          cid_path:
            !getAllAuth('AllCategory') && props.type === 'ent'
              ? state.treeOption[0].cid_path
              : '',
          unique_key: null
        })
        emit('search', state.parentArr)
        return
      }

      const params = {
        market: condition.value.market,
        keyword: val.trim(),
        product_type: props.type
      }
      state.isTreeByName = true
      state.treeOption = []
      state.treeLoading = true
      searchCategoryApi(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const data = res.data.data.list
            state.expandKeysArr = []
            data.forEach((item) => {
              state.expandKeysArr.push(item.unique_key)
              item.label = geneTreeLabel(item.title, item.status)
              item.isLeaf = item.children.length === 0
              item.children.forEach((item2) => {
                item2.label = geneTreeLabel(item2.title, item2.status)
                item2.isLeaf = !(item2.is_parent * 1)
              })
            })
            state.treeOption = data

            nextTick(() => {
              state.expandKeysArr.forEach((key) => {
                const node = state.treeRef.getNode(key)
                node.childNodes = []
                node.data.children.forEach((item) => {
                  state.treeRef.append(item, node)
                })
              })
            })
          }
        })
        .finally(() => {
          state.treeLoading = false
        })
    }

    function traverseTree(node) {
      if (node.is_checked) {
        state.expandKeysArr.push(node.unique_key)
      }
      node.label = geneTreeLabel(node.title, node.status)
      node.isLeaf = !(node.is_parent * 1)
      if (node.children && node.children.length > 0) {
        // 如果有子节点
        for (let i = 0; i < node.children.length; i++) {
          traverseTree(node.children[i]) // 递归遍历每个子节点
        }
      }
    }

    function expandNode(node) {
      if (node.data.unique_key) {
        state.treeRef.store.nodesMap[node.data.unique_key].expanded = true
      }
      if (node.parent) {
        expandNode(node.parent)
      }
    }

    function loadChildTree(data1, node) {
      setTreeHeightAuto()
      setCurrentKey(data1.unique_key)
      if (node?.data?.children?.length > 0 && !state.isTreeByName) {
        node.childNodes = []

        const data = node.data.children
        data.forEach((item) => {
          item.label = geneTreeLabel(item.title, item.status)
          item.isLeaf = !(item.is_parent * 1)
        })
        data.forEach((item) => {
          state.treeRef.append(item, node)
        })
        Object.keys(state.treeRef.store.nodesMap).forEach((key) => {
          state.treeRef.store.nodesMap[key].expanded = false
        })

        expandNode(node)

        return
      }
      const params = {
        market: condition.value.market,
        product_type: props.type,
        cid_path: data1.cid_path
      }
      if (!params.cid_path) {
        return
      }
      if (data1.is_parent * 1 === 0) {
        return
      }
      state.treeLoading = true

      if (state.isTreeByName) {
        state.isTreeByName = false

        state.InputBtnRef.clear()
        initTreeByCid(params.cid_path)
      } else {
        getChildrenList(params, data1, data1.unique_key)
          .then((res) => {
            if (res.data.code === 20000) {
              const data = res.data.data.children
              data.forEach((item) => {
                item.label = geneTreeLabel(item.title, item.status)
                item.isLeaf = !(item.is_parent * 1)
              })
              data.forEach((item) => {
                state.treeRef.append(item, node)
              })

              Object.keys(state.treeRef.store.nodesMap).forEach((key) => {
                state.treeRef.store.nodesMap[key].expanded = false
              })

              expandNode(node)
            } else {
              state.treeRef.append(null, node)
            }
          })
          .finally(() => {
            state.treeLoading = false
          })
      }
    }

    async function getLinkTreeOption(type) {
      if (
        ['amazon', 'amazontree'].includes(condition.value.market) &&
        type === 'ent' &&
        !getAllAuth('StatEntAmazonTree')
      ) {
        const res = await getAmazonNetTree()
        if (res.data.code === 20000) {
          const data = res.data.data.list
          data.forEach((item) => {
            item.label = item.title
            item.cid_path = '1_' + item.cid
            item.jumpToType = 'oldNet'
          })
          state.entTreeOption = data
        }

        return
      }

      const params = {
        market: condition.value.market,
        product_type: type
      }
      const res = await getChildrenList(params)
      if (res.data.code === 20000) {
        const data = res.data.data.children
        data.forEach((item) => {
          item.label = geneTreeLabel(item.title, item.status)
          item.isLeaf = !(item.is_parent * 1)
        })
        if (type === 'ent') {
          state.entTreeOption = data
        } else {
          state.proTreeOption = data
        }
      }
    }

    function handleNodeClick(node, e) {
      state.parentArr = []
      getAllParent(e)
      condition.value.cid_path = node.cid_path
      delete condition.value.tag_group_id
      delete condition.value.tag_id
      if (props.type === 'ent') {
        const startDate = new Date(node.date_start)
        const endDate = new Date(node.date_end)
        state.monthOption = getMonthsInRange(startDate, endDate)
        correctDate()
      }
      if (props.market === 'rakuten') {
        getTags({
          cid_path: node.cid_path,
          product_type: props.type
        })
          .then((res) => {
            if (res.data.code === 20000) {
              state.tags = res.data.data.list
            }
          })
          .catch(() => {
            state.tags = []
          })
      } else {
        state.tags = []
      }
      state.parentArr.unshift({
        title: $t('$condition5'),
        cid_path:
          !getAllAuth('AllCategory') && props.type === 'ent'
            ? state.treeOption[0].cid_path
            : '',
        unique_key: null
      })
      emit('search', state.parentArr)
    }

    async function expandAndNodeClick(node, e) {
      await loadChildTree(node, e)
      handleNodeClick(node, e)
    }

    function handleResetTags() {
      condition.value = {
        ...condition.value,
        tag_group_id: null,
        tag_id: null,
        tagInfo: {}
      }
      emit('search')
    }

    function handleGetTag(params) {
      let breadCrumbParams = {}
      if (params.type === 'tag_group_id') {
        breadCrumbParams = [
          { type: 'tagGroup', tgId: params.tgId, tgLabel: params.tgLabel }
        ]
        delete condition.value.tag_id
        condition.value.tagInfo = {
          type: 'tag_group_id',
          tgId: params.tgId,
          tgLabel: params.tgLabel
        }
        condition.value[params.type] = params.value
      } else {
        delete condition.value.tag_group_id
        breadCrumbParams = [
          {
            type: 'tagGroup',
            value: params.tgId,
            tgId: params.tgId,
            tgLabel: params.tgLabel,
            tLabel: '',
            tId: ''
          },
          { type: 'tag', tId: params.tId, tLabel: params.tLabel }
        ]
        condition.value.tagInfo = {
          type: 'tag_id',
          value: params.tgId,
          tgId: params.tgId,
          tgLabel: params.tgLabel,
          tLabel: params.tLabel,
          tId: params.tId
        }
      }
      condition.value[params.type] = params.value
      emit('search')
      emit('addTagBreadcrumb', breadCrumbParams)
    }

    function jumpToEnt(cid, jumpToType) {
      if (jumpToType === 'oldNet') {
        const query = `AttributeForm[cid]=${cid}`
        location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?${query}`
      } else {
        router.push({
          name: 'ent',
          query: { cid_path: cid, Cpage: props.market }
        })
      }
    }

    function jumpToPro(cid) {
      router.push({
        name: 'stat',
        query: { cid_path: cid, Cpage: props.market }
      })
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    async function initTreeByCid(cidPath) {
      const params = {
        market: condition.value.market,
        product_type: props.type,
        cid_path: cidPath
      }
      state.treeLoading = true
      state.expandKeysArr = []
      state.parentArr = []
      try {
        const res = await getAllList(params)

        if (res.data.code === 20000) {
          const data = res.data.data.list
          data.forEach((item) => {
            traverseTree(item)
          })
          state.treeOption = data
          state.expandKeysArr.forEach((key, index) => {
            nextTick(() => {
              const node = state.treeRef.getNode(key)
              node.childNodes = []
              node.data.children.forEach((item) => {
                state.treeRef.append(item, node)
              })

              if (index === state.expandKeysArr.length - 1) {
                state.parentArr = []
                getAllParent(getCurrentNode(key))

                state.parentArr.unshift({
                  title: $t('$condition5'),
                  cid_path:
                    !getAllAuth('AllCategory') && props.type === 'ent'
                      ? state.treeOption[0].cid_path
                      : '',
                  unique_key: null
                })

                setCurrentKey(key)

                emit('changeBreadcrumb', state.parentArr)
              }
            })
          })
        } else {
          state.treeOption = []
        }
        if (props.type === 'ent') {
          await new Promise((resolve, reject) => {
            setTimeout(() => {
              const nodeData = state.treeRef.getNode(
                state.expandKeysArr[state.expandKeysArr.length - 1]
              )
              const startDate = new Date(nodeData?.data?.date_start)
              const endDate = new Date(nodeData?.data?.date_end)
              state.monthOption = getMonthsInRange(startDate, endDate)
              correctDate()

              resolve()
            }, 100)
          })
        }

        state.InputBtnRef.clear()
      } catch (e) {
        console.error(e.message)
      } finally {
        state.treeLoading = false
      }
    }

    const statMap = {
      rakuten: getAllAuth('RakutenStatProController'),

      yahoo: getAllAuth('YahooStatProController'),

      amazon: getAllAuth('AmazonStatProController'),

      amazontree: getAllAuth('AmazonStatProController')
    }

    const entMap = {
      rakuten: getAllAuth('RakutenStatEntController'),
      yahoo: getAllAuth('YahooStatEntController'),
      amazon: getAllAuth('AmazonStatEntController'),
      amazontree: getAllAuth('AmazonStatEntController')
    }

    async function initComponentData() {
      if (condition.value.cid_path) {
        setTreeHeightAuto()
        await initTreeByCid(condition.value.cid_path)
        if (props.market === 'rakuten') {
          getTags({
            cid_path: condition.value.cid_path,
            product_type: props.type
          })
            .then((res) => {
              if (res.data.code === 20000) {
                state.tags = res.data.data.list
                if (condition.value.tag_group_id || condition.value.tag_id) {
                  setTimeout(
                    () => state.tagRef.expandTag(condition.value.tagInfo),
                    200
                  )
                }
              }
            })
            .catch(() => {
              state.tags = []
            })
        } else {
          state.tags = []
        }
      } else {
        await initOption()
        state.parentArr.unshift({
          title: computed(() => $t('$condition5')),
          cid_path:
            !getAllAuth('AllCategory') && props.type === 'ent'
              ? state.treeOption[0].cid_path
              : '',
          unique_key: null
        })
      }

      initCondition()

      if (props.type === 'pro') {
        if (entMap[condition.value.market]) {
          await getLinkTreeOption('ent')
        }
      } else {
        if (statMap[condition.value.market]) {
          await getLinkTreeOption('pro')
        }
      }

      emit('search', state.parentArr)
    }

    onMounted(async () => {
      initComponentData()
    })

    watch([() => props.type, () => props.market], async () => {
      await initOption()
      if (props.type === 'pro') {
        if (entMap[condition.value.market]) {
          await getLinkTreeOption('ent')
        }
      } else {
        if (statMap[condition.value.market]) {
          await getLinkTreeOption('pro')
        }
      }
      initCondition()
    })

    watch(
      () => condition.value.market,
      (newVal) => {
        if (newVal === 'amazon' && props.type === 'ent') {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=${StatType.SCALE}&amazontree=0`
        }
      }
    )

    watch(
      () => state.treeLoading,
      (newVal) => {
        if (newVal === false) {
          emit('updateTreeOption', state.treeOption)
        }
      }
    )

    const langStore = useStore()
    langStore.watch(
      (state) => langStore.state.lang.language,
      (newValue, oldValue) => {
        initComponentData()
      },
      {
        deep: true
      }
    )

    function getCurrentNodeData() {
      return state.treeRef.getCurrentNode()
    }

    function getCurrentNode(params) {
      return state.treeRef.getNode(params)
    }

    function setCurrentKey(uniqueKey) {
      state.treeRef.setCurrentKey(uniqueKey)
    }

    async function nextCid(cidPath) {
      if (state.isTreeByName) {
        await initTreeByCid(cidPath)
        setTimeout(() => {
          const nodeData = getCurrentNodeData()
          const node = getCurrentNode(nodeData.unique_key)
          handleNodeClick(nodeData, node)
          state.isTreeByName = false
        }, 100)
        return
      }

      let nodeData = getCurrentNodeData()
      let uniqueKey = ''
      let node = null
      if (!nodeData && !getAllAuth('AllCategory') && props.type === 'ent') {
        setCurrentKey(state.treeOption[0].unique_key)
        nodeData = getCurrentNodeData()
      }
      if (nodeData) {
        if (nodeData?.children.length > 0) {
          node = getCurrentNode(nodeData.unique_key)
          loadChildTree(nodeData, node)

          const children = getCurrentNodeData().children
          children.forEach((item) => {
            if (item.cid_path === cidPath) {
              uniqueKey = item.unique_key
            }
          })
          if (uniqueKey) {
            node = getCurrentNode(uniqueKey)
            setCurrentKey(uniqueKey)
            nodeData = getCurrentNodeData()
            loadChildTree(nodeData, node)
            state.treeRef.store.nodesMap[uniqueKey].expanded = true
            handleNodeClick(node.data, node)
          }
        }
      } else {
        const children = state.treeRef.data
        children.forEach((item) => {
          if (item.cid_path === cidPath) {
            uniqueKey = item.unique_key
          }
        })
        if (uniqueKey) {
          node = getCurrentNode(uniqueKey)
          setCurrentKey(uniqueKey)
          loadChildTree(node.data, node)
          state.treeRef.store.nodesMap[uniqueKey].expanded = true
          handleNodeClick(node.data, node)
        }
      }
    }

    async function clickAll() {
      state.isTreeByName = false
      delete condition.value.tag_group_id
      delete condition.value.tag_id
      state.tags = []
      await initTreeAndDate()
      state.parentArr = []
      state.parentArr.unshift({
        title: $t('$condition5'),
        cid_path:
          !getAllAuth('AllCategory') && props.type === 'ent'
            ? state.treeOption[0].cid_path
            : '',
        unique_key: null
      })
      emit('search', state.parentArr)
    }

    function setTreeHeightAuto() {
      const dom = document.getElementById('tree')
      dom.style.height = 'auto'
      dom.style.maxHeight = 'unset'
      state.expand = true
    }

    function setHightLight(label, keyword) {
      // 空返回原数组
      if (!keyword) {
        return label
      }
      const reg = new RegExp(keyword, 'gi')
      function replaceString(item) {
        return `<span style="font-weight: 700; color: #454545">${item}</span>`
      }
      if (label.match(reg)) {
        // 为了不影响原始name，我们这里给item重新设置一个parseName，模板中显示的是parseName
        return label.replace(reg, replaceString)
      } else {
        return label
      }
    }

    const passValidate = computed(() => {
      if (
        (![undefined, ''].includes(condition.value.price_start) &&
          !(condition.value.price_start + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_start])
      ) {
        return false
      }
      if (
        (![undefined, ''].includes(condition.value.price_end) &&
          !(condition.value.price_end + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_end])
      ) {
        return false
      }

      if (
        ![undefined, ''].includes(condition.value.price_start) &&
        ![undefined, ''].includes(condition.value.price_end)
      ) {
        if (condition.value.price_start * 1 > condition.value.price_end * 1) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    })

    const ageDisabled = computed(() => {
      if (![undefined, ''].includes(condition.value.date_start)) {
        const date1 = new Date(condition.value.date_start)
        const date2 = new Date('2021-02')
        if (date1 > date2) {
          return true
        }
      }
      if (![undefined, ''].includes(condition.value.date_end)) {
        const date1 = new Date(condition.value.date_end)
        const date2 = new Date('2021-02')
        if (date1 > date2) {
          return true
        }
      }

      return false
    })

    const calculationComponent = ref(null)

    function getDefaultCalculation() {
      if (calculationComponent.value) {
        calculationComponent.value.getDefaultCalculation()
      }
    }

    return {
      ...toRefs(state),
      defaultProps,
      expandFunc,
      condition,
      authVisibleMap,
      updateShopValue,
      updateBrandValue,
      remoteShop,
      remoteBrand,
      remoteMaker,
      initTreeAndDate,
      searchCategory,
      loadChildTree,
      handleNodeClick,
      handleResetTags,
      handleGetTag,
      jumpToEnt,
      jumpToPro,
      getCurrentNode,
      getCurrentNodeData,
      nextCid,
      setCurrentKey,
      clickAll,
      clearShopValue,
      clearBrandValue,
      clearMakerValue,
      clearPrice,
      setTreeHeightAuto,
      passValidate,
      ageDisabled,
      customNodeClass,
      expandAndNodeClick,
      initTreeByCid,
      initOption,
      getAllAuth,
      clearOption,
      handleOpenDialog,
      options,
      calculationComponent,
      getDefaultCalculation,
      StatType
    }
  }
}
</script>

<style lang="scss" scoped>
.condition {
  background: white;
  border: 0 solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin-bottom: 20px;
  padding: 15px;
  width: 100%;

  h6 {
    color: #337ab7;
    cursor: pointer;
    font-size: 15px;
    font-weight: 700;
    margin: 0;

    &:hover {
      text-decoration: underline;
    }
  }

  p {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 0;
  }

  div p {
    align-items: center;
    display: flex;
  }

  :deep(.el-select) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }

  :deep(.el-radio) {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-right: 5px;
  }

  :deep(.el-tree-node__label) {
    color: #0d54ac;
    font-size: 12px;
  }

  :deep(.el-tree-node) {
    padding-left: 16px;
    position: relative;
    white-space: normal;
  }

  :deep(.el-tree-node :last-child::before) {
    height: 38px;
  }

  :deep(.el-tree > .el-tree-node::before) {
    border-left: none;
  }

  :deep(.el-tree > .el-tree-node::after) {
    border-top: none;
  }

  :deep(.el-tree-node::before) {
    border-left: 1px dashed #ddd;
    border-left-width: 1px;
    bottom: 0;
    content: '';
    height: 100%;
    left: 10px;
    position: absolute;
    top: -26px;
    width: 1px;
  }

  :deep(.el-tree-node::after) {
    border-top: 1px dashed #ddd;
    border-width: 1px;
    content: '';
    height: 20px;
    left: 10px;
    position: absolute;
    right: auto;
    top: 12px;
    width: 10px;
  }

  :deep(.el-tree-node__content) {
    align-items: flex-start;
    height: unset;
    padding-left: 0 !important;
  }

  :deep(.el-tree) {
    margin-left: -14px;
  }

  :deep(.is-leaf) {
    padding: 0 3px;
    visibility: hidden;
    width: 0;
  }

  :deep(.el-tree-node__expand-icon) {
    color: #0d54ac;
    padding: 2px 4px;
  }

  :deep(
      .el-tree--highlight-current
        .el-tree-node.is-current
        > .el-tree-node__content
    ) {
    background: #f0f0f0;

    span {
      color: black;
    }
  }

  :deep(.btnInput .el-button) {
    background-color: #5bc0de;
    border: none;
  }

  :deep(.btnInput .el-input__wrapper) {
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
  }

  :deep(.tree) {
    max-height: 130px;
    overflow: hidden;
    transition: height 1s;
  }

  .expand {
    align-items: center;
    color: #23527c;
    cursor: pointer;
    display: flex;
    font-size: 12px;

    img {
      width: 15px;
    }

    &:hover {
      text-decoration: underline;
    }
  }

  .brand-container {
    position: relative;
  }

  .overlay {
    align-items: center;
    background-color: #a9a9a9;
    cursor: pointer;
    display: flex;
    height: 100%;
    justify-content: center;
    opacity: 0.5;
    position: absolute;
    width: 100%;
    z-index: 100;
  }
}

.item {
  color: #0d54ac;
  cursor: pointer;
  font-size: 12px;

  &:hover {
    text-decoration: underline;
  }
}

.errorMsg {
  text-align: center;
}

:deep(.needHidden .is-hidden) {
  display: none;
}

.unClickAble {
  color: black !important;

  &:hover {
    color: black !important;
    cursor: unset !important;
    text-decoration: none !important;
  }
}
</style>
