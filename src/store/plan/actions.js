import { NotionRenderer } from '@notion-render/client'

export const fetchDataPlanning = async (context) => {
  try {
    const res = await fetch(`${process.env.NOTION_API_URL}/planning-tasks`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    const data = await res.json()
    await context.dispatch('parserDataPlanning', data)
    context.dispatch('initContentBox')
  } catch (e) {
    console.log(e, 'error')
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
    const data = await res.json()
    context.dispatch('parserDataDone', data)
  } catch (e) {
    console.log(e, 'error')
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

export const getData = async (context, blockId) => {
  const renderer = new NotionRenderer()
  context.commit('loading', true)
  context.commit('initBlock', '')
  try {
    const res = await fetch(
      `${process.env.NOTION_API_URL}/blocks?block_id=${blockId}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.NOTION_API_KEY}`
        }
      }
    )
    const data = await res.json()
    const blockList = data.results
    // use Promise.all() to make responses in right order
    const responses = await Promise.all(
      blockList.map(async (block) => {
        if (block.type === 'paragraph') {
          // handle empty line
          if (block.paragraph.rich_text.length === 0) {
            return '<br>'
          }
          block.paragraph.rich_text.forEach((text) => {
            // add line break
            text.plain_text = text.plain_text.replace(/\n/, '<br>')
          })
        }
        const response = await renderer.render(block)
        return response
      })
    )
    context.commit('loading', false)
    responses.forEach((response) => {
      context.commit('addBlock', response)
    })
  } catch (e) {
    context.commit('loading', false)
    console.log(e, `Error while handling block: ${blockId}`)
  }
}
