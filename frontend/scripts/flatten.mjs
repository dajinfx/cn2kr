// 构建后展平产物：xxx/index.html → xxx.html，让 Cloudflare Pages 的正址变成不带尾斜杠的 /xxx
// 依据 Cloudflare Pages 规则：xxx.html → /xxx（无斜杠）；xxx/index.html → /xxx/（有斜杠）
import { readdirSync, renameSync, rmSync, existsSync, statSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'

const OUT = existsSync('.output/public') ? '.output/public' : 'dist'

// 1. 收集所有子目录里的 index.html（根目录 index.html 不动）
const toMove = []
function collect(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue
    const full = join(dir, e.name)
    if (existsSync(join(full, 'index.html'))) {
      toMove.push(join(full, 'index.html'))
    }
    collect(full)
  }
}
collect(OUT)

// 2. xxx/index.html → xxx.html（移到父目录，以目录名命名）
for (const idx of toMove) {
  const dir = dirname(idx)
  const target = join(dirname(dir), basename(dir) + '.html')
  renameSync(idx, target)
}

// 3. 清理空目录（展平后目录里若只剩 _payload.json 会保留，Cloudflare 对 /xxx/ 会按
//    auto-trailing-slash 重定向到 /xxx 或 404，由 _redirects 兜底；_payload.json 保留以加速客户端导航）
function cleanup(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue
    const full = join(dir, e.name)
    cleanup(full)
    const remaining = readdirSync(full)
    if (remaining.length === 0) {
      rmSync(full, { recursive: true, force: true })
    }
  }
}
cleanup(OUT)

console.log(`flatten: 展平 ${toMove.length} 个 index.html → *.html`)
