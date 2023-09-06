<template>
  <!-- 弹框部分 -->
  <el-dialog-v2
    :modelValue="modelValue"
    @update:modelValue="update($event)"
    width="50%"
    :show-close="true"
    modal-class="nint-dialog"
    @keyup.enter="showConfirmDialog"
  >
    <template #header>
      <div>
        {{
          auth !== 'manager'
            ? tab === 'maker'
              ? $t('$addMakerDialogTitle', { num: limit - noticeList.length })
              : $t('$addShopDialogTitle', { num: limit - noticeList.length })
            : tab === 'maker'
            ? $t('$addMakerDialogTitle2')
            : $t('$addShopDialogTitle2')
        }}
      </div>
    </template>

    <div class="b-flex b-justify-center b-align-center">
      <el-select v-model="shopMarket" v-if="tab !== 'maker'">
        <el-option
          v-for="item in marketOption"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-input
        v-model="keyword"
        class="searchInput"
        :placeholder="$t('$pleaseAddKeyword')"
      />
      <NormalBtn
        :label="$t('$search')"
        class="blueBtn q-ml-md"
        @click="search"
      ></NormalBtn>
    </div>
    <div class="tableWrap" v-loading2="loading">
      <el-table :data="searchResult" height="300" border ref="tableRef">
        <el-table-column
          prop="name"
          :label="
            tab === 'maker' ? t('$resultMakerName') : t('$resultShopName')
          "
        />
        <el-table-column :label="t('$choose')" width="80">
          <template #default="scoped">
            <input
              type="checkbox"
              @click="(e) => handlePickedTemp(e, scoped.row)"
              :checked="!canPickItem(scoped.row.id)"
              :disabled="!canPickItem(scoped.row.id)"
              :key="scoped.row"
            />
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="b-flex b-justify-center b-align-center">
      <NormalBtn
        :label="$t('$add')"
        class="blueBtn q-mt-md"
        @click="handlePickedTemp2Picked"
      ></NormalBtn>
    </div>
    <div class="colorBlack">
      {{ $t('$hasNoticed') }}
    </div>
    <div>
      <template v-if="auth === 'manager'">
        <div v-for="item in oriNotice" :key="item" class="item">
          {{ item.label }}&nbsp;&nbsp;
          <q-icon name="fas fa-times" @click="deleteOriNotice(item)"></q-icon>
        </div>
      </template>
      <template v-else>
        <div
          v-for="item in noticeList"
          :key="item"
          class="item itemUnClickable"
        >
          {{ item.label }}
        </div>
      </template>
      <div v-for="item in picked" :key="item" class="item">
        {{ item.label }}&nbsp;&nbsp;
        <q-icon name="fas fa-times" @click="deletePicked(item.id)"></q-icon>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <div class="b-flex b-align-center notice" v-if="auth !== 'manager'">
          {{ tab === 'maker' ? $t('$addMakerNotice') : $t('$addShopNotice') }}
        </div>
        <q-space />
        <el-button @click="update(false)">
          {{ $t('$cancel') }}
        </el-button>
        <el-button
          @click="showConfirmDialog"
          :disable="
            (picked.length !== 0 && auth !== 'manager') || auth === 'manager'
              ? false
              : true
          "
          class="active"
        >
          {{ $t('$confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog-v2>

  <el-dialog-v2
    v-model="dialogVisible"
    width="30%"
    :show-close="true"
    modal-class="nint-dialog"
    @keyup.enter="auth === 'manager' ? managerAddNotice() : addNotice()"
  >
    <template #header>
      <div class="dialogTitle">{{ $t('$notice1') }}</div>
    </template>
    <div class="dialogContent">
      <template v-if="picked2.length !== 0 && auth === 'manager'">
        <span v-for="item in picked2" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
      </template>

      <template v-else-if="picked.length !== 0 && auth !== 'manager'">
        <span v-for="item in picked" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
      </template>

      <template v-else>
        {{ '(' + $t('$empty') + ')' }}
      </template>
      {{ tab === 'maker' ? $t('$notice2') : $t('$notice4') }}
      <template v-if="auth === 'manager' && delOriNotice2.length !== 0">
        <br />
        <span v-for="item in delOriNotice2" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
        {{ $t('$delete2') }}
      </template>
    </div>
    <template #footer>
      <div class="b-justify-center">
        <el-button class="" @click="() => (dialogVisible = false)">
          {{ $t('$cancel') }}
        </el-button>
        <el-button
          @click="auth === 'manager' ? managerAddNotice() : addNotice()"
          class="active"
        >
          {{ $t('$confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog-v2>
</template>

<script>
import { defineComponent, reactive, toRefs, computed, watch } from 'vue'

import { $t as t } from 'boot/i18n.js'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import { saveNoticeMaker, getMaker } from 'src/api/makerGrowth.js'
import { saveNoticeShop, getShop } from 'src/api/shopGrowth.js'

import NormalBtn from 'src/components/NormalBtn'
export default defineComponent({
  name: 'Condition',
  components: {
    NormalBtn
  },
  props: {
    modelValue: {},
    noticeList: {},
    market: {},
    auth: {},
    limit: {},
    tab: {}
  },
  emits: ['update:modelValue', 'updateNotice'],
  setup(props, { emit }) {
    const getSearch = computed(() =>
      props.tab === 'maker' ? getMaker : getShop
    )
    const saveNotice = computed(() =>
      props.tab === 'maker' ? saveNoticeMaker : saveNoticeShop
    )
    const state = reactive({
      dialogVisible: false,
      tableRef: null,
      picked: [],
      keyword: '',
      searchResult: [],
      pickedTemp: [],
      loading: false,
      delOriNotice: [],
      oriNotice: cloneDeep(props.noticeList),
      shopMarket: 'rakuten',
      marketOption: [
        {
          label: 'Rakuten',
          value: 'rakuten'
        },
        {
          label: 'Yahoo',
          value: 'yahoo'
        },
        {
          label: 'Amazon',
          value: 'amazon'
        }
      ]
    })

    watch(
      () => props.modelValue,
      () => {
        state.oriNotice = cloneDeep(props.noticeList)
      }
    )

    function showConfirmDialog() {
      state.dialogVisible = true
    }
    function update(e) {
      emit('update:modelValue', e)
    }

    function addNotice() {
      const midArr = state.picked.map((item) => item.id)
      if (midArr.length === 0) {
        state.dialogVisible = false
        return
      }
      saveNotice
        .value({
          id: midArr
        })
        .then((res) => {
          if (res.data.code === 20000) {
            emit(
              'updateNotice',
              geneUpdateNoticeList(props.noticeList, state.picked)
            )
            state.dialogVisible = false
            update(false)
          } else {
            ElMessage({
              message: res.data.message,
              type: 'error'
            })
          }
        })
    }

    function geneUpdateNoticeList(oriArr, newArr) {
      const formatArr = []
      newArr.forEach((item) => {
        formatArr.push({
          label: item.label,
          value: item.id
        })
      })
      const result = cloneDeep(oriArr)
      result.push(...formatArr)
      return result
    }

    function deletePicked(id) {
      let index = -1
      state.picked.forEach((item, index2) => {
        if (item.id === id) {
          index = index2
        }
      })
      if (index >= 0) {
        state.picked.splice(index, 1)
      }
    }

    function handlePickedTemp(e, item) {
      if (e.target.checked) {
        state.pickedTemp.push({
          label: item.name,
          id: item.id
        })
      } else {
        let index = -1
        state.pickedTemp.forEach((item2, index2) => {
          if (item2.id === item.id) {
            index = index2
          }
        })
        if (index >= 0) {
          state.pickedTemp.splice(index, 1)
        }
      }
    }

    function handlePickedTemp2Picked() {
      if (validateMax()) {
        state.picked.push(...state.pickedTemp)
        state.pickedTemp = []
      }
    }

    function validateMax() {
      if (
        props.noticeList.length +
          state.picked.length +
          state.pickedTemp.length >
          props.limit &&
        props.auth !== 'manager'
      ) {
        ElMessage({
          message: t('$nomoreAdd'),
          type: 'error'
        })
        return false
      } else {
        return true
      }
    }

    function canPickItem(id) {
      let flag = true
      if (props.auth !== 'manager') {
        for (let i = 0; i < props.noticeList.length; i++) {
          if (props.noticeList[i].value === id) {
            flag = false
            break
          }
        }
      } else {
        for (let i = 0; i < state.oriNotice.length; i++) {
          if (state.oriNotice[i].value === id) {
            flag = false
            break
          }
        }
      }
      if (flag) {
        for (let i = 0; i < state.picked.length; i++) {
          if (state.picked[i].id === id) {
            flag = false
            break
          }
        }
      }
      return flag
    }

    function search() {
      if (state.keyword.trim() === '') {
        return
      }

      state.loading = true

      let market = ''
      if (props.tab === 'maker') {
        market = props.market
      } else {
        market = state.shopMarket
      }
      state.pickedTemp = []
      getSearch
        .value({ name: state.keyword, market })
        .then((res) => {
          if (res.data.code === 20000) {
            state.searchResult = res.data.data
            if (props.tab !== 'maker') {
              state.searchResult.forEach((item) => {
                item.id = item.platform_shop_code
                item.name = item.shop_title
              })
            }
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function deleteOriNotice(item) {
      let index = -1
      state.oriNotice.forEach((item2, index2) => {
        if (item2.value === item.value) {
          index = index2
        }
      })
      if (index >= 0) {
        state.oriNotice.splice(index, 1)
      }
      state.delOriNotice.push(item)
    }

    function managerAddNotice() {
      const midArr = state.picked.map((item) => item.id)
      const dmidArr = state.delOriNotice.map((item) => item.value)
      if (midArr.length === 0 && dmidArr.length === 0) {
        state.dialogVisible = false
        return
      }
      saveNotice
        .value({
          id: midArr,
          dl_id: dmidArr
        })
        .then((res) => {
          if (res.data.code === 20000) {
            emit(
              'updateNotice',
              geneUpdateNoticeList(state.oriNotice, state.picked)
            )
            state.dialogVisible = false
            update(false)
          } else {
            ElMessage({
              message: res.data.message,
              type: 'error'
            })
          }
        })
    }

    const picked2 = computed(() => {
      const result = []
      state.oriNotice.forEach((item) => {
        const obj = {
          id: item.value,
          label: item.label
        }
        result.push(obj)
      })
      result.push(...state.picked)
      return result
    })

    const delOriNotice2 = computed(() => {
      const result = []
      state.delOriNotice.forEach((item) => {
        let index = -1
        picked2.value.forEach((item2, index2) => {
          if (item2.id === item.value) {
            index = index2
          }
        })
        if (index === -1) {
          result.push(item)
        }
      })
      return result
    })

    return {
      ...toRefs(state),
      showConfirmDialog,
      update,
      addNotice,
      deletePicked,
      handlePickedTemp,
      handlePickedTemp2Picked,
      canPickItem,
      search,
      t,
      deleteOriNotice,
      managerAddNotice,
      picked2,
      delOriNotice2
    }
  }
})
</script>
<style lang="scss" scoped>
.orangeBtn {
  background: #ff9100;
  color: #041200;
}

.wordKeep {
  word-break: keep-all;
}

.notice {
  color: red;
}

.blueBtn {
  background: #5bc0dd;
  color: white;
}

.colorBlack {
  color: black;
}

.item {
  border: 1px solid #ccc;
  border-radius: 16px;
  color: black;
  display: inline-block;
  margin: 2px;
  padding: 0 11px;

  :deep(.q-icon) {
    cursor: pointer;
  }
}

.itemUnClickable {
  background: #ddd;
  color: #777;
}

.tableWrap {
  border: 1px solid #ccc;
  box-shadow: inset 3px 3px #898989;
  margin-top: 10px;
  padding-left: 3px;
  padding-top: 3px;
}

.searchInput {
  max-width: 43% !important;
}
</style>
