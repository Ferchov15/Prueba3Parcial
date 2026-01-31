const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://puce.estudioika.com',
      changeOrigin: true,
      secure: false
    })
  );
};