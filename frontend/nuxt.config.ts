// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@nuxt/content', '@nuxtjs/sitemap'],
  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://cn2kr.net',
    name: 'cn2kr',
    description: '중국의 테크 · 여행 · 직구를 한국 시선으로 소개합니다',
    // URL 不带尾斜杠（配合 routeRules.trailingSlash=false 与 Cloudflare 设置）
    trailingSlash: false,
  },

  // 全站 URL 不带尾斜杠：/about、/articles/xxx（不是 /about/）
  routeRules: {
    '/**': { trailingSlash: false },
  },

  content: {
    renderer: {
      // 小标题不加锚点内链（去掉 AI 味）
      anchorLinks: false,
    },
  },

  app: {
    head: {
      script: [
        // Google Analytics 4 (GA4) — Measurement ID: G-8Q2FW78VM0
        {
          src: 'https://www.googletagmanager.com/gtag/js?id=G-8Q2FW78VM0',
          async: true,
        },
        {
          innerHTML:
            'window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag("js", new Date()); gtag("config", "G-8Q2FW78VM0");',
        },
      ],
      link: [
        // Pretendard 字体（韩国现代常用字体，토스/네이버 等在用）
        {
          rel: 'stylesheet',
          href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css',
          crossorigin: '',
        },
        // RSS 订阅源（SEO / 搜索引擎发现用）
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'cn2kr RSS',
          href: 'https://cn2kr.net/rss.xml',
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      // Supabase（anon key 是公开的，故意用 NUXT_PUBLIC_ 前缀）
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || '',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || '',
      // Kakao 分享（JavaScript app key，公开）
      kakaoAppKey: process.env.NUXT_PUBLIC_KAKAO_APP_KEY || '',
      // UAT 测试环境标记（uat 项目设 NUXT_PUBLIC_IS_UAT=true 时加 noindex）
      isUat: process.env.NUXT_PUBLIC_IS_UAT || '',
    },
  },

  // 静态生成友好：@nuxt/content 的内容在构建时预渲染
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/rss.xml'],
    },
  },
})
