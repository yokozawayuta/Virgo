<template>
  <div class="tags">
    <div>
      <p class="title">
        <q-icon name="fas fa-caret-down"></q-icon>
        {{ $t('$condition1') }}
      </p>
    </div>

    <div v-for="tagGroup in tags" :key="tagGroup.tg_id" class="tagGroup">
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
  </div>
  <NDialog
    v-model="dialogVisible"
    width="688px"
    align-center
    @close="closeDialog"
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
  </NDialog>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

import NDialog from 'src/components/NDialog'

export default {
  name: 'Tag',
  components: {
    NDialog
  },
  props: {
    tags: {
      default() {
        return []
      }
    }
  },
  emits: ['emitTag'],
  setup(props, { emit }) {
    const state = reactive({
      dialogVisible: false,
      checkedGroup: undefined,
      detailInput: '',
      searchDetailInput: '',
      tagGroupTitle: ''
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
    return {
      ...toRefs(state),
      detailTag,
      search,
      closeDialog,
      emitTag,
      showDialog,
      selectTag
    }
  }
}
</script>
<style lang="scss" scoped>
.tags {
  background: white;
  padding: 15px;
  margin-bottom: 20px;
  border: 0px solid transparent;
  border-radius: 4px;
  -webkit-box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
p {
  margin-bottom: 0;
}
.title {
  color: #337ab7;
  font-size: 15px;
  font-weight: bold;
  padding-top: 4px;
  padding-bottom: 4px;
  margin-bottom: 8px;
}
.tagGroup {
  border-top: 2px solid #eee;
  padding: 5px;
}
.groupTitle {
  font-size: 14px;
  color: #000;
  font-weight: 700;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}
.list {
  margin-left: 22px;
  color: #0d54ac;
  div {
    margin-left: 4px;
    cursor: pointer;
    &:hover {
      text-decoration: underline;
    }
  }
}
.showAll {
  display: flex;
  justify-content: flex-end;
  color: #0d54ac;
  cursor: pointer;
  align-items: center;
}
.dialogContent {
  display: flex;
  align-items: center;
  :deep(.el-input) {
    width: 200px;
    height: 30px;
  }
  :deep(.q-icon) {
    height: 28px;
    width: 28px;
    background: #0d54ac;
    color: white;
    cursor: pointer;
  }
}
.detailList {
  max-height: 500px;
  overflow-y: auto;
  display: flex;
  flex-flow: row wrap;
  align-items: flex-start;
  justify-content: flex-start;

  .item {
    width: 33%;
    display: inline-block;
    color: #0d54ac;
    font-size: 13px;
    cursor: pointer;
    margin-bottom: 10px;
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
