import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  title: "eardog's Status",
  description: '网盘、个人博客、音乐 API 与主服务器的实时状态',
  links: [
    { link: 'https://paeardog.top', label: 'Blog' },
    { link: 'https://drive.paeardog.top/', label: 'OpenList' },
    { link: 'https://github.com/paeardog', label: 'GitHub', highlight: true },
  ],
  group: {
    Website: ['blog', 'drive', 'me'],
    API: ['meting'],
    Server: ['server'],
  },
}

const workerConfig: WorkerConfig = {
  monitors: [
    {
      id: 'blog',
      name: 'eardogのRef:rain',
      method: 'GET',
      target: 'https://paeardog.top',
      expectedCodes: [200, 308],
      timeout: 10000,
      statusPageLink: 'https://paeardog.top',
      tooltip: '个人博客，apex 会 308 跳转到 www',
    },
    {
      id: 'drive',
      name: 'OpenList 网盘',
      method: 'GET',
      target: 'https://drive.paeardog.top/',
      expectedCodes: [200],
      timeout: 10000,
      statusPageLink: 'https://drive.paeardog.top/',
      tooltip: '自建 OpenList 网盘',
    },
    {
      id: 'me',
      name: '个人主页',
      method: 'GET',
      target: 'https://me.paeardog.top',
      expectedCodes: [200],
      timeout: 10000,
      statusPageLink: 'https://me.paeardog.top',
      tooltip: '个人主页，托管在 GitHub Pages',
    },
    {
      id: 'meting',
      name: 'Meting API',
      method: 'GET',
      target: 'https://api.qijieya.cn/meting/',
      expectedCodes: [200],
      timeout: 10000,
      tooltip: '音乐接入 API',
    },
    {
      id: 'server',
      name: '阿里云首尔 · 主服务器',
      method: 'GET',
      target: 'http://server.paeardog.top',
      expectedCodes: [200],
      timeout: 10000,
      tooltip: '主服务器 HTTP 入口',
    },
  ],
  notification: {
    timeZone: 'Asia/Shanghai',
    gracePeriod: 5,
  },
}

const maintenances: MaintenanceConfig[] = []

export { maintenances, pageConfig, workerConfig }
