<template>
  <div class="artist-page-wrapper" style="margin-top: 7rem;">

    <div v-if="loading" class="text-center py-5" style="margin-top: 100px;">
      <div class="spinner-border text-secondary" role="status"></div>
      <p class="mt-2 text-muted" style="letter-spacing: 1px;">Đang tải dữ liệu...</p>
    </div>

    <div v-else
         v-for="(profile, pIndex) in profiles"
         :key="profile.artistInfo.id"
         class="single-artist-block render-optimization">

      <div class="artist-hero">
        <div class="container-fluid p-0">
          <div class="row g-0" :class="{ 'flex-row-reverse': pIndex % 2 !== 0 }">
            <div class="col-lg-6 col-md-12 hero-image-col reveal-element"
                 :class="pIndex % 2 !== 0 ? 'reveal-left' : 'reveal-right'">
              <div class="portrait-wrapper">
                <img :src="profile.artistInfo.avatarUrl || 'https://via.placeholder.com/800x1000'"
                     :alt="profile.artistInfo.name"
                     class="artist-portrait"
                     loading="lazy"
                     decoding="async">
                <div class="signature-overlay" :class="{ 'start-0': pIndex % 2 !== 0, 'end-0': pIndex % 2 === 0 }">
                  <span class="signature-text">{{ profile.artistInfo.name }}</span>
                </div>
              </div>
            </div>
            <div class="col-lg-6 col-md-12 hero-info-col d-flex flex-column justify-content-center">
              <div class="info-content reveal-element" :class="pIndex % 2 !== 0 ? 'reveal-right' : 'reveal-left'">
                <span class="label-top">Họa Sĩ Đương Đại</span>
                <h1 class="artist-name">{{ profile.artistInfo.name }}</h1>
                <div class="quote-box" v-if="profile.mainStory">
                  <p>"{{ profile.mainStory.title }}"</p>
                </div>
                <div class="stat-row">
                  <div class="stat-item">
                    <span class="num">{{ profile.totalArtworks || 0 }}</span>
                    <span class="lbl">Tác Phẩm</span>
                  </div>
<!--                  <div class="stat-item">-->
<!--                    <span class="num">{{ profile.stories ? profile.stories.length : 0 }}</span>-->
<!--                    <span class="lbl">Bài Viết</span>-->
<!--                  </div>-->
                  <div class="stat-item">
                    <span class="num">{{ profile.totalCollections || 0 }}</span>
                    <span class="lbl">Bộ Sưu Tập</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="container bio-section">
        <div class="row" :class="{ 'flex-row-reverse': pIndex % 2 !== 0 }">
          <div class="col-lg-8 bio-text-col reveal-element reveal-up">
            <h2 class="section-heading">Câu Chuyện Nghệ Thuật</h2>
            <div class="bio-content" v-if="profile.mainStory">
              <p class="drop-cap" style="white-space: pre-line;">
                {{ truncateText(profile.mainStory.content, 800) }}
              </p>
            </div>
            <div v-else class="text-muted">Đang cập nhật tiểu sử...</div>
          </div>
          <div class="col-lg-4 timeline-col reveal-element reveal-up" style="transition-delay: 0.2s;">
            <h3 class="sidebar-heading">Chặng Đường Tiêu Biểu</h3>
            <div class="timeline-wrapper">
              <div class="timeline-item" v-for="(milestone, index) in milestones" :key="milestone.id">
                <div class="timeline-year"><span>{{ milestone.eventYear || '...' }}</span></div>
                <div class="timeline-marker">
                  <div class="dot"></div>
                  <div class="line" v-if="index !== milestones.length - 1"></div>
                </div>
                <div class="timeline-content">
                  <div class="timeline-row d-flex align-items-start">
                    <div class="t-image-box" v-if="milestone.imageUrl">
                      <img :src="milestone.imageUrl" :alt="milestone.title" loading="lazy" decoding="async">
                    </div>
                    <div class="t-text-content">
                      <h4 class="t-title">{{ milestone.title }}</h4>
                      <p class="t-desc">{{ milestone.description }}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="milestones.length === 0" class="text-muted small fst-italic mt-3">
                Đang cập nhật chặng đường...
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="artist-gallery-section" style="padding-bottom: 50px;">
        <div class="container">
          <div class="gallery-header text-center reveal-element reveal-up">
            <span class="sub-head">Tác phẩm tiêu biểu của</span>
            <h2 class="gallery-title">{{ profile.artistInfo.name }}</h2>
            <div class="divider"></div>
          </div>

          <div class="row g-4">
            <div v-for="(art, idx) in getArtworksForArtist(profile.artistInfo.id)"
                 :key="art.id"
                 class="col-lg-3 col-md-4 col-6 reveal-element reveal-up"
                 :style="{ transitionDelay: (idx % 4 * 0.1) + 's' }">

              <div class="art-card" @click="goToArtworkDetail(art.id)">
                <div class="img-box">
                  <img :src="art.imageUrl" :alt="art.title" loading="lazy" decoding="async">
                  <div class="hover-overlay">
                    <span>Xem chi tiết</span>
                  </div>
                </div>
                <div class="meta-box">
                  <h3>{{ art.title }}</h3>
                  <span class="cat">Lượt xem: {{ art.viewCount || 0 }}</span>
                </div>
              </div>
            </div>

            <div v-if="getArtworksForArtist(profile.artistInfo.id).length === 0 && !isLoading(profile.artistInfo.id)"
                 class="col-12 text-center text-muted">
              Chưa có tác phẩm nào được hiển thị.
            </div>
          </div>

          <div class="text-center mt-5 reveal-element reveal-up">
            <button v-if="hasMoreForArtist(profile.artistInfo.id)"
                    class="btn-show-more"
                    @click.stop="loadMoreArtworks(profile.artistInfo.id)"
                    :disabled="isLoading(profile.artistInfo.id)">
              {{ isLoading(profile.artistInfo.id) ? 'Đang tải...' : 'Xem thêm 8 tác phẩm' }}
              <span class="ms-2">↓</span>
            </button>
            <button v-if="getArtworksForArtist(profile.artistInfo.id).length > 8"
                    class="btn-show-more btn-collapse ms-3"
                    @click.stop="collapseArtworks(profile.artistInfo.id)">
              Thu gọn <span class="ms-2">↑</span>
            </button>
          </div>
        </div>
      </div>

      <div class="artist-separator" v-if="pIndex < profiles.length - 1"></div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const loading = ref(false);
