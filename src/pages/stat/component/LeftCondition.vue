<template>
  <div class="condition">
    <div>
      <p><q-icon name="fas fa-th"></q-icon>ジャンル</p>

      <h6 @click="initTreeAndDate">全てのジャンル</h6>
      <NInputWithBtn
        buttonLabel="検索"
        class="btnInput"
        @click="searchCategory"
        :initValue="categoryName"
        ref="InputBtnRef"
      ></NInputWithBtn>
      <el-tree
        id="tree"
        ref="treeRef"
        :class="['tree']"
        :data="treeOption"
        :props="defaultProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        :accordion="!isTreeByName"
        lazy
        node-key="unique_key"
        :render-after-expand="false"
        :default-expanded-keys="expandKeysArr"
        @node-expand="loadChildTree"
        @node-click="handleNodeClick"
        v-loading="treeLoading"
      />
      <div @click="expandFunc" class="expand" v-if="treeOption.length > 0">
        <template v-if="!expand">
          展開する <img src="../../../assets/img/down-circle.png" />
        </template>
        <template v-else>
          折り畳み <img src="../../../assets/img/up-circle.png" />
        </template>
      </div>
    </div>

    <div v-if="authVisiableMap.get('date').value">
      <p><q-icon name="fas fa-calendar-alt"></q-icon>期間選択</p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.date_start"
        v-model:endMonth="condition.date_end"
        :monthArr="monthOption"
      />
    </div>

    <div v-if="authVisiableMap.get('maker').value">
      <p>メーカー</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.maker"
          filterable
          remote
          :remote-method="remoteMaker"
          :loading="makerLoading"
          clearable
        >
          <el-option
            v-for="item in makerOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <img
          src="~assets/img/loading.gif"
          style="height: 15px; width: 15px"
          v-if="makerLoading"
        />
      </div>
    </div>
    <div v-if="authVisiableMap.get('shop').value">
      <p>ショップ</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.unique_shop_code"
          @change="updateShopValue"
          filterable
          remote
          :remote-method="remoteShop"
          :loading="shopLoading"
          clearable
        >
          <el-option
            v-for="item in shopOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <img
          src="~assets/img/loading.gif"
          style="height: 15px; width: 15px"
          v-if="shopLoading"
        />
      </div>
    </div>

    <div v-if="authVisiableMap.get('price').value">
      <p>価格</p>
      <el-input v-model="condition.price_start"></el-input>
      <p>-</p>
      <el-input v-model="condition.price_end"></el-input>
    </div>

    <div v-if="authVisiableMap.get('age').value">
      <p>
        年龄<Tooltip
          msg="2021年2月以降の「年齢」別セグメント条件に関しては反映されておりません。過去の情報をご参考下さい。"
        ></Tooltip>
      </p>
      <el-select v-model="condition.age" placeholder=" ">
        <el-option label="指定しない" :value="0" />
        <el-option label="10~19歳" :value="1" />
        <el-option label="20~29歳" :value="2" />
        <el-option label="30~39歳" :value="3" />
        <el-option label="40~49歳" :value="4" />
        <el-option label="50歳以上" :value="5" />
      </el-select>
    </div>

    <div v-if="authVisiableMap.get('gender').value">
      <p>性別</p>
      <el-select v-model="condition.gender" placeholder=" ">
        <el-option label="指定しない" :value="0" />
        <el-option label="女" :value="1" />
        <el-option label="男" :value="2" />
      </el-select>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <div v-if="authVisiableMap.get('calculation').value">
      <p>推測アルゴリズム</p>
      <el-radio-group v-model="condition.calculation">
        <el-radio
          :label="item.value"
          v-for="item in calculationMap.get(market).list"
          :key="item.value"
          >{{ item.label }}</el-radio
        >
      </el-radio-group>
      <p>{{ calculationMap.get(market).tooltip }}</p>
    </div>
  </div>
  <Tag :tags="tags" v-if="tags.length > 0" @getTags="handleGetTag"></Tag>

  <div class="condition" v-if="entTreeOption.length > 0">
    <div>
      <p><q-icon name="fas fa-th"></q-icon>Enterprise</p>
      <div
        v-for="item in entTreeOption"
        :key="item.cid_path"
        class="item"
        @click="jumpToEnt(item.cid_path)"
      >
        <q-icon name="fas fa-caret-right"></q-icon>{{ item.label }}
      </div>
    </div>
  </div>
  <div class="condition" v-if="proTreeOption.length > 0">
    <div>
      <p><q-icon name="fas fa-th"></q-icon>Professional</p>
      <div
        v-for="item in proTreeOption"
        :key="item.cid_path"
        class="item"
        @click="jumpToPro(item.cid_path)"
      >
        <q-icon name="fas fa-caret-right"></q-icon>{{ item.label }}
      </div>
    </div>
  </div>
