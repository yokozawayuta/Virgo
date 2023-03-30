<template>
    <ConditionFrame>
        <NStatSelect :dataList=[] title="セグメント"></NStatSelect>
    </ConditionFrame>
    <ResultFrame></ResultFrame>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NStatSelect from 'src/components/NStatSelect'
export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect
  },
  setup() {
    const segment = [{

    }]
  }
}
</script>
