import { createMemoryHistory, createRouter } from 'vue-router'

import { describe, test, expect } from '@jest/globals'
import { shallowMount } from '@vue/test-utils'

import Condition from '@/components/pages/item/searchItem/Condition.vue'

// 必要な component stub
const globalStubs = {
  'el-form': true,
  'el-form-item': true,
  'el-row': true,
  'el-col': true,
  'el-input': true,
  'font-awesome-icon': true,
  'q-icon': true
}

// Router 準備（test 単位で isolated に）
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: Condition }
  ]
})

describe('Condition.vue', () => {
  test('formatterNum should remove non-numeric characters', async () => {
    await router.push('/') // 明示的に遷移
    await router.isReady()

    const wrapper = shallowMount(Condition, {
      global: {
        plugins: [router],
        stubs: globalStubs,
        provide: {
          searchParams: {},
          formSize: 'default',
          checkedName: [],
          showDialog: () => {}
        },
        mocks: {
          $t: (msg) => msg
        }
      }
    })

    const { formatterNum } = wrapper.vm
    const state = wrapper.vm.$.setupState

    state.price1 = '123abc456'
    formatterNum('price1')
    expect(state.price1).toBe('123456')

    state.price1 = 'a1b2c3'
    formatterNum('price1')
    expect(state.price1).toBe('123')

    state.price1 = '!@#123abc'
    formatterNum('price1')
    expect(state.price1).toBe('123')

    state.price1 = '999999'
    formatterNum('price1')
    expect(state.price1).toBe('999999')

    state.price1 = ''
    formatterNum('price1')
    expect(state.price1).toBe('')
  })
})
