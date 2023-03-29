import { boot } from 'quasar/wrappers'

const mock = 0
if (mock) {
  require('../mock/index') // 此部分引入的是我们所编写的mockjs文档
}
// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async (/* { app, router, ... } */) => {
  // something to do
})
