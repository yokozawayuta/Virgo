import { _post } from '@/boot/axios'

const PASSWORD_URL = {
  FIND_PASSWORD: '/account/find-password',
  FIND_PASSWORD_EDIT: '/account/find-password-edit'
}

/**
 * Send password reset email
 * @param {Object} params - Parameter object
 * @param {string} params.email - User email
 * @returns {Promise}
 */
export async function findPassword(params) {
  return _post(PASSWORD_URL.FIND_PASSWORD, {
    email: params.email
  })
}

/**
 * Reset password
 * @param {Object} params - Parameter object
 * @param {string} params.id - User ID
 * @param {string} params.key - Verification key
 * @param {string} params.password - New password
 * @returns {Promise}
 */
export async function findPasswordEdit(params) {
  return _post(PASSWORD_URL.FIND_PASSWORD_EDIT, {
    id: params.id,
    key: params.key,
    password: params.password
  })
}
