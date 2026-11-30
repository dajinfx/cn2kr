<template>
  <div class="container">
    <div class="tools-hero">
      <h1>실용 도구</h1>
      <p>중국 직구·여행에 필요한 계산기를 모았습니다</p>
    </div>

    <div class="tools-grid tools-grid--3">
      <!-- 汇率计算器 1 / 2 -->
      <section v-for="(calc, idx) in calcs" :key="idx" class="tool-card">
        <h2 class="tool-title">환율 계산기 {{ idx + 1 }}</h2>
        <p class="tool-note">
          실시간 환율입니다. 한 칸에 입력하면 나머지 통화가 자동으로 연동됩니다.
        </p>

        <div class="rate-rows">
          <div class="rate-row rate-row--head">
            <span class="head-input">금액</span>
            <span class="head-name">통화</span>
            <span class="head-rate">환율</span>
          </div>

          <label class="rate-row rate-row--base">
            <input v-model.number="calc.krw" type="number" min="0" step="any" inputmode="decimal" class="rate-row-input" />
            <span class="rate-row-name">원 (KRW)</span>
            <span class="rate-row-rate">기준 통화</span>
          </label>

          <label v-for="c in CURRENCIES" :key="c.code" class="rate-row">
            <input
              v-model.number="calc.amounts[c.code]"
              type="number"
              min="0"
              step="any"
              inputmode="decimal"
              class="rate-row-input"
            />
            <span class="rate-row-name">{{ c.name }} ({{ c.code }})</span>
            <span class="rate-row-rate">{{ scaleLabel(c) }} ≈ {{ fmtRate(c) }}</span>
          </label>
        </div>

        <p v-if="loading" class="tool-live">⏳ 실시간 환율을 불러오는 중…</p>
        <p v-else-if="liveTime" class="tool-live">🔄 {{ liveTime }} 기준 · 실시간 자동 갱신</p>
        <p v-else class="tool-live tool-live--warn">⚠️ 실시간 환율을 불러오지 못해 기본값을 표시합니다</p>
      </section>

      <!-- 差异表：计算器1 - 计算器2 -->
      <section class="tool-card">
        <h2 class="tool-title">차이</h2>
        <p class="tool-note">환율 계산기 1 − 환율 계산기 2</p>

        <div class="rate-rows">
          <div class="rate-row rate-row--head">
            <span class="head-input">차이</span>
            <span class="head-name diff-head-name">통화</span>
          </div>

          <div class="rate-row diff-row">
            <span class="diff-val" :class="diffClass(calcs[0].krw - calcs[1].krw)">
              {{ fmtDiff(calcs[0].krw - calcs[1].krw, 0) }}
            </span>
            <span class="diff-cur">원 (KRW)</span>
          </div>

          <div v-for="c in CURRENCIES" :key="c.code" class="rate-row diff-row">
            <span class="diff-val" :class="diffClass(calcs[0].amounts[c.code] - calcs[1].amounts[c.code])">
              {{ fmtDiff(calcs[0].amounts[c.code] - calcs[1].amounts[c.code], c.decimals) }}
            </span>
            <span class="diff-cur">{{ c.name }} ({{ c.code }})</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 翻译工具：Glass Translate（玻璃拟态卡片） -->
    <section class="translate-card">
      <div class="translate-glass">
        <div class="translate-mark" aria-hidden="true">
          <span class="translate-mark-zh">中</span>
          <span class="translate-mark-arrow">→</span>
          <span class="translate-mark-kr">한</span>
        </div>
        <div class="translate-body">
          <h2 class="tool-title">번역 도구 <span class="translate-badge">Glass Translate</span></h2>
          <p class="translate-desc">유리창을 움직이듯, 복사·붙여넣기 없이 중국어를 한국어로 바로 번역합니다.</p>
          <ul class="translate-features">
            <li>웹페이지 · 이미지 · PDF</li>
            <li>원하는 영역만 즉시 번역</li>
            <li>원문과 번역을 나란히 확인</li>
          </ul>
        </div>
        <a
          class="translate-cta"
          href="https://chromewebstore.google.com/detail/glass-translate/bmpngbhognccelolocmldfiobljjfnco"
          target="_blank"
          rel="noopener noreferrer"
        >
          Chrome에 추가 <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

// ===== 汇率计算器（两个实例共用同一套实时汇率） =====
// rate = 1 단위 통화의 원(KRW) 가치. scale = 표시용 단위(동은 1000).
const CURRENCIES = reactive([
  { code: 'USD', name: '달러', scale: 1, decimals: 2, rate: 1337 },
  { code: 'CNY', name: '위안', scale: 1, decimals: 2, rate: 200 },
  { code: 'JPY', name: '엔', scale: 1, decimals: 0, rate: 8.36 },
  { code: 'EUR', name: '유로', scale: 1, decimals: 2, rate: 1452 },
  { code: 'VND', name: '동', scale: 1000, decimals: 0, rate: 0.052 },
])

const loading = ref(true)
const liveTime = ref('')

function roundTo(v, d) {
  const f = Math.pow(10, d)
  return Math.round(v * f) / f
}

// 每个计算器：独立 KRW 基准 + 各币种联动输入（get/set computed）
function makeCalculator(initialKrw) {
  const state = reactive({ krw: initialKrw, amounts: {} })
  for (const c of CURRENCIES) {
    state.amounts[c.code] = computed({
      get: () => (c.rate ? roundTo(state.krw / c.rate, c.decimals) : 0),
      set: (v) => {
        const n = Number(v)
        if (!isFinite(n) || n < 0) return
        if (c.rate) state.krw = Math.round(n * c.rate)
      },
    })
  }
  return state
}

const calcs = [makeCalculator(10000), makeCalculator(10000)]

function scaleLabel(c) {
  return c.scale === 1 ? '1' : c.scale.toLocaleString('ko-KR')
}

function fmtRate(c) {
  const scaled = c.rate * c.scale
  return scaled.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) + '원'
}

function fmtDiff(v, decimals) {
  const r = roundTo(v, decimals)
  const s = Math.abs(r).toLocaleString('ko-KR', { maximumFractionDigits: decimals })
  return r > 0 ? '+' + s : r < 0 ? '-' + s : s
}

function diffClass(v) {
  if (v > 0) return 'diff-pos'
  if (v < 0) return 'diff-neg'
  return ''
}

// 拉取实时汇率（免费公开 API，打开页面即调用；两个计算器共享）
async function loadRates() {
  loading.value = true
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/KRW', { cache: 'no-store' })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const data = await res.json()
    if (data.result !== 'success' || !data.rates) throw new Error('bad payload')
    // base = KRW，rates[X] = 1 KRW 能换多少 X；取倒数得 1 X = ? KRW
    for (const c of CURRENCIES) {
      if (data.rates[c.code]) c.rate = 1 / data.rates[c.code]
    }
    liveTime.value = (data.time_last_update_utc || '').slice(0, 10)
  } catch {
    liveTime.value = ''
  } finally {
    loading.value = false
  }
}

onMounted(loadRates)

useSeoMeta({
  title: '실용 도구 — cn2kr',
  description: '중국 직구·여행에 필요한 환율 계산기.',
})
</script>
