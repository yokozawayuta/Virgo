<template>
  <div class="condition">
    <div>
      <p><q-icon name="fas fa-th"></q-icon>ジャンル</p>

      <h6>全てのジャンル</h6>
      <NInputWithBtn buttonLabel="検索" class="btnInput"></NInputWithBtn>
      <el-tree
        id="tree"
        :class="['tree']"
        :data="data"
        :props="defaultProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        accordion
      />
      <div @click="expandFunc" class="expand">
        <template v-if="!expand">
          展開する <img src="../../../assets/img/down-circle.png" />
        </template>
        <template v-else>
          折り畳み <img src="../../../assets/img/up-circle.png" />
        </template>
      </div>
    </div>

    <div>
      <p><q-icon name="fas fa-calendar-alt"></q-icon>期間選択</p>
      <el-select v-model="value">
        <el-option
          v-for="item in shopOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <p>~</p>
      <el-select v-model="value">
        <el-option
          v-for="item in shopOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>

    <div v-if="authVisiableMap.get('maker').value">
      <p>メーカー</p>
      <el-select
        v-model="condition.maker"
        filterable
        remote
        :remote-method="remoteMaker"
        :loading="makerLoading"
      >
        <el-option
          v-for="item in makerOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>

    <div v-if="authVisiableMap.get('shop').value">
      <p>ショップ</p>
      <el-select
        @change="updateShopValue"
        filterable
        remote
        :remote-method="remoteShop"
        :loading="shopLoading"
      >
        <el-option
          v-for="item in shopOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>

    <div>
      <p>価格</p>
      <el-input v-model="price_start"></el-input>
      <p>-</p>
      <el-input v-model="price_end"></el-input>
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
      <!-- <el-radio-group v-model="condition.calculation">
        <el-radio
          :label="item.value"
          v-for="item in calculationMap.get(market).list"
          :key="item.value"
          >{{ item.label }}</el-radio
        >
      </el-radio-group> -->
      <p>{{ calculationMap.get(market).tooltip }}</p>
    </div>
  </div>
</template>
<script>
import Tooltip from 'src/components/Tooltip'
import NInputWithBtn from 'src/components/NInputWithBtn'

import { toRefs, reactive, computed, onMounted } from 'vue'
import { searchShop, searchMaker } from 'src/api/stat.js'
export default {
  name: 'LeftCondition',
  components: {
    Tooltip,
    NInputWithBtn
  },

  props: {
    type: {
      // stat statSimple ent
    },
    market: {
      default: 'amazon'
      // rakuten yahoo amazon amazontree
    },

    modelValue: {}
  },

  setup(props, { emit }) {
    const state = reactive({
      shopLoading: false,
      shopOptions: [],
      markerLoading: false,
      makerOptions: [],
      expand: false
    })
    function remoteMethod(query) {
      console.log(1231)
      if (query) {
        state.shopLoading = true
        setTimeout(() => {
          state.shopLoading = false
          state.ShopOptions = [1, 2, 3]
        }, 200)
      }
    }

    const data = [
      {
        label: 'Level one 1',
        children: [
          {
            label: 'Level two 1-1',
            children: [
              {
                label: 'Level three 1-1-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 2',
        children: [
          {
            label: 'Level two 2-1',
            children: [
              {
                label: 'Level three 2-1-1'
              }
            ]
          },
          {
            label: 'Level two 2-2',
            children: [
              {
                label: 'Level three 2-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 3',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 4',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 5',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 6',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 7',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 8',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      },
      {
        label: 'Level one 9',
        children: [
          {
            label: 'Level two 3-1',
            children: [
              {
                label: 'Level three 3-1-1'
              }
            ]
          },
          {
            label: 'Level two 3-2',
            children: [
              {
                label: 'Level three 3-2-1'
              }
            ]
          }
        ]
      }
    ]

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
        console.log(newVal)
        emit('update:modelValue', newVal)
      }
    })

    function initCondition() {
      if (authVisiableMap.get('gender')) {
        condition.value.gender = 0
      }
      if (authVisiableMap.get('age')) {
        condition.value.age = 0
      }
    }

    function initOption() {
      state.shopOptions = []
      state.makerOptions = []
    }

    const authVisiableMap = new Map([
      ['calculation', computed(() => ['rakuten', 'amazon'].includes(props.market))],
      ['gender', computed(() => ['rakuten'].includes(props.market))],
      ['age', computed(() => ['rakuten'].includes(props.market))],
      ['maker', true],
      ['shop', true]
    ])

    const calculationMap = new Map([
      [
        'amazon',
        {
          list: [
            { label: '旧', value: 0 },
            { label: 'ver2017', value: 1 },
            { label: '正式版', value: 2 }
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
      condition.value.shop_title = val.shop_title
      condition.value.unique_shop_code = val.unique_shop_code
    }

    function remoteShop(value) {
      if (value.length < 2) {
        return
      }
      state.shopLoading = true
      const params = {
        keyword: value.trim()
      }
      searchShop(params).then((res) => {
        if (res.data.code === 20000) {
          const list = res.data.data.list
          list.forEach((item) => {
            state.shopOptions.push({
              label: item.shop_title,
              value: item
            })
          })
        }
      }).finally(
        () => {
          state.shopLoading = false
        }
      )
    }

    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }
      state.makerLoading = true
      const params = {
        keyword: value.trim()
      }
      searchMaker(params).then((res) => {
        if (res.data.code === 20000) {
          const list = res.data.data.list
          list.forEach((item) => {
            state.makerOptions.push({
              label: item,
              value: item
            })
          })
        }
      }).finally(
        () => {
          state.makerLoading = false
        }
      )
    }

    onMounted(() => {
      initCondition()
      initOption()
    })
    return {
      ...toRefs(state),
      remoteMethod,
      data,
      defaultProps,
      expandFunc,
      calculationMap,
      condition,
      authVisiableMap,
      updateShopValue,
      remoteShop,
      remoteMaker
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  width:100%;
  padding: 15px;
  background: white;
  h6 {
    margin: 0;
    color: #337ab7;
    font-size: 15px;
    font-weight: 700;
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
  }
}
</style>
