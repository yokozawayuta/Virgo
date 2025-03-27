// ※これはローカル確認用です（本番環境では使用しません）

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const port = 8081;

// ▼ APIリクエストを localhost:8080 にプロキシ
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:8080',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/api', // これで /api はそのまま通る
  }
}));

// ▼ フロントエンド配信
app.use('/v', express.static(path.join(__dirname, 'dist/spa')));
app.get('/v/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/spa/index.html'));
});

app.listen(port, () => {
  console.log(`Frontend listening at http://localhost:${port}/v/`);
});
