<template>
  <div>
    <p class="title"><q-icon name="fas fa-caret-down"></q-icon>タグ一覧</p>
  </div>

  <div v-for="tagGroup in tags" :key="tagGroup.tag_group_id" class="tagGroup">
    <p class="groupTitle">{{ tagGroup.tag_group_title }}</p>

    <div v-for="i in 5" :key="i" class="list">
      <div v-if="tagGroup.tags[i - 1]">
        <q-icon name="fas fa-caret-right"></q-icon>{{ tagGroup.tags[i].tag_title }}
      </div>
    </div>
    <div class="showAll">
      一覧で見る <q-icon name="fas fa-caret-square-right"></q-icon>
    </div>
  </div>
</template>
<script>
export default {
  name: 'Tag',
  props: {
    tags: {
      default() {
        return [
          {
            tag_group_id: 11,
            tag_group_title: 'AAA',
            tags: [
              {
                tag_id: '112',
                tag_title: 'A_1'
              },
              {
                tag_id: '112',
                tag_title: 'A_1'
              },
              {
                tag_id: '112',
                tag_title: 'A_1'
              },
              {
                tag_id: '112',
                tag_title: 'A_1'
              },
              {
                tag_id: '112',
                tag_title: 'A_1'
              },
              {
                tag_id: '112',
                tag_title: 'A_1'
              }
            ]
          }
        ]
      }
    }
  }
}
</script>
<style lang="scss" scoped>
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
</style>
