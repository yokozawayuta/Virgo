/* eslint-disable */

module.exports = api => {
  return {
    presets: [
      [
        '@quasar/babel-preset-app',
        api.caller(caller => caller && caller.target === 'node')
          ? { targets: { node: 'current' } }
          : {}
      ],
      [
        "@babel/preset-env", {
          targets: { node: "current" } ,
          useBuiltIns: 'usage',
          corejs: 3
        },
      ]
    ],
    plugins:['@vue/babel-plugin-jsx', "@babel/plugin-proposal-class-properties"]
  }
}
