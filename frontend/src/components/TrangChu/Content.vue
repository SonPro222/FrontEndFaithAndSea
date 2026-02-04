<template>
  <div class="art-gallery-page">

    <section class="hero-slideshow-section">
      <div class="slides-overlay-gradient"></div>
      <div v-for="(slide, index) in slides"
           :key="slide.id"
           class="slide-item"
           :class="{ 'active': activeIndex === index }">

        <img :src="getOptimizedUrl(slide.url, 1920)"
             class="slide-image-element"
             :alt="slide.title"
             :loading="index === 0 ? 'eager' : 'lazy'" />

        <div class="container hero-content-container d-flex justify-content-center align-items-center text-center">
          <div class="content-box">
            <span class="category-tag">{{ slide.category }}</span>
            <h1 class="art-title">{{ slide.title }}</h1>
            <p class="art-description mx-auto">{{ slide.description }}</p>
            <div class="cta-group">
              <button class="btn btn-explore" @click="goToArtworkDetail(slide.id)">
                Khám phá tác phẩm
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="hero-footer">
        <div class="container d-flex justify-content-center">
          <div class="slide-indicators">
            <span v-for="(_, index) in slides"
                  :key="'ind-'+index"
                  :class="{ 'active': activeIndex === index }"
                  @click="activeIndex = index">
            </span>
          </div>
        </div>
      </div>
    </section>

    <div class="main-content-wrapper">
      <div class="container">

        <div v-for="item in titleList"
             :key="item.id || 'title-'+item.mainTitle"
             class="section-header reveal-element reveal-up">
          <span class="section-label">{{ item.subTitle }}</span>
          <h2 class="section-title">{{ item.mainTitle }}</h2>
        </div>

        <div class="collection-grid">
          <div v-for="(item, idx) in displayCollections"
               :key="'col-'+item.id"
               class="collection-item reveal-element reveal-up"
               :style="{ transitionDelay: (idx % 3 * 0.1) + 's' }"
               @click="handleCollectionClick(item.id)">
            <div class="image-zoom-wrapper">
              <img :src="getOptimizedUrl(item.thumbnailUrl, 600)" class="collection-img" :alt="item.title" loading="lazy">
            </div>
            <div class="collection-overlay">
              <span class="collection-icon">✦</span>
              <span class="collection-text">{{ item.title }}</span>
              <span class="collection-sub">Xem bộ sưu tập</span>
            </div>
          </div>
        </div>

        <div class="load-more-container text-center reveal-element reveal-up" style="margin-top: -50px; margin-bottom: 100px;">
          <button v-if="visibleCollectionCount < totalCollectionsCount"
                  class="btn-control btn-load-more"
                  @click="loadMoreCollections">
            Xem thêm bộ sưu tập <span>↓</span>
          </button>
          <button v-if="visibleCollectionCount > 6"
                  class="btn-control btn-collapse ms-3"
                  @click="collapseCollections">
            Thu gọn <span>↑</span>
          </button>
        </div>

        <div v-if="homepageTitle2List.length > 0">
          <div v-for="(item, index) in homepageTitle2List"
               :key="'t2-'+index"
               class="section-header reveal-element reveal-up"
               style="margin-top: 50px;">
            <span class="section-label">{{ item.subTitle }}</span>
            <h2 class="section-title">{{ item.mainTitle }}</h2>
          </div>
        </div>

        <div class="articles-container">
          <div v-for="(article, index) in posts"
               :key="'art-'+article.id"
               class="row article-row reveal-element reveal-up"
               :class="{ 'flex-row-reverse': index % 2 !== 0 }">

            <div class="col-md-5 article-text-col">
              <div class="curator-note">
                <div class="article-meta">{{ formatDate(article.createdAt) }}</div>
                <h3 class="article-title">{{ article.title }}</h3>

                <div class="article-content-wrapper">
                  <p class="article-desc">
                    {{ article.isExpanded ? article.cleanContent : article.shortDesc }}
                    <span v-if="!article.isExpanded && article.cleanContent.length > 180">...</span>
                  </p>

                  <div class="mt-3">
                    <button class="btn-text-toggle" @click="toggleArticle(article)">
                      {{ article.isExpanded ? 'Thu gọn' : 'Xem chi tiết' }}
                    </button>
                    <span class="mx-2 text-muted">|</span>
                    <button class="read-more-btn" @click="handlePostClick(article.id)">
                      Đến trang bài viết →
                    </button>
                  </div>
                </div>

              </div>
            </div>

            <div class="col-md-7 article-image-col">
              <div class="article-image-wrapper" @click="handlePostClick(article.id)">
                <img :src="getOptimizedUrl(article.imageUrl || 'https://via.placeholder.com/600x400', 800)"
                     class="article-img"
                     :alt="article.title"
                     loading="lazy"
                     decoding="async">
              </div>
            </div>
          </div>

          <div class="load-more-container text-center reveal-element reveal-up">
            <button v-if="hasMorePosts"
                    class="btn-control btn-load-more"
                    @click="fetchPosts"
                    :disabled="loadingPosts">
              {{ loadingPosts ? 'Đang tải...' : 'Xem thêm bài viết' }} <span>↓</span>
            </button>
            <p v-else class="text-muted mt-3 small">Đã hiển thị hết bài viết</p>
          </div>
        </div>

      </div>

      <section v-if="poster" class="poster-section reveal-element reveal-up">
        <div class="container poster-container">
          <div class="row g-0 poster-row">
            <div class="col-lg-6 col-md-12 poster-col-image">
              <div class="poster-image-wrapper">
                <img :src="getOptimizedUrl(poster.imageUrl, 1000)" class="poster-img" :alt="poster.mainTitle" loading="lazy">
              </div>
            </div>
            <div class="col-lg-6 col-md-12 poster-col-content">
              <div class="poster-content-inner" :style="{ color: poster.textColor || '#1a1a1a' }">
                <div class="poster-header">
                  <span class="poster-tag">
                    {{ poster.subtitle }}
                    <span v-if="poster.artistname"> • {{ poster.artistname }}</span>
                  </span>
                  <h2 class="poster-title">{{ poster.mainTitle }}</h2>
                  <div class="gold-divider"></div>
                </div>
                <div class="poster-body">
                  <p class="poster-text">{{ poster.content }}</p>
                </div>
                <div class="poster-footer-info">
                  <div class="info-item" v-if="poster.location">
                    <span class="info-label">Địa điểm:</span><span class="info-value">{{ poster.location }}</span>
                  </div>
                  <div class="info-item" v-if="poster.eventTime">
                    <span class="info-label">Thời gian:</span><span class="info-value">{{ poster.eventTime }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container" style="padding-bottom: 50px;">
        <div class="section-header reveal-element reveal-up">
          <span class="section-label">Tác phẩm tiêu biểu</span>
          <h2 class="section-title">Thư Viện & Tác Phẩm</h2>
        </div>

        <div class="events-grid">
          <div v-for="(art, idx) in artworks"
               :key="'gallery-'+art.id"
               class="event-item reveal-element reveal-up"
               @click="goToArtworkDetail(art.id)">
            <img :src="getOptimizedUrl(art.imageUrl, 400)"
                 class="event-img"
                 :alt="art.title"
                 loading="lazy"
                 decoding="async">
            <div class="event-overlay">
              <span class="event-date">Xem chi tiết</span>
              <h4 class="event-title">{{ art.title }}</h4>
            </div>
          </div>
        </div>

        <div class="load-more-container text-center reveal-element reveal-up" style="margin-top: 50px;">
          <button v-if="hasMoreArtworks"
                  class="btn-control btn-load-more"
                  @click="fetchArtworks"
                  :disabled="loadingArtworks">
            {{ loadingArtworks ? 'Đang tải...' : 'Xem thêm tác phẩm' }} <span>↓</span>
          </button>
          <p v-else class="text-muted mt-3 small">Đã hiển thị hết tác phẩm</p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// --- STATE ---
const posts = ref([]);
const artworks = ref([]);
const collections = ref([]);
const featuredSlides = ref([]);
const titleList = ref([]);
const homepageTitle2List = ref([]);
const poster = ref(null);

// --- CONFIG ---
const postPage = ref(0);
const postSize = 5;
const hasMorePosts = ref(true);
const loadingPosts = ref(false);

const artPage = ref(0);
const artSize = 8;
const hasMoreArtworks = ref(true);
const loadingArtworks = ref(false);

const activeIndex = ref(0);
let slideInterval = null;
let observer = null;

const visibleCollectionCount = ref(6);
const loadMoreCollections = () => { visibleCollectionCount.value += 6; refreshObserver(); };
const collapseCollections = () => { visibleCollectionCount.value = 6; };
const displayCollections = computed(() => collections.value.slice(0, visibleCollectionCount.value));
const totalCollectionsCount = computed(() => collections.value.length);

// --- HÀM TỐI ƯU ẢNH (QUAN TRỌNG NHẤT ĐỂ LOAD NHANH) ---
const getOptimizedUrl = (url, width) => {
  if (!url) return '';
  // Nếu là ảnh Cloudinary -> tự động chèn tham số nén (f_auto, q_auto) và resize (w_...)
  if (url.includes('cloudinary.com')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
};

// --- API: POSTS ---
const fetchPosts = async () => {
  if (loadingPosts.value || !hasMorePosts.value) return;
  loadingPosts.value = true;

  try {
    const res = await axios.get('/posts', {
      params: { page: postPage.value, size: postSize }
    });
    const newPosts = res.data.content;

    if (newPosts && newPosts.length > 0) {
      const processed = newPosts.map(post => {
        // Lọc thẻ HTML để lấy text thuần
        const rawContent = post.content ? post.content.replace(/<[^>]*>?/gm, '') : '';
        return {
          ...post,
          cleanContent: rawContent, // Nội dung đầy đủ (text thuần)
          shortDesc: rawContent.substring(0, 180), // Nội dung ngắn (180 ký tự)
          isExpanded: false // Trạng thái: Mặc định là thu gọn
        };
      });

      posts.value = [...posts.value, ...processed];
      postPage.value++;
      if (newPosts.length < postSize) hasMorePosts.value = false;
    } else {
      hasMorePosts.value = false;
    }
  } catch (err) {
    console.error("Lỗi bài viết:", err);
  } finally {
    loadingPosts.value = false;
    refreshObserver();
  }
};

// Toggle Thu gọn / Xem thêm
const toggleArticle = (article) => {
  article.isExpanded = !article.isExpanded;
};

// --- API: ARTWORKS ---
const fetchArtworks = async () => {
  if (loadingArtworks.value || !hasMoreArtworks.value) return;
  loadingArtworks.value = true;
  try {
    const res = await axios.get('/artworks', { params: { page: artPage.value, size: artSize } });
    const newArts = res.data.content;
    if (newArts && newArts.length > 0) {
      artworks.value = [...artworks.value, ...newArts];
      artPage.value++;
      if (newArts.length < artSize) hasMoreArtworks.value = false;
    } else {
      hasMoreArtworks.value = false;
    }
  } catch (err) { console.error("Lỗi tác phẩm:", err); }
  finally { loadingArtworks.value = false; refreshObserver(); }
};

// --- API: STATIC DATA ---
const fetchStaticData = async () => {
  try {
    const [resTitle1, resTitle2, resPoster, resCollections, resFeatured] = await Promise.all([
      axios.get('/content/homepage-title-1'),
      axios.get('/content/homepage-title-2'),
      axios.get('/content/poster'),
      axios.get('/collections'),
      axios.get('/artworks/featured')
    ]);

    titleList.value = resTitle1.data || [];
    homepageTitle2List.value = resTitle2.data || [];
    if (resPoster.data && resPoster.data.length > 0) poster.value = resPoster.data[0];
    collections.value = resCollections.data || [];

    if (resFeatured.data && resFeatured.data.length > 0) {
      featuredSlides.value = resFeatured.data.map(art => ({
        id: art.id,
        url: art.imageUrl,
        title: art.title,
        description: art.description,
        category: 'Tác phẩm tiêu biểu'
      }));
    }
  } catch (error) { console.error("Lỗi data tĩnh:", error); }
};

const slides = computed(() => {
  if (featuredSlides.value.length > 0) return featuredSlides.value;
  return artworks.value.slice(0, 5).map(art => ({
    id: art.id,
    url: art.imageUrl,
    title: art.title,
    description: '',
    category: 'Mới cập nhật'
  }));
});

const formatDate = (str) => str ? `Nghệ thuật • ${new Date(str).toLocaleDateString('vi-VN')}` : '';

// --- OBSERVER ---
const refreshObserver = () => {
  nextTick(() => {
    if (!observer) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
    }
    document.querySelectorAll('.reveal-element:not(.active)').forEach(el => observer.observe(el));
  });
};

const startRotation = () => {
  stopRotation();
  slideInterval = setInterval(() => {
    if (slides.value.length) activeIndex.value = (activeIndex.value + 1) % slides.value.length;
  }, 6000);
};
const stopRotation = () => { if (slideInterval) clearInterval(slideInterval); };

const goToArtworkDetail = (id) => router.push({ name: 'Detail', params: { id } });
const handlePostClick = (id) => {
  const post = posts.value.find(p => p.id === id);
  if(post && post.artworkId) router.push({ name: 'Detail', params: { id: post.artworkId } });
};
const handleCollectionClick = (id) => router.push({ name: 'Artwork', query: { collection: id } });

const handleVisibilityChange = () => {
  if (document.hidden) stopRotation(); else startRotation();
};

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange);
  fetchStaticData();
  fetchPosts();
  fetchArtworks();
  startRotation();
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  stopRotation();
  if (observer) observer.disconnect();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600;700;800&display=swap');

