<template>
  <main class="desk container">
    <aside class="rail">
      <h2>실용 가이드</h2>
      <section v-for="guide in guides" :key="guide.path">
        <NuxtLink :to="guide.path">
          <strong class="channel">{{ guide.label }}</strong>
          <span class="topic-hint">{{ guide.title }}</span>
        </NuxtLink>
      </section>
    </aside>
    <div class="stream">
      <NuxtLink v-if="lead" class="headline" :to="lead.path">
        <img :src="lead.meta?.image" alt="" fetchpriority="high">
        <small>{{ lead.meta?.category }} · {{ formatDate(lead.meta?.date) }}</small>
        <h1>{{ lead.title }}</h1>
      </NuxtLink>
      <div class="briefs">
        <NuxtLink v-for="p in rankPosts" :key="p.path" :to="p.path">
          <img :src="p.meta?.image" alt=""><strong>{{ p.title }}</strong>
        </NuxtLink>
      </div>
      <h2>최신 기사</h2>
      <NuxtLink class="row" v-for="p in feedPosts" :key="p.path" :to="p.path">
        <div><small>{{ p.meta?.category }} · {{ formatDate(p.meta?.date) }}</small><h3>{{ p.title }}</h3></div>
        <img :src="p.meta?.image" alt="" loading="lazy">
      </NuxtLink>
      <button v-if="feedPosts.length < allRestPosts.length" class="load-more" @click="loadMore">기사 더 보기</button>
    </div>
    <aside><h2>생활 도구</h2><NuxtLink class="exchange-card" to="/tools">
        <span class="currency-strip" aria-hidden="true"><b>₩</b><b>$</b><b>€</b><b>¥</b><i>⇄</i></span>
        <strong>환율계산기 <span aria-hidden="true">↗</span></strong>
        <small>원하는 통화에 금액을 입력하면 다른 통화도 함께 계산돼요.</small>
      </NuxtLink>
      <a class="translator" href="https://chromewebstore.google.com/detail/glass-translate/bmpngbhognccelolocmldfiobljjfnco" target="_blank" rel="noopener noreferrer">
        <span class="lens" aria-hidden="true">文<span>가</span></span>
        <strong>Glass Translate</strong>
        <span class="summary">웹페이지·이미지·PDF에서 원하는 부분만 번역하세요.</span>
        <span class="store-link">Chrome 웹 스토어 ↗</span>
      </a>
      <NuxtLink class="utility" to="/search">기사 검색 ↗</NuxtLink><NuxtLink class="utility" to="/about">cn2kr 소개 ↗</NuxtLink>
    </aside>
  </main>
</template>
<script setup>

const { data: posts } = await useAsyncData('home-posts', () =>
  queryCollection('articles').all()
)

const sortedPosts = computed(() =>
  [...(posts.value || [])].sort((a, b) =>
    (b.meta?.date || '').localeCompare(a.meta?.date || '')
  )
)

const lead = computed(() => sortedPosts.value[0] || null)
const rankPosts = computed(() => sortedPosts.value.slice(1, 5))
const guideLabels = {
  'china-trip-payment-sim-setup-2026': '여행 전 준비',
  'china-cross-border-shipping-customs-guide': '배송과 통관',
  'china-high-speed-rail-korean-tips': '고속철 이용',
}
const guides = computed(() => sortedPosts.value.slice(5).flatMap(post => {
  const label = guideLabels[post.path.split('/').pop()]
  return label ? [{ path: post.path, title: post.title, label }] : []
}))
const allRestPosts = computed(() => sortedPosts.value.slice(5).filter(
  post => !guides.value.some(guide => guide.path === post.path)
))


const visibleCount = ref(12)
const feedPosts = computed(() => allRestPosts.value.slice(0, visibleCount.value))

function loadMore() {
  visibleCount.value += 12
}

function formatDate(d) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
  } catch {
    return d
  }
}

useSeoMeta({
  title: 'cn2kr — 중국 테크·여행·직구',
  description: '중국의 테크 · 여행 · 직구를 한국 시선으로 소개합니다. 중국 직구, 여행, 테크 실전 정보를 매일 업데이트합니다.',
  ogTitle: 'cn2kr — 중국 테크·여행·직구',
  ogDescription: '중국의 테크 · 여행 · 직구를 한국 시선으로 소개합니다.',
  ogUrl: 'https://cn2kr.net',
})
</script>

