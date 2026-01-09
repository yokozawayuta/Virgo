<template>
  <div></div>
</template>
<script>
import { reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { StatType } from '../statType'

import { getChildrenList, getAmazonNetTree, getAllList } from '@/api/genre.js'
import { $t } from '@/boot/i18n'
import store from '@/store/index.js'
import { getMonthsInRange } from '@/util/date.js'

export default {
  name: 'ConditionInitializer',

  props: {
    type: {
      // pro ent
    },
    market: {
      // rakuten yahoo amazon
    },

    modelValue: {},

    categoryArr: {
      type: Array,
      default: () => []
    },
    monthOption: {
      type: Array,
      default: () => []
    }
  },

  emits: [
    'search',
    'addTagBreadcrumb',
    'changeBreadcrumb',
    'updateTreeOption',
    'initializeMenuData',
    'onUpdateCategoryArr',
    'initializeMonthOption'
  ],
  setup(props, { emit }) {
    const state = reactive({
      monthOption: [],
      treeLoading: false,
      treeOption: [],
      expand: false,
      tags: [],
      expandMenuArr: []
    })

    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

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

    const router = useRouter()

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

    function getAmazontreeOption() {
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
        }

        return
      }

      // getChildrenList() の amazon は amazontree です。
      const params = {
        market: transformMarket(condition.value.market),
        product_type: type
      }
      const res = await getChildrenList(params)
      if (res.data.code === 20000) {
        const data = res.data.data.children
        emit('initializeMenuData', data)
        data.forEach((item) => {
          item.label = geneTreeLabel(item.title, item.status)
          item.isLeaf = !(item.is_parent * 1)
        })
      }
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    function correctDate() {
      // 当 date_type 为 week_a 或 week_b 时，不进行日期修正，保持具体的日期信息
      if (
        condition.value.date_type === 'week_a' ||
        condition.value.date_type === 'week_b'
      ) {
        return
      }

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

    async function initOption() {
      state.shopOptions = []
      state.makerOptions = []
      state.tags = []
      // 缺算法
      if (router.query?.cid_path) {
        await initTreeAndDate(decodeURIComponent(router.query?.cid_path))
      } else {
        await initTreeAndDate()
      }
    }

    async function initTreeAndDate() {
      // getChildrenList() の amazon は amazontree です。
      const params = {
        market: transformMarket(condition.value.market),
        product_type: props.type
      }
      state.treeLoading = true
      delete condition.value.cid_path
      state.expandKeysArr = []
      try {
        const res = await getChildrenList(params)
        if (res.data.code === 20000) {
          const data = res.data.data.children
          emit('initializeMenuData', data)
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
            await initTreeByCid(data[0].cid_path, true)
          }
        }
      } catch (e) {
      } finally {
        state.treeLoading = false
        emit('initializeMonthOption', state.monthOption)
      }
    }

    async function initComponentData() {
      if (condition.value.cid_path) {
        await initTreeByCid(condition.value.cid_path)
      } else {
        await initOption()
        const newArr = [...props.categoryArr]

        newArr.unshift({
          title: computed(() => $t('$condition5')),
          cid_path:
            !getAllAuth('AllCategory') && props.type === 'ent'
              ? state.treeOption[0].cid_path
              : '',
          unique_key: null
        })

        emit('onUpdateCategoryArr', newArr)
      }

      initCondition()

      const categoryArr =
        props.categoryArr.length > 0
          ? props.categoryArr
          : [{ title: $t('$condition5'), cid_path: '', unique_key: '' }]
      emit('onUpdateCategoryArr', categoryArr)

      emit('search', categoryArr)
    }

    onMounted(async () => {
      initComponentData()
    })

    watch([() => props.type, () => props.market], async () => {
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

    async function clickAll() {
      state.isTreeByName = false
      delete condition.value.tag_group_id
      delete condition.value.tag_id
      state.tags = []
      await initTreeAndDate()
      const newArr = []
      newArr.unshift({
        title: $t('$condition5'),
        cid_path:
          !getAllAuth('AllCategory') && props.type === 'ent'
            ? state.treeOption[0].cid_path
            : '',
        unique_key: null
      })
      emit('onUpdateCategoryArr', newArr)
      emit('search', newArr)
    }

    function traverseTree(node) {
      if (node.is_checked) {
        state.expandMenuArr.push(node)
      }
      if (node.children && node.children.length > 0) {
        // 如果有子节点
        for (let i = 0; i < node.children.length; i++) {
          traverseTree(node.children[i]) // 递归遍历每个子节点
        }
      }
    }

    async function initTreeByCid(cidPath, IsDateInitiated = false) {
      const params = {
        market: condition.value.market,
        product_type: props.type,
        cid_path: cidPath
      }
      state.treeLoading = true
      state.expandKeysArr = []
      emit('onUpdateCategoryArr', [])
      try {
        const res = await getAllList(params)
        if (res.data.code === 20000) {
          const data = res.data.data.list
          data.forEach((item) => {
            traverseTree(item)
          })
          state.treeOption = data
          emit('initializeMenuData', data)
          const parentMenuArr = state.expandMenuArr.map((menu) => ({
            title: geneTreeLabel(menu.title, menu.status),
            cid_path: menu.cid_path,
            unique_key: menu.unique_key
          }))
          parentMenuArr.unshift({
            title: $t('$condition5'),
            cid_path:
              !getAllAuth('AllCategory') && props.type === 'ent'
                ? state.treeOption[0].cid_path
                : '',
            unique_key: null
          })
          emit('onUpdateCategoryArr', parentMenuArr)
          emit('changeBreadcrumb', parentMenuArr)
        } else {
          state.treeOption = []
        }
        if (props.type === 'ent' && !IsDateInitiated) {
          await new Promise((resolve, reject) => {
            setTimeout(() => {
              const targetCategory = categoryDeepSearch(
                res.data.data.list,
                cidPath
              )

              const startDate = new Date(
                targetCategory?.date_start ?? condition.value.date_start
              )
              const endDate = new Date(
                targetCategory?.date_end ?? condition.value.date_end
              )
              const monthOption = getMonthsInRange(startDate, endDate)
              state.monthOption = monthOption
              emit('initializeMonthOption', monthOption)
              correctDate()
              resolve()
            }, 100)
          })
        }
      } catch (e) {
        console.error(e.message)
      } finally {
        state.treeLoading = false
      }
    }

    function categoryDeepSearch(data, cidPath) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].cid_path === cidPath) {
          return data[i]
        }
        if (data[i].children && data[i].children.length > 0) {
          const result = categoryDeepSearch(data[i].children, cidPath)
          if (result) {
            return result
          }
        }
      }
    }

    function transformMarket(value) {
      if (value === 'amazon') {
        return 'amazontree'
      } else {
        return value
      }
    }

    return {
      clickAll,
      authVisibleMap
    }
  }
}
</script>

<style lang="scss" scoped>
/* No styles here */
</style>
