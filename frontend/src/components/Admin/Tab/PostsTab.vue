<template>
  <div class="view-container reveal-up">

    <div class="view-header-modern">
      <div class="view-info">
        <h2 class="title">
          <span v-if="viewMode === 'list'">Quản Lý Bài Viết</span>
          <span v-else class="text-primary cursor-pointer" @click="goBack">
            Bài viết của: {{ selectedArt?.title }}
          </span>
        </h2>
        <p class="subtitle" v-if="viewMode === 'list'">
          Đang hiển thị <b>{{ posts.length }}</b> bài viết
        </p>
        <p class="subtitle" v-else>
          Danh sách bài viết liên quan ({{ posts.length }})
        </p>
      </div>

      <div class="header-actions">
        <button v-if="viewMode === 'details'" class="btn-back" @click="goBack">← Quay Lại</button>

        <div class="filters-bar" v-if="viewMode === 'list'">
          <div class="search-wrapper">
            <span class="search-icon">🔍</span>
            <input
                v-model="searchInput"
                @input="handleSearchInput"
                type="text"
                class="search-input"
                placeholder="Tìm tiêu đề..."
            >
          </div>

          <select v-model="filterType" class="custom-select" @change="resetAndFetch">
            <option value="ALL">-- Tất cả --</option>
            <option value="ARTIST">Họa Sĩ</option>
            <option value="ARTWORK">Tác Phẩm</option>
            <option value="COLLECTION">BST</option>
            <option value="NONE">Tự do</option>
          </select>
        </div>

        <button v-if="viewMode === 'list'" class="btn-create-new" @click="openModal('create')">
          + Viết Bài Mới
        </button>
        <button v-if="viewMode === 'details'" class="btn-create-new" @click="openPostModal('create')">
          + Viết Bài Mới Cho Tác Phẩm Này
        </button>
      </div>
    </div>

    <div v-if="viewMode === 'list'" class="card-box">
      <div v-if="loading && posts.length === 0" class="loading-state">
        <div class="spinner"></div> Đang tải dữ liệu...
      </div>

      <div v-else>
        <div class="table-responsive">
          <table class="modern-table">
            <thead>
            <tr>
              <th width="60">ID</th>
              <th width="40%">Tiêu Đề & Nội Dung</th>
              <th>Đối Tượng Liên Kết</th>
              <th>Trạng Thái</th>
              <th class="text-end">Thao Tác</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="p in posts" :key="p.id">
              <td class="text-muted fw-bold">#{{ p.id }}</td>
              <td>
                <div class="post-info">
                  <div class="post-title" :title="p.title">{{ p.title }}</div>
                  <div class="post-excerpt">{{ getExcerpt(p.content) }}</div>
                </div>
              </td>
              <td>
                <div v-if="p.artistId" class="link-badge artist">
                  <span class="icon">🎨</span> {{ getNameById(artists, p.artistId, 'name') }}
                </div>
                <div v-else-if="p.artworkId" class="link-badge artwork">
                  <span class="icon">🖼</span> Tác phẩm #{{ p.artworkId }}
                </div>
                <div v-else-if="p.collectionId" class="link-badge collection">
                  <span class="icon">📂</span> {{ getNameById(collections, p.collectionId, 'title') }}
                </div>
                <span v-else class="text-muted small">-- Không liên kết --</span>
              </td>
              <td>
                  <span class="status-badge"
                        :class="p.status === 'PUBLISHED' ? 'status-published' : 'status-draft'">
                    {{ p.status === 'PUBLISHED' ? 'Công Khai' : 'Bản Nháp' }}
                  </span>
              </td>
              <td class="text-end">
                <div class="action-buttons">
                  <button class="btn-icon edit" @click="openModal('edit', p)">✎</button>
                  <button class="btn-icon delete" @click="deleteItem(p.id!)">×</button>
                </div>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
        <div v-if="hasMore" class="pagination-actions">
          <button class="btn-load-more" @click="loadMore" :disabled="loading">
            {{ loading ? 'Đang tải...' : 'Xem thêm ' }} ↓
          </button>
        </div>
      </div>
    </div>

    <div v-if="viewMode === 'details'" class="card-box reveal-up">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div> Đang tải bài viết...
      </div>

      <div v-else class="table-responsive">
        <table class="modern-table">
          <thead>
          <tr>
            <th width="60">ID</th>
            <th>Tiêu Đề</th>
            <th>Trạng Thái</th>
            <th>Lượt Xem</th>
            <th class="text-end">Thao Tác</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="p in posts" :key="p.id">
            <td class="text-muted">#{{ p.id }}</td>
            <td class="fw-500">{{ p.title }}</td>
            <td>
                <span class="status-badge"
                      :class="p.status === 'PUBLISHED' ? 'status-published' : 'status-draft'">
                  {{ p.status === 'PUBLISHED' ? 'Công Khai' : 'Bản Nháp' }}
                </span>
            </td>
            <td class="text-end">
              <button class="btn-icon edit" @click="openModal('edit', p)">✎</button>
              <button class="btn-icon delete" @click="deletePost(p.id!)">×</button>
            </td>
          </tr>
          <tr v-if="posts.length === 0">
            <td colspan="5" class="text-center py-5 text-muted">
              Chưa có bài viết nào cho tác phẩm này.
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
      <div class="modal-panel modal-lg reveal-up">
        <div class="modal-header">
          <h3>{{ modalMode === 'create' ? 'Viết Bài Mới' : 'Chỉnh Sửa Bài Viết' }}</h3>
          <button class="btn-close" @click="closeModal">✕</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="saveData">
            <div class="form-group">
              <label>Tiêu Đề Bài Viết <span class="text-danger">*</span></label>
              <input v-model="formData.title" class="form-control" required placeholder="Nhập tiêu đề...">
            </div>

            <div class="form-group section-bg">
              <label class="mb-2 fw-bold">Bài viết này nói về đối tượng nào?</label>

              <div class="radio-group" :class="{ 'disabled-group': isLinkLocked }">
                <label class="radio-item" :class="{ active: linkType === 'none' }">
                  <input type="radio" v-model="linkType" value="none" :disabled="isLinkLocked" hidden> 📝 Tự do
                </label>
                <label class="radio-item" :class="{ active: linkType === 'artist' }">
                  <input type="radio" v-model="linkType" value="artist" :disabled="isLinkLocked" hidden> 🎨 Họa Sĩ
                </label>
                <label class="radio-item" :class="{ active: linkType === 'artwork' }">
                  <input type="radio" v-model="linkType" value="artwork" :disabled="isLinkLocked" hidden> 🖼 Tác Phẩm
                </label>
                <label class="radio-item" :class="{ active: linkType === 'collection' }">
                  <input type="radio" v-model="linkType" value="collection" :disabled="isLinkLocked" hidden> 📂 Bộ Sưu Tập
                </label>
              </div>

              <div class="mt-3 select-wrapper">

                <div v-if="linkType === 'artist'">
                  <select v-model="formData.artistId" class="form-control" :disabled="isLinkLocked" required>
                    <option :value="null" disabled>-- Chọn Họa Sĩ --</option>
                    <option v-for="a in artists" :key="a.id" :value="a.id">{{ a.name }}</option>
                  </select>
                </div>

                <div v-if="linkType === 'artwork'">

                  <div v-if="isLinkLocked" class="locked-input">
                    <span class="lock-icon">🔒</span>
                    <input
                        type="text"
                        class="form-control"
                        :value="currentArtworkName ? currentArtworkName : 'Đang tải thông tin...'"
                        disabled
                        style="background-color: #e2e8f0; color: #334155; font-weight: 600;"
                    >
                    <input type="hidden" v-model="formData.artworkId">
                  </div>

                  <div v-else class="artwork-search-container">
                    <input
                        type="text"
                        class="form-control"
                        placeholder="Gõ tên tác phẩm để tìm kiếm..."
                        v-model="searchArtworkQuery"
                        @input="handleSearchArtwork"
                    >

                    <div v-if="artworkSearchResults.length > 0" class="search-dropdown">
                      <div v-for="art in artworkSearchResults" :key="art.id" class="search-item" @click="selectArtwork(art)">
                        <img :src="art.imageUrl || 'https://via.placeholder.com/30'" class="mini-thumb">
                        <span>{{ art.title }} <small class="text-muted">(#{{ art.id }})</small></span>
                      </div>
                    </div>

                    <div v-if="formData.artworkId" class="selected-artwork-preview mt-2">
                      <span class="text-success">✔ Đã chọn: <b>{{ selectedArtworkCreateName }}</b> (ID: {{ formData.artworkId }})</span>
                    </div>
                  </div>

                </div>

                <div v-if="linkType === 'collection'">
                  <select v-model="formData.collectionId" class="form-control" :disabled="isLinkLocked" required>
                    <option :value="null" disabled>-- Chọn Bộ Sưu Tập --</option>
                    <option v-for="c in collections" :key="c.id" :value="c.id">{{ c.title }}</option>
                  </select>
                </div>

              </div>
            </div>

            <div class="form-group">
              <label>Nội Dung</label>
              <textarea v-model="formData.content" class="form-control" rows="8"></textarea>
            </div>

            <div class="row">
              <div class="col-6 form-group">
                <label>Trạng Thái</label>
                <select v-model="formData.status" class="form-control">
                  <option value="DRAFT">Bản Nháp</option>
                  <option value="PUBLISHED">Công Khai</option>
                </select>
              </div>
              <div class="col-6 form-group">
                <label>ID Người Tạo</label>
                <input v-model="formData.createdBy" type="number" class="form-control" required>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeModal">Hủy</button>
              <button type="submit" class="btn-save">Lưu Thay Đổi</button>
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
interface Post {
  id?: number;
  title: string;
  content: string;
  status: 'DRAFT' | 'PUBLISHED';
  createdBy: number;
  artistId?: number | null;
  artworkId?: number | null;
  collectionId?: number | null;
}
interface BaseItem { id: number; name?: string; title?: string; imageUrl?: string; }

/* --- State --- */
const posts = ref<Post[]>([]);
const artists = ref<BaseItem[]>([]);
const collections = ref<BaseItem[]>([]);
const loading = ref(false);

const searchInput = ref('');
const filterType = ref('ALL');
let debounceTimer: ReturnType<typeof setTimeout>;

// Pagination
const currentPage = ref(0);
const pageSize = 6;
const hasMore = ref(true);

// Modal State
const showModal = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const formData = ref<Partial<Post>>({});
const linkType = ref('none');

// State Details View
const viewMode = ref<'list' | 'details'>('list');
const selectedArt = ref<any>(null); // Tác phẩm đang được xem bài viết

// State Tối ưu Artwork
const currentArtworkName = ref('');
const searchArtworkQuery = ref('');
const artworkSearchResults = ref<BaseItem[]>([]);
const selectedArtworkCreateName = ref('');

/* --- Computed (SỬA LOGIC NÀY ĐỂ TEMPLATE HOẠT ĐỘNG ĐÚNG) --- */
const isLinkLocked = computed(() => {
  // Bị khóa khi: Đang sửa (edit) HOẶC Đang tạo mới nhưng trong trang chi tiết (details)
  return modalMode.value === 'edit' || (modalMode.value === 'create' && viewMode.value === 'details');
});

/* --- API Actions --- */
const fetchPosts = async (isLoadMore = false) => {
  if (isLoadMore && !hasMore.value) return;
  if (!isLoadMore) {
    loading.value = true;
    currentPage.value = 0;
    posts.value = [];
    hasMore.value = true;
  } else {
    loading.value = true;
  }

  try {
    let url = '/posts';
    let params: any = { page: currentPage.value, size: pageSize };

    if (searchInput.value) {
      url = '/posts/search';
      params = { keyword: searchInput.value };
    }

    const res = await axios.get(url, { params });
    let newPosts = [];
    if (res.data.content) {
      newPosts = res.data.content;
      if (res.data.last || newPosts.length < pageSize) hasMore.value = false;
    } else if (Array.isArray(res.data)) {
      newPosts = res.data;
      hasMore.value = false;
    }

    if (filterType.value !== 'ALL') {
      newPosts = newPosts.filter((p: Post) => {
        if (filterType.value === 'ARTIST') return p.artistId;
        if (filterType.value === 'ARTWORK') return p.artworkId;
        if (filterType.value === 'COLLECTION') return p.collectionId;
        if (filterType.value === 'NONE') return !p.artistId && !p.artworkId && !p.collectionId;
        return true;
      });
    }

    if (isLoadMore) {
      posts.value = [...posts.value, ...newPosts];
    } else {
      posts.value = newPosts;
    }
  } catch (e) { console.error(e); hasMore.value = false; }
  finally { loading.value = false; }
};

const fetchMetadata = async () => {
  try {
    const [resA, resC] = await Promise.all([
      axios.get('/artists'),
      axios.get('/collections')
    ]);
    artists.value = resA.data;
    collections.value = resC.data;
  } catch (e) { console.error(e); }
};

// --- LOGIC SEARCH ARTWORK ---
const handleSearchArtwork = () => {
  if (!searchArtworkQuery.value) {
    artworkSearchResults.value = [];
    return;
  }
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    try {
      const res = await axios.get(`/artworks/search?keyword=${searchArtworkQuery.value}`);
      artworkSearchResults.value = res.data;
    } catch (e) { console.error(e); }
  }, 300);
};

