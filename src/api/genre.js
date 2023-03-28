import { _post } from 'boot/axios'

const GENRE_URL = {
  GETCHILDRENLIST: 'genre/get-children-list',
  SEARCHCATEGORY: '/genre/search-category',
  GETALLLIST: '/genre/get-all-list'
}
export function getChildrenList(params) {
  return _post(GENRE_URL.GETCHILDRENLIST, params)
}
export function searchCategory(params) {
  return _post(GENRE_URL.SEARCHCATEGORY, params)
}
export function getAllList(params) {
  return _post(GENRE_URL.GETALLLIST, params)
}
