<template>
  <div class="dashboard-view reveal-up">
    <div class="stats-cards">
      <template v-if="loading">
        <div class="card skeleton-card" v-for="i in 3" :key="i"></div>
      </template>
      <template v-else>
        <div class="card highlight">
          <h3>Tổng Lượt Xem</h3>
          <div class="num">{{ formatNumber(stats.totalViews) }}</div>
          <div class="sub">Toàn hệ thống</div>
        </div>
        <div class="card">
          <h3>Tổng Tác Phẩm</h3>
          <div class="num">{{ formatNumber(stats.totalArtworks) }}</div>
          <div class="sub">Đang hiển thị</div>
        </div>
        <div class="card">
          <h3>Tổng Người Dùng</h3>
          <div class="num">{{ formatNumber(usersCount) }}</div>
          <div class="sub">Thành viên</div>
        </div>
      </template>
    </div>

    <div class="row mt-4">
      <div class="col-md-6">
        <div class="card p-0 h-100">
          <div class="card-header border-bottom-0">
            <h5 class="m-0 fw-bold text-dark">🔥 Top Lan Tỏa</h5>
          </div>
          <div class="table-responsive custom-scrollbar" style="max-height: 400px;">
            <table class="modern-table">
              <thead>
              <tr>
                <th>Tên Tác Phẩm</th>
                <th class="text-end">Lượt Share</th>
              </tr>
              </thead>
              <tbody>
              <tr v-if="loading">
                <td colspan="2"><div class="skeleton-row" v-for="i in 5" :key="i"></div></td>
              </tr>
              <template v-else>
                <tr v-for="(item, idx) in shareReport" :key="idx">
                  <td class="fw-500 text-truncate" style="max-width: 200px;" :title="item.artworkTitle">
                    {{ item.artworkTitle || 'Artwork #' + item.artworkId }}
                  </td>
                  <td class="text-end">
                    <span class="share-badge">{{ formatNumber(item.shareCount) }}</span>
                  </td>
                </tr>
                <tr v-if="shareReport.length === 0">
                  <td colspan="2" class="text-center text-muted py-4">Chưa có dữ liệu share.</td>
                </tr>
              </template>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card p-0 h-100 d-flex flex-column">
          <div class="card-header d-flex justify-content-between align-items-center p-3 border-bottom-0">
            <h5 class="m-0 fw-bold text-dark">🎨 Danh Sách Tác Phẩm</h5>

            <div class="search-wrapper">
              <span class="search-icon">🔍</span>
              <input
                  :value="searchInput"
                  @input="handleSearch"
                  type="text"
                  class="search-input"
                  placeholder="Tìm toàn hệ thống..."
              >
            </div>
          </div>

          <div class="custom-scrollbar flex-grow-1" style="max-height: 400px; overflow-y: auto;">
            <table class="modern-table">
              <thead>
              <tr>
                <th width="60">ID</th>
                <th>Tên Tác Phẩm</th>
                <th class="text-end">Lượt Thích</th>
              </tr>
              </thead>
              <tbody>
              <tr v-if="loading">
                <td colspan="3"><div class="skeleton-row" v-for="i in 5" :key="i"></div></td>
              </tr>
              <template v-else>
                <tr v-for="art in artworks" :key="art.id">
                  <td class="text-muted">#{{ art.id }}</td>
                  <td class="fw-500 text-truncate" style="max-width: 180px;" :title="art.title">
                    {{ art.title }}
                  </td>
                  <td class="text-end">
                    <span class="like-badge">
                      ❤️ {{ formatNumber(art.likeCount || 0) }}
                    </span>
                  </td>
                </tr>
                <tr v-if="artworks.length === 0">
                  <td colspan="3" class="text-center text-muted py-4">Không tìm thấy kết quả.</td>
                </tr>
              </template>
              </tbody>
            </table>

            <div v-if="hasMoreArtworks && !searchInput" class="text-center py-3 border-top">
              <button
                  class="btn-load-more"
                  @click="loadMoreArtworks"
                  :disabled="loadingMore"
              >
                {{ loadingMore ? 'Đang tải...' : 'Xem thêm' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import axios from 'axios';
import { ref, onMounted, shallowRef } from 'vue';

// --- Interfaces ---
interface Artwork { id: number; title: string; categoryName?: string; likeCount?: number; }
interface ShareItem { artworkId: number; artworkTitle: string; shareCount: number; }

// --- State ---
const loading = ref(true);
const loadingMore = ref(false);

const stats = ref({ totalViews: 0, totalArtworks: 0 });
const usersCount = ref(0);

const shareReport = shallowRef<ShareItem[]>([]);
const artworks = shallowRef<Artwork[]>([]); // Danh sách hiển thị chính

// Phân trang
const currentPage = ref(0);
const pageSize = 6;
const hasMoreArtworks = ref(true);

// Search
const searchInput = ref('');
let debounceTimer: ReturnType<typeof setTimeout>;

const numberFormatter = new Intl.NumberFormat('vi-VN');
const formatNumber = (n: number) => numberFormatter.format(n);

// --- LOGIC TÌM KIẾM SERVER-SIDE ---
const handleSearch = (e: Event) => {
  const val = (e.target as HTMLInputElement).value;
  searchInput.value = val;

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    // Nếu ô tìm kiếm trống -> Reset về chế độ phân trang bình thường
    if (!val.trim()) {
      await resetPagination();
    } else {
      // Nếu có chữ -> Gọi API Search
      await performServerSearch(val);
    }
  }, 400); // Debounce 400ms
};