const selectArtwork = (art: BaseItem) => {
  formData.value.artworkId = art.id;
  selectedArtworkCreateName.value = art.title || '';
  searchArtworkQuery.value = '';
  artworkSearchResults.value = [];
};

// --- LOGIC OPEN MODAL (QUAN TRỌNG: CẬP NHẬT TRẠNG THÁI CHO CREATE DETAILS) ---
const openModal = async (mode: 'create' | 'edit', item: any = null) => {
  modalMode.value = mode;

  if (mode === 'edit') {
    // 1. Copy data
    formData.value = { ...item };

    // 2. Xác định linkType
    if (item.artistId) linkType.value = 'artist';
    else if (item.artworkId) {
      linkType.value = 'artwork';
      // Load tên tác phẩm để hiển thị trong ô locked
      currentArtworkName.value = "Đang tải...";
      try {
        const resArt = await axios.get(`/artworks/${item.artworkId}`);
        currentArtworkName.value = `${resArt.data.title} (ID: ${item.artworkId})`;
      } catch (e) {
        currentArtworkName.value = `Tác phẩm #${item.artworkId}`;
      }
    }
    else if (item.collectionId) linkType.value = 'collection';
    else linkType.value = 'none';

  } else {
    // === CREATE MODE ===
    formData.value = { title: '', content: '', status: 'DRAFT', createdBy: 1 };
    searchArtworkQuery.value = '';
    selectedArtworkCreateName.value = '';
    artworkSearchResults.value = [];

    // KIỂM TRA NGỮ CẢNH: Nếu đang ở view 'details' -> Tự động điền ID
    if (viewMode.value === 'details' && selectedArt.value) {
      linkType.value = 'artwork';
      formData.value.artworkId = selectedArt.value.id;
      // QUAN TRỌNG: Gán tên tác phẩm để hiển thị trong ô LOCKED input
      currentArtworkName.value = `${selectedArt.value.title} (ID: ${selectedArt.value.id})`;
    } else {
      linkType.value = 'none';
    }
  }

  showModal.value = true;
};

