<template>
  <div class="breadCrumb">
    {{ breadCrumb }}
  </div>
  <div class="b-flex">
    <div class="tab">
      {{ $t('$makerGrownthLoss') }}
    </div>
  </div>

  <div class="mainBox">
    <Condition @search="handleSearch"></Condition>
    <Result
      :categoryColumns="categoryColumns"
      :result="result"
      :showJump="showJump"
      @search="handleSearchNext"
      @download="handleDownload"
      @jump="handleJump"
    ></Result>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import Condition from './Condition'
import Result from './Result'
import { getData, DLDATA } from 'src/api/makerGrownth.js'
import { $t } from 'boot/i18n.js'
export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    Result
  },
  props: {},
  setup(props, { emit }) {
    const state = reactive({
      breadCrumb:
        'Rakuten　>　成長機会分析　＞　メーカー売上成長機会　＞　すべてのジャンル　＞インテリア・寝具・収納　＞収納家具',

      condition: null,
      result: {
        chartData: [],
        tableData: []
      },
      level: null,
      snapShot: null,
      conditionRef: null
    })

    function handleSearch(condition, level, snapShot) {
      state.condition = condition
      if (level) {
        state.level = level
      }
      if (snapShot) {
        state.snapShot = snapShot
      }
      getData(condition).then((res) => {
        if (res.data.code === 20000) {
          state.result = res.data.data
        }
      })
    }

    async function handleSearchNext(cids, isParent) {
      if (!isParent) {
        return
      }
      Object.assign(state.conditionRef.condition, state.snapShot.condition)
      Object.assign(state.conditionRef.options, state.snapShot.options)
      Object.assign(state.conditionRef.categoryRef.state, state.snapShot.categoryState)
      for (let i = 0; i < cids.length; i++) {
        await state.conditionRef.categoryRef.handleClick(
          cids[i],
          state.conditionRef.categoryRef.category.length - 1,
          true
        )
      }

      state.conditionRef.emitSearch()
    }

    const categoryColumns = computed(() => {
      let result = []
      if (!state.condition?.show_level) {
        result = [
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          },
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          }
        ]
      } else if (state.condition.show_level === 1) {
        result = [
          {
            label: $t('$clevel', { num: 1 }),
            key: 'lv1Name',
            level: 1
          },
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          }
        ]
      } else if (state.condition.show_level === 2) {
        result = [
          {
            label: $t('$clevel', { num: state.level }),
            key: `lv${state.level}Name`,
            level: state.level
          },
          {
            label: $t('$clevel', { num: state.level + 1 }),
            key: `lv${state.level + 1}Name`,
            level: state.level + 1
          }
        ]
      } else {
        result = [
          {
            label: $t('$clevel', { num: state.level }),
            key: `lv${state.level}Name`,
            level: state.level + 1
          },
          {
            label: $t('$clevel', { num: state.level + 1 }),
            key: `lv${state.level + 1}Name`,
            level: state.level + 1
          },
          {
            label: $t('$clevel', { num: state.level + 2 }),
            key: `lv${state.level + 2}Name`,
            level: state.level + 2
          }
        ]
      }
      return result
    })

    const showJump = computed(() => {
      if (state.condition?.show_level === 1) {
        return false
      } else {
        return true
      }
    })

    function handleDownload(type) {
      const params = { ...state.condition, is_xls: type === 'xls' ? 1 : 0 }
      let query = ''
      Object.keys(params).forEach((key) => {
        query += key + '=' + params[key] + '&'
      })
      query = query.substr(0, query.length - 1)
      window.open(`${process.env.BASEURL}${DLDATA}?${query}`)
    }

    function handleJump(type) {
      const typeMap = {
        price: 7,
        hotJan: 3,
        hotShop: -1
      }
      const query = `AttributeForm[cid]=${state.condition.cid}&AttributeForm[maker]=${state.condition.makerName}&AttributeForm[startMonth]=${state.condition.after_start_month}&AttributeForm[endMonth]=${state.condition.after_end_month}&type=${typeMap[type]}`
      window.open(`${process.env.BASEURL}/statPro/attribute/index?${query}`)
    }
    return {
      ...toRefs(state),
      categoryColumns,
      showJump,
      handleSearch,
      handleSearchNext,
      handleDownload,
      handleJump
    }
  }
})
</script>
<style lang="scss" scoped>
.mainBox {
  border: 1px solid #cccccc;
  padding: 0 20px 20px 20px;
  background: white;
}
.tab {
  padding: 10px;
  border: 1px solid #cccccc;
  border-top: 2px solid #0f55ad;
  font-weight: 700;
  color: #0f55ad;
  position: relative;
  bottom: -1px;
  border-bottom: 1px solid white;
  background: white;
  cursor: pointer;
}
.breadCrumb {
  padding-top: 20px;
  padding-bottom: 20px;
}
</style>
