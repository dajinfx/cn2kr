<template>
  <main class="desk container">
    <nav class="rail" aria-label="채널">
      <h2>채널</h2>
      <section v-for="cat in channels" :key="cat.slug">
        <NuxtLink class="channel" :to="`/category/${cat.slug}`">{{ cat.name }} ↗</NuxtLink>
        <NuxtLink v-if="cat.article" class="channel-story" :to="cat.article.path">{{ cat.article.title }}</NuxtLink>
      </section>
    </nav>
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
    <aside><h2>생활 도구</h2><NuxtLink class="tool" to="/tools"><span aria-hidden="true">¥ → ₩</span><strong>환율·관세 계산기 ↗</strong></NuxtLink>
      <NuxtLink class="utility" to="/search">기사 검색 ↗</NuxtLink><NuxtLink class="utility" to="/about">cn2kr 소개 ↗</NuxtLink>
    </aside>
  </main>
</template>
<script setup>
import { CATEGORIES, categoryColor } from '~/composables/useCategories'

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
const allRestPosts = computed(() => sortedPosts.value.slice(5))

const channels = computed(() => CATEGORIES.map(cat => ({
  ...cat,
  article: allRestPosts.value.find(post => post.meta?.category === cat.name)
})))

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
.desk {display:grid;grid-template-columns:minmax(140px, .85fr) minmax(0,3.1fr) minmax(150px,.9fr);gap:clamp(18px,2.3vw,36px);padding-block:28px 60px;color:#162032;}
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
.tool {display:block;background:#1e43c9;color:white;padding:16px;margin:16px 0 4px;}
.tool span {display:block;font-size:1.95rem;font-weight:850;letter-spacing:-.06em;margin-bottom:16px;}
.desk a:hover {text-decoration:underline;text-underline-offset:3px;}
@media(max-width:850px){.desk {grid-template-columns:minmax(0,1fr) 160px;} .rail {grid-column:1/-1;display:flex;gap:16px;flex-wrap:wrap;} .rail h2,.channel-story {display:none;} .rail section {padding:0;border:0;}}
@media(max-width:640px){.desk {display:flex;flex-direction:column;padding-inline:16px;gap:16px;} .rail {gap:10px;font-size:.85rem;} .briefs {grid-template-columns:1fr;} .headline img {aspect-ratio:1.95;} }
</style>