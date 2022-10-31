const loginCode = {
  // 登陆相关
  CAPTCHA_CODE_ERROR: 30001, // 验证码错误
  UNKNOWN_TOKEN: 30002, // 未知token
  USER_NOT_FOUND: 30003, // 账户名密码错误
  IP_BANNED: 30004, // IP封禁
  USER_ALREADY_LOGIN: 30005, // 用户已登陆
  NO_TOKEN: 30006, // 未传token
  NOTLOGIN: 31001
}
const growthCode = {
  PARAMSERROR: 30012,
  DL_NO_AUTH: 60003,
  DATE_NO_AUTH: 60002,
  CID_NO_AUTH: 60001
}
const CODE = {
  ...loginCode,
  ...growthCode,
  // common code
  SUCCESS: 20000
}
export { CODE }
