<template>
  <div class="tags">
    <div>
      <p class="title"><q-icon name="fas fa-caret-down"></q-icon>タグ一覧</p>
    </div>

    <div v-for="tagGroup in tags" :key="tagGroup.tag_group_id" class="tagGroup">
      <p
        class="groupTitle"
        @click="emitTag({ type: 'tag_group_id', value: tagGroup.tag_group_id })"
      >
        {{ tagGroup.tag_group_title }}
      </p>

      <div v-for="i in 5" :key="i" class="list">
        <div
          v-if="tagGroup.tags[i - 1]"
          @click="emitTag({ type: 'tag_id', value: tagGroup.tags[i - 1]?.tag_id })"
        >
          <q-icon name="fas fa-caret-right"></q-icon>{{ tagGroup.tags[i - 1].tag_title }}
        </div>
      </div>
      <div class="showAll" @click="showDialog(tagGroup.tag_group_id)">
        一覧で見る <q-icon name="fas fa-caret-square-right"></q-icon>
      </div>
    </div>
  </div>
  <NDialog v-model="dialogVisible" width="30%" align-center @close="closeDialog">
    <template #header>
      <div class="dialogTitle">ブランド</div>
    </template>
    <div class="dialogContent">
      <el-input style="" v-model="detailInput"></el-input>
      <q-icon name="fas fa-search" style="" @click="search"></q-icon>
    </div>
    <div class="detailList">
      <div
        class="item"
        v-for="item in detailTag"
        :key="item.tag_id"
        @click="emitTag({ type: 'tag_id', value: item.tag_id })"
      >
        <q-icon name="fas fa-caret-right"></q-icon>{{ item.tag_title }}
      </div>
    </div>
  </NDialog>
</template>
<script>
import NDialog from 'src/components/NDialog'
import { reactive, toRefs, computed } from 'vue'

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
      searchDetailInput: ''
    })

    function search() {
      state.searchDetailInput = state.detailInput
    }

    const detailTag = computed(() => {
      const arr = props.tags.filter((item) => item.tag_group_id === state.checkedGroup)
      let result = []
      if (arr.length > 0) {
        result = arr[0].tags.filter((item) => {
          if (state.searchDetailInput === '') {
            return true
          } else {
            if (item.tag_title.includes(state.searchDetailInput.trim())) {
              return true
            } else {
              return false
            }
          }
        })
      }

      return result
    })

    function showDialog(groupId) {
      state.checkedGroup = groupId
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
    return {
      ...toRefs(state),
      detailTag,
      search,
      closeDialog,
      emitTag,
      showDialog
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
  .item {
    width: 30%;
    display: inline-block;
    color: #0d54ac;
    cursor: pointer;
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
