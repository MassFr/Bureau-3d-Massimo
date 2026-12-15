export default {
  base: './',
  build: {
    assetsInlineLimit: 0, minify: false,
    rollupOptions: { external: ['three', /^three\/examples\/jsm\//, 'gsap'] },
  },
};
