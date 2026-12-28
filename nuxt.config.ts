import type { ViteConfig } from "nuxt/schema";
import { proseCodeIcons } from "./config/prose-code-icons";

export default defineNuxtConfig({
  // content-categories 模块会在 setup 中覆盖 contentCategoryStems
  runtimeConfig: {
    public: {
      contentCategoryStems: [],
      demoAssets: {},
    },
  },
  // 继承 Docus 文档主题，获得文档站点预设布局与组件
  extends: ["docus"],

  _nuxtConfigFile: "nuxt.config.ts",

  // 站点元信息，供 SEO、sitemap、OG 标签等模块使用
  site: {
    // 站点名称
    name: "ArturoYi",
    // 站点 canonical URL，优先读取环境变量
    url: process.env.NUXT_PUBLIC_SITE_URL || "https://chenyiren.top",
    // 站点描述
    description: "个人技术博客与知识库 — 记录学习、实践与思考",
  },

  // 启用服务端渲染，首屏更快且利于 SEO
  ssr: true,

  // Nuxt 4.6 未设置 host 时会把 devServer.host 解析成 {}，dev 命令会崩溃。
  devServer: {
    host:
      process.env.NUXT_HOST ||
      process.env.NITRO_HOST ||
      process.env.HOST ||
      "localhost",
  },

  // Nitro 服务端引擎配置
  nitro: {
    prerender: {
      // 预渲染时自动爬取页面内链接并继续预渲染
      crawlLinks: true,
      // 单个路由预渲染失败时不中断整体构建
      failOnError: false,
      // 静态资源走文件，不预渲染成 HTML
      ignore: ["/downloads/**", "/_nuxt/**", "/images/**"],
    },
  },

  // 自定义 Nuxt 模块
  modules: [
    // 扫描 content 一级目录的 .navigation.yml，写入 runtimeConfig
    "./modules/content-categories",
    // 扫描 public/downloads 下的 zip，写入体积供下载卡片使用
    "./modules/demo-assets",
    // 覆盖 /raw/**.md，返回 content/ 原文而不是 AST 反序列化结果
    "./modules/raw-markdown",
    // 未发布文档不进入导航，并生成 path 名单供路由中间件使用
    "./modules/draft-filter",
  ],

  // 路由级别规则，覆盖全局预渲染与 robots 行为
  routeRules: {
    // 文档 HTML 可被 CDN 缓存，但每次都要向源站确认是否更新
    "/**": {
      prerender: true,
      headers: { "cache-control": "public, max-age=0, must-revalidate" },
    },
    // 构建产物文件名带哈希，可以长期缓存
    "/_nuxt/**": {
      prerender: false,
      headers: { "cache-control": "public, max-age=31536000, immutable" },
    },
    "/images/**": {
      prerender: false,
      headers: { "cache-control": "public, max-age=2592000" },
    },
    "/favicon.ico": {
      headers: { "cache-control": "public, max-age=2592000" },
    },
    // 示例 zip：不预渲染，避免 Docus 把它当成文档页
    "/downloads/**": {
      prerender: false,
      headers: { "cache-control": "public, max-age=86400" },
    },
    // 旧面经路径，迁到「面经」章之后仍能打开
    "/interview/flutter-interview1": {
      redirect: "/interview/experience/flutter-interview1",
    },
    "/interview/flutter-interview2": {
      redirect: "/interview/experience/flutter-interview2",
    },
    "/ios/ios-interview1": {
      redirect: "/interview/experience/ios-interview1",
    },
  },

  // @nuxt/content 内容模块配置
  content: {
    experimental: {
      // 使用原生 SQLite 连接器，提升本地查询性能
      sqliteConnector: "native",
    },
    build: {
      markdown: {
        remarkPlugins: {
          // 启用 GitHub Flavored Markdown（表格、任务列表、删除线等）
          "remark-gfm": {},
        },
        highlight: {
          // Shiki 语法高亮支持的语言列表
          langs: [
            "bash",
            "diff",
            "json",
            "js",
            "ts",
            "tsx",
            "jsx",
            "html",
            "css",
            "scss",
            "vue",
            "shell",
            "mdc",
            "md",
            "yaml",
            "python",
            "rust",
            "go",
            "java",
            "kotlin",
            "c",
            "cpp",
            "cmake",
            "dart",
            "swift",
            "ruby",
            "toml",
            "xml",
            "sql",
            "objc",
          ],
        },
      },
    },
  },

  // @nuxtjs/llms 模块配置，生成 llms.txt 供 AI 爬虫读取
  llms: {
    // 站点域名，与 site.url 保持一致
    domain: process.env.NUXT_PUBLIC_SITE_URL || "https://chenyiren.top",
    title: "ArturoYi",
    description: "个人技术博客与知识库 — 记录学习、实践与思考",
  },

  // @nuxt/icon 图标模块配置
  icon: {
    clientBundle: {
      // 与 docus 默认一致：扫描 app 模板中的 i-* 类名；勿仅用 icons 覆盖以免丢失 scan
      scan: true,
      includeCustomCollections: true,
      // 动态来源图标（prose 文件名映射、.navigation.yml、socials 拼接等）scan 扫不到
      icons: [...proseCodeIcons],
    },
  },

  // Nuxt 生命周期钩子
  hooks: {
    // pnpm 无法解析 @nuxtjs/mdc 模块添加的嵌套 optimizeDeps 路径，改为扁平包名
    "vite:extendConfig"(config: ViteConfig) {
      if (config.optimizeDeps?.include) {
        config.optimizeDeps.include = config.optimizeDeps.include.map(
          (id: string) =>
            typeof id === "string" ? id.replace(/^@nuxtjs\/mdc > /, "") : id,
        );
      }
    },
  },
});