/* --- RENDER OPTIMIZATION --- */
.slide-image-element, .collection-item, .article-image-wrapper, .event-item { will-change: transform; backface-visibility: hidden; }

/* --- COMMON BUTTONS --- */
.load-more-container { margin-top: 20px; margin-bottom: 50px; }
.btn-control { background-color: transparent; color: #1a1a1a; border: 1px solid #1a1a1a; padding: 12px 40px; font-family: 'Inter', sans-serif; text-transform: uppercase; font-size: 13px; letter-spacing: 3px; cursor: pointer; transition: all 0.4s ease; border-radius: 30px; font-weight: 500; display: inline-flex; align-items: center; justify-content: center; gap: 10px; }
.btn-control:hover { background-color: #1a1a1a; color: #fff; transform: translateY(-3px); box-shadow: 0 5px 15px rgba(0,0,0,0.15); letter-spacing: 4px; }
.btn-control:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-collapse { border-color: #666; color: #666; }
.btn-collapse:hover { background-color: #666; color: #fff; border-color: #666; }

/* --- NEW: TEXT TOGGLE BUTTON --- */
.btn-text-toggle {
  background: none;
  border: none;
  padding: 0;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 4px;
  transition: opacity 0.3s;
}
.btn-text-toggle:hover {
  opacity: 0.7;
}

/* --- ARTICLES --- */
.article-row { margin-bottom: 100px; align-items: center; }
.article-text-col { padding: 40px; }
.curator-note { border-left: 1px solid rgba(0,0,0,0.15); padding-left: 30px; margin-left: 10px; }
.article-meta { font-family: 'Inter', sans-serif; font-size: 12px; color: #999; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; }
.article-title { font-family: 'Playfair Display', serif; font-size: 2.2rem; margin-bottom: 20px; color: #222; }
.article-desc { font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.8; color: #555; margin-bottom: 20px; font-weight: 300; white-space: pre-line; text-align: justify; }
.read-more-btn { background: none; border: none; padding: 0; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; color: #555; cursor: pointer; transition: color 0.3s; }
.read-more-btn:hover { color: #000; }
.article-image-wrapper { position: relative; overflow: hidden; width: 100%; height: 500px; background-color: #f5f5f5; box-shadow: 0 15px 40px rgba(0,0,0,0.15); border-radius: 8px; cursor: pointer; transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
.article-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
.article-image-wrapper:hover { transform: translateY(-10px); box-shadow: 0 30px 60px rgba(0,0,0,0.3); }
.article-image-wrapper:hover .article-img { transform: scale(1.05); }

/* --- OTHER CSS (Keep Existing) --- */
.collection-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 30px; margin-bottom: 60px; }
.collection-item { position: relative; overflow: hidden; height: 550px; cursor: pointer; flex: 0 0 calc(33.333% - 20px); max-width: 500px; background-color: #f5f5f5; border-radius: 8px; box-shadow: 0 15px 40px rgba(0,0,0,0.25); transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.6s ease; }
.collection-item:hover { transform: translateY(-10px); z-index: 2; box-shadow: 0 25px 50px rgba(0,0,0,0.2); }
.image-zoom-wrapper { width: 100%; height: 100%; overflow: hidden; }
.collection-img { width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s cubic-bezier(0.19, 1, 0.22, 1); }
.collection-item:hover .collection-img { transform: scale(1.1); }
.collection-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.4); opacity: 0; transition: opacity 0.5s ease; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.collection-icon { font-size: 2rem; color: #fff; transform: translateY(20px); opacity: 0; transition: 0.5s; margin-bottom: 10px; }
.collection-text { color: #fff; font-family: 'Playfair Display', serif; font-size: 2rem; transform: translateY(20px); opacity: 0; transition: 0.5s; transition-delay: 0.1s; }
.collection-sub { margin-top: 10px; font-family: 'Inter', sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #ddd; border-bottom: 1px solid #ddd; padding-bottom: 3px; transform: translateY(20px); opacity: 0; transition: 0.5s; transition-delay: 0.2s; }
.collection-item:hover .collection-overlay { opacity: 1; }
.collection-item:hover .collection-icon, .collection-item:hover .collection-text, .collection-item:hover .collection-sub { transform: translateY(0); opacity: 1; }
@media (max-width: 992px) { .collection-item { flex: 0 0 calc(50% - 15px); } }
@media (max-width: 768px) { .collection-item { flex: 0 0 100%; height: 400px; } }

.hero-slideshow-section { position: relative; width: 100%; height: 100vh; overflow: hidden; background-color: #000; font-family: 'Inter', sans-serif; }
.slides-overlay-gradient { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%), linear-gradient(to bottom, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 30%); z-index: 5; pointer-events: none; }
.slide-item { position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 2s ease-in-out; z-index: 1; }
.slide-item.active { opacity: 1; z-index: 2; }
.slide-image-element { width: 100%; height: 100%; object-fit: cover; transform: scale(1.1); transition: transform 8s linear; }
.slide-item.active .slide-image-element { transform: scale(1); }
.hero-content-container { position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 10; padding-top: 85px; }
.content-box { max-width: 800px; animation: fadeInUp 1.5s ease forwards; }
.category-tag { display: block; text-transform: uppercase; letter-spacing: 3px; font-size: 13px; font-weight: 600; margin-bottom: 20px; color: #222; }
.art-title { font-family: 'Playfair Display', serif; font-size: clamp(3rem, 8vw, 5rem); font-weight: 700; font-style: italic; line-height: 1.2; margin-bottom: 20px; color: #dcdcdc; text-shadow: 0 4px 15px rgba(0,0,0,0.8); letter-spacing: -1px; }
.art-description { font-size: 18px; line-height: 1.6; color: rgba(255, 255, 255, 0.9); margin-bottom: 40px; font-weight: 300; max-width: 700px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 2px 5px rgba(0,0,0,0.5); }
.btn-explore { background-color: transparent; color: #fff; border: 1px solid rgba(255, 255, 255, 0.6); padding: 12px 40px; font-weight: 500; text-transform: uppercase; letter-spacing: 3px; border-radius: 30px; font-size: 13px; transition: all 0.4s ease; position: relative; overflow: hidden; }
.btn-explore:hover { background-color: #fff; color: #555; border-color: #fff; transform: translateY(-3px); box-shadow: 0 5px 20px rgba(255, 255, 255, 0.4); letter-spacing: 4px; }
.hero-footer { position: absolute; bottom: 50px; left: 0; right: 0; z-index: 20; }
.slide-indicators { display: flex; gap: 15px; }
.slide-indicators span { width: 50px; height: 2px; background: rgba(0,0,0,0.15); cursor: pointer; transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1); }
.slide-indicators span.active { background: #000; width: 80px; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }

/* Events */
.events-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
.event-item { position: relative; height: 400px; overflow: hidden; cursor: pointer; border-radius: 6px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
.event-item:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
.event-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
.event-overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 20px; background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); color: #fff; transform: translateY(100%); transition: transform 0.4s ease; }
.event-title { font-family: 'Playfair Display', serif; font-size: 1.2rem; margin: 0; }
.event-date { font-size: 12px; opacity: 0.8; font-family: 'Inter', sans-serif; margin-bottom: 5px; display: block; }
.event-item:hover .event-img { transform: scale(1.1); }
.event-item:hover .event-overlay { transform: translateY(0); }
@media (max-width: 992px) { .events-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .events-grid { grid-template-columns: 1fr; } .article-row { flex-direction: column !important; } .article-text-col, .article-image-col { width: 100%; padding: 20px 10px; } .article-image-col { order: -1; } }

/* Poster */
.poster-section { margin-bottom: 120px; display: block; font-family: 'Playfair Display', serif; }
.poster-container { background-color: #fff; box-shadow: 0 10px 30px rgba(0,0,0,0.05); overflow: hidden; border-radius: 4px; }
.poster-row { display: flex; align-items: stretch; }
.poster-col-image { flex: 0 0 auto; width: 50%; min-height: 300px; }
.poster-image-wrapper { width: 100%; height: 100%; }
.poster-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.poster-col-content { flex: 0 0 auto; width: 50%; display: flex; align-items: center; background-color: #fff; }
.poster-content-inner { padding: 60px; width: 100%; }
.poster-header { margin-bottom: 40px; }
.poster-tag { font-family: 'Inter', sans-serif; text-transform: uppercase; letter-spacing: 2px; font-size: 13px; color: #555; margin-bottom: 15px; display: block; font-weight: 600; }
.poster-title { font-family: 'Playfair Display', serif; font-size: clamp(2.5rem, 4vw, 3.5rem); font-weight: 800; font-style: italic; color: #1a1a1a; line-height: 1.1; margin-bottom: 25px; }
.gold-divider { width: 80px; height: 4px; background-color: #d4af37; margin-top: 20px; }
.poster-body { margin-bottom: 50px; }
.poster-text { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 500; font-style: italic; color: #333; line-height: 1.8; white-space: pre-line; text-align: justify; word-break: normal; }
.poster-footer-info { border-top: 1px solid #eee; padding-top: 25px; display: flex; flex-direction: column; gap: 10px; }
.info-item { font-family: 'Inter', sans-serif; font-size: 14px; color: #555; display: flex; align-items: center; }
.info-label { font-weight: 700; text-transform: uppercase; margin-right: 10px; color: #1a1a1a; letter-spacing: 1px; min-width: 80px; }
@media (max-width: 992px) { .poster-col-image, .poster-col-content { width: 100%; } .poster-col-image { min-height: 300px; } .poster-content-inner { padding: 40px; } .poster-title { font-size: 2.5rem; } }
@media (max-width: 768px) { .poster-content-inner { padding: 30px 20px; } .poster-text { text-align: left; font-size: 16px; } .poster-footer-info { align-items: flex-start; } }

.section-header { text-align: center; margin-top: 80px; margin-bottom: 60px; position: relative; padding: 0 15px; }
.section-label { font-family: 'Inter', sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: 4px; color: #888; display: block; margin-bottom: 15px; font-weight: 500; position: relative; display: inline-block; }
.section-label::before, .section-label::after { content: ""; display: inline-block; width: 30px; height: 1px; background-color: #ddd; vertical-align: middle; margin: 0 15px; }
.section-title { font-family: 'Playfair Display', serif; font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 700; font-style: italic; color: #1a1a1a; line-height: 1.2; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.05); }
.section-title::after { content: ""; display: block; width: 80px; height: 3px; background-color: #d4af37; margin: 25px auto 0; border-radius: 2px; }
@media (max-width: 768px) { .section-label { font-size: 11px; letter-spacing: 2px; } .section-label::before, .section-label::after { width: 15px; margin: 0 10px; } .section-title { font-size: 2.2rem; } .section-title::after { margin-top: 15px; } }

.reveal-element { opacity: 0; transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
.reveal-up { transform: translateY(50px); }
.reveal-element.active { opacity: 1; transform: translateY(0); }
</style>