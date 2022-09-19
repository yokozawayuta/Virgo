<template>
  <!-- 弹框部分 -->
  <NDialog
    :modelValue="modelValue"
    @update:modelValue="update($event)"
    width="50%"
    :show-close="false"
  >
    <template #title>
      <div>{{ $t('$addMakerDialogTitle', { num: 5 - makers.length }) }}</div>
    </template>

    <div class="b-flex b-justify-center b-align-center">
      <el-input v-model="keyword" class="searchInput" />
      <NormalBtn
        :label="$t('$search')"
        class="blueBtn q-ml-md"
        @click="searchMaker"
      ></NormalBtn>
    </div>
    <div class="tableWrap">
      <el-table :data="searchResult" height="300" border>
        <el-table-column prop="mname" :label="$t('$resultMakerName')" />
        <el-table-column :label="$t('$choose')" width="80">
          <template #default="scoped">
            <input
              type="checkbox"
              @change="(e) => handlePickedMakerTemp(e, scoped.row)"
              :checked="!canPickItem(scoped.row.mkcd)"
              :disabled="!canPickItem(scoped.row.mkcd)"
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
      <div v-for="item in makers" :key="item" class="item itemUnClickable">
        {{ item.label }}
      </div>
      <div v-for="item in pickedMaker" :key="item" class="item">
        {{ item.label }}&nbsp;&nbsp;<q-icon
          name="fas fa-times"
          @click="deletePickedMaker(item.mkcd)"
        ></q-icon>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <div class="b-flex b-align-center notice">{{ $t('$addMakerNotice') }}</div>
        <q-space />

        <NormalBtn
          :label="$t('$confirm')"
          class="orangeBtn q-mr-md"
          @click="showConfirmDialog"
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
      <span v-for="item in pickedMaker" :key="item" class="wordKeep">
        {{ item.label }}&nbsp;&nbsp;&nbsp;
      </span>
      <br />
      {{ $t('$notice2') }}
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md"
          @click="addMaker"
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
import { defineComponent, reactive, toRefs } from 'vue'
import NormalBtn from 'src/components/NormalBtn'
import NDialog from 'src/components/NDialog'
import { saveNoticeMaker, getMaker } from 'src/api/makerGrownth.js'

export default defineComponent({
  name: 'Condition',
  components: {
    NormalBtn,
    NDialog
  },
  props: {
    modelValue: {},
    makers: {},
    market: {}
  },
  emits: ['update:modelValue', 'updateMaker'],
  setup(props, { emit }) {
    const state = reactive({
      dialogVisible: false,
      pickedMaker: [
        { label: '任天堂 / Nintendo1', mkcd: 12341 },
        { label: '任天堂 / Nintendo2', mkcd: 12342 },
        { label: '任天堂 / Nintendo3', mkcd: 12343 },
        { label: '任天堂 / Nintendo4', mkcd: 12344 }
      ],
      keyword: '',
      searchResult: [
        { mname: '任天堂 / Nintendo1', mkcd: 12341 },
        { mname: '任天堂 / Nintendo2', mkcd: 12342 },
        { mname: '任天堂 / Nintendo3', mkcd: 12343 },
        { mname: '任天堂 / Nintendo4', mkcd: 12344 },
        { mname: '任天堂 / Nintendo5', mkcd: 12345 },
        { mname: '任天堂 / Nintendo6', mkcd: 12346 },
        { mname: '任天堂 / Nintendo8', mkcd: 12348 },
        { mname: '任天堂 / Nintendo9', mkcd: 12349 },
        { mname: '任天堂 / Nintendo10', mkcd: 123410 },
        { mname: '任天堂 / Nintendo11', mkcd: 123411 },
        { mname: '任天堂 / Nintendo12', mkcd: 123412 }
      ],
      pickedMakerTemp: []
    })
    function showConfirmDialog() {
      state.dialogVisible = true
    }
    function update(e) {
      emit('update:modelValue', e)
    }

    function addMaker() {
      const midArr = state.pickedMaker.forEach((item) => item.mkcd)
      saveNoticeMaker({
        mkcd: midArr
      }).then((res) => {
        if (res.data.code === 20000) {
          emit('updateMaker', state.pickedMaker)
          state.dialogVisible = false
          update(false)
        }
      })
    }

    function deletePickedMaker(mkcd) {
      let index = -1
      state.pickedMaker.forEach((item, index2) => {
        if (item.mkcd === mkcd) {
          index = index2
        }
      })
      if (index >= 0) {
        state.pickedMaker.splice(index, 1)
      }
    }

    function handlePickedMakerTemp(e, item) {
      if (e) {
        state.pickedMakerTemp.push({
          label: item.mname,
          mkcd: item.mkcd
        })
      } else {
        let index = -1
        state.pickedMakerTemp.forEach((item2, index2) => {
          if (item2.mkcd === item.mkcd) {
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
        5
      ) {
        return false
      } else {
        return true
      }
    }

    function canPickItem(mkcd) {
      let flag = true
      for (let i = 0; i < props.makers.length; i++) {
        if (props.makers[i].mkcd === mkcd) {
          flag = false
          break
        }
      }
      if (flag) {
        for (let i = 0; i < state.pickedMaker.length; i++) {
          if (state.pickedMaker[i].mkcd === mkcd) {
            flag = false
            break
          }
        }
      }
      return flag
    }

    function searchMaker() {
      getMaker({ maker_name: state.keyword, market: props.market }).then((res) => {
        if (res.data.code === 20000) {
          state.searchResult = res.data.data
        }
      })
    }
    return {
      ...toRefs(state),
      showConfirmDialog,
      update,
      addMaker,
      deletePickedMaker,
      handlePickedMakerTemp,
      handlePickedMakerTemp2PickedMaker,
      canPickItem,
      searchMaker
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