</template>
<script>
import Tooltip from 'src/components/Tooltip'
import NInputWithBtn from 'src/components/NInputWithBtn'
import DateRange from 'src/components/DateRange'
import Tag from './Tag'
import { toRefs, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { searchShop, searchMaker, getTags } from 'src/api/stat.js'
import { getMonthsInRange } from 'src/util/date.js'
import {
  getChildrenList,
  searchCategory as searchCategoryApi,
  getAllList
} from 'src/api/genre.js'
import router from 'src/router/index.js'
export default {
  name: 'LeftCondition',
  components: {
    Tooltip,
    NInputWithBtn,
    DateRange,
    Tag
  },

  props: {
    type: {
      // pro ent
    },
    market: {
      // rakuten yahoo amazon amazontree
    },

    modelValue: {}
  },

  emits: ['search'],
  setup(props, { emit }) {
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
      conditionFinish: false
    })

    const defaultProps = {
      children: 'children',
      label: 'label'
    }

    function expandFunc() {
      state.expand = !state.expand
      const dom = document.getElementById('tree')
      const nowHeight = window.getComputedStyle(dom).height
      dom.style.height = 'auto'
      dom.style.maxHeight = 'unset'
      const realHeight = window.getComputedStyle(dom).height
      if (realHeight.slice(0, -2) < 26 * 5) {
        return
      }
      let toHeight = ''
      if (state.expand) {
        toHeight = realHeight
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

    function initCondition(force = 0) {
      if (!force) {
        if (authVisiableMap.get('gender').value) {
          condition.value.gender = condition.value.gender || 0
        }
        if (authVisiableMap.get('age').value) {
          condition.value.age = condition.value.age || 0
        }
        if (authVisiableMap.get('date').value) {
          condition.value.date_start =
            condition.value.date_start || state.monthOption[state.monthOption.length - 1]
          condition.value.date_end =
            condition.value.date_end || state.monthOption[state.monthOption.length - 1]
        }
        if (authVisiableMap.get('calculation').value) {
          condition.value.calculation =
            condition.value.calculation || calculationMap.get(props.market).list[0].value
        }
      } else {
        Object.keys(condition.value).forEach((key) => {
          delete condition.value[key]
        })

        if (authVisiableMap.get('gender').value) {
          condition.value.gender = 0
        }
        if (authVisiableMap.get('age').value) {
          condition.value.age = 0
        }
        if (authVisiableMap.get('date').value) {
          condition.value.date_start = state.monthOption[state.monthOption.length - 1]
          condition.value.date_end = state.monthOption[state.monthOption.length - 1]
        }
        if (authVisiableMap.get('calculation').value) {
          condition.value.calculation = calculationMap.get(props.market).list[0].value
        }
      }
    }

    function geneTreeLabel(label, status) {
      if (status.type === 0) {
        return label
      } else if (status.type === 1) {
        return label + '(' + status.time + '删除' + ')'
      } else if (status.type === 2) {
        return label + '(' + status.time + '变级' + ')'
      }
    }

    function correctDate() {
      if (condition.value.date_start) {
        const startDate = new Date(condition.value.date_start)
        const optionStartDate = new Date(state.monthOption[0])
        if (startDate < optionStartDate) {
          condition.value.date_start = state.monthOption[0]
        }
      }
      if (condition.value.date_end) {
        const endDate = new Date(condition.value.date_end)
        const optionEndDate = new Date(state.monthOption[state.monthOption.length - 1])
        if (endDate < optionEndDate) {
          condition.value.date_end = state.monthOption[state.monthOption.length - 1]
        }
      }
    }

    async function initTreeAndDate() {
      setCurrentKey(null)
      const params = {
        market: props.market,
        product_type: props.type
      }
      state.treeLoading = true
      delete condition.value.cid_path
      state.expandKeysArr = []
      const res = await getChildrenList(params)

      if (res.data.code === 20000) {
        const data = res.data.data.children
        data.forEach((item) => {
          item.label = geneTreeLabel(item.title, item.status)
          item.isLeaf = !item.is_parent
        })
        state.treeOption = data

        if (props.type === 'ent') {
          const startDate = new Date(res.data.data.children[0].date_start)
          const endDate = new Date(res.data.data.children[0].date_end)
          state.monthOption = getMonthsInRange(startDate, endDate)
          correctDate()
        }
      }

      state.treeLoading = false
    }

    async function initOption() {
      state.shopOptions = []
      state.makerOptions = []
      state.tags = []
      // 缺算法
      await initTreeAndDate()
    }

    const authVisiableMap = new Map([
      [
        'calculation',
        computed(
          () =>
            ['rakuten', 'amazon'].includes(props.market) && ['ent'].includes(props.type)
        )
      ],
      [
        'gender',
        computed(() => ['rakuten'].includes(props.market) && ['ent'].includes(props.type))
      ],
      [
        'age',
        computed(() => ['rakuten'].includes(props.market) && ['ent'].includes(props.type))
      ],
      ['maker', computed(() => ['ent'].includes(props.type))],
      ['shop', computed(() => ['ent'].includes(props.type))],
      ['date', computed(() => ['ent'].includes(props.type))],
      ['price', computed(() => ['ent'].includes(props.type))]
    ])

    const calculationMap = new Map([
      [
        'amazon',
        {
          list: [
            { label: '旧', value: 'v1' },
            { label: 'ver2017', value: 'v2' },
            { label: '正式版', value: 'v3' }
          ],
          tooltip: '※ver2017は2023/11/15 廃止予定'
        }
      ],
      [
        'rakuten',
        {
          list: [
            { label: '正式版', value: 'v1' },
            { label: 'β版', value: 'v2' }
          ],
          tooltip: ''
        }
      ]
    ])

    function updateShopValue(val) {
      state.shopOptions.forEach((item) => {
        if (item.value === val) {
          condition.value.shop_title = item.label
        }
      })
      condition.value.unique_shop_code = val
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
        market: props.market
      }
      searchShop(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.shopOptions.push({
                label: item.shop_title,
                value: item.unique_shop_code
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
      state.makerLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market
      }
      searchMaker(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.makerOptions.push({
                label: item,
                value: item
              })
            })
          }
        })
        .finally(() => {
          state.makerLoading = false
        })
    }

    function searchCategory(val) {
      const params = {
        market: props.market,
        keyword: val.trim(),
        product_type: props.type
      }
      state.isTreeByName = true
      state.treeOption = []
      searchCategoryApi(params).then((res) => {
        if (res.data.code === 20000) {
          const data = res.data.data.list
          state.expandKeysArr = []
          data.forEach((item) => {
            state.expandKeysArr.push(item.unique_key)
            item.label = geneTreeLabel(item.title, item.status)
            item.isLeaf = !item.is_parent
            item.children.forEach((item2) => {
              item2.label = geneTreeLabel(item2.title, item2.status)
              item.isLeaf = !item.is_parent
            })
          })
          state.treeOption = data

          setTimeout(() => {
            state.expandKeysArr.forEach(key => {
              const node = state.treeRef.getNode(key)
              node.data.children.forEach(item => {
                state.treeRef.append(item, node)
              })
            })
          }, 100)
          state.InputBtnRef.clear()
        }
      })
    }

    function traverseTree(node) {
      if (node.is_checked) {
        state.expandKeysArr.push(node.unique_key)
      }
      node.label = geneTreeLabel(node.title, node.status)
      node.isLeaf = !node.is_parent
      if (node.children && node.children.length > 0) {
        // 如果有子节点
        for (let i = 0; i < node.children.length; i++) {
          traverseTree(node.children[i]) // 递归遍历每个子节点
        }
      }
    }

    function loadChildTree(data1, node) {
      if (node.data.children.length > 0) {
        if (node.childNodes.length === 0) {
          const data = node.data.children
          data.forEach((item) => {
            item.label = geneTreeLabel(item.title, item.status)
            item.isLeaf = !item.is_parent
          })
          data.forEach((item) => {
            state.treeRef.append(item, node)
          })
        }
        return
      }
      const params = {
        market: props.market,
        product_type: props.type,
        cid_path: data1.cid_path
      }
      if (!params.cid_path) {
        return
      }
      state.treeLoading = true

      if (state.isTreeByName) {
        state.isTreeByName = false
        getAllList(params)
          .then((res) => {
            if (res.data.code === 20000) {
              const data = res.data.data.list
              data.forEach((item) => {
                traverseTree(item)
              })
              state.treeOption = data
              const key = state.expandKeysArr[0]
              nextTick(() => {
                const node = state.treeRef.getNode(key)
                node.data.children.forEach(item => {
                  state.treeRef.append(item, node)
                })
              })
            } else {
              state.treeOption = []
            }
          })
          .finally(() => {
            state.treeLoading = false
          })
      } else {
        getChildrenList(params, data1.unique_key)
          .then((res) => {
            if (res.data.code === 20000) {
              const data = res.data.data.children
              data.forEach((item) => {
                item.label = geneTreeLabel(item.title, item.status)
                item.isLeaf = !item.is_parent
              })
              data.forEach((item) => {
                state.treeRef.append(item, node)
              })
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
      const params = {
        market: props.market,
        product_type: type
      }
      const res = await getChildrenList(params)
      if (res.data.code === 20000) {
        const data = res.data.data.children
        data.forEach((item) => {
          item.label = geneTreeLabel(item.title, item.status)
          item.isLeaf = !item.is_parent
        })
        if (type === 'ent') {
          state.entTreeOption = data
        } else {
          state.proTreeOption = data
        }
      }
    }
    function handleNodeClick(node) {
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
      emit('search')
    }

    function handleGetTag(params) {
      condition.value[params.type] = params.value
      emit('search')
    }

    function jumpToEnt(cid) {
      router.push({ name: 'ent', query: { cid_path: cid } })
    }
    function jumpToPro(cid) {
      router.push({ name: 'stat', query: { cid_path: cid } })
    }

    onMounted(async () => {
      if (condition.value.cid_path) {
        const params = {
          market: props.market,
          product_type: props.type,
          cid_path: condition.value.cid_path
        }
        state.treeLoading = true

        await getAllList(params)
          .then((res) => {
            if (res.data.code === 20000) {
              const data = res.data.data.list
              data.forEach((item) => {
                traverseTree(item)
              })
              state.treeOption = data
              const key = state.expandKeysArr[0]
              nextTick(() => {
                const node = state.treeRef.getNode(key)
                node.data.children.forEach(item => {
                  state.treeRef.append(item, node)
                })
              })
            } else {
              state.treeOption = []
            }
            if (props.type === 'ent') {
              const startDate = new Date(res.data.data.list[0].date_start)
              const endDate = new Date(res.data.data.list[0].date_end)
              state.monthOption = getMonthsInRange(startDate, endDate)
              correctDate()
            }
          })
          .finally(() => {
            state.treeLoading = false
          })
      } else {
        await initOption()
      }

      initCondition()

      if (props.type === 'pro') {
        await getLinkTreeOption('ent')
      } else {
        await getLinkTreeOption('pro')
      }

      state.conditionFinish = true
    })

    watch([() => props.type, () => props.market], async () => {
      await initOption()
      if (props.type === 'pro') {
        getLinkTreeOption('ent')
      } else {
        getLinkTreeOption('pro')
      }
      initCondition()
    })

    function getCurrentNodeData() {
      return state.treeRef.getCurrentNode()
    }
    function getCurrentNode(params) {
      return state.treeRef.getNode(params)
    }

    function setCurrentKey(uniqueKey) {
      state.treeRef.setCurrentKey(uniqueKey)
    }

    function nextCid(cidPath) {
      let nodeData = getCurrentNodeData()
      console.log(nodeData)
      let uniqueKey = ''
      let node = null
      if (nodeData) {
        node = getCurrentNode(nodeData.unique_key)
        loadChildTree(nodeData, node)

        const children = getCurrentNodeData().children
        children.forEach(item => {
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
          handleNodeClick(node.data)
        }
      } else {
        const children = state.treeRef.data
        children.forEach(item => {
          if (item.cid_path === cidPath) {
            uniqueKey = item.unique_key
          }
        })
        if (uniqueKey) {
          node = getCurrentNode(uniqueKey)
          setCurrentKey(uniqueKey)
          loadChildTree(node.data, node)
          state.treeRef.store.nodesMap[uniqueKey].expanded = true
          handleNodeClick(node.data)
        }
      }
    }
    return {
      ...toRefs(state),
      defaultProps,
      expandFunc,
      calculationMap,
      condition,
      authVisiableMap,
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
      nextCid
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  width: 100%;
  padding: 15px;
  background: white;
  margin-bottom: 20px;
  border: 0px solid transparent;
  border-radius: 4px;
  -webkit-box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  h6 {
    margin: 0;
    color: #337ab7;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    &:hover {
      text-decoration: underline;
    }
  }
  div p {
    display: flex;
    align-items: center;
  }

  p {
    margin-bottom: 0px;
    color: #333;
    font-weight: bold;
    font-size: 14px;
  }

  :deep(.el-select) {
    width: 100%;
  }
  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
  :deep(.el-radio) {
    color: #333;
    font-weight: bold;
    font-size: 14px;
    margin-right: 5px;
  }

  :deep(.el-tree-node__label) {
    color: #0d54ac;
  }

  :deep(.el-tree-node__expand-icon:before) {
    content: '+';
    font-size: 15px;
    font-style: normal;
    font-weight: bold;
    color: #0d54ac;
  }
  :deep(.expanded:before) {
    content: '-';
    font-size: 15px;
    font-style: normal;
    font-weight: bold;
    color: #0d54ac;
  }

  :deep(.el-tree-node__expand-icon.expanded) {
    transform: unset;
  }

  :deep(.el-tree-node__expand-icon) {
    svg {
      display: none;
    }
  }
  :deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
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
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  :deep(.tree) {
    // 26*5 = 130
    max-height: 130px;
    overflow: hidden;
    transition: height 1s;
  }

  .expand {
    color: #23527c;
    font-size: 12px;
    display: flex;
    align-items: center;
    img {
      width: 15px;
    }
    cursor: pointer;
    &:hover {
      text-decoration: underline;
    }
  }
}
.item {
  color: #0d54ac;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}
</style>
