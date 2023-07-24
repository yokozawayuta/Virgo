import { _post } from 'boot/axios'

const GENRE_URL = {
  GETCHILDRENLIST: 'genre/get-children-list',
  SEARCHCATEGORY: '/genre/search-category',
  GETALLLIST: '/genre/get-all-list',
  GETALLPARENTTITLE: '/genre/get-all-parent-title',
  AMAZONNET: '/genre/get-bought-amazon-net-category'
}
export function getChildrenList(params, uniqueKey = '0_') {
  const level = uniqueKey.split('_')[0] * 1 + 1
  return _post(GENRE_URL.GETCHILDRENLIST, params).then((res) => {
    if (res.data.code === 20000) {
      res.data.data.children.forEach((item) => {
        item.unique_key = level + '_' + item.cid_path
        if (item.children.length > 0) {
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
  return _post(GENRE_URL.GETALLLIST, params).then((res) => {
    if (res.data.code === 20000) {
      res.data.data.list.forEach((item) => traverseTree(item))
    }
    return res
  })
}
export function getAllParentTitle(params) {
  return _post(GENRE_URL.GETALLPARENTTITLE, params)
}

function traverseTree(node, level = 1) {
  node.unique_key = level + '_' + node.cid_path
  const nextLevel = ++level
  if (node.children && node.children.length > 0) {
    // 如果有子节点
    for (let i = 0; i < node.children.length; i++) {
      traverseTree(node.children[i], nextLevel) // 递归遍历每个子节点
    }
  }
}

export function getAmazonNetTree(params) {
  return _post(GENRE_URL.AMAZONNET, params)
}
