import { NotionRenderer } from '@notion-render/client'

import { isBlank, handleBlock } from 'src/util/notion.js'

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
    context.dispatch('initContentBox')
  } catch (e) {
    throw new Error('planning tasks parser error:' + e)
  }
}

export const initContentBox = async (context) => {
  const page = context.state.planListPlanning[0]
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
    const id = page.id
    const title = page.properties.title.title[0].plain_text
    const date = page.properties.publishAt.date.start
    const label = page.properties.label.select.name
    return { id, title, date, label }
  })
  context.commit('setDataPlanning', planListPlanning)
}

export const parserDataDone = (context, data) => {
  const planListDone = data.results.map((page) => {
    const id = page.id
    const title = page.properties.title.title[0].plain_text
    const date = page.properties.publishAt.date.start
    const label = page.properties.label.select.name
    return { id, title, date, label }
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

const getNotionData = async (blockId) => {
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
    context.commit('initBlock', '')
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
            console.log(response)
            return response
          }
        } catch (e) {
          throw new Error('render data blocks error:' + e)
        }
      })
    )
    context.commit('loading', false)
    responses.forEach((response) => {
      context.commit('addBlock', response)
    })
  } catch (e) {
    throw new Error('handle data blocks error:' + e)
  }
}