// Hàm dành riêng cho nút "Viết Bài Mới" ở view Details
const openPostModal = (mode: 'create' | 'edit', item: any = null) => {
  openModal(mode, item);
};

const closeModal = () => showModal.value = false;

/* --- CRUD --- */
const saveData = async () => {
  try {
    let d = formData.value;

    // Xóa các ID không liên quan dựa trên linkType
    if(linkType.value === 'artist') { d.artworkId=null; d.collectionId=null; }
    else if(linkType.value === 'artwork') { d.artistId=null; d.collectionId=null; }
    else if(linkType.value === 'collection') { d.artistId=null; d.artworkId=null; }
    else { d.artistId=null; d.artworkId=null; d.collectionId=null; }

    const payload = { ...d, createdBy: Number(d.createdBy) };

    if (modalMode.value === 'create') await axios.post('/admin/posts', payload);
    else await axios.put(`/admin/posts/${payload.id}`, payload);

    alert("Thành công!");
    closeModal();

    // Reload đúng view
    if (viewMode.value === 'details' && selectedArt.value) {
      viewPosts(selectedArt.value);
    } else {
      fetchPosts();
    }
  } catch(e) { alert("Lỗi lưu dữ liệu."); }
};

const deleteItem = async (id: number) => {
  if(confirm("Xóa bài viết?")) {
    try { await axios.delete(`/admin/posts/${id}`); fetchPosts(); }
    catch(e) { alert("Lỗi xóa."); }
  }
};

