import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default {
  testEnvironment: "jsdom",
    transform: {
      "^.+\\.vue$": "@vue/vue3-jest",
      "^.+\\.[jt]s$": "babel-jest"
    },
  moduleFileExtensions: ["js", "mjs", "vue"],
  testMatch: [
    "**/src/test/**/*.(test|spec).[jt]s?(x)",
    "**/src/test/**/*.test.mjs"
  ],
  moduleNameMapper: {
    // boot → plugins にリダイレクト
    '^@/boot/i18n$': resolve(__dirname, 'src/plugins/i18n.js'),
    '^@/boot/i18n\\.js$': resolve(__dirname, 'src/plugins/i18n.js'),
    '^@/boot/axios$': resolve(__dirname, 'src/plugins/axios.js'),
    '^@/boot/axios\\.js$': resolve(__dirname, 'src/plugins/axios.js'),

    // plugins に直接アクセスするケース
    '^@/plugins/i18n$': resolve(__dirname, 'src/plugins/i18n.js'),
    '^@/plugins/axios$': resolve(__dirname, 'src/plugins/axios.js'),

    // src/ という書き方にも対応する
    '^src/boot/i18n$': resolve(__dirname, 'src/plugins/i18n.js'),
    '^src/boot/axios$': resolve(__dirname, 'src/plugins/axios.js'),
    '^src/plugins/i18n$': resolve(__dirname, 'src/plugins/i18n.js'),
    '^src/plugins/axios$': resolve(__dirname, 'src/plugins/axios.js'),

    // 最後に一般的なもの
    '^@/(.*)$': '<rootDir>/src/$1',
    '^src/(.*)$': '<rootDir>/src/$1',

    // 画像ファイルをモックに差し替える
    '\\.(jpg|jpeg|png|gif|svg)$': resolve(__dirname, 'src/test/__mocks__/fileMock.js')
  },
  setupFilesAfterEnv: [resolve(__dirname, 'src/test/setup.js')]
}
