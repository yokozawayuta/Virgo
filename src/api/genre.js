import { cloneDeep } from 'lodash'

import { _post } from '@/boot/axios'

const GENRE_URL = {
  GETCHILDRENLIST: 'genre/get-children-list',
  SEARCHCATEGORY: '/genre/search-category',
  GETALLLIST: '/genre/get-all-list',
  GETALLPARENTTITLE: '/genre/get-all-parent-title',
  AMAZONNET: '/genre/get-bought-amazon-net-category'
}
export function getChildrenList(params, node = null, uniqueKey = '0_') {
  let selfItemNodeCidPath = ''
  const paramscopy = cloneDeep(params)
  if (params.cid_path && params.cid_path.indexOf('self@') > -1) {
    selfItemNodeCidPath = params.cid_path
    const arr = params.cid_path.split('@')
    arr.splice(arr.length - 2, 1)
    paramscopy.cid_path = arr.join('@')
    paramscopy.is_own_category = 1
  }
  const level = uniqueKey.split('_')[0] * 1 + 1
  return _post(GENRE_URL.GETCHILDRENLIST, paramscopy).then((res) => {
    if (res.data.code === 20000) {
      if (res.data.data.children.length > 0) {
        if (node && params.market === 'amazontree') {
          const categorySelfItemNode = _createCategorySelfItemNode(node)
          if (selfItemNodeCidPath === categorySelfItemNode.cid_path) {
            categorySelfItemNode.is_checked = true
          }
          res.data.data.children.push(categorySelfItemNode)
        }
      }
      res.data.data.children.forEach((item) => {
        item.unique_key = level + '_' + item.cid_path
        if (item.children.length > 0) {
          if (params.market === 'amazontree') {
            const categorySelfItemNode2 = _createCategorySelfItemNode(item)
            if (selfItemNodeCidPath === categorySelfItemNode2.cid_path) {
              categorySelfItemNode2.is_checked = true
            }
            item.children.push(categorySelfItemNode2)
          }
          item.children.forEach((item2) => {
            item2.unique_key = level + 1 + '_' + item2.cid_path
          })
        }
      })
    }
    return res
  })
}

export function searchCategory(params) {
  return _post(GENRE_URL.SEARCHCATEGORY, params).then((res) => {
    if (res.data.code === 20000) {
      res.data.data.list.forEach((item) => {
        item.unique_key = '1_' + item.cid_path
        item.children.forEach((item2) => {
          item2.unique_key = '2_' + item2.cid_path
        })
      })
    }
    return res
  })
}
export function getAllList(params) {
  const paramscopy = cloneDeep(params)
  let selfItemNodeCidPath = ''
  if (params.cid_path && params.cid_path.indexOf('self@') > -1) {
    selfItemNodeCidPath = params.cid_path
    const arr = params.cid_path.split('@')
    arr.splice(arr.length - 2, 1)
    paramscopy.cid_path = arr.join('@')
    paramscopy.is_own_category = 1
  }

  return _post(GENRE_URL.GETALLLIST, paramscopy).then((res) => {
    if (res.data.code === 20000) {
      if (params.market === 'amazontree') {
        res.data.data.list.forEach((item) =>
          traverseTree(item, true, selfItemNodeCidPath)
        )
      } else {
        res.data.data.list.forEach((item) => traverseTree(item))
      }
    }
    return res
  })
}
export function getAllParentTitle(params) {
  return _post(GENRE_URL.GETALLPARENTTITLE, params)
}

function _createCategorySelfItemNode(node) {
  const keyArr = Object.keys(node).filter(
    (item) =>
      !['children', 'is_parent', 'cid_path', 'title', 'is_checked'].includes(
        item
      )
  )
  const categorySelfItemNode = {
    children: [],
    is_parent: '0',
    title: 'ジャンル直下商品'
  }
  categorySelfItemNode.cid_path = node.cid_path + 'self@'

  keyArr.forEach((key) => {
    categorySelfItemNode[key] = node[key]
  })
  return categorySelfItemNode
}

function traverseTree(
  node,
  needCategorySelfItem = false,
  selfItemNodeCidPath = '',
  level = 1
) {
  node.unique_key = level + '_' + node.cid_path
  if (needCategorySelfItem && node.is_parent * 1) {
    const categorySelfItemNode = _createCategorySelfItemNode(node)
    if (selfItemNodeCidPath === categorySelfItemNode.cid_path) {
      categorySelfItemNode.is_checked = true
    }
    if (node.children && node.children.length > 0) {
      node.children.push(categorySelfItemNode)
    }
  }

  const nextLevel = ++level

  if (node.children && node.children.length > 0) {
    // 如果有子节点
    for (let i = 0; i < node.children.length; i++) {
      traverseTree(
        node.children[i],
        needCategorySelfItem,
        selfItemNodeCidPath,
        nextLevel
      ) // 递归遍历每个子节点
    }
  }
}

export function getAmazonNetTree(params) {
  return _post(GENRE_URL.AMAZONNET, params)
}
