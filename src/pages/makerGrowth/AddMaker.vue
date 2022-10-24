<template>
  <!-- 弹框部分 -->
  <NDialog
    :modelValue="modelValue"
    @update:modelValue="update($event)"
    width="50%"
    :show-close="false"
  >
    <template #title>
      <div>
        {{
          auth !== 'manager'
            ? $t('$addMakerDialogTitle', { num: makerLimit - makers.length })
            : $t('$addMakerDialogTitle2')
        }}
      </div>
    </template>

    <div class="b-flex b-justify-center b-align-center">
      <el-input
        v-model="keyword"
        class="searchInput"
        :placeholder="$t('$pleaseAddKeyword')"
      />
      <NormalBtn
        :label="$t('$search')"
        class="blueBtn q-ml-md"
        @click="searchMaker"
      ></NormalBtn>
    </div>
    <div class="tableWrap" v-loading="loading">
      <el-table :data="searchResult" height="300" border>
        <el-table-column prop="makernm" :label="t('$resultMakerName')" />
        <el-table-column :label="t('$choose')" width="80">
          <template #default="scoped">
            <input
              type="checkbox"
              @click="(e) => handlePickedMakerTemp(e, scoped.row)"
              :checked="!canPickItem(scoped.row.makercd)"
              :disabled="!canPickItem(scoped.row.makercd)"
              :key="scoped.row.makercd"
            />
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="b-flex b-justify-center b-align-center">
      <NormalBtn
        :label="$t('$add')"
        class="blueBtn q-mt-md"
        @click="handlePickedMakerTemp2PickedMaker"
      ></NormalBtn>
    </div>
    <div class="colorBlack">
      {{ $t('$hasNoticed') }}
    </div>
    <div>
      <template v-if="auth === 'manager'">
        <div v-for="item in oriMaker" :key="item" class="item">
          {{ item.label }}&nbsp;&nbsp;<q-icon
            name="fas fa-times"
            @click="deleteOriMaker(item)"
          ></q-icon>
        </div>
      </template>
      <template v-else>
        <div v-for="item in makers" :key="item" class="item itemUnClickable">
          {{ item.label }}
        </div>
      </template>
      <div v-for="item in pickedMaker" :key="item" class="item">
        {{ item.label }}&nbsp;&nbsp;<q-icon
          name="fas fa-times"
          @click="deletePickedMaker(item.makercd)"
        ></q-icon>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <div class="b-flex b-align-center notice" v-if="auth !== 'manager'">
          {{ $t('$addMakerNotice') }}
        </div>
        <q-space />

        <NormalBtn
          :label="$t('$confirm')"
          class="orangeBtn q-mr-md"
          @click="showConfirmDialog"
          :disable="(pickedMaker.length !== 0 && auth!=='manager')  || auth === 'manager' ? false : true"
        ></NormalBtn>
        <NormalBtn
          :label="$t('$cancel')"
          class="orangeBtn"
          @click="update(false)"
        ></NormalBtn>
      </div>
    </template>
  </NDialog>

  <NDialog v-model="dialogVisible" width="30%" :show-close="false" align-center>
    <template #title>
      <div class="dialogTitle">{{ $t('$notice1') }}</div>
    </template>
    <div class="dialogContent">
      <template v-if="pickedMaker2.length !== 0 && auth === 'manager'">
        <span v-for="item in pickedMaker2" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
      </template>

      <template v-else-if="pickedMaker.length !== 0 && auth !== 'manager'">
        <span v-for="item in pickedMaker" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
      </template>

      <template v-else>
        {{ '(' + $t('$empty') + ')' }}
      </template>
      {{ $t('$notice2') }}
      <template v-if="auth === 'manager' && delOriMaker2.length !== 0">
        <br />
        <span v-for="item in delOriMaker2" :key="item" class="wordKeep">
          {{ item.label }}&nbsp;&nbsp;&nbsp;
        </span>
        <br />
        {{ $t('$delete2') }}
      </template>
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md"
          @click="auth === 'manager' ? managerAddMaker() : addMaker()"
        ></NormalBtn>
        <NormalBtn
          :label="$t('$cancel2')"
          class="orangeBtn"
          @click="() => (dialogVisible = false)"
        ></NormalBtn>
      </div>
    </template>
  </NDialog>
</template>

