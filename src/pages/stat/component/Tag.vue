<template>
  <div class="tags">
    <div class="titleContainer">
      <p class="title">
        <q-icon name="fas fa-caret-down"></q-icon>
        {{ $t('$condition1') }}
      </p>
      <button
        class="resetTagButton"
        @click="emitResetTags()"
      >
        {{ $t('$condition38') }}
      </button>
    </div>

    <div
      v-for="tagGroup in filterTop5Tags"
      :key="tagGroup.tg_id"
      class="tagGroup"
    >
      <div class="groupTitleContainer">
        <q-icon name="fas fa-caret-right"></q-icon>
        <p
          class="groupTitle"
          @click="
            emitTag({
              type: 'tag_group_id',
              value: tagGroup.tg_id,
              tgId: tagGroup.tg_id,
              tgLabel: tagGroup.tg_title
            })
          "
        >
          {{ tagGroup.tg_title }}
        </p>
      </div>

      <div v-for="i in 5" :key="i" class="list">
        <div
          v-if="tagGroup.tags[i - 1]"
          @click="
            emitTag({
              type: 'tag_id',
              value: tagGroup.tags[i - 1]?.id,
              tId: tagGroup.tags[i - 1]?.id,
              tgId: tagGroup.tg_id,
              tgLabel: tagGroup.tg_title,
              tLabel: tagGroup.tags[i - 1].title
            })
          "
        >
          <q-icon name="fas fa-caret-right"></q-icon>
          {{ tagGroup.tags[i - 1].title }}
        </div>
      </div>
      <div
        class="showAll"
        @click="showDialog(tagGroup.tg_id, tagGroup.tg_title)"
      >
        {{ $t('$condition2') }}
        <q-icon name="fas fa-caret-square-right"></q-icon>
      </div>
    </div>
    <div @click="expandFunc" class="expand">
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
  <el-dialog
    v-model="dialogVisible"
    width="688px"
    align-center
    @close="closeDialog"
    modal-class="nint-dialog"
  >
    <template #header>
      <div class="dialogTitle">{{ tagGroupTitle }}</div>
    </template>
    <div class="dialogContent">
      <el-input style="" v-model="detailInput"></el-input>
      <q-icon name="fas fa-search" style="" @click="search"></q-icon>
    </div>
    <div class="detailList">
      <div
        class="item"
        v-for="item in detailTag"
        :key="item.id"
        @click="selectTag(item.id, item.title)"
      >
        <q-icon name="fas fa-caret-right"></q-icon>
        {{ item.title }}
      </div>
    </div>
  </el-dialog>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

export default {
  name: 'Tag',
  components: {},
  props: {
    tags: {
      default() {
        return []
      }
    }
  },
  emits: ['emitTag', 'resetTags'],
  setup(props, { emit }) {
    const state = reactive({
      dialogVisible: false,
      checkedGroup: undefined,
      detailInput: '',
      searchDetailInput: '',
      tagGroupTitle: '',
      expand: false
    })

    function search() {
      state.searchDetailInput = state.detailInput
    }

    const detailTag = computed(() => {
      const arr = props.tags.filter((item) => item.tg_id === state.checkedGroup)
      let result = []
      if (arr.length > 0) {
        result = arr[0].tags.filter((item) => {
          if (state.searchDetailInput === '') {
            return true
          } else {
            if (item.title.includes(state.searchDetailInput.trim())) {
              return true
            } else {
              return false
            }
          }
        })
      }

      return result
    })

    function showDialog(groupId, groupTitle) {
      state.checkedGroup = groupId
      state.tagGroupTitle = groupTitle
      state.dialogVisible = true
    }
    function closeDialog() {
      state.checkedGroup = undefined
      state.detailInput = ''
      state.searchDetailInput = ''
      state.dialogVisible = false
    }

    function emitResetTags() {
      emit('resetTags')
    }

    function emitTag(params) {
      emit('getTags', params)
    }

    function selectTag(id, title) {
      const arr = props.tags.filter((item) => item.tg_id === state.checkedGroup)
      closeDialog()
      emitTag({
        type: 'tag_id',
        value: id,
        tId: id,
        tLabel: title,
        tgLabel: arr?.[0]?.tg_title,
        tgId: arr?.[0]?.tg_id
      })
    }

    const filterTop5Tags = computed(() => {
      if (!state.expand) {
        return props.tags.slice(0, 5)
      } else {
        return props.tags
      }
    })
    function expandFunc() {
      state.expand = !state.expand
    }
    function expandTag(tagInfo) {
      const tgId = tagInfo.tgId
      const top5 = props.tags.slice(0, 5)
      if (!top5.map((item) => item.tg_id).includes(tgId)) {
        state.expand = true
      }
    }

    return {
      ...toRefs(state),
      detailTag,
      search,
      closeDialog,
      emitTag,
      emitResetTags,
      showDialog,
      selectTag,
      filterTop5Tags,
      expandFunc,
      expandTag
    }
  }
}
</script>
<style lang="scss" scoped>
.tags {
  background: white;
  border: 0 solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin-bottom: 20px;
  padding: 15px;
}

p {
  margin-bottom: 0;
}

.titleContainer {
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  margin-bottom: 8px;
}

.title {
  color: #333;
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 8px;
  padding-bottom: 4px;
  padding-top: 4px;
}

.resetTagButton {
  height: 32px;
  padding: 0 8px;
  border-radius: 4px;
  border: 1px solid #888;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
}

.tagGroup {
  border-top: 2px solid #eee;
  padding: 5px;
}

.groupTitleContainer {
  color: #337ab7;
  display: flex;
  align-items: center;
}

.groupTitle {
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;

  &:hover {
    text-decoration: underline;
  }
}

.list {
  color: #0d54ac;
  margin-left: 22px;

  div {
    cursor: pointer;
    margin-left: 4px;

    &:hover {
      text-decoration: underline;
    }
  }
}

.showAll {
  align-items: center;
  color: #0d54ac;
  cursor: pointer;
  display: flex;
  justify-content: flex-end;
}

.dialogContent {
  align-items: center;
  display: flex;
  margin-bottom: 10px;

  :deep(.el-input) {
    height: 30px;
    width: 200px;
  }

  :deep(.q-icon) {
    background: #0d54ac;
    color: white;
    cursor: pointer;
    height: 28px;
    width: 28px;
  }
}

.detailList {
  align-items: flex-start;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  max-height: 500px;
  overflow-y: auto;

  .item {
    color: #0d54ac;
    cursor: pointer;
    display: inline-block;
    font-size: 13px;
    margin-bottom: 10px;
    width: 33%;
    text-align: left;

    &:hover {
      text-decoration: underline;
    }
  }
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
</style>
