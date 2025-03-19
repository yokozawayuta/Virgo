export default {
  testEnvironment: "node",
  transform: {
    "^.+\\.vue$": "@vue/vue3-jest",
    "^.+\\.[jt]s$": "babel-jest"
  },
  moduleFileExtensions: ["js", "mjs", "vue"],
  testMatch: ["**/src/test/**/*.(test|spec).[jt]s?(x)", "**/src/test/**/*.test.mjs"]
}
