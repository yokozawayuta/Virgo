module.exports = {
  extends: ['stylelint-config-standard', 'stylelint-config-recommended-vue', 'stylelint-prettier/recommended'],
  plugins: ['stylelint-scss', 'stylelint-order'],
  overrides: [
    {
      files: ['src/**/*.scss'],
      extends: ['stylelint-config-recommended-scss']
    },
    {
      files: ['src/**/*.vue'],
      extends: ['stylelint-config-recommended-scss', 'stylelint-config-recommended-vue']
    }
  ],
  rules: {
    'order/properties-alphabetical-order': true,
    'selector-class-pattern': null,
    'selector-id-pattern': null
  }
}
