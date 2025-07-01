// ※これはローカル確認用です（本番環境では使用しません）

const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')
const path = require('path')

const app = express()
const port = 8081

// ▼ プロジェクトルートから dist/spa のパスを取得
const projectRoot = path.resolve(__dirname, '..')
const distPath = path.join(projectRoot, 'dist/spa')

// ▼ APIリクエストを localhost:8080 にプロキシ
app.use(
  '/api',
  createProxyMiddleware({
    target: 'http://localhost:8080',
    changeOrigin: true,
    pathRewrite: {
      '^/api': '/api'
    }
  })
)

// ▼ フロントエンド配信
app.use('/v', express.static(distPath))
app.get('/v/*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

app.listen(port, () => {
  console.log(`Frontend listening at http://localhost:${port}/v/`)
})
