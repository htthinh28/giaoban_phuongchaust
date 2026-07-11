/** Expo config — load .env khi build local; production fallback qua bien-moi-truong.js */
try {
  require('dotenv/config');
} catch {
  // dotenv optional on CI
}

module.exports = {
  expo: {
    name: 'Phương Châu - Giao ban',
    slug: 'phuong-chau-van-hanh',
    version: '1.0.0',
    web: {
      bundler: 'metro',
      output: 'single',
    },
  },
};
