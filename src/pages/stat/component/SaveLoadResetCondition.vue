<script setup>
import { ref, computed } from 'vue'

import { MoreFilled, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import { ClickOutside as vClickOutside, ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import RenameCondition from '../component/RenameCondition.vue'

const buttonRef = ref()
const button2Ref = ref()
const popoverRef = ref()
const popover2Ref = ref()
const showDialogRef =ref(false)

const items = ref([
        {
          title: "新規条件1",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件2",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件3",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件4",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件5",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件6",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別あああああああああああああああ",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件7",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件8",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件9",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件10",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        },
        {
          title: "新規条件11",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            genre: "",
            date_start: "",
            date_end: "",
            maker: "",
            brand: "",
            shop: "",
            price_start: "",
            price_end: "",
            gender: "",
            algorism: ""
          }
        }
      ])

const limited = computed(() => {
  return Object.values(items.value).slice(0, 10);
})

const hidePopover = () => {
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
}

const hidePopover2 = () => {
  if (popover2Ref.value) {
    popover2Ref.value.hide()
  }
}

const load = (index) => {
  console.log('load' + index)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

const save = () => {
  const name = "新規条件１"
  ElMessage({
    message: $t('$saveSearchCondition', { name }),
    duration: 3000,
    type: 'success',
  })
}

const deleteData = (index) => {
  items.value.splice(index, 1);
  console.log('delete' + index)
}

const publish = () => {
  hidePopover2()
  ElMessage({
    message: $t('$copiedUrlToClipboard'),
    duration: 3000,
    type: 'success',
  })
}

const openDialog = () => {
  hidePopover()
  showDialogRef.value = true
}

const up = (index) => {
  console.log('up' + index)
}

const down = (index) => {
  console.log('down' + index)
}

const trim = (text) => {
  const MAX = 38
  if(text.length > MAX){
    const result = text.slice(0, MAX) +'...'
    return result
  } else {
    return text
  }
}
</script>
<template>
  <el-button-group size="small" class="button-group">
    <el-button size="small" @click="save()">{{ $t('$save') }}</el-button>
    <el-button size="small" ref="buttonRef" v-click-outside="hidePopover">{{ $t('$load') }}</el-button>
    <el-button size="small" ref="button2Ref" v-click-outside="hidePopover2" :icon="MoreFilled"/>
  </el-button-group>
  <el-popover
    ref="popoverRef"
    :virtual-ref="buttonRef"
    trigger="hover"
    virtual-triggering
    :width="200"
    :offset="1"
  >
    <ul class="popover">
      <li v-for="(item, index) in limited" :key="index" class="popover__list">
        <a href="#" @click.prevent="load(index)" class="popover__list__link">
          <span class="popover__list__link__text">
            {{ item.title }}
          </span>
        </a>
      </li>
    </ul>
    <el-divider class="divider"></el-divider>
    <ul class="popover">
      <li class="popover__list--more">
        <a href="#" @click.prevent="openDialog()" class="popover__list__link">
          <span class="popover__list__link__text"> {{ $t('$moreEdit') }}</span>
        </a>
      </li>
    </ul>
  </el-popover>
  <el-popover
    ref="popover2Ref"
    :virtual-ref="button2Ref"
    trigger="hover"
    virtual-triggering
    :width="150"
    :offset="1"
    transition="fade-in-linear"
  >
    <ul class="popover">
      <li class="popover__list--more">
        <a href="#" @click.prevent="publish()" class="popover__list__link">
          <span class="popover__list__link__text">{{ $t('$publishSharedUrl') }}</span>
        </a>
      </li>
    </ul>
  </el-popover>

  <el-dialog-v2
    v-model="showDialogRef"
    style="width: 80%"
    :title="title"
    top="20vh"
    :append-to-body="true"
    modal-class="nint-dialog"
    :modal="false"
    v-bind="$attrs"
  >
    <template #header>
      <div class="dialog-title">
        保存された検索条件
      </div>
    </template>
    <div class="dialogCotent">
      <el-table
        :data="items"
        style="width: 100%"
      >
        <el-table-column prop="index" label="順番" width="40">
          <template #default="scope">
            <el-button size="small" @click="up(scope.$index)" :icon="ArrowUp"/>
            <el-button size="small" @click="down(scope.$index)" :icon="ArrowDown"/>
          </template>

        </el-table-column>
        <el-table-column prop="title" label="名前" width="80">
          <template  #default="scope">
            <div style="display: flex; justify-content: space-between;">
              <a href="#" @click.prevent="load(scope.$index)"><span >{{ scope.row.title }}</span></a>
              <RenameCondition :scope="scope"/>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="説明" width="200">
          <template  #default="scope">
            <div>
              <span>{{ trim(scope.row.description) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="index" label="順番" width="25">
          <template #default="scope">
            <el-button size="small" @click="deleteData(scope.$index)">{{ $t('$delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-dialog-v2>
</template>

<style scoped lang="scss">
.button-group {
  display: flex;
  justify-content: flex-end;
  width: 102px;
}

.popover {
  margin: 0;
  padding: 0;

  &__list {
    line-height: 200%;
    list-style: none;

    &--more{
          text-align: center;
        }

    &__link{
      &__text {
        text-wrap: nowrap;

        &--more{
          text-align: center;
        }
      }
    }
  }

}

.divider {
  margin: 12px 0;
}

:deep(.el-popper.is-light.el-popover){
  width: auto!important;
}

.fade-in-linear {
  transition: opacity 0.1s ease;
}

:deep(.el-button--small) {
  border-radius: calc(var(--el-border-radius-base) - 1px)!important;
  color: #333;
  font-size: 12px!important;
  height: var(--el-button-size)!important;

  --el-button-size: 24px!important;

  padding: 7px 6px 5px!important;
}

.dialogCotent {
  height: 60vh;
  overflow-y: scroll;
}

.all-saved-condition {
  width: 1000px;
}
</style>