const deletePost = async (id: number) => {
  if(confirm("Xóa bài viết?")) {
    try {
      await axios.delete(`/admin/posts/${id}`);
      if(selectedArt.value) viewPosts(selectedArt.value);
    } catch(e) { alert("Lỗi xóa."); }
  }
};

/* --- Actions View Details --- */
const viewPosts = async (art: any) => {
  selectedArt.value = art;
  loading.value = true;
  viewMode.value = 'details';
  posts.value = [];
  try {
    const res = await axios.get(`/posts/artwork/${art.id}`);
    posts.value = res.data;
  } catch(e) { console.error(e); }
  finally { loading.value = false; }
};

const goBack = () => {
  viewMode.value = 'list';
  selectedArt.value = null;
  fetchPosts();
};

/* --- Helpers --- */
const loadMore = () => { currentPage.value++; fetchPosts(true); };
const resetAndFetch = () => { fetchPosts(false); };
const handleSearchInput = () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(() => fetchPosts(false), 500); };

const getNameById = (list: any[], id: number, field: string) => {
  const item = list.find(x => x.id === id);
  return item ? item[field] : `ID: ${id}`;
};

const getExcerpt = (text: string) => {
  if (!text) return '';
  const plainText = text.replace(/<[^>]*>?/gm, '');
  return plainText.length > 80 ? plainText.substring(0, 80) + '...' : plainText;
};

