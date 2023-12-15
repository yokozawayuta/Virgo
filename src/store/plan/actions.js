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
  } catch (e) {
    console.log(e, 'error')
  }
}

export const initContentBox = async (context) => {
  const page = context.state.planListPlanning[0]
  context.dispatch('changeHeader', page)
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
    await context.dispatch('parserDataDone', data)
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

// export const changeSizePlanning = (context) => {
//   context.commit('setSizePlanning', context.state.planListPlanning.length)
// }

// export const changeSizeDone = (context) => {
//   context.commit('setSizeDone', context.state.planListDone.length)
// }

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
  context.commit('initBlock', 'データ取得中のためお待ちください。 ')
  const renderer = new NotionRenderer()
  try {
    const res = await fetch(
      `${process.env.NOTION_API_URL}/blocks?block_id=${blockId}`,
      {
        method: 'GET',
        headers: {
          Authorization: 'Bearer dfis834rfnsdf104Hfd3tvlp'
        }
      }
    )
    const data = await res.json()
    const blockList = data.results
    context.commit('initBlock')
    // use for...of... to make blocks in right order
    for (const block of blockList) {
      if (block.type === 'paragraph') {
        block.paragraph.rich_text.forEach((text) => {
          // add line break
          text.plain_text = text.plain_text.replace(/\n/, '<br>')
        })
      }
      const response = await renderer.render(block)
      context.commit('addBlock', response)
    }
  } catch (e) {
    console.log(e, `Error while handling block: ${blockId}`)
  }
}

export const changeContentSize = (context, sizeNum) => {
  context.commit('setContentSize', sizeNum)
}
