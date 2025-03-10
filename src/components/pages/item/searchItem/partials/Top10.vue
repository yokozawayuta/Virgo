<script setup>
import { reactive, toRefs, computed } from 'vue'

const props = defineProps({
  items: {},
  top10ButtonRef: null,
})

const emits = defineEmits([
  'loadSaveData',
  'openDialog',
])

/**
 * @typedef {Object} State
 * @property {boolean} popover - ポップオーバーの状態を示すブール値
 */

 /**
 * コンポーネントの状態を表すオブジェクト。
 * @type {State}
 */
const state = reactive({
  popover: null
})

const { popover } = toRefs(state)

/**
 * セーブデータの上から50個を返す
 * @returns {Array}
 */
 const limited = computed(() => {
  return Object.values(props.items).slice(0, 50);
})

/**
 * 保存されたデータをロードする
 * @function loadSaveData
 * @param {number} index - インデックス
 * @emits loadSaveData - 発火イベント
 */
 const loadSaveData = (index) => {
  if (state.popover) {
    state.popover.hide()
  }
  emits('loadSaveData', index)
}


/**
 * ダイアログを開く
 * @emits openDialog
 * @returns {void}
 */
 const openDialog = () => {
  emits('openDialog')
}
</script>

<template>
  <el-popover
    ref="popover"
    :virtual-ref="props.top10ButtonRef"
    trigger="click"
    virtual-triggering
    :width="200"
    :offset="1"
  >
    <div v-if="props.items.length > 0">
      <ul class="popover" :class="props.items.length > 10 ? 'upper' : ''">
        <li v-for="(item, index) in limited" :key="index" class="popover__list">
          <a href="#" @click.prevent="loadSaveData(index)" class="popover__list__link">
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
    </div>
    <div v-else class="no-data">
      <span>データなし</span>
    </div>
  </el-popover>
</template>

<style scoped lang="scss">
.popover {
  list-style: none;
  margin: 0;
  padding: 0;

  &.upper{
    height: 272px;
    overflow-y: scroll;

    &::-webkit-scrollbar {
      display: none;
    }
  }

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

.no-data {
  text-align: center;

  span {
    color: #909399;
    font-size: 14px;
  }
}

.divider {
  margin: 12px 0;
}

.fade-in-linear {
  transition: opacity 0.1s ease;
}
</style>