const profiles = ref([]);
const milestones = ref([]);

const artistArtworksData = reactive({});
let observer = null;

const fetchMilestones = async () => {
  try {
    const res = await axios.get('/milestones');
    milestones.value = res.data;
  } catch (error) { console.error("Lỗi tải milestones:", error); }
};

const fetchAllArtistsData = async () => {
  loading.value = true;
  try {
    const resList = await axios.get('/artists');
    const artistList = resList.data;

    const profilePromises = artistList.map(artist => axios.get(`/artists/${artist.id}/profile`));
    const responses = await Promise.all(profilePromises);

    profiles.value = responses.map(r => {
      const data = r.data;
      initArtistState(data.artistInfo.id);
      return {
        ...data,
        mainStory: (data.stories && data.stories.length > 0) ? data.stories[0] : null
      };
    });

    profiles.value.forEach(p => {
      loadMoreArtworks(p.artistInfo.id);
    });

  } catch (error) {
    console.error("Lỗi tải dữ liệu họa sĩ:", error);
  } finally {
    loading.value = false;
    nextTick(() => refreshObserver());
  }
};

const initArtistState = (artistId) => {
  if (!artistArtworksData[artistId]) {
    artistArtworksData[artistId] = {
      list: [],
      page: 0,
      hasMore: true,
      loading: false
    };
  }
};

const loadMoreArtworks = async (artistId) => {
  const state = artistArtworksData[artistId];
  if (!state || state.loading || !state.hasMore) return;

  state.loading = true;
  const pageSize = 8;

  try {
    const res = await axios.get(`/artworks/artist/${artistId}`, {
      params: { page: state.page, size: pageSize }
    });

    let newItems = [];
    let isLastPage = false;

    if (res.data.content) {
      newItems = res.data.content;
      isLastPage = res.data.last;
    } else if (Array.isArray(res.data)) {
      const allItems = res.data;
      const start = state.page * pageSize;
      const end = start + pageSize;
      newItems = allItems.slice(start, end);
      if (end >= allItems.length) isLastPage = true;
    }

    state.list.push(...newItems);
    state.page++;

    if (newItems.length < pageSize || isLastPage) {
      state.hasMore = false;
    }

  } catch (e) {
    console.error(`Lỗi tải tác phẩm artist ${artistId}:`, e);
    state.hasMore = false;
  } finally {
    state.loading = false;
    nextTick(() => refreshObserver());
  }
};