<style scoped>
:global(body:has(.desk.container)) {
  background:
    radial-gradient(ellipse 64% 620px at 0% 0%, #b7ebff 0%, transparent 82%),
    radial-gradient(ellipse 55% 510px at 100% 0%, #fff0af 0%, transparent 82%),
    #fff;
}
.desk {display:grid;grid-template-columns:minmax(140px,.85fr) minmax(0,3.1fr) minmax(150px,.9fr);gap:clamp(18px,2.3vw,36px);padding-block:28px 60px;color:#162032;}
.desk h2 {border-top:3px solid #192333;padding-top:10px;font-size:1.1rem;}
.rail section,.utility,.row {border-bottom:1px solid #cfd5de;padding-block:15px;}
.channel,.channel-story,.utility,.headline,.tool strong {display:block;}
.channel,.desk small {font-weight:750;color:#204cd6;}
.channel-story {font-size:.9rem;line-height:1.48;margin-top:6px;}
.headline img,.row img,.briefs img {width:100%;object-fit:cover;}
.headline img {aspect-ratio:2.55;}
.headline small {display:block;margin-top:12px;}
.headline h1 {font-size:clamp(1.7rem,3vw,2.75rem);line-height:1.18;letter-spacing:-.055em;}
.stream,.channel-story,.tool {word-break:keep-all;overflow-wrap:anywhere;}
.briefs {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px;margin:20px 0 30px;}
.briefs a {display:grid;align-items:center;grid-template-columns:76px 1fr;gap:10px;font-size:.96rem;line-height:1.38;}
.briefs img {aspect-ratio:1.25;}
.briefs strong {display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;}
.row {display:grid;grid-template-columns:1fr 24%;align-items:center;gap:20px;}
.row img {aspect-ratio:1.65;}
.row h3 {line-height:1.35;}
.desk a:hover {text-decoration:underline;text-underline-offset:3px;}
@media(max-width:850px){.desk {grid-template-columns:minmax(0,1fr) 160px;} .rail {grid-column:1/-1;display:flex;gap:16px;flex-wrap:wrap;} .rail h2,.channel-story {display:none;} .rail section {padding:0;border:0;}}
@media(max-width:640px){.desk {display:flex;flex-direction:column;padding-inline:16px;gap:16px;} .rail {gap:10px;font-size:.85rem;} .briefs {grid-template-columns:1fr;} .headline img {aspect-ratio:1.95;} }
.translator {display:grid; gap:9px; margin:12px 0 4px; padding:18px 15px 14px; border:1px solid #c1d3ef; border-radius:10px; background:linear-gradient(145deg,#e1f4ff,#f6f5ff 72%); color:#172e53;}
.lens {position:relative;display:grid;place-items:center;width:36px;height:36px;margin-bottom:7px;border:1px solid white;border-radius:10px;background:#d1e4ff;color:#204aa1;font-weight:800;box-shadow:0 2px 6px #253c661a;}
.lens span {position:absolute;right:-10px;bottom:-4px;background:#284cad;color:white;border:2px solid #eff5ff;border-radius:7px;padding:0 4px;font-size:12px;}
.translator strong {font-size:1.18rem;line-height:1.2;letter-spacing:-.035em;}
.summary {font-size:.84rem;line-height:1.5;color:#41546c;}
.store-link {border-top:1px solid #c8d5e8;padding-top:9px;color:#2149a0;font-size:.81rem;font-weight:750;}
.desk .translator:hover {border-color:#769bd7;text-decoration:none;}
.translator:hover .store-link,.translator:focus-visible .store-link {text-decoration:underline;}
@media(max-width:850px){.rail {display:block;order:2;} .rail h2 {display:block;} .rail section {padding-block:12px;border-bottom:1px solid #cfd5de;}}
.topic-hint {display:block;margin-top:6px;font-size:.85rem;color:#495b70;word-break:keep-all;}
.exchange-card {display:grid;gap:6px;margin:16px 0 4px;padding:18px 16px;border:1px solid #eac3ab;border-radius:12px;color:#462719;background:radial-gradient(ellipse at top right,#ffc7ae,transparent 70%),linear-gradient(125deg,#fff6dc,#ffe7d4);box-shadow:0 3px 10px #7034180d;}
.currency-strip {display:flex;align-items:center;margin-bottom:10px;padding-left:2px;}
.currency-strip b {display:grid;place-items:center;width:29px;height:29px;margin-left:-2px;border:2px solid #fff3df;border-radius:50%;background:#904527;color:white;font:700 15px/1 system-ui;}
.currency-strip b:nth-child(even) {background:#ffe0ac;color:#61321e;}
.currency-strip i {margin-left:7px;font:700 19px/1 system-ui;color:#884528;}
.exchange-card strong {display:flex;align-items:center;justify-content:space-between;font-size:1.18rem;}
.exchange-card strong span {font-size:.95rem;}
.desk .exchange-card small {color:#684634;font-weight:500;line-height:1.5;word-break:keep-all;}
.desk .exchange-card:hover,.desk .exchange-card:focus-visible {border-color:#a85730;text-decoration:none;box-shadow:0 4px 14px #70341821;}
</style>