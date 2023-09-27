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

      <h6
        @click="clickAll"
        v-if="getAllAuthEnt('AttributeAllCategory') || type === 'pro'"
      >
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
          <img src="../../../assets/img/down-circle.png" />
        </template>
        <template v-else>
          {{ $t('$condition8') }}
          <img src="../../../assets/img/up-circle.png" />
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
            <div class="loader-inline" style="width: 15px; height: 15px"></div>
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
          :disabled="shopDisabled"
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
            <div class="loader-inline" style="width: 15px; height: 15px"></div>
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
      <el-select v-model="condition.gender" placeholder=" ">
        <el-option :label="$t('$condition22')" :value="0" />
        <el-option :label="$t('$condition23')" :value="1" />
        <el-option :label="$t('$condition24')" :value="2" />
      </el-select>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <div
      v-if="
        authVisibleMap.get('calculation').value &&
        calculationMap.get(market).list.length > 1
      "
      class="q-mt-md"
    >
      <p>{{ $t('$condition25') }}</p>
      <el-radio-group v-model="condition.calculation">
        <el-radio
          :label="item.value"
          v-for="item in calculationMap.get(market).list"
          :key="item.value"
        >
          {{ item.label }}
        </el-radio>
      </el-radio-group>
      <p>{{ calculationMap.get(market).tooltip }}</p>
    </div>
  </div>
  <Tag
    :tags="tags"
    v-if="tags.length > 0"
    @getTags="handleGetTag"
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
</template>
<script>
import {
  toRefs,
  reactive,
  computed,
  onMounted,
  watch,
  nextTick,
  ref
} from 'vue'
import { useRouter } from 'vue-router'

import {
  getChildrenList,
  searchCategory as searchCategoryApi,
  getAllList,
  getAmazonNetTree
} from 'src/api/genre.js'
import { searchShop, searchMaker, getTags } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import { maxNumber } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import DateRange from 'src/components/DateRange'
import NInputWithBtn from 'src/components/NInputWithBtn'

import Tag from './Tag'