const performServerSearch = async (keyword: string) => {
  try {
    // Gọi API /artworks/search mà bạn đã có trong controller
    const res = await axios.get(`/artworks/search?keyword=${keyword}`);

    // Gán kết quả tìm được vào danh sách hiển thị
    artworks.value = res.data;

    // Khi tìm kiếm thì ẩn nút xem thêm (vì API search trả về list, ko phải page)
    // Hoặc logic của bạn muốn thế nào tùy ý, tạm thời ẩn đi cho đỡ lỗi logic phân trang
  } catch (e) {
    console.error("Search error:", e);
  }
};

const resetPagination = async () => {
  currentPage.value = 0;
  hasMoreArtworks.value = true;
  artworks.value = []; // Clear cũ

  // Load lại trang 0
  const data = await fetchArtworksPage(0);
  if (data.content) {
    artworks.value = data.content;
    if (data.last || data.content.length < pageSize) {
      hasMoreArtworks.value = false;
    }
  }
};

// --- Function Load Data (Pagination) ---
const fetchArtworksPage = async (page: number) => {
  const res = await axios.get(`/artworks?page=${page}&size=${pageSize}`);
  return res.data;
};

const loadMoreArtworks = async () => {
  if (loadingMore.value || !hasMoreArtworks.value) return;

  loadingMore.value = true;
  try {
    const nextPage = currentPage.value + 1;
    const data = await fetchArtworksPage(nextPage);

    if (data.content && Array.isArray(data.content)) {
      artworks.value = [...artworks.value, ...data.content];
      currentPage.value = nextPage;

      if (data.last || data.content.length < pageSize) {
        hasMoreArtworks.value = false;
      }
    }
  } catch (e) {
    console.error("Load more error", e);
  } finally {
    loadingMore.value = false;
  }
};

