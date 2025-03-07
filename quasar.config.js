/* eslint-env node */

/*
 * This file runs in a Node context (it's NOT transpiled by Babel), so use only
 * the ES6 features that are supported by your Node version. https://node.green/
 */

// Configuration for your app
// https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js

// const { config } = require('@fortawesome/fontawesome-svg-core')
const ESLintPlugin = require('eslint-webpack-plugin')
const fs = require('fs')
const path = require('path')
const { configure } = require('quasar/wrappers')

module.exports = configure(function (ctx) {
  const env = (function getEnv() {
    switch (process.env.NODE_ENV) {
      case 'local':
        return require('./config/.env.local.json')
      case 'testa':
        return require('./config/.env.testa.json')
      case 'testb':
        return require('./config/.env.testb.json')
      case 'testb2':
        return require('./config/.env.testb2.json')
      case 'testb3':
        return require('./config/.env.testb3.json')
      case 'testb4':
        return require('./config/.env.testb4.json')
      case 'testb5':
        return require('./config/.env.testb5.json')
      case 'pre':
        return require('./config/.env.pre.json')
      case 'prod':
        return require('./config/.env.prod.json')
    }
  })()

  // 自己証明書をプロジェクト直下に置く。
  const keyPath = path.resolve(__dirname, 'dev.key.pem')
  const certPath = path.resolve(__dirname, 'dev.cert.pem')

  // HTTPS設定: ローカルに秘密鍵と公開鍵が存在するかどうかをチェック
  const useHttps = fs.existsSync(keyPath) && fs.existsSync(certPath)
  const httpsConfig = useHttps ? {
    https: {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }
  } : {
    https: false
  }

  return {
    // https://v2.quasar.dev/quasar-cli-webpack/supporting-ts
    supportTS: false,

    // https://v2.quasar.dev/quasar-cli-webpack/prefetch-feature
    // preFetch: true,

    // app boot file (/src/boot)
    // --> boot files are part of "main.js"
    // https://v2.quasar.dev/quasar-cli-webpack/boot-files
    boot: ['i18n', 'axios', 'elementui', 'directive', 'gtm', 'mock'],

    // https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-css
    css: ['font.scss', 'app.scss', 'element.scss', 'main.scss'],

    // https://github.com/quasarframework/quasar/tree/dev/extras
    extras: [
      // 'ionicons-v4',
      // 'mdi-v5',
      'fontawesome-v5',
      // 'eva-icons',
      // 'themify',
      // 'line-awesome',
      // 'roboto-font-latin-ext', // this or either 'roboto-font', NEVER both!

      'roboto-font', // optional, you are not bound to it
      'material-icons', // optional, you are not bound to it
      'material-icons-outlined'
    ],

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-build
    build: {
      vueRouterMode: 'history', // available values: 'hash', 'history'
      devtool: 'source-map',
      env,
      extendWebpack(cfg){
        cfg.resolve.alias = {
          ...cfg.resolve.alias,
          '@': path.resolve(__dirname, 'src')
        };
      },
      // extendWebpack(cfg) {
      //   cfg.resolve.fallback = {
      //     fs: false,
      //     crypto: false,
      //     Buffer: false,
      //     os: false,
      //     path: false,
      //     stream: false,
      //     assert: false,
      //     dns: false,
      //     net: false,
      //     tls: false,
      //     http2: false,
      //     https: false,
      //     http: false,
      //     zlib: false
      //   }
      // },

      // transpile: false,
      // publicPath: '/',
      publicPath: 'v',
      // Add dependencies for transpiling with Babel (Array of string/regex)
      // (from node_modules, which are by default not transpiled).
      // Applies only if "transpile" is set to true.
      // transpileDependencies: [],

      // rtl: true, // https://quasar.dev/options/rtl-support
      // preloadChunks: true,
      // showProgress: false,
      // gzip: true,
      // analyze: true,

      // Options below are automatically set depending on the env, set them if you want to override
      // extractCSS: false,

      // https://v2.quasar.dev/quasar-cli-webpack/handling-webpack
      // "chain" is a webpack-chain object https://github.com/neutrinojs/webpack-chain
      chainWebpack(chain) {
        chain
          .plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js', 'vue'] }])
        // chain.externals({
        //   './cptable': 'var cptable'
        // })
        // config.resolve.fallback.set('fs', false)
        // chain.entry('/src').output.filename('js/index.js')
        // chain.output.filename('js/[name].js?v=' + new Date().getTime())
        // chain.output.chunkFilename('js/[name].js?v=' + new Date().getTime())
      }
    },
    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-devServer
    devServer: {
      ...httpsConfig, // httpsサーバーを起動したい場合はプロジェクト直下に鍵を配置して下さい。
      port: 8081,
      open: true, // opens browser window automatically
      proxy: {
        '/api': {
          // '/api'是代理标识，用于告诉node，url前面是/api的就是使用代理的
          target: env.API_URL || 'https://ec-test.nint.jp/api',
          // target: 'http://ec.tnint.jp/api',
          changeOrigin: true, // 是否跨域
          pathRewrite: {
            // pathRewrite 的作用是把实际Request Url中的'/api'用""代替
            '^/api': '/'
          },
          onProxyRes(proxyRes) {
            const key = 'set-cookie'
            if (proxyRes.headers[key]) {
              const cookies = proxyRes.headers[key] || []
              const result = []
              cookies.forEach((item) => {
                const cookie = item.split(' ')
                result.push([cookie[0], ';Path=/'].join(' '))
              })
              proxyRes.headers[key] = result
            }
          }
        },
        '/adminapi': {
          // '/api'是代理标识，用于告诉node，url前面是/api的就是使用代理的
          // target: 'http://eclite.tnint.jp/adminapi/',
          target: 'https://eclight-test.nint.jp/adminapi/',
          changeOrigin: true, // 是否跨域
          pathRewrite: {
            // pathRewrite 的作用是把实际Request Url中的'/api'用""代替
            '^/adminapi': '/'
          },
          onProxyRes(proxyRes) {
            const key = 'set-cookie'
            if (proxyRes.headers[key]) {
              const cookies = proxyRes.headers[key] || []
              const result = []
              cookies.forEach((item) => {
                const cookie = item.split(' ')
                result.push([cookie[0], ';Path=/'].join(' '))
              })
              proxyRes.headers[key] = result
            }
          }
        }
      }
    },

    // https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-framework
    framework: {
      config: {},

      // iconSet: 'material-icons', // Quasar icon set
      lang: 'ja', // Quasar language pack

      // For special cases outside of where the auto-import strategy can have an impact
      // (like functional components as one of the examples),
      // you can manually specify Quasar components/directives to be available everywhere:
      //
      // components: [],
      // directives: [],

      // Quasar plugins
      plugins: []
    },

    // animations: 'all', // --- includes all animations
    // https://quasar.dev/options/animations
    animations: [],

    // https://v2.quasar.dev/quasar-cli-webpack/developing-ssr/configuring-ssr
    ssr: {
      pwa: false,

      // manualStoreHydration: true,
      // manualPostHydrationTrigger: true,

      prodPort: 3000, // The default port that the production server should use
      // (gets superseded if process.env.PORT is specified at runtime)

      maxAge: 1000 * 60 * 60 * 24 * 30,
      // Tell browser when a file from the server should expire from cache (in ms)

      chainWebpackWebserver(chain) {
        chain
          .plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js'] }])
      },

      middlewares: [
        ctx.prod ? 'compression' : '',
        'render' // keep this as last one
      ]
    },

    // https://v2.quasar.dev/quasar-cli-webpack/developing-pwa/configuring-pwa
    pwa: {
      workboxPluginMode: 'GenerateSW', // 'GenerateSW' or 'InjectManifest'
      workboxOptions: {}, // only for GenerateSW

      // for the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
      // if using workbox in InjectManifest mode

      chainWebpackCustomSW(chain) {
        chain
          .plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js'] }])
      },

      manifest: {
        name: 'EC',
        short_name: 'EC',
        description:
          '市場・競合の売上を見える化。革新的ECリサーチツール　Nint ECommerce',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#027be3',
        icons: [
          {
            src: 'icons/icon-128x128.png',
            sizes: '128x128',
            type: 'image/png'
          },
          {
            src: 'icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-256x256.png',
            sizes: '256x256',
            type: 'image/png'
          },
          {
            src: 'icons/icon-384x384.png',
            sizes: '384x384',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-cordova-apps/configuring-cordova
    cordova: {
      // noIosLegacyBuildFlag: true, // uncomment only if you know what you are doing
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-capacitor-apps/configuring-capacitor
    capacitor: {
      hideSplashscreen: true
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-electron-apps/configuring-electron
    electron: {
      bundler: 'packager', // 'packager' or 'builder'

      packager: {
        // https://github.com/electron-userland/electron-packager/blob/master/docs/api.md#options
        // OS X / Mac App Store
        // appBundleId: '',
        // appCategoryType: '',
        // osxSign: '',
        // protocol: 'myapp://path',
        // Windows only
        // win32metadata: { ... }
      },

      builder: {
        // https://www.electron.build/configuration/configuration

        appId: 'ec'
      },

      // "chain" is a webpack-chain object https://github.com/neutrinojs/webpack-chain

      chainWebpackMain(chain) {
        chain
          .plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js'] }])
      },

      chainWebpackPreload(chain) {
        chain
          .plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js'] }])
      }
    }
  }
})
