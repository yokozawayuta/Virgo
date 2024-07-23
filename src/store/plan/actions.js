import { NotionRenderer } from '@notion-render/client'

import {
  isBlank,
  handleBlock,
  getReadList,
  addReadList
} from 'src/util/plan.js'
import 'src/types/plan.js'

export const fetchDataPlanning = async (context) => {
  try {
    const res = await fetch(`${process.env.NOTION_API_URL}/planning-tasks`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    if (res.status !== 200) {
      throw new Error('planning tasks fetch error:' + res.status)
    }
    const data = await res.json()
    await context.dispatch('parserDataPlanning', data)
  } catch (e) {
    throw new Error('planning tasks parser error:' + e)
  }
}

export const initContentBox = async (context) => {
  const page = context.state.planListPlanning[0]
  if (!page.id) {
    return {}
  }
  context.dispatch('changePageRead', page)
  context.commit('setHeader', page)
  context.dispatch('getData', page.id)
}

export const fetchDataDone = async (context) => {
  try {
    const res = await fetch(`${process.env.NOTION_API_URL}/done-tasks`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    if (res.status !== 200) {
      throw new Error('done tasks fetch error:' + res.status)
    }
    const data = await res.json()
    context.dispatch('parserDataDone', data)
  } catch (e) {
    throw new Error('done tasks parser error:' + e)
  }
}

export const parserDataPlanning = (context, data) => {
  const planListPlanning = data.results.map((page) => {
    let parsedDate
    try {
      const rawDate = new Date(page.properties.publishAt.date.start)
      parsedDate = `${rawDate.getFullYear()}-${
        rawDate.getMonth() + 1
      }-${rawDate.getDate()}`
    } catch (e) {
      throw new Error('Error parsing date info:' + e)
    }
    const currentPage = {
      id: page.id,
      title: page.properties.title.title[0].plain_text,
      date: parsedDate,
      label: page.properties.label.select?.name,
      goodCount: 0,
      badCount: 0,
      currentFB: 'default',
      isRead: false
    }
    return currentPage
  })
  context.commit('setDataPlanning', planListPlanning)
}

export const parserDataDone = (context, data) => {
  const planListDone = data.results.map((page) => {
    let parsedDate
    try {
      const rawDate = new Date(page.properties.publishAt.date.start)
      parsedDate = `${rawDate.getFullYear()}-${
        rawDate.getMonth() + 1
      }-${rawDate.getDate()}`
    } catch (e) {
      throw new Error('Error parsing date info:' + e)
    }
    const currentPage = {
      id: page.id,
      title: page.properties.title.title[0].plain_text,
      date: parsedDate,
      label: page.properties.label.select?.name,
      goodCount: 0,
      badCount: 0,
      currentFB: 'default',
      isRead: false
    }
    return currentPage
  })
  context.commit('setDataDone', planListDone)
}

export const changeCurrentPagePlanning = (context, pageNum) => {
  context.commit('setCurrentPagePlanning', pageNum)
}

export const changeCurrentPageDone = (context, pageNum) => {
  context.commit('setCurrentPageDone', pageNum)
}

export const changeHeader = (context, page) => {
  context.commit('setHeader', page)
}

export const changeUnreadCount = (context, newCount) => {
  context.commit('setUnreadCount', newCount)
  localStorage.setItem('unreadCount', newCount)
  // set expireTime as 1 hour
  localStorage.setItem('expireTime', Date.now() + 3600000)
}

/**
 * @param {PageInfo} page
 */
export const changePageRead = (context, page) => {
  if (!page.isRead) {
    context.commit('setPageRead', page)
    addReadList(page.id)
    context.dispatch('changeUnreadCount', context.state.unreadCount - 1)
  }
}

export const initUnreadCount = (context) => {
  const readList = getReadList()
  let planningUnread = 0
  context.state.planListPlanning.forEach((/** @type {PageInfo} */ page) => {
    if (page.id in readList) {
      context.commit('setPageRead', page)
    } else {
      planningUnread += 1
    }
  })
  let doneUnread = 0
  context.state.planListDone.forEach((/** @type {PageInfo} */ page) => {
    if (page.id in readList) {
      context.commit('setPageRead', page)
    } else {
      doneUnread += 1
    }
  })
  const unreadCount = planningUnread + doneUnread
  context.dispatch('changeUnreadCount', unreadCount)
}

/**
 * @param {PageInfo} page
 */
export const markAllRead = (context) => {
  const readList = {}
  context.state.planListPlanning.forEach((/** @type {PageInfo} */ page) => {
    context.commit('setPageRead', page)
    readList[page.id] = true
  })
  context.state.planListDone.forEach((/** @type {PageInfo} */ page) => {
    context.commit('setPageRead', page)
    readList[page.id] = true
  })
  context.dispatch('changeUnreadCount', 0)
  localStorage.setItem('readList', JSON.stringify(readList))
}

export const getNotionData = async (blockId) => {
  const res = await fetch(
    `${process.env.NOTION_API_URL}/blocks?block_id=${blockId}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_KEY}`
      }
    }
  )
  if (res.status !== 200) {
    throw new Error(
      `data blocks fetch error: ${res.status}, blockId: ${blockId}`
    )
  }
  const data = await res.json()
  return data
}

export const getData = async (context, blockId) => {
  // extend NotionRenderer, use cloud fun to get children block data
  class MyNotionRenderer extends NotionRenderer {
    async renderBlock(blockId) {
      const data = await getNotionData(blockId)
      return this.render(...data.results)
    }
  }
  try {
    const renderer = new MyNotionRenderer()
    context.commit('loading', true)
    context.commit('updateBlock', '')
    const data = await getNotionData(blockId)
    const blockList = data.results
    // use Promise.all() to make responses in right order
    const responses = await Promise.all(
      blockList.map(async (block) => {
        try {
          // handle empty line
          if (isBlank(block)) {
            return '<br>'
          } else {
            handleBlock(block)
            const response = await renderer.render(block)
            return response
          }
        } catch (e) {
          throw new Error('render data blocks error:' + e)
        }
      })
    )
    context.commit('loading', false)

    // 文字列結合関数
    const appendString = (a, b) => {
      return `${a}${b}`
    }

    let result = ''
    responses.forEach((response) => {
      const block = response.replace(/<a href=/g, '<a target="_blank" href=')
      result = appendString(result, block)
    })
    context.commit('updateBlock', result)
  } catch (e) {
    throw new Error('handle data blocks error:' + e)
  }
}