<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import NormalBtn from 'src/components/NormalBtn'
import NDialog from 'src/components/NDialog'
import { saveNoticeMaker, getMaker } from 'src/api/makerGrowth.js'
import { ElMessage } from 'element-plus'
import { $t as t } from 'boot/i18n.js'
import { cloneDeep } from 'lodash'
export default defineComponent({
  name: 'Condition',
  components: {
    NormalBtn,
    NDialog
  },
  props: {
    modelValue: {},
    makers: {},
    market: {},
    auth: {},
    makerLimit: {}
  },
  emits: ['update:modelValue', 'updateMaker'],
  setup(props, { emit }) {
    const state = reactive({
      dialogVisible: false,
      pickedMaker: [],
      keyword: '',
      searchResult: [],
      pickedMakerTemp: [],
      loading: false,
      delOriMaker: [],
      oriMaker: cloneDeep(props.makers)
    })
    function showConfirmDialog() {
      state.dialogVisible = true
    }
    function update(e) {
      emit('update:modelValue', e)
    }

    function addMaker() {
      const midArr = state.pickedMaker.map((item) => item.makercd)
      if (midArr.length === 0) {
        state.dialogVisible = false
        return
      }
      saveNoticeMaker({
        mkcd: midArr
      }).then((res) => {
        if (res.data.code === 20000) {
          emit('updateMaker', geneUpdateMaker(props.makers, state.pickedMaker))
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

    function geneUpdateMaker(oriMakerArr, newMakerArr) {
      const formatArr = []
      newMakerArr.forEach((item) => {
        formatArr.push({
          label: item.label,
          value: item.makercd
        })
      })
      const result = cloneDeep(oriMakerArr)
      result.push(...formatArr)
      return result
    }

    function deletePickedMaker(makercd) {
      let index = -1
      state.pickedMaker.forEach((item, index2) => {
        if (item.makercd === makercd) {
          index = index2
        }
      })
      if (index >= 0) {
        state.pickedMaker.splice(index, 1)
      }
    }

    function handlePickedMakerTemp(e, item) {
      if (e.target.checked) {
        state.pickedMakerTemp.push({
          label: item.makernm,
          makercd: item.makercd
        })
      } else {
        let index = -1
        state.pickedMakerTemp.forEach((item2, index2) => {
          if (item2.makercd === item.makercd) {
            index = index2
          }
        })
        if (index >= 0) {
          state.pickedMakerTemp.splice(index, 1)
        }
      }
    }

    function handlePickedMakerTemp2PickedMaker() {
      if (validateMaxMaker()) {
        state.pickedMaker.push(...state.pickedMakerTemp)
        state.pickedMakerTemp = []
      }
    }

    function validateMaxMaker() {
      if (
        props.makers.length + state.pickedMaker.length + state.pickedMakerTemp.length >
          props.makerLimit &&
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

    function canPickItem(makercd) {
      let flag = true
      if (props.auth !== 'manager') {
        for (let i = 0; i < props.makers.length; i++) {
          if (props.makers[i].value === makercd) {
            flag = false
            break
          }
        }
      } else {
        for (let i = 0; i < state.oriMaker.length; i++) {
          if (state.oriMaker[i].value === makercd) {
            flag = false
            break
          }
        }
      }
      if (flag) {
        for (let i = 0; i < state.pickedMaker.length; i++) {
          if (state.pickedMaker[i].makercd === makercd) {
            flag = false
            break
          }
        }
      }
      return flag
    }

    function searchMaker() {
      state.loading = true
      getMaker({ maker_name: state.keyword, market: props.market }).then((res) => {
        state.loading = false
        if (res.data.code === 20000) {
          state.searchResult = res.data.data
        }
      })
    }

    function deleteOriMaker(item) {
      let index = -1
      state.oriMaker.forEach((item2, index2) => {
        if (item2.value === item.value) {
          index = index2
        }
      })
      if (index >= 0) {
        state.oriMaker.splice(index, 1)
      }
      state.delOriMaker.push(item)
    }

    function managerAddMaker() {
      const midArr = state.pickedMaker.map((item) => item.makercd)
      const dmidArr = state.delOriMaker.map((item) => item.value)
      if (midArr.length === 0 && dmidArr.length === 0) {
        state.dialogVisible = false
        return
      }
      saveNoticeMaker({
        mkcd: midArr,
        dlmkcd: dmidArr
      }).then((res) => {
        if (res.data.code === 20000) {
          emit('updateMaker', geneUpdateMaker(state.oriMaker, state.pickedMaker))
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

    const pickedMaker2 = computed(() => {
      const result = []
      state.oriMaker.forEach((item) => {
        const obj = {
          makercd: item.value,
          label: item.label
        }
        result.push(obj)
      })
      result.push(...state.pickedMaker)
      return result
    })

    const delOriMaker2 = computed(() => {
      const result = []
      state.delOriMaker.forEach((item) => {
        let index = -1
        pickedMaker2.value.forEach((item2, index2) => {
          if (item2.makercd === item.value) {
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
      addMaker,
      deletePickedMaker,
      handlePickedMakerTemp,
      handlePickedMakerTemp2PickedMaker,
      canPickItem,
      searchMaker,
      t,
      deleteOriMaker,
      managerAddMaker,
      pickedMaker2,
      delOriMaker2
    }
  }
})
</script>
<style lang="scss" scoped>
.orangeBtn {
  background: #ff9100;
  color: #041200;
}

.dialogTitle {
  width: 100%;
  text-align: center;
}
.dialogContent {
  text-align: center;
  color: black;
}
.wordKeep {
  word-break: keep-all;
}
.dialog-footer {
  width: 100%;
  display: flex;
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
  display: inline-block;
  padding: 0px 11px;
  margin: 2px;
  border: 1px solid #cccccc;
  border-radius: 16px;
  color: black;
  :deep(.q-icon) {
    cursor: pointer;
  }
}

.itemUnClickable {
  background: #dddddd;
  color: #777777;
}

.tableWrap {
  box-shadow: inset 3px 3px #898989;
  padding-top: 3px;
  padding-left: 3px;
  margin-top: 10px;
  border: 1px solid #cccccc;
}
.searchInput {
  max-width: 43% !important;
}
</style>
