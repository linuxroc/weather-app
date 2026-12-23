 ---
  # 天气小程序

  基于微信小程序的天气查询应用，支持和风天气（QWeather）和彩云天气
  API，提供实时天气、逐小时预报、逐日预报及分钟级降雨信息。

  ## 预览

  | 实时天气 / 分钟级降水 | 24 小时 / 7 日预报 |
  |:---:|:---:|
  | <img src="./111.jpg" width="280" /> | <img src="./222.jpg" width="280" /> |

  ## 功能

  - 实时天气数据展示
  - 逐小时天气预报
  - 7 天天气预报
  - 分钟级降雨预测
  - 动态背景随天气、昼夜变化（iOS 天气风格的磨砂卡片界面）
  - 多城市管理
  - AI 生活建议

  ## 项目结构

  ```
  ├── miniprogram/
  │   ├── components/
  │   │   ├── advice-drawer/      # AI 生活建议
  │   │   ├── daily-forecast/     # 每日预报
  │   │   ├── hourly-forecast/    # 逐小时预报
  │   │   ├── minutely-rain/      # 分钟级降雨
  │   │   ├── dynamic-bg/         # 动态天气背景
  │   │   ├── glyph/              # SF Symbols 风格线性图标
  │   │   └── weather-icon/       # 天气图标
  │   ├── pages/
  │   │   ├── index/              # 主页
  │   │   └── city/               # 城市管理
  │   └── utils/
  │       └── weather-view.js     # 首页信息卡片的展示数据
  ├── server/                     # Node.js 后端
  └── worker/                     # Cloudflare Worker（Hono 框架）
  ```

  ## 依赖 API

  | API | 用途 |
  |-----|------|
  | [和风天气 QWeather](https://dev.qweather.com/) | 实时、逐小时、逐日预报（默认） |
  | [彩云天气](https://docs.caiyunapp.com/) | 预报要点；分钟级降水（需企业套餐，没有时自动改用和风）（可选） |

  ## 部署

  ### 小程序

  在微信开发者工具中导入 `miniprogram/` 目录，配置 `project.config.json` 中的 AppID。

  ### 服务端

  ```bash
  cd server
  npm install
  node index.js
  ```

  ### Cloudflare Worker

  ```bash
  cd worker
  npm install

  # 配置 Secrets
  npx wrangler secret put QWEATHER_BASE_URL   # 和风天气 API 基础地址
  npx wrangler secret put QWEATHER_GEO_URL    # 和风天气 GEO 地理位置地址
  npx wrangler secret put QWEATHER_KEY        # 和风天气 API Key
  npx wrangler secret put CAIYUN_BASE_URL     # 彩云天气 API 地址，https://api.caiyunapp.com（可选）
  npx wrangler secret put CAIYUN_TOKEN        # 彩云天气 Token（可选，提供预报要点）

  npx wrangler deploy
  ```