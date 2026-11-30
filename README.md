# cn2kr

面向韩国读者的中文资讯门户，覆盖中国科技、旅行、购物和社会话题。

## 本地预览

在 frontend 目录运行 npm install 安装依赖，再运行 npm run dev。浏览器打开 http://localhost:3000。

## 内容与发布

Python 采集中文信息源，通过 DeepSeek 整理为韩文文章。文章保存在 frontend/content/articles，图片保存在 frontend/public/images。Nuxt 4 读取 Markdown 并生成静态页面，Cloudflare Pages 托管站点，Supabase 提供点赞与评论。

修改先在 uat 分支部署并验收，通过后再合并到 main。详见 [项目状态](PROJECT_STATUS.md) 和 [部署说明](SETUP_DEPLOY.md)。