// --- API INITIAL LOAD ---
onMounted(async () => {
  loading.value = true;
  try {
    const results = await Promise.allSettled([
      axios.get('/admin/stats/views/total'),
      axios.get('/admin/users/stats'),
      axios.get('/admin/shares/report'),
      fetchArtworksPage(0)
    ]);

    // 1. Stats
    if (results[0].status === 'fulfilled') stats.value.totalViews = results[0].value.data || 0;
    if (results[1].status === 'fulfilled') {
      const data = results[1].value.data;
      usersCount.value = data.total || 0;
    }

    // 2. Shares
    if (results[2].status === 'fulfilled') {
      const data = results[2].value.data;
      shareReport.value = Array.isArray(data) ? data.slice(0, 8) : [];
    }

    // 3. Artworks
    if (results[3].status === 'fulfilled') {
      const pageData = results[3].value;
      if (pageData.content) {
        artworks.value = pageData.content;
        stats.value.totalArtworks = pageData.totalElements || 0;
        if (pageData.last || pageData.content.length < pageSize) {
          hasMoreArtworks.value = false;
        }
      }
    }

  } catch (e) {
    console.error("Dashboard Error:", e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* Giữ nguyên CSS cũ */
.dashboard-view { padding-bottom: 30px; animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.row { display: flex; gap: 20px; flex-wrap: wrap; }
.col-md-6 { flex: 1; min-width: 320px; }
.mt-4 { margin-top: 1.5rem; }
.h-100 { height: 100%; }

.stats-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
.card { background: #fff; padding: 24px; border-radius: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.03); border: 1px solid #f0f2f5; transition: transform 0.2s; }
.card:hover { transform: translateY(-3px); box-shadow: 0 10px 25px rgba(0,0,0,0.06); }

.card h3 { margin: 0 0 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #9aa0a6; letter-spacing: 0.8px; }
.card .num { font-size: 32px; font-weight: 800; color: #1a1a1a; line-height: 1; letter-spacing: -1px; }
.card .sub { font-size: 13px; color: #6c757d; margin-top: 8px; font-weight: 500; }

.card.highlight { background: linear-gradient(135deg, #0061f2, #00c6f9); border: none; position: relative; overflow: hidden; }
.card.highlight h3 { color: rgba(255,255,255,0.8); }
.card.highlight .num { color: #fff; text-shadow: 0 2px 10px rgba(0,0,0,0.2); }
.card.highlight .sub { color: rgba(255,255,255,0.9); }

.card-header { padding: 20px 24px; }
.search-wrapper { position: relative; width: 200px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; color: #adb5bd; }
.search-input { width: 100%; padding: 10px 12px 10px 36px; border: 1px solid #e9ecef; border-radius: 8px; font-size: 13px; outline: none; background: #f8f9fa; transition: all 0.2s; }
.search-input:focus { border-color: #0061f2; background: #fff; box-shadow: 0 0 0 3px rgba(0, 97, 242, 0.1); }

.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th { background: #f8f9fa; color: #6c757d; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 16px 24px; border-bottom: 1px solid #e9ecef; position: sticky; top: 0; z-index: 10; }
.modern-table td { padding: 16px 24px; border-bottom: 1px solid #f1f3f5; font-size: 14px; vertical-align: middle; color: #343a40; }
.modern-table tr:hover td { background-color: #f8f9fa; }

.share-badge { background: #e1f5fe; color: #0288d1; padding: 4px 10px; border-radius: 20px; font-weight: 700; font-size: 12px; }
.view-count { font-weight: 600; color: #495057; font-size: 12px; background: #f1f3f5; padding: 4px 8px; border-radius: 6px; }

.like-badge { background: #fff0f6; color: #c41d7f; padding: 5px 12px; border-radius: 20px; font-weight: 700; font-size: 12px; border: 1px solid #ffadd2; display: inline-flex; align-items: center; gap: 4px; }

.btn-load-more { background: transparent; border: 1px solid #dfe1e6; padding: 8px 20px; border-radius: 6px; color: #42526e; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-load-more:hover { background: #f4f5f7; color: #0052cc; border-color: #b3d4ff; }
.btn-load-more:disabled { opacity: 0.6; cursor: not-allowed; }

.skeleton-card { height: 140px; background: #f0f2f5; animation: pulse 1.5s infinite; }
.skeleton-row { height: 40px; background: #f0f2f5; margin-bottom: 10px; border-radius: 6px; animation: pulse 1.5s infinite; }
@keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }

.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #ced4da; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #adb5bd; }
</style>