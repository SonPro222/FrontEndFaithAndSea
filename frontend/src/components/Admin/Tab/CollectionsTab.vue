<template>
  <div class="view-container reveal-up">

    <div class="view-header-modern">
      <div class="view-info">
        <h2 class="title">
          <span v-if="viewMode === 'list'">Quản Lý Bộ Sưu Tập</span>
          <span v-else class="text-primary cursor-pointer" @click="goBack">
            BST: {{ selectedCol?.title }}
          </span>
        </h2>
        <p class="subtitle" v-if="viewMode === 'list'">
          Hiện có <b>{{ collections.length }}</b> bộ sưu tập
        </p>
        <p class="subtitle" v-else>
          Danh sách tác phẩm (Đang hiển thị: {{ artworks.length }})
        </p>
      </div>

      <div class="header-actions">
        <button v-if="viewMode === 'details'" class="btn-back" @click="goBack">
          ← Quay Lại
        </button>

        <div class="search-wrapper">
          <span class="search-icon">🔍</span>
          <input
              v-model="searchInput"
              @input="handleSearchInput"
              type="text"
              class="search-input"
              :placeholder="viewMode === 'list' ? 'Tìm bộ sưu tập...' : 'Tìm tác phẩm trong BST...'"
          >
        </div>

        <button v-if="viewMode === 'list'" class="btn-create-new" @click="openModal('create', null)">
          + Thêm BST Mới
        </button>
        <button v-if="viewMode === 'details'" class="btn-create-new" @click="openArtworkModal('create', null)">
          + Thêm Tác Phẩm
        </button>
      </div>
    </div>

    <div v-if="viewMode === 'list'" class="collections-wrapper">
      <div class="collections-grid">
        <div v-if="loading && collections.length === 0" class="col-12 text-center py-5 text-muted">Đang tải dữ liệu...</div>

        <div v-else v-for="col in paginatedCollections" :key="col.id" class="collection-card render-optimization">
          <div class="card-thumb" @click="viewArtworks(col)">
            <img
                :src="col.thumbnailUrl || 'https://via.placeholder.com/300x200'"
                loading="lazy"
                decoding="async"
                alt="thumbnail"
            >
            <div class="card-overlay">
              <span>Xem Chi Tiết →</span>
            </div>
          </div>
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h4 class="card-title" @click="viewArtworks(col)">{{ col.title }}</h4>
                <p class="card-desc">{{ col.description || 'Chưa có mô tả' }}</p>
              </div>
              <div class="dropdown">
                <button class="btn-icon" type="button" data-bs-toggle="dropdown">•••</button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                  <li><a class="dropdown-item" href="#" @click.prevent="openModal('edit', col)">✎ Chỉnh Sửa</a></li>
                  <li><a class="dropdown-item text-danger" href="#" @click.prevent="deleteItem(col.id)">× Xóa BST</a></li>
                </ul>
              </div>
            </div>
            <div class="card-meta">
              <span class="badge-id">#{{ col.id }}</span>
              <span class="date">{{ formatDate(col.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div v-if="!loading && filteredCollections.length === 0" class="col-12 text-center py-5 text-muted" style="grid-column: 1/-1;">
          Không tìm thấy kết quả nào.
        </div>
      </div>

      <div v-if="!loading && hasMoreItems" class="text-center mt-4">
        <button class="btn-load-more" @click="loadMoreCols">
          Xem thêm ({{ remainingItems }}) ↓
        </button>
      </div>
    </div>

    <div v-if="viewMode === 'details'" class="card-box reveal-up">

      <div v-if="loading && artworks.length === 0" class="loading-state">
        <div class="spinner"></div> Đang tải tác phẩm...
      </div>

      <div v-else>
        <div class="table-responsive">
          <table class="modern-table">
            <thead>
            <tr>
              <th width="60">Ảnh</th>
              <th>Tên Tác Phẩm</th>
              <th>Thông Số</th>
              <th>Họa Sĩ</th>
              <th class="text-end">Thao Tác</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="art in artworks" :key="art.id">
              <td>
                <img :src="art.imageUrl || 'https://via.placeholder.com/40'" class="thumb-art" loading="lazy" decoding="async">
              </td>
              <td class="fw-500">{{ art.title }}</td>
              <td class="text-muted small">
                {{ art.medium }} - {{ art.material }}<br>
                <span v-if="art.widthCm">{{ art.widthCm }}x{{ art.heightCm }}cm</span>
                <span v-else>{{ art.yearCreated }}</span>
              </td>
              <td>
                <span class="badge-artist">Artist #{{ art.artistId }}</span>
              </td>
              <td class="text-end">
                <button class="btn-icon edit" @click="openArtworkModal('edit', art)">✎</button>
                <button class="btn-icon delete" @click="deleteArtwork(art.id)">×</button>
              </td>
            </tr>
            <tr v-if="artworks.length === 0">
              <td colspan="5" class="text-center py-5 text-muted">Chưa có tác phẩm nào trong BST này.</td>
            </tr>
            </tbody>
          </table>
        </div>

        <div v-if="hasMoreArtworks" class="pagination-actions">
          <button class="btn-load-more" @click="loadMoreArtworks" :disabled="loading">
            {{ loading ? 'Đang tải...' : 'Xem thêm (8 hình)' }} ↓
          </button>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
      <div class="modal-panel reveal-up">
        <div class="modal-header">
          <h3>{{ modalMode === 'create' ? 'Thêm Mới' : 'Cập Nhật' }} BST</h3>
          <button class="btn-close" @click="closeModal">✕</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveData">
            <div class="form-group">
              <label>Tên Bộ Sưu Tập <span class="text-danger">*</span></label>
              <input v-model="formData.title" class="form-control" required>
            </div>
            <div class="form-group">
              <label>Ảnh Bìa (URL)</label>
              <div class="input-with-preview">
                <input v-model="formData.thumbnailUrl" class="form-control">
                <img v-if="formData.thumbnailUrl" :src="formData.thumbnailUrl" class="preview-img">
              </div>
            </div>
            <div class="form-group">
              <label>Mô Tả</label>
              <textarea v-model="formData.description" class="form-control" rows="4"></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeModal">Hủy</button>
              <button type="submit" class="btn-save">Lưu Dữ Liệu</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="showArtModal" class="modal-backdrop" @click.self="closeArtModal">
      <div class="modal-panel reveal-up">
        <div class="modal-header">
          <h3>{{ artModalMode === 'create' ? 'Thêm' : 'Sửa' }} Tác Phẩm</h3>
          <button class="btn-close" @click="closeArtModal">✕</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveArtwork">
            <div class="form-group">
              <label>Tên Tác Phẩm <span class="text-danger">*</span></label>
              <input v-model="formArt.title" class="form-control" required>
            </div>
            <div class="form-group">
              <label>Hình Ảnh (URL) <span class="text-danger">*</span></label>
              <input v-model="formArt.imageUrl" class="form-control" required>
            </div>
            <div class="form-group">
              <label>Họa Sĩ <span class="text-danger">*</span></label>
              <select v-model="formArt.artistId" class="form-control" required>
                <option v-for="a in artists" :key="a.id" :value="a.id">{{ a.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Thuộc BST (Mặc định)</label>
              <input :value="selectedCol?.title" class="form-control" disabled style="background:#f1f5f9;">
            </div>
            <div class="row">
              <div class="col-6 form-group">
                <label>Chất Liệu</label>
                <input v-model="formArt.material" class="form-control" placeholder="Vd: Canvas">
              </div>
              <div class="col-6 form-group">
                <label>Loại/Màu</label>
                <input v-model="formArt.medium" class="form-control" placeholder="Vd: Oil">
              </div>
            </div>
            <div class="row">
              <div class="col-4 form-group">
                <label>Rộng (cm)</label>
                <input v-model="formArt.widthCm" type="number" step="0.1" class="form-control">
              </div>
              <div class="col-4 form-group">
                <label>Cao (cm)</label>
                <input v-model="formArt.heightCm" type="number" step="0.1" class="form-control">
              </div>
              <div class="col-4 form-group">
                <label>Dày (cm)</label>
                <input v-model="formArt.depthCm" type="number" step="0.1" class="form-control">
              </div>
            </div>
            <div class="form-group">
              <label>Năm Sáng Tác</label>
              <input v-model="formArt.yearCreated" type="number" class="form-control">
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeArtModal">Hủy</button>
              <button type="submit" class="btn-save">Lưu Tác Phẩm</button>
            </div>
          </form>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import axios from 'axios';
import { ref, onMounted, computed, watch } from 'vue';

/* --- Interfaces --- */
interface Collection { id?: number; title: string; description: string; thumbnailUrl: string; createdAt?: string; }
interface Artwork { id?: number; title: string; imageUrl: string; artistId: number; collectionId: number | null; medium?: string; material?: string; widthCm?: number; heightCm?: number; depthCm?: number; yearCreated?: number; }
interface Artist { id: number; name: string; }

/* --- State --- */
const viewMode = ref<'list' | 'details'>('list');
const loading = ref(false);

// Search State
const searchInput = ref('');
const searchQuery = ref('');
let debounceTimer: ReturnType<typeof setTimeout>;

// Pagination State (Collection)
const itemsPerPage = 12;
const displayLimit = ref(itemsPerPage);

// Pagination State (Artwork) - TỐI ƯU HÓA
const artPage = ref(0);
const artSize = 8;
const hasMoreArtworks = ref(true);

const collections = ref<Collection[]>([]);
const artworks = ref<Artwork[]>([]);
const artists = ref<Artist[]>([]);
const selectedCol = ref<Collection | null>(null);

const showModal = ref(false);
const showArtModal = ref(false);
const modalMode = ref('create');
const artModalMode = ref('create');
const formData = ref<Partial<Collection>>({});
const formArt = ref<Partial<Artwork>>({});

/* --- Computed (Cho Collection List) --- */
const filteredCollections = computed(() => {
  if (!searchQuery.value) return collections.value;
  const q = searchQuery.value.toLowerCase();
  return collections.value.filter(c => c.title.toLowerCase().includes(q));
});

const paginatedCollections = computed(() => {
  return filteredCollections.value.slice(0, displayLimit.value);
});

const hasMoreItems = computed(() => displayLimit.value < filteredCollections.value.length);
const remainingItems = computed(() => filteredCollections.value.length - displayLimit.value);

/* --- Actions --- */
const handleSearchInput = () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    searchQuery.value = searchInput.value;

    // Nếu đang ở view detail, có thể cần gọi API search riêng cho artwork
    // Nhưng hiện tại giữ logic client search cho collection,
    // còn artwork search sẽ cần API backend hỗ trợ search trong collection
  }, 300);
};

const loadMoreCols = () => { displayLimit.value += itemsPerPage; };

/* --- API Actions --- */
const fetchData = async () => {
  loading.value = true;
  try {
    const [resCol, resArt] = await Promise.all([
      axios.get('/collections'),
      axios.get('/artists')
    ]);
    collections.value = resCol.data;
    artists.value = resArt.data;
  } catch (e) { console.error("Lỗi tải data:", e); }
  finally { loading.value = false; }
};

// --- CORE LOGIC MỚI: Load Artwork theo Page ---
const viewArtworks = async (col: Collection, isLoadMore = false) => {
  if (!isLoadMore) {
    // Reset state khi mở BST mới
    selectedCol.value = col;
    viewMode.value = 'details';
    artworks.value = [];
    artPage.value = 0;
    hasMoreArtworks.value = true;
    loading.value = true;
  }

  try {
    // Gọi API phân trang: /api/artworks/collection/{id}?page=x&size=8
    const res = await axios.get(`/artworks/collection/${col.id}`, {
      params: {
        page: artPage.value,
        size: artSize
      }
    });

    const newArts = res.data.content; // Spring Page object

    if (newArts && newArts.length > 0) {
      artworks.value = [...artworks.value, ...newArts];
      artPage.value++;

      // Kiểm tra hết trang
      if (res.data.last || newArts.length < artSize) {
        hasMoreArtworks.value = false;
      }
    } else {
      hasMoreArtworks.value = false;
    }

  } catch(e) {
    console.error(e);
    hasMoreArtworks.value = false;
  } finally {
    loading.value = false;
  }
};

const loadMoreArtworks = () => {
  if (selectedCol.value) {
    loading.value = true; // Show loading nhỏ hoặc disable nút
    viewArtworks(selectedCol.value, true);
  }
};

/* --- CRUD Actions --- */
const saveData = async () => {
  try {
    if (modalMode.value === 'create') {
      await axios.post('/admin/collections', formData.value);
    } else {
      await axios.put(`/admin/collections/${formData.value.id}`, formData.value);
    }
    alert("Lưu BST thành công!");
    closeModal();
    fetchData();
  } catch(e) { alert("Lỗi khi lưu dữ liệu."); }
};

const deleteItem = async (id: number) => {
  if(confirm("Xóa BST này?")) {
    try { await axios.delete(`/admin/collections/${id}`); fetchData(); }
    catch(e) { alert("Lỗi xóa BST."); }
  }
};

const saveArtwork = async () => {
  try {
    const payload = { ...formArt.value, collectionId: selectedCol.value?.id };
    if (artModalMode.value === 'create') await axios.post('/admin/artworks', payload);
    else await axios.put(`/admin/artworks/${payload.id}`, payload);

    alert("Lưu tác phẩm thành công!");
    closeArtModal();
    // Reload lại list artwork từ đầu để cập nhật thay đổi
    if (selectedCol.value) viewArtworks(selectedCol.value);
  } catch(e) { alert("Lỗi lưu tác phẩm."); }
};

const deleteArtwork = async (id: number) => {
  if(confirm("Xóa tác phẩm này?")) {
    try {
      await axios.delete(`/admin/artworks/${id}`);
      // Xóa item khỏi list hiện tại (client-side) để đỡ gọi lại API
      artworks.value = artworks.value.filter(a => a.id !== id);
    } catch(e) { alert("Lỗi xóa tác phẩm."); }
  }
};

/* --- Helper Methods --- */
const goBack = () => {
  viewMode.value = 'list';
  selectedCol.value = null;
  artworks.value = []; // Clear memory
  fetchData(); // Refresh collection list update count
};
const formatDate = (str: string | undefined) => str ? new Date(str).toLocaleDateString('vi-VN') : '';

const openModal = (mode: string, item: any) => {
  modalMode.value = mode;
  formData.value = mode === 'edit' ? { ...item } : { title: '', description: '', thumbnailUrl: '' };
  showModal.value = true;
};
const closeModal = () => showModal.value = false;

const openArtworkModal = (mode: string, item: any) => {
  artModalMode.value = mode;
  formArt.value = mode === 'edit' ? { ...item } : { title: '', imageUrl: '', artistId: null as any, yearCreated: 2024 };
  showArtModal.value = true;
};
const closeArtModal = () => showArtModal.value = false;

onMounted(() => { fetchData(); });
</script>

<style scoped>
/* --- TỐI ƯU RENDER CSS --- */
.render-optimization { content-visibility: auto; contain-intrinsic-size: 300px; }

/* --- Layout --- */
.view-header-modern { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
.title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0; }
.text-primary { color: #0052cc; }
.cursor-pointer { cursor: pointer; }
.subtitle { font-size: 14px; color: #64748b; margin: 5px 0 0; }
.header-actions { display: flex; gap: 10px; align-items: center; }

/* Search & Buttons */
.search-wrapper { position: relative; width: 220px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 14px; }
.search-input { width: 100%; padding: 8px 10px 8px 32px; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; transition: 0.2s; font-size: 14px; }
.search-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

.btn-create-new { background: #0052cc; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: 0.2s; }
.btn-create-new:hover { background: #0747a6; }
.btn-back { background: #fff; border: 1px solid #e2e8f0; color: #64748b; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 500; font-size: 14px; }
.btn-back:hover { background: #f1f5f9; }

/* --- Collections Grid --- */
.collections-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
.collection-card { background: #fff; border-radius: 12px; border: 1px solid #f1f5f9; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; display: flex; flex-direction: column; }
.collection-card:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }

.card-thumb { height: 160px; overflow: hidden; position: relative; cursor: pointer; background: #f8fafc; }
.card-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
.card-thumb:hover img { transform: scale(1.05); }
.card-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.3); display: flex; justify-content: center; align-items: center; opacity: 0; transition: 0.2s; }
.card-thumb:hover .card-overlay { opacity: 1; }
.card-overlay span { color: #fff; font-weight: 600; border: 1px solid #fff; padding: 6px 12px; border-radius: 20px; font-size: 13px; }

.card-body { padding: 16px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.card-title { margin: 0 0 6px; font-size: 16px; font-weight: 700; color: #1e293b; cursor: pointer; }
.card-title:hover { color: #0052cc; }
.card-desc { font-size: 13px; color: #64748b; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 12px; }
.card-meta { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 10px; margin-top: auto; font-size: 12px; color: #94a3b8; }
.badge-id { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace; }

/* Load More Button */
.btn-load-more { background: #fff; border: 1px solid #e2e8f0; color: #64748b; padding: 10px 24px; border-radius: 20px; cursor: pointer; font-size: 14px; font-weight: 500; transition: 0.2s; }
.btn-load-more:hover { border-color: #0052cc; color: #0052cc; }
.btn-load-more:disabled { opacity: 0.6; cursor: not-allowed; }

/* Table */
.card-box { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden; padding-bottom: 15px; }
.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th { background: #f8fafc; color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; padding: 14px 24px; border-bottom: 1px solid #e2e8f0; }
.modern-table td { padding: 14px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.thumb-art { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; border: 1px solid #e2e8f0; }
.badge-artist { background: #e0e7ff; color: #4f46e5; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
.btn-icon { width: 32px; height: 32px; border: none; background: transparent; cursor: pointer; color: #94a3b8; border-radius: 6px; transition: 0.2s; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; }
.btn-icon:hover { background: #f1f5f9; color: #334155; }

/* Pagination Actions */
.pagination-actions { display: flex; justify-content: center; gap: 15px; margin-top: 20px; }

/* Loading */
.loading-state { padding: 40px; text-align: center; color: #94a3b8; }
.spinner { width: 30px; height: 30px; border: 3px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; margin: 0 auto 10px; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Modal Styles */
.modal-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.6); z-index: 1000; display: flex; justify-content: center; align-items: center; backdrop-filter: blur(4px); }
.modal-panel { background: #fff; width: 500px; max-width: 90%; border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); overflow: hidden; display: flex; flex-direction: column; }
.modal-header { padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.modal-header h3 { margin: 0; font-size: 18px; font-weight: 700; color: #1e293b; }
.btn-close { background: none; border: none; font-size: 20px; color: #94a3b8; cursor: pointer; }
.modal-body { padding: 24px; }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 13px; color: #475569; }
.form-control { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; transition: 0.2s; }
.form-control:focus { border-color: #0052cc; outline: none; }
.input-with-preview { display: flex; gap: 10px; align-items: center; }
.preview-img { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; border: 1px solid #e2e8f0; }
.modal-footer { padding: 16px 24px; border-top: 1px solid #e2e8f0; background: #f8fafc; display: flex; justify-content: flex-end; gap: 10px; }
.btn-cancel { padding: 8px 16px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 500; }
.btn-save { padding: 8px 16px; background: #0052cc; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
</style>