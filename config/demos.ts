/**
 * 文档配套示例与站点收藏目录。
 *
 * 放置 zip：
 *   public/downloads/<category>/<filename>
 *   例：public/downloads/android/hidden-dex-minidemo.zip
 * 目录页是 /demos，zip 不能放在 public/demos/，否则会挡住该路由。
 *
 * 在文档中引用：
 *   ::demo-download
 *   ---
 *   demo: hidden-dex-minidemo
 *   ---
 *   ::
 *
 * category 与栏目 slug 对齐（android / ios / flutter …），
 * 也可用栏目目录名（3.android）。新增示例：放入 zip 并在下方登记。
 * 加入 zip 后如需显示体积，重启一次 nuxt dev。
 *
 * 不提供 zip、只跳到外部站点或仓库时，省略 filename，填写 href。
 * 目录页主按钮会打开该链接，不再显示下载。
 * 第三方站点用 category: "sites"。
 *
 * Git LFS（.gitattributes 已跟踪 public/downloads 下的 zip）：
 *   1. 安装：brew install git-lfs
 *   2. 每个克隆一次：git lfs install
 *   3. 放入 zip 后照常 git add / commit / push，二进制走 LFS
 *   克隆后若下载卡片体积不对或 zip 打不开：git lfs pull
 *   GitHub 免费额度约 1 GB 存储 / 1 GB 月流量，大包注意配额。
 */
export type DemoProject = {
  /** 文档组件 `demo` 属性使用的稳定 id */
  id: string;
  title: string;
  description: string;
  /** 分类：android / ios / flutter / web … */
  category: string;
  /** 位于 public/downloads/<category>/ 下的 zip 文件名。外链示例可省略 */
  filename?: string;
  /** 外链。设置后主按钮打开该地址，不再下载 zip */
  href?: string;
  /** 对应文档路径，目录页会显示「查看文档」 */
  docs?: string;
  icon?: string;
  tags?: string[];
};

export const demoProjects: DemoProject[] = [
  {
    id: "hidden-dex-minidemo",
    title: "hidden-dex-minidemo",
    description:
      "把业务实现编成加密 DEX。运行时由 so 解密后在内存里加载。主 DEX 只保留公开接口。",
    category: "android",
    filename: "hidden-dex-minidemo.zip",
    docs: "/android/hidden-hardening",
    icon: "i-lucide-shield",
    tags: ["HiddenDEX", "加固"],
  },
  {
    id: "lockify",
    title: "Lockify",
    description:
      "纯本地的密码保存应用。账号、银行卡、证件和笔记只写在当前设备上，不设账号、不上云。",
    category: "flutter",
    href: "https://github.com/ArturoYi/Lockify",
    docs: "/blog/lockify",
    icon: "i-lucide-lock",
    tags: ["Flutter", "本地存储"],
  },
  {
    id: "fast-package",
    title: "fast_package",
    description:
      "轻量 Flutter 工具包。防抖节流、异步队列、Toast、刷新、侧滑和动画列表，只依赖 Flutter SDK。",
    category: "flutter",
    href: "https://github.com/ArturoYi/fast_package",
    docs: "/blog/fast-package",
    icon: "i-simple-icons-flutter",
    tags: ["Flutter", "UI"],
  },
  {
    id: "picdepot",
    title: "PicDepot",
    description:
      "只靠 Cloudflare 的自建图床。元数据在 D1，文件在 R2，看图走公网直链。",
    category: "web",
    href: "https://github.com/ArturoYi/PicDepot",
    docs: "/blog/picdepot",
    icon: "i-lucide-images",
    tags: ["Nuxt", "Cloudflare"],
  },
  {
    id: "workbuddy",
    title: "WorkBuddy",
    description:
      "腾讯出品的全场景 AI 办公工作台。用自然语言下达任务，自主规划执行并交付文档、表格、PPT 等成果。",
    category: "sites",
    href: "https://www.workbuddy.cn/",
    icon: "i-lucide-sparkles",
    tags: ["腾讯", "AI 办公"],
  },
  {
    id: "ardot",
    title: "Ardot",
    description:
      "腾讯设计出品的 AI 智能设计工具。支持文生 UI、矢量编辑、多人协作，以及设计到开发交付。",
    category: "sites",
    href: "https://ardot.tencent.com/",
    icon: "i-lucide-pen-line",
    tags: ["腾讯", "设计"],
  },
];

export function findDemoById(id: string): DemoProject | undefined {
  return demoProjects.find((item) => item.id === id);
}

/** 相对 public/downloads/ 的路径，与扫描模块、下载 URL 共用 */
export function demoAssetKey(demo: { category: string; filename: string }): string {
  return `${demo.category}/${demo.filename}`;
}

export function demoDownloadPath(demo: {
  category: string;
  filename: string;
}): string {
  return `/downloads/${demoAssetKey(demo)}`;
}

export function listDemoCategoryTokens(): string[] {
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const demo of demoProjects) {
    const token = demo.category.trim().toLowerCase();
    if (!token || seen.has(token)) continue;
    seen.add(token);
    tokens.push(token);
  }
  return tokens;
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"] as const;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unit]}`;
}
