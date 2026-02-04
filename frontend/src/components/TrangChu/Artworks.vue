<template>
  <div class="artworks-page" style="margin-top: 5rem;">
    <div class="page-header text-center">
      <span class="sub-title">
        {{ currentCollectionName ? 'Bộ Sưu Tập: ' + currentCollectionName : 'Thư Viện Nghệ Thuật' }}
      </span>
      <h1 class="main-title">Tác Phẩm Đương Đại</h1>
      <div class="header-line"></div>
    </div>

    <div class="container">

      <div v-if="loading && artworksData.length === 0" class="text-center py-5">
        <div class="spinner-border text-secondary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted" style="font-style: italic;">Đang tải dữ liệu...</p>
      </div>

      <div v-else-if="!loading && artworksData.length === 0" class="text-center py-5">
        <p style="color: #666; font-style: italic;">Chưa có tác phẩm nào.</p>
        <button @click="clearFilter" class="btn-detail" style="margin-top: 10px;">Xem tất cả tác phẩm</button>
      </div>

      <div v-else class="artwork-list">
        <div v-for="(art, index) in artworksData"
             :key="art.id"
             class="row artwork-item reveal-element reveal-up"
             :class="{ 'flex-row-reverse': index % 2 !== 0 }">

          <div class="col-lg-7 col-md-12 artwork-image-col">
            <div class="image-wrapper shadow-elegant" @click="goToDetail(art.id)">
              <img :src="art.image_url || art.imageUrl"
                   class="artwork-img"
                   :alt="art.title"
                   loading="lazy"
                   decoding="async">

              <div class="interaction-overlay">
                <div class="view-discovery">Khám phá tác phẩm</div>
                <div class="stats-group">
                  <div class="stat-item">
                    <i class="fas fa-heart"></i>
                    <span>{{ likeCounts[art.id] || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <i class="fas fa-eye"></i>
                    <span>{{ art.view_count || art.viewCount || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-5 col-md-12 artwork-content-col d-flex align-items-center">
            <div class="content-inner" :class="index % 2 !== 0 ? 'text-end' : 'text-start'">
              <span class="art-category">{{ art.collection_title || art.collectionTitle || 'Faith & Seas' }}</span>
              <h2 class="art-title">{{ art.title }}</h2>
              <div class="artist-name">Họa sĩ: {{ art.artist_name || art.artistName || 'Nguyễn Văn Tùng' }}</div>

              <div class="description-box">
                <p class="art-desc" :class="{ 'expanded': expandedIds.includes(art.id) }">
                  {{ art.description }}
                </p>
                <button v-if="art.description?.length > 150"
                        @click="toggleReadMore(art.id)"
                        class="btn-read-more">
                  {{ expandedIds.includes(art.id) ? 'Thu gọn nội dung' : 'Đọc thêm cảm nhận...' }}
                </button>
              </div>

              <div class="mt-4">
                <div class="detail-link-wrapper">
                  <button class="btn-minimal-arrow" @click="goToDetail(art.id)">
                    <span class="text">Khám phá tác phẩm</span>
                    <span class="arrow-line"></span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="hasMore" class="load-more-container text-center mt-5">
        <button class="btn-load-more" @click="loadMore" :disabled="loadingMore">
          {{ loadingMore ? 'Đang tải...' : 'Tải thêm tác phẩm' }} <span class="ms-2">↓</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

// --- STATE ---
const artworksData = ref([]);
const expandedIds = ref([]);
const currentCollectionName = ref('');
const loading = ref(false); // Loading lần đầu
const loadingMore = ref(false); // Loading khi bấm xem thêm
const likeCounts = ref({});

// Pagination State
const currentPage = ref(0);
const pageSize = 8; // Backend bạn set default là 8 (khớp với controller)
const hasMore = ref(true); // Còn dữ liệu để tải không?

let observer = null;

// --- FETCH DATA LOGIC ---
const fetchArtworks = async (isLoadMore = false) => {
  const collectionId = route.query.collection;

  if (isLoadMore) {
    loadingMore.value = true;
  } else {
    loading.value = true;
    artworksData.value = []; // Reset list nếu không phải load more
    currentPage.value = 0;   // Reset trang về 0
    hasMore.value = true;
  }

  try {
    let response;
    // Gọi API có phân trang
    const params = {
      page: currentPage.value,
      size: pageSize
    };

    if (collectionId) {
      console.log(`Đang tải dữ liệu Collection ID: ${collectionId}, Page: ${currentPage.value}`);
      // API Backend: /api/artworks/collection/{id}?page=0&size=8
      response = await axios.get(`/artworks/collection/${collectionId}`, { params });

      // Lấy tên collection từ item đầu tiên nếu có (hoặc xử lý riêng API lấy detail collection)
      if (response.data.content && response.data.content.length > 0) {
        const firstItem = response.data.content[0];
        currentCollectionName.value = firstItem.collection_title || firstItem.collectionTitle;
      }
    } else {
      console.log(`Đang tải tất cả tác phẩm, Page: ${currentPage.value}`);
      // API Backend: /api/artworks?page=0&size=8
      response = await axios.get('/artworks', { params });
      currentCollectionName.value = '';
    }

    // Spring Boot Page trả về object: { content: [...], last: boolean, ... }
    const newItems = response.data.content || [];
    const isLastPage = response.data.last;

    if (isLoadMore) {
      artworksData.value = [...artworksData.value, ...newItems];
    } else {
      artworksData.value = newItems;
    }

    // Kiểm tra xem còn trang sau không
    hasMore.value = !isLastPage;

    // Sau khi DOM update xong thì chạy các logic phụ
    nextTick(() => {
      refreshObserver();
      fetchLikesForVisibleItems(newItems); // Chỉ fetch like cho items mới
    });

  } catch (error) {
    console.error("Lỗi khi tải dữ liệu:", error);
    hasMore.value = false;
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

// --- LOAD MORE ---
const loadMore = () => {
  if (!hasMore.value || loadingMore.value) return;
  currentPage.value++; // Tăng số trang lên
  fetchArtworks(true); // Gọi hàm với cờ isLoadMore = true
};

// --- OPTIMIZED LIKE FETCHING ---
const fetchLikesForVisibleItems = async (newItems) => {
  if (!newItems || newItems.length === 0) return;

  // Chỉ lấy like cho những item mới tải về chưa có like
  const itemsToFetch = newItems.filter(art => likeCounts.value[art.id] === undefined);
  if (itemsToFetch.length === 0) return;

  const results = await Promise.allSettled(
      itemsToFetch.map(art => axios.get(`/likes/artwork/${art.id}/count`))
  );

  results.forEach((res, index) => {
    const artId = itemsToFetch[index].id;
    if (res.status === 'fulfilled') {
      likeCounts.value[artId] = res.value.data;
    } else {
      likeCounts.value[artId] = 0;
    }
  });
};

// --- WATCHERS ---
// Khi đổi collection trên URL -> Reset và tải lại từ đầu
watch(() => route.query.collection, () => {
  fetchArtworks(false);
});

// --- ACTIONS ---
const goToDetail = (id) => {
  router.push({ name: 'Detail', params: { id: id } });
};

const clearFilter = () => {
  router.push({ name: 'Artwork' });
};

const toggleReadMore = (id) => {
  if (expandedIds.value.includes(id)) {
    expandedIds.value = expandedIds.value.filter(i => i !== id);
  } else {
    expandedIds.value.push(id);
  }
};

// --- OPTIMIZED OBSERVER ---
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

  const elements = document.querySelectorAll('.reveal-element:not(.active)');
  if (elements.length) {
    elements.forEach(el => observer.observe(el));
  }
};

// --- LIFECYCLE ---
onMounted(() => {
  fetchArtworks(false); // Tải lần đầu
});

onUnmounted(() => {
  if (observer) observer.disconnect();
});
</script>

<style scoped>
/* GIỮ NGUYÊN CSS CŨ CỦA BẠN */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500&display=swap');

/* --- GLOBAL LAYOUT --- */
.artworks-page { padding-top: 120px; padding-bottom: 80px; background-color: #fcfcfc; font-family: 'Inter', sans-serif; overflow-x: hidden; }
.page-header { margin-bottom: 80px; padding: 0 20px; }
.sub-title { display: block; font-size: 13px; text-transform: uppercase; letter-spacing: 4px; color: #888; margin-bottom: 15px; }
.main-title { font-family: 'Playfair Display', serif; font-size: 3.5rem; color: #111; font-style: italic; margin-bottom: 20px; }
.header-line { width: 60px; height: 2px; background-color: #111; margin: 0 auto; }
.artwork-item { margin-bottom: 120px; }

/* --- IMAGE WRAPPER (OPTIMIZED) --- */
.image-wrapper {
  position: relative;
  width: 100%;
  height: 500px;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0,0,0,0.25);
  border-radius: 2px;
  cursor: pointer;
  will-change: transform, box-shadow;
  backface-visibility: hidden;
  transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.6s ease;
}

.artwork-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.2s cubic-bezier(0.19, 1, 0.22, 1);
  will-change: transform;
}

.image-wrapper:hover {
  transform: translateY(-5px);
  box-shadow: 0 25px 50px rgba(0,0,0,0.2);
}

.image-wrapper:hover .artwork-img {
  transform: scale(1.08);
}

/* --- INTERACTION OVERLAY --- */
.interaction-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.1); opacity: 0; transition: opacity 0.3s ease; display: flex; flex-direction: column; justify-content: space-between; padding: 20px; }
.image-wrapper:hover .interaction-overlay { opacity: 1; }
.view-discovery { color: #fff; text-transform: uppercase; letter-spacing: 2px; font-size: 14px; font-weight: 500; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
.stats-group { display: flex; justify-content: flex-end; gap: 10px; }
.stat-item { background: rgba(255,255,255,0.95); padding: 6px 14px; border-radius: 20px; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: #1a1a1a; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
.stat-item i { color: #555; }

/* --- CONTENT --- */
.content-inner { padding: 40px; width: 100%; }
.text-end { text-align: right; }
.text-start { text-align: left; }
.art-category { display: inline-block; font-family: 'Inter', sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #999; margin-bottom: 15px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
.art-title { font-family: 'Playfair Display', serif; font-size: 2.5rem; color: #222; margin-bottom: 10px; line-height: 1.2; }
.artist-name { font-size: 14px; font-style: italic; color: #666; margin-bottom: 25px; }
.description-box { margin-bottom: 25px; }
.art-desc {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: all 0.5s ease;
  line-height: 1.6;
  color: #555;
}
.art-desc.expanded { -webkit-line-clamp: unset; }
.btn-read-more { background: none; border: none; color: #888; font-size: 0.85rem; cursor: pointer; text-decoration: underline; margin-top: 10px; padding: 0; }
.btn-read-more:hover { color: #333; }

/* --- BUTTONS --- */
.detail-link-wrapper { margin-top: 10px; }
.btn-minimal-arrow { background: none; border: none; padding: 0; display: inline-flex; align-items: center; cursor: pointer; position: relative; transition: all 0.4s ease; }
.btn-minimal-arrow .text { font-family: 'Inter', sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; font-weight: 500; color: #111; margin-right: 15px; transition: all 0.4s ease; }
.btn-minimal-arrow .arrow-line { position: relative; width: 30px; height: 1px; background-color: #111; transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
.btn-minimal-arrow .arrow-line::after { content: ''; position: absolute; right: 0; top: -3px; width: 7px; height: 7px; border-right: 1px solid #111; border-top: 1px solid #111; transform: rotate(45deg); transition: all 0.4s ease; }
.btn-minimal-arrow:hover .text { color: #555; letter-spacing: 3px; }
.btn-minimal-arrow:hover .arrow-line { width: 60px; background-color: #555; }

/* Handle direction for minimal button */
.text-end .btn-minimal-arrow { flex-direction: row-reverse; }
.text-end .btn-minimal-arrow .text { margin-right: 0; margin-left: 15px; }
.text-end .btn-minimal-arrow .arrow-line { transform: rotate(180deg); }
.text-end .btn-minimal-arrow .arrow-line::after { transform: rotate(45deg); } /* Keep arrow head correct */

.btn-detail { background: none; border: none; border-bottom: 1px solid #111; padding: 0 0 5px 0; font-family: 'Inter', sans-serif; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; cursor: pointer; transition: all 0.3s; }
.btn-detail:hover { color: #666; border-bottom-color: #666; letter-spacing: 2px; }

/* --- LOAD MORE --- */
.load-more-container { margin-top: 50px; padding-bottom: 50px; }
.btn-load-more { background: transparent; border: 1px solid #ccc; padding: 15px 40px; font-family: 'Inter', sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; color: #333; cursor: pointer; transition: all 0.4s ease; border-radius: 50px; display: inline-flex; align-items: center; gap: 10px; font-weight: 500; }
.btn-load-more:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-load-more:hover:not(:disabled) { border-color: #000; color: #fff; background-color: #000; transform: translateY(-3px); box-shadow: 0 10px 20px rgba(0,0,0,0.1); }

/* --- ANIMATIONS --- */
.reveal-element { opacity: 0; transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94); will-change: transform, opacity; }
.reveal-up { transform: translateY(60px); }
.reveal-element.active { opacity: 1; transform: translateY(0); }

/* --- RESPONSIVE --- */
@media (max-width: 991px) {
  .main-title { font-size: 2.5rem; }
  .image-wrapper { height: 400px; }
  .flex-row-reverse { flex-direction: row !important; }
  .artwork-item { flex-direction: column !important; margin-bottom: 80px; }
  .artwork-image-col { order: -1; margin-bottom: 20px; }
  .text-end, .text-start { text-align: left !important; }
  .content-inner { padding: 0 10px; }
  .interaction-overlay { opacity: 1; background: transparent; padding: 10px; pointer-events: none; }
  .view-discovery { display: none; }
  .stats-group { pointer-events: auto; }
  .text-end .btn-minimal-arrow { flex-direction: row; } /* Reset arrow on mobile */
  .text-end .btn-minimal-arrow .text { margin-right: 15px; margin-left: 0; }
  .text-end .btn-minimal-arrow .arrow-line { transform: rotate(0deg); }
}
</style>