export default {
  name: 'LeftCondition',
  components: {
    NInputWithBtn,
    DateRange,
    Tag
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

  emits: ['search', 'addTagBreadcrumb', 'changeBreadcrumb'],
  setup(props, { emit }) {
    // 如果是亚马逊amazon 网状结构，跳回老的ec
    const route = useRouter()

    if (props.type === 'ent') {
      if (route.currentRoute.value.query.amazontree !== undefined) {
        if (
          props.market === 'amazon' &&
          route.currentRoute.value.query?.amazontree * 1 !== 1
        ) {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=1&amazontree=0`
          return
        } else if (
          props.market === 'amazon' &&
          !getAllAuthEnt('AmazonCategoryTree') &&
          !getAllAuthEnt('AmazonCategory')
        ) {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=1&amazontree=0`
          return
        }
      } else {
        if (
          props.market === 'amazon' &&
          !getAllAuthEnt('AmazonCategoryTree') &&
          !getAllAuthEnt('AmazonCategory')
        ) {
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=1&amazontree=0`
          return
        }
      }
    }

    const state = reactive({
      monthOption: [],
      shopLoading: false,
      shopOptions: [],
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
      tagRef: null
    })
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
          cid_path: obj.data.cid_path,
          title: geneTreeLabel(obj.data.title, obj.data.status),
          unique_key: obj.data.unique_key
        })
      }
      if (obj.parent !== null) {
        getAllParent(obj.parent)
      }
    }

    function initCondition(force = 0) {
      if (!force) {
        if (authVisibleMap.get('gender').value) {
          condition.value.gender = condition.value.gender || 0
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
        if (authVisibleMap.get('calculation').value) {
          condition.value.calculation =
            condition.value.calculation ||
            calculationMap.get(props.market).default
        }
      } else {
        Object.keys(condition.value).forEach((key) => {
          delete condition.value[key]
        })

        if (authVisibleMap.get('gender').value) {
          condition.value.gender = 0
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
        if (authVisibleMap.get('calculation').value) {
          condition.value.calculation = calculationMap.get(
            props.market
          ).list[0].value
        }
      }
    }

    function geneTreeLabel(label, status) {
      if (status.type === 0) {
        return label
      } else if (status.type === 1) {
        // state.time  = '2014-09-01'
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (status.type === 2) {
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

          if (!getAllAuthEnt('AttributeAllCategory') && props.type === 'ent') {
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
        'calculation',
        computed(
          () =>
            ['ent'].includes(props.type) &&
            (props.market === 'amazon'
              ? getAllAuthEnt('AmazonCalculationOrigin') ||
                getAllAuthEnt('AmazonCalculationFormal') ||
                getAllAuthEnt('AmazonCalculationBeta')
              : props.market === 'rakuten'
              ? getAllAuthEnt('RakutenCalculationV1') ||
                getAllAuthEnt('RakutenCalculationV2')
              : getAllAuthEnt('YahooCalculationV1') ||
                getAllAuthEnt('YahooCalculationV2'))
        )
      ],
      [
        'amazontree',
        computed(
          () =>
            ['amazon'].includes(props.market) &&
            ['ent'].includes(props.type) &&
            getAllAuthEnt('AmazonCategoryTree')
        )
      ],
      [
        'gender',
        computed(
          () =>
            ['rakuten'].includes(props.market) &&
            ['ent'].includes(props.type) &&
            getAllAuthEnt('AttributeGender')
        )
      ],
      ['maker', computed(() => ['ent'].includes(props.type))],
      [
        'shop',
        computed(
          () =>
            ['ent'].includes(props.type) &&
            (props.market === 'rakuten'
              ? getAllAuthEnt('RakutenShopSearch')
              : props.market === 'yahoo'
              ? getAllAuthEnt('YahooShopSearch')
              : getAllAuthEnt('AmazonShopSearch'))
        )
      ],
      ['date', computed(() => ['ent'].includes(props.type))],
      [
        'price',
        computed(
          () => ['ent'].includes(props.type) && getAllAuthEnt('AttributePrice')
        )
      ]
    ])

    let calculationMap = null

    function getCalculationMapList() {
      const alist = []
      let aDefault = ''
      if (getAllAuthEnt('AmazonCalculationOrigin')) {
        alist.push({ label: $t('$condition28'), value: 'v1' })
        aDefault = 'v1'
      }
      if (getAllAuthEnt('AmazonCalculationFormal')) {
        alist.push({ label: $t('$condition29'), value: 'v2' })
        aDefault = 'v2'
      }
      if (getAllAuthEnt('AmazonCalculationBeta')) {
        alist.push({ label: $t('$condition30'), value: 'v3' })
        aDefault = 'v3'
      }
      if (getAllAuthEnt('AmazonCalculationOriginDefault')) {
        aDefault = 'v1'
      }
      if (getAllAuthEnt('AmazonCalculationFormalDefault')) {
        aDefault = 'v2'
      }
      if (getAllAuthEnt('AmazonCalculationBetaDefault')) {
        aDefault = 'v3'
      }

      const rlist = []
      let rDefault = ''

      if (getAllAuthEnt('RakutenCalculationV2')) {
        rlist.push({ label: $t('$condition32'), value: 'v2' })
        rDefault = 'v2'
      }
      if (getAllAuthEnt('RakutenCalculationV1')) {
        rlist.push({ label: $t('$condition31'), value: 'v1' })
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV1Default')) {
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV2Default')) {
        rDefault = 'v2'
      }

      const ylist = []
      let yDefault = ''

      if (getAllAuthEnt('YahooCalculationV1')) {
        ylist.push({ label: $t('$condition35'), value: 'v1' })
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2')) {
        ylist.push({ label: $t('$condition36'), value: 'v2' })
        yDefault = 'v2'
      }
      if (getAllAuthEnt('YahooCalculationV1Default')) {
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2Default')) {
        yDefault = 'v2'
      }

      calculationMap = new Map([
        [
          'amazon',
          {
            list: alist,
            tooltip: $t('$condition33'),
            default: aDefault
          }
        ],
        [
          'rakuten',
          {
            list: rlist,
            tooltip: '',
            default: rDefault
          }
        ],
        [
          'yahoo',
          {
            list: ylist,
            tooltip: '',
            default: yDefault
          }
        ]
      ])
    }
    getCalculationMapList()

    function getAmazontreeOption() {
      state.amazontreeOptions.push({ label: 'Original', value: 'amazon' })

      state.amazontreeOptions.push({ label: 'New', value: 'amazontree' })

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

    function clearShopValue() {
      delete condition.value.shop_title
      delete condition.value.unique_shop_code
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
      condition.value.shop_title = value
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

    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }
      condition.value.maker_title = value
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
          title: $t('$condition5'),
          cid_path:
            !getAllAuthEnt('AttributeAllCategory') && props.type === 'ent'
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
      state.treeLoading = true

      if (state.isTreeByName) {
        state.isTreeByName = false

        state.InputBtnRef.clear()
        initTreeByCid(params.cid_path)
      } else {
        getChildrenList(params, data1.unique_key)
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
        !getAllAuthEnt('AmazonCategory')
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
      if (props.market === 'rakuten' && props.type === 'pro') {
        getTags({ cid_path: node.cid_path })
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
          !getAllAuthEnt('AttributeAllCategory') && props.type === 'ent'
            ? state.treeOption[0].cid_path
            : '',
        unique_key: null
      })
      emit('search', state.parentArr)
    }

    async function expandAndNodeClick(node, e) {
      if (condition.value.cid_path === node.cid_path && !state.isTreeByName) {
        return
      }

      await loadChildTree(node, e)
      handleNodeClick(node, e)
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
      emit('search', { needChangeType: true })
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

    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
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
                    !getAllAuthEnt('AttributeAllCategory') &&
                    props.type === 'ent'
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
      } finally {
        state.treeLoading = false
      }
    }

    const statMap = {
      rakuten: getAllAuthPro('StatSimpleController')
        ? !getAllAuthPro('StatSimpleInvisible')
        : !getAllAuthPro('StatInvisible'),
      yahoo: getAllAuthPro('StatSimpleController')
        ? !getAllAuthPro('YahooStatSimpleInvisible')
        : !getAllAuthPro('YahooStatInvisible'),

      amazon: getAllAuthPro('StatSimpleController')
        ? !getAllAuthPro('AmazonStatSimpleInvisible')
        : !getAllAuthPro('AmazonStatInvisible'),

      amazontree: getAllAuthPro('StatSimpleController')
        ? !getAllAuthPro('AmazonStatSimpleInvisible')
        : !getAllAuthPro('AmazonStatInvisible')
    }

    const entMap = {
      rakuten: getAllAuthEnt('RakutenPage'),
      yahoo: getAllAuthEnt('YahooPage'),
      amazon: getAllAuthEnt('AmazonPage'),
      amazontree: getAllAuthEnt('AmazonPage')
    }

    onMounted(async () => {
      if (condition.value.cid_path) {
        setTreeHeightAuto()
        await initTreeByCid(condition.value.cid_path)
        if (props.market === 'rakuten' && props.type === 'pro') {
          getTags({ cid_path: condition.value.cid_path })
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
          title: $t('$condition5'),
          cid_path:
            !getAllAuthEnt('AttributeAllCategory') && props.type === 'ent'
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
          location.href = `${process.env.BASEURL}/statPro/attribute/amazonindex?type=1&amazontree=0`
        }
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
      if (
        !nodeData &&
        !getAllAuthEnt('AttributeAllCategory') &&
        props.type === 'ent'
      ) {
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
          !getAllAuthEnt('AttributeAllCategory') && props.type === 'ent'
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

    const shopDisabled = ref(false)
    watch(
      () => condition.value,
      () => {
        if (condition.value.market === 'amazontree' && props.type === 'ent') {
          if (condition.value.calculation === 'v1') {
            shopDisabled.value = true
          } else {
            shopDisabled.value = false
          }
        } else {
          shopDisabled.value = false
        }
      },
      {
        immediate: true,
        deep: true
      }
    )

    return {
      ...toRefs(state),
      defaultProps,
      expandFunc,
      calculationMap,
      condition,
      authVisibleMap,
      updateShopValue,
      remoteShop,
      remoteMaker,
      initTreeAndDate,
      searchCategory,
      loadChildTree,
      handleNodeClick,
      handleGetTag,
      jumpToEnt,
      jumpToPro,
      getCurrentNode,
      getCurrentNodeData,
      nextCid,
      setCurrentKey,
      clickAll,
      clearShopValue,
      clearMakerValue,
      clearPrice,
      setTreeHeightAuto,
      passValidate,
      ageDisabled,
      shopDisabled,
      customNodeClass,
      expandAndNodeClick,
      initTreeByCid,
      initOption,
      getAllAuthEnt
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

  div p {
    align-items: center;
    display: flex;
  }

  p {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 0;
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
  }

  :deep(.el-tree-node__children) {
    // padding-left: 16px;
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
    border-width: 1px;
    content: '';
    left: 10px;
    position: absolute;
    right: auto;
  }

  :deep(.el-tree-node::after) {
    border-width: 1px;
    content: '';
    left: 10px;
    position: absolute;
    right: auto;
  }

  :deep(.el-tree-node::before) {
    border-left: 1px dashed #ddd;
    bottom: 0;
    height: 100%;
    top: -26px;
    width: 1px;
  }

  :deep(.el-tree-node::after) {
    border-top: 1px dashed #ddd;
    height: 20px;
    top: 12px;
    width: 10px;
  }

  :deep(.el-tree-node__content) {
    padding-left: 0 !important;
  }

  :deep(.el-tree) {
    margin-left: -14px;
  }

  // :deep(.el-tree-node__expand-icon:before) {
  //   content: '+';
  //   font-size: 15px;
  //   font-style: normal;
  //   font-weight: bold;
  //   color: #0d54ac;
  // }
  // :deep(.expanded:before) {
  //   content: '-';
  //   font-size: 15px;
  //   font-style: normal;
  //   font-weight: bold;
  //   color: #0d54ac;
  // }
  :deep(.is-leaf) {
    padding: 0 3px;
    visibility: hidden;
    width: 0;
  }

  // :deep(.el-tree-node__expand-icon.expanded) {
  //   transform: unset;
  // }

  :deep(.el-tree-node__expand-icon) {
    // svg {
    //   display: none;
    // }
    // padding-top: 3px;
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
    // 26*5 = 130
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

  :deep(.el-tree-node) {
    white-space: normal;
  }

  :deep(.el-tree-node__content) {
    align-items: flex-start;
    height: unset;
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
    text-decoration: none !important;
    color: black !important;
    cursor: unset !important;
  }
}
</style>
