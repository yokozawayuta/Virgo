const Mock = require('mockjs')

Mock.mock('/api/notification/get-channel', 'post', function () {
  return {
    code: 20000,
    message: 'OK',
    success: true,
    data: {
      email: [
        {
          need_send: 1,
          email: 'aaa1@aa.aa',
          index: 1
        },
        {
          need_send: 0,
          email: 'aaa2@bb.cc',
          index: 2
        },
        {
          need_send: 1,
          email: 'aaa3@aa.aa',
          index: 3
        },
        {
          need_send: 0,
          email: 'aaa4@bb.cc',
          index: 4
        },
        {
          need_send: 1,
          email: 'aaa5@aa.aa',
          index: 5
        }
      ]
    }
  }
})

Mock.mock('/api/notification/set-channel', 'post', function (options) {
  console.log(options)
  return {
    code: 20000,
    message: 'ok',
    success: true,
    data: {

    }
  }
})
