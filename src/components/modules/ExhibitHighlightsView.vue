<script setup lang="ts">
interface ExhibitItem {
  id: string
  name: string
  period: string
  image: string
  description: string
  sourceUrl: string
}

const exhibits: ExhibitItem[] = [
  {
    id: 'sun-bird',
    name: '太阳神鸟金饰',
    period: '商周时期',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/%E5%A4%AA%E9%98%B3%E7%A5%9E%E9%B8%9F%E9%87%91%E9%A5%B0%20Golden%20Sun%20Bird.png',
    description: '直径约12.5厘米，采用镂空工艺呈现“四鸟绕日”，是金沙遗址最具代表性的金器之一。',
    sourceUrl: 'https://cn.chinadaily.com.cn/a/202310/18/WS652fa59ca310d5acd876aa08.html',
  },
  {
    id: 'gold-mask',
    name: '金面具',
    period: '商周时期',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Golden%20Mask%20in%20Jinsha%20Site%20Museum.jpg',
    description: '薄金片捶揲成形，体量与保存状态在同期发现中极具代表性，体现古蜀高超金工技艺。',
    sourceUrl: 'https://www.jinshasitemuseum.com/seardetail/703',
  },
  {
    id: 'jade-cong',
    name: '十节玉琮',
    period: '商周时期',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jade%20Cong%20Jinsha.JPG',
    description: '多节分段的玉琮形制鲜明，常被视作金沙礼制与祭祀体系的重要实物线索。',
    sourceUrl: 'https://www.jinshasitemuseum.com/seardetail/2345',
  },
  {
    id: 'stone-tiger',
    name: '石虎',
    period: '商周时期',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jinsha%20Stone%20Tiger%20Tails.jpg',
    description: '石质动物造像多见于祭祀相关遗存，反映古蜀人对自然与神灵的象征表达。',
    sourceUrl: 'https://en.wikipedia.org/wiki/Jinsha_site',
  },
]
</script>

<template>
  <section class="details-generic glass-card">
    <div class="exhibit-head">
      <h2>展品介绍</h2>
      <p>精选金沙遗址博物馆代表文物，支持点击来源查看详情。</p>
    </div>

    <div class="exhibit-grid">
      <article v-for="item in exhibits" :key="item.id" class="exhibit-card">
        <img :src="item.image" :alt="item.name" loading="lazy" referrerpolicy="no-referrer" />
        <div class="exhibit-body">
          <h3>{{ item.name }}</h3>
          <p class="exhibit-period">{{ item.period }}</p>
          <p class="exhibit-desc">{{ item.description }}</p>
          <a :href="item.sourceUrl" target="_blank" rel="noopener noreferrer">查看来源</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.exhibit-head h2 {
  margin: 0;
  font-size: 22px;
}

.exhibit-head p {
  margin: 8px 0 0;
  color: var(--ui-muted);
  font-size: 14px;
}

.exhibit-grid {
  margin-top: 14px;
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.exhibit-card {
  overflow: hidden;
  border: 1px solid var(--ui-line);
  border-radius: 14px;
  background: #fff9f1;
}

.exhibit-card img {
  width: 100%;
  height: 170px;
  object-fit: cover;
  display: block;
  background: #efe5d8;
}

.exhibit-body {
  padding: 10px 12px 12px;
}

.exhibit-body h3 {
  margin: 0;
  font-size: 16px;
}

.exhibit-period {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--ui-muted);
}

.exhibit-desc {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ui-text);
}

.exhibit-body a {
  margin-top: 8px;
  display: inline-block;
  font-size: 12px;
  color: #6d5336;
  text-decoration: none;
}

.exhibit-body a:hover {
  text-decoration: underline;
}
</style>
