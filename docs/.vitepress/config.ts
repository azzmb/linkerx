import { defineConfig } from 'vitepress'

const HOSTNAME = 'https://info.linkerx.org'
const SITE_DESCRIPTION = '基于 GOST 的流量转发面板，集中管理主机、转发链、多路径 ECMP/Bonding、端口规则与流量套餐。'

const telegramSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.3 3.6 2.4 10.9c-1.3.5-1.3 1.2-.2 1.6l4.9 1.6L18.4 7c.5-.3.9-.1.5.2l-9.1 8.2-.3 4.8c.6 0 .8-.3 1.1-.6l2.4-2.3 5.1 3.8c1 .5 1.6.2 1.9-.9l3.1-15.1c.3-1.4-.6-2-1.8-1.5Z"/></svg>'

export default defineConfig({
  lang: 'zh-CN',
  title: 'LinkerX',
  description: SITE_DESCRIPTION,
  appearance: 'force-dark',
  sitemap: {
    hostname: HOSTNAME,
  },
  markdown: {
    codeCopyButtonTitle: '复制代码',
  },
  head: [
    ['link', { rel: 'icon', href: '/linkerx.svg' }],
    ['meta', { name: 'theme-color', content: '#060912' }],
    ['meta', { property: 'og:site_name', content: 'LinkerX' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${HOSTNAME}/og-cover.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${HOSTNAME}/og-cover.png` }],
  ],
  transformHead({ pageData }) {
    const rel = pageData.relativePath
      .replace(/(?:^|\/)index\.md$/, '')
      .replace(/\.md$/, '.html')
    const url = rel ? `${HOSTNAME}/${rel}` : `${HOSTNAME}/`
    const isCustomTitle = pageData.frontmatter?.titleTemplate === false
    const title = pageData.title
      ? isCustomTitle
        ? pageData.title
        : `${pageData.title} | LinkerX`
      : 'LinkerX 流量转发面板'
    const description = pageData.description || SITE_DESCRIPTION
    return [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    ]
  },
  themeConfig: {
    logo: '/linkerx.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '功能介绍', link: '/#features' },
      { text: '快速开始', link: '/getting-started' },
      { text: '使用指南', link: '/guide', activeMatch: '^/(guide|panel/|agent/|features/|troubleshooting)' },
    ],
    socialLinks: [
      { icon: { svg: telegramSvg }, link: 'https://t.me/Impart_Chat', ariaLabel: 'Telegram 交流群' },
    ],
    sidebar: [
      {
        text: '入门与帮助',
        collapsed: false,
        items: [
          { text: '快速开始', link: '/getting-started' },
          { text: '使用指南', link: '/guide' },
          { text: '常见问题', link: '/troubleshooting' },
        ],
      },
      {
        text: '控制面板',
        collapsed: false,
        items: [
          { text: '安装控制面板', link: '/panel/install' },
          { text: '系统设置与授权', link: '/panel/settings' },
          { text: '备份、恢复与升级', link: '/panel/backup' },
          { text: '卸载控制面板', link: '/panel/uninstall' },
        ],
      },
      {
        text: 'Agent 节点',
        collapsed: false,
        items: [
          { text: '安装 Agent', link: '/agent/install' },
          { text: '更新与维护 Agent', link: '/agent/update' },
          { text: '卸载 Agent', link: '/agent/uninstall' },
        ],
      },
      {
        text: '主机与转发配置',
        collapsed: false,
        items: [
          { text: '主机管理与端口迁移', link: '/features/hosts' },
          { text: '链路管理与传输服务', link: '/features/chains' },
          { text: '端口转发', link: '/features/rules' },
          { text: '多链负载、ECMP 与叠加', link: '/features/multipath' },
        ],
      },
      {
        text: '监控与权限管理',
        collapsed: false,
        items: [
          { text: '仪表盘与主机监控', link: '/features/monitor' },
          { text: '准入与协议策略', link: '/features/access' },
          { text: '用户与用户组', link: '/features/users' },
          { text: '流量计费与套餐', link: '/features/billing' },
          { text: '批量操作与运维审计', link: '/features/audit' },
        ],
      },
    ],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '文档菜单',
    returnToTopLabel: '回到顶部',
    notFound: {
      title: '页面不存在',
      quote: '你访问的文档可能已移动或链接有误，可以返回首页或使用顶部搜索查找内容。',
      linkLabel: '返回首页',
      linkText: '返回首页',
    },
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize(text) {
              if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
                const words = new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text)
                return Array.from(words).filter(word => word.isWordLike).map(word => word.segment)
              }
              return text.split(/[\s\-_/.,:;()[\]{}]+/).filter(Boolean)
            },
          },
          searchOptions: { combineWith: 'AND', prefix: true, fuzzy: 0.2 },
        },
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                displayDetails: '显示详情',
                resetButtonTitle: '清空搜索',
                noResultsText: '没有找到相关内容',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
              },
            },
          },
        },
      },
    },
  },
})
