<template>
  <div class="condition">
    <div>
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
        <q-space />
      </p>

      <h6 @click="clickAll">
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
          <img src="~assets/img/down-circle.png" />
        </template>
        <template v-else>
          {{ $t('$condition8') }}
          <img src="~assets/img/up-circle.png" />
        </template>
      </div>
    </div>
  </div>
</template>
<script>
import { toRefs, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useStore } from 'vuex'

import {
  getChildrenList,
  searchCategory as searchCategoryApi,
  getAllList
} from '@/api/genre.js'
import { $t } from '@/boot/i18n'
import NInputWithBtn from '@/components/NInputWithBtn'

export default {
  name: 'Category',
  components: {
    NInputWithBtn
  },

  props: {
    type: {
      // pro ent
    },
    market: {
      // rakuten yahoo amazontree
    },

    modelValue: {}
  },

  emits: ['search', 'changeBreadcrumb', 'loadFinish'],
  setup(props, { emit }) {
    const state = reactive({
      treeLoading: false,
      treeOption: [],
      expand: true,
      isTreeByName: false,
      categoryName: '',
      expandKeysArr: [],
      treeRef: null,
      InputBtnRef: null,
      conditionFinish: false,
      parentArr: [],
      filterTreeLabel: false
    })

    const customNodeClass = (data, node) => {
      if (
        data?.label?.includes($t('$condition26')) ||
        data?.label?.includes($t('$condition27'))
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

    function geneTreeLabel(label, status) {
      if (status?.type === 0) {
        return label
      } else if (status?.type === 1) {
        // state.time  = '2014-09-01'
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (status?.type === 2) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition27') + ')'
      }
    }

    async function initTreeAndDate() {
      setCurrentKey(null)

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
          data.forEach((item) => {
            item.label = geneTreeLabel(item.title, item.status)
            item.isLeaf = !(item.is_parent * 1)
          })
          state.treeOption = data
        }
      } catch (e) {
      } finally {
        state.treeLoading = false
      }
    }

    async function initOption() {
      // 缺算法
      await initTreeAndDate()
    }

    function getAmazontreeOption() {
      condition.value.market = props.market
    }
    getAmazontreeOption()

    async function searchCategory(val) {
      if (!val.trim()) {
        await initTreeAndDate()
        state.parentArr = []
        state.parentArr.unshift({
          title: $t('$condition5'),
          cid_path: '',
          unique_key: null
        })
        emit('search', state.parentArr)
        return
      }

      const params = {
        market: transformMarket(condition.value.market),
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
        market: transformMarket(condition.value.market),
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
                if (item.cid_path !== 'undefinedself@') {
                  state.treeRef.append(item, node)
                }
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

    function handleNodeClick(node, e) {
      state.parentArr = []
      getAllParent(e)
      condition.value.cid_path = node.cid_path
      state.parentArr.unshift({
        title: $t('$condition5'),
        cid_path: '',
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

    async function initTreeByCid(cidPath) {
      const params = {
        market: transformMarket(condition.value.market),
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
                  cid_path: '',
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

        state.InputBtnRef.clear()
      } catch (e) {
      } finally {
        state.treeLoading = false
      }
    }

    onMounted(async () => {
      if (condition.value.cid_path) {
        setTreeHeightAuto()
        await initTreeByCid(condition.value.cid_path)
      } else {
        await initOption()
        state.parentArr.unshift({
          title: $t('$condition5'),
          cid_path: '',
          unique_key: null
        })
        setTreeHeightAuto()
      }

      emit('search', state.parentArr)
    })

    const langStore = useStore()

    watch(
      [
        () => props.type,
        () => props.market,
        () => langStore.state.lang.language
      ],
      async () => {
        state.parentArr = []
        await initOption()
        state.parentArr.unshift({
          title: $t('$condition5'),
          cid_path: '',
          unique_key: null
        })

        emit('search', state.parentArr)
        console.log('watch')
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
      await initTreeAndDate()
      state.parentArr = []
      state.parentArr.unshift({
        title: $t('$condition5'),
        cid_path: '',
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

    function transformMarket(value) {
      if (value === 'amazon') {
        return 'amazontree'
      } else {
        return value
      }
    }

    function reset() {
      setCurrentKey(null)
      Object.keys(state.treeRef.store.nodesMap).forEach((key) => {
        state.treeRef.store.nodesMap[key].expanded = false
      })
    }
    return {
      ...toRefs(state),
      defaultProps,
      expandFunc,
      condition,
      initTreeAndDate,
      searchCategory,
      loadChildTree,
      handleNodeClick,
      getCurrentNode,
      getCurrentNodeData,
      nextCid,
      setCurrentKey,
      clickAll,
      setTreeHeightAuto,
      customNodeClass,
      expandAndNodeClick,
      initTreeByCid,
      initOption,
      reset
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

  :deep(.el-input__wrapper) {
    border-radius: 4px;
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

:deep(.needHidden .is-hidden) {
  display: none;
}
</style>