const collapseArtworks = async (artistId) => {
  const state = artistArtworksData[artistId];
  if (!state) return;
  state.list = [];
  state.page = 0;
  state.hasMore = true;
  await loadMoreArtworks(artistId);
};

const getArtworksForArtist = (artistId) => artistArtworksData[artistId]?.list || [];
const hasMoreForArtist = (artistId) => artistArtworksData[artistId]?.hasMore || false;
const isLoading = (artistId) => artistArtworksData[artistId]?.loading || false;

const goToArtworkDetail = (id) => router.push(`/details/${id}`);
const truncateText = (text, length) => text ? (text.length <= length ? text : text.substring(0, length) + '...') : '';

const refreshObserver = () => {
  if (observer) observer.disconnect();
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal-element:not(.active)').forEach(el => observer.observe(el));
};

onMounted(() => {
  fetchMilestones();
  fetchAllArtistsData();
});

onUnmounted(() => {
  if (observer) observer.disconnect();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&family=Dancing+Script:wght@500&display=swap');

/* --- OPTIMIZATION --- */
.render-optimization { content-visibility: auto; contain-intrinsic-size: 1000px; }
.reveal-element { opacity: 0; transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94); will-change: transform, opacity; }
.reveal-up { transform: translateY(50px); }
.reveal-left { transform: translateX(50px); }
.reveal-right { transform: translateX(-50px); }
.reveal-element.active { opacity: 1; transform: translateY(0) translateX(0); }

/* --- HERO & GENERAL --- */
.artist-page-wrapper { background-color: #fff; font-family: 'Inter', sans-serif; overflow-x: hidden; padding-top: 0; }
.artist-separator { height: 1px; background: linear-gradient(to right, transparent, #ddd, transparent); margin: 50px auto 0; width: 80%; }
.single-artist-block { margin-bottom: 0; }
.artist-hero { min-height: 95vh; background: #fdfdfd; display: flex; align-items: center; }
.portrait-wrapper { position: relative; height: 95vh; min-height: 850px; overflow: hidden; }
.artist-portrait { width: 100%; height: 100%; object-fit: cover; filter: grayscale(20%); transition: transform 1.5s ease; will-change: transform; }
.portrait-wrapper:hover .artist-portrait { transform: scale(1.03); filter: grayscale(0%); }
.signature-overlay { position: absolute; bottom: 40px; z-index: 2; background: #fff; padding: 10px 30px; box-shadow: 0 5px 15px rgba(0,0,0,0.05); }
.signature-overlay.start-0 { left: -20px; right: auto; }
.signature-overlay.end-0 { right: -20px; left: auto; }
.signature-text { font-family: 'Dancing Script', cursive; font-size: 2rem; color: #111; }
.hero-info-col { padding: 60px 80px; }
.label-top { display: block; font-size: 13px; text-transform: uppercase; letter-spacing: 4px; color: #999; margin-bottom: 10px; }
.artist-name { font-family: 'Playfair Display', serif; font-size: 5rem; font-weight: 700; color: #111; line-height: 1; margin-bottom: 40px; }
.quote-box { border-left: 3px solid #111; padding-left: 30px; margin-bottom: 50px; }
.quote-box p { font-family: 'Playfair Display', serif; font-size: 1.5rem; font-style: italic; color: #444; margin: 0; }
.stat-row { display: flex; gap: 50px; }
.stat-item { display: flex; flex-direction: column; }
.stat-item .num { font-size: 2.5rem; font-weight: 700; font-family: 'Playfair Display', serif; color: #111; }
.stat-item .lbl { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #888; }

/* --- BIO & TIMELINE --- */
.bio-section { padding: 100px 0; }
.section-heading { font-family: 'Playfair Display', serif; font-size: 2.5rem; margin-bottom: 30px; }
.bio-content { font-size: 18px; line-height: 1.8; color: #333; text-align: justify; }
.drop-cap::first-letter { font-family: 'Playfair Display', serif; font-size: 4rem; float: left; line-height: 0.8; padding-right: 15px; padding-top: 5px; font-weight: 700; color: #111; }
.timeline-col { padding-left: 30px; }
.sidebar-heading { font-size: 14px; text-transform: uppercase; letter-spacing: 2px; color: #111; border-bottom: 1px solid #eee; padding-bottom: 15px; margin-bottom: 25px; margin-top: 10px; }
.timeline-wrapper { position: relative; padding-left: 10px; }
.timeline-item { display: flex; margin-bottom: 25px; }
.timeline-year { min-width: 60px; text-align: right; padding-right: 15px; }
.timeline-year span { font-family: 'Playfair Display', serif; font-weight: 700; font-style: italic; font-size: 16px; color: #111; position: relative; top: -4px; }
.timeline-marker { display: flex; flex-direction: column; align-items: center; margin-right: 15px; }
.timeline-marker .dot { width: 12px; height: 12px; background-color: #fff; border: 2px solid #111; border-radius: 50%; z-index: 2; }
.timeline-marker .line { width: 1px; background: #eee; flex-grow: 1; margin-top: 5px; min-height: 30px; }
.timeline-item:last-child .dot-col .line { display: none; }
.timeline-content { flex: 1; padding-top: 0; }
.timeline-row { gap: 15px; }
.t-image-box { margin-top: 5px; flex-shrink: 0; width: 70px; height: 70px; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1); border: 1px solid #f0f0f0; }
.t-image-box img { width: 100%; height: 100%; object-fit: cover; }
.t-text-content { flex: 1; }
.t-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 17px; color: #1a1a1a; margin: 0 0 6px 0; line-height: 1.3; }
.t-desc { font-family: 'Inter', sans-serif; font-size: 14px; color: #555; line-height: 1.6; margin: 0; font-weight: 400; text-align: justify; }

/* --- GALLERY --- */
.artist-gallery-section { background: #f8f8f8; padding: 100px 0; }
.gallery-header { margin-bottom: 60px; }
.sub-head { font-size: 12px; text-transform: uppercase; letter-spacing: 3px; color: #888; }
.gallery-title { font-family: 'Playfair Display', serif; font-size: 3rem; margin: 10px 0 20px; }
.divider { width: 50px; height: 2px; background: #111; margin: 0 auto; }
.art-card { cursor: pointer; }
.img-box { position: relative; height: 350px; overflow: hidden; margin-bottom: 20px; background: #eee; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); transition: all 0.4s; will-change: transform, box-shadow; }
.img-box img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s ease; }
.hover-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
.hover-overlay span { color: #fff; background: rgba(255,255,255,0.2); backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.6); padding: 10px 25px; text-transform: uppercase; font-size: 11px; letter-spacing: 2px; border-radius: 30px; }
.art-card:hover .img-box { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
.art-card:hover .img-box img { transform: scale(1.08); }
.art-card:hover .hover-overlay { opacity: 1; }
.meta-box h3 { font-family: 'Playfair Display', serif; font-size: 1.3rem; margin: 0 0 5px 0; color: #222; font-weight: 600; }
.meta-box .cat { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; }

/* --- BUTTONS --- */
.btn-show-more { background: transparent; color: #111; border: 1px solid #111; padding: 12px 40px; text-transform: uppercase; font-size: 12px; letter-spacing: 2px; font-weight: 600; cursor: pointer; transition: all 0.4s ease; position: relative; overflow: hidden; border-radius: 50px; }
.btn-show-more:hover { background: #111; color: #fff; transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
.btn-show-more:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-collapse { border-color: #888; color: #666; }
.btn-collapse:hover { background: #888; color: #fff; border-color: #888; }

/* --- RESPONSIVE --- */
@media (max-width: 991px) {
  .hero-info-col { padding: 40px 20px; }
  .artist-name { font-size: 3.5rem; }
  .portrait-wrapper { height: 60vh; min-height: auto; }
  .stat-row { gap: 20px; }
  /* CHỈNH SỬA Ở ĐÂY: Thêm padding để text không sát lề */
  .bio-text-col {
    margin-bottom: 40px;
    padding-left: 25px; /* Thêm đệm trái */
    padding-right: 25px; /* Thêm đệm phải */
  }
  .col-lg-6 { width: 100% !important; }
}

@media (max-width: 768px) {
  /* CHỈNH SỬA Ở ĐÂY: Thêm padding cho timeline luôn cho đồng bộ */
  .timeline-col {
    padding-left: 25px;
    padding-right: 25px;
    margin-top: 50px;
  }
  .t-image-box { width: 60px; height: 60px; }
}
</style>