onMounted(() => {
  fetchMetadata();
  fetchPosts();
});
</script>

<style scoped>
/* CSS GIỮ NGUYÊN NHƯ CŨ */
.view-header-modern { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
.title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0; }
.subtitle { font-size: 14px; color: #64748b; margin: 5px 0 0; }
.header-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.custom-select { padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; background: #fff; outline: none; }
.search-wrapper { position: relative; width: 250px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 14px; }
.search-input { width: 100%; padding: 8px 10px 8px 32px; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; font-size: 14px; }
.search-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
.btn-create-new { background: #0052cc; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: 0.2s; white-space: nowrap; }
.btn-create-new:hover { background: #0747a6; }
.btn-back { background: #fff; border: 1px solid #e2e8f0; color: #64748b; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 500; font-size: 13px; }
.card-box { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden; padding-bottom: 15px; }
.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th { background: #f8fafc; color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; padding: 14px 24px; border-bottom: 1px solid #e2e8f0; }
.modern-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.modern-table tr:hover { background-color: #f8fafc; }
.pagination-actions { display: flex; justify-content: center; gap: 15px; margin-top: 20px; }
.btn-load-more { padding: 8px 24px; border-radius: 30px; border: 1px solid #cbd5e1; background: white; color: #475569; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 1px 2px rgba(0,0,0,0.05); display: flex; align-items: center; gap: 6px; }
.btn-load-more:hover { border-color: #0052cc; color: #0052cc; background: #f0f7ff; transform: translateY(-1px); }
.btn-load-more:disabled { opacity: 0.6; cursor: not-allowed; }
.link-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 500; }
.link-badge.artist { background: #eff6ff; color: #1d4ed8; border: 1px solid #dbeafe; }
.link-badge.artwork { background: #fff7ed; color: #c2410c; border: 1px solid #ffedd5; }
.link-badge.collection { background: #f0fdf4; color: #15803d; border: 1px solid #dcfce7; }
.status-badge { padding: 4px 8px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
.status-published { background: #dcfce7; color: #166534; }
.status-draft { background: #f1f5f9; color: #64748b; }
.btn-icon { width: 32px; height: 32px; border: none; background: transparent; cursor: pointer; color: #94a3b8; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: 0.2s; }
.btn-icon.edit:hover { background: #dbeafe; color: #2563eb; }
.btn-icon.delete:hover { background: #fee2e2; color: #dc2626; }
.modal-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.6); z-index: 1000; display: flex; justify-content: center; align-items: center; backdrop-filter: blur(4px); }
.modal-panel { background: #fff; width: 700px; max-width: 95%; border-radius: 12px; display: flex; flex-direction: column; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); max-height: 90vh; }
.modal-header { padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.modal-body { padding: 24px; overflow-y: auto; }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 13px; color: #475569; }
.form-control { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; outline: none; }
.form-control:focus { border-color: #0052cc; }
.section-bg { background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
.radio-group { display: flex; gap: 10px; flex-wrap: wrap; }
.radio-item { padding: 8px 16px; background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500; transition: 0.2s; user-select: none; }
.radio-item.active { background: #0052cc; color: #fff; border-color: #0052cc; }
.modal-footer { padding: 16px 24px; border-top: 1px solid #e2e8f0; background: #f8fafc; display: flex; justify-content: flex-end; gap: 10px; }
.btn-cancel { padding: 8px 16px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; }
.btn-save { padding: 8px 16px; background: #0052cc; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
.loading-state { padding: 40px; text-align: center; color: #94a3b8; }
.spinner { width: 30px; height: 30px; border: 3px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; margin: 0 auto 10px; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* --- CSS BỔ SUNG CHO PHẦN SEARCH ARTWORK --- */
.artwork-search-container { position: relative; }
.search-dropdown { position: absolute; top: 100%; left: 0; width: 100%; background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin-top: 4px; }
.search-item { padding: 10px; cursor: pointer; display: flex; align-items: center; gap: 10px; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
.search-item:hover { background: #f8fafc; color: #0052cc; }
.mini-thumb { width: 30px; height: 30px; object-fit: cover; border-radius: 4px; }
.selected-artwork-preview { font-size: 13px; background: #f0fdf4; padding: 8px; border-radius: 6px; border: 1px solid #bbf7d0; }
/* Style Locked Input */
.locked-input { position: relative; }
.lock-icon { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font-size: 14px; }
/* Disable Radio Group */
.disabled-group { opacity: 0.6; pointer-events: none; }
</style>