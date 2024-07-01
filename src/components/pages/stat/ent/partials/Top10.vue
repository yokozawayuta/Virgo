<script setup>
import { ref, computed } from 'vue'
const props = defineProps({
  items: {},
  buttonRef: null
})

const emits = defineEmits(['loadSaveData', 'openDialog'])

const popoverRef = ref(null)

const limited = computed(() => {
  return Object.values(props.items).slice(0, 10);
})

const loadSaveData = (index) => {
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
  emits('loadSaveData', index)
}

const openDialog = () => {
  emits('openDialog')
}

</script>
<template>
  <el-popover
    ref="popoverRef"
    :virtual-ref="props.buttonRef"
    trigger="click"
    virtual-triggering
    :width="200"
    :offset="1"
  >
    <ul class="popover">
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
  </el-popover>
</template>
<style scoped lang="scss">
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

.fade-in-linear {
  transition: opacity 0.1s ease;
}

</style>
