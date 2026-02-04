<template>
  <div class="view-container reveal-up">

    <div class="view-header-modern">
      <div class="view-info">
        <h2 class="title">Quản Lý Họa Sĩ</h2>
        <p class="subtitle">Danh sách <b>{{ artists.length }}</b> họa sĩ trong hệ thống</p>
      </div>

      <div class="header-actions">
        <div class="search-wrapper">
          <span class="search-icon">🔍</span>
          <input
              v-model="searchQuery"
              type="text"
              class="search-input"
              placeholder="Tìm theo tên hoặc ID..."
          >
        </div>

        <button class="btn-create-new" @click="openModal('create')">
          + Thêm Họa Sĩ
        </button>
      </div>
    </div>

    <div class="card-box">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>

      <div v-else class="table-responsive">
        <table class="modern-table">
          <thead>
          <tr>
            <th width="80">ID</th>
            <th>Hồ Sơ Họa Sĩ</th>
            <th>Tiểu Sử</th>
            <th>Liên Kết User</th>
            <th class="text-end">Thao Tác</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="artist in filteredArtists" :key="artist.id">
            <td class="text-muted fw-bold">#{{ artist.id }}</td>

            <td>
              <div class="artist-profile">
                <div class="avatar-wrapper">
                  <img :src="artist.avatarUrl || 'https://via.placeholder.com/60?text=No+Img'" class="avatar-img" loading="lazy">
                </div>
                <div class="artist-name">{{ artist.name }}</div>
              </div>
            </td>

            <td>
              <div class="bio-text" :title="artist.bio">{{ artist.bio || 'Chưa cập nhật' }}</div>
            </td>

            <td>
              <span v-if="artist.userId" class="badge-user">User ID: {{ artist.userId }}</span>
              <span v-else class="text-muted small fst-italic">-- Chưa liên kết --</span>
            </td>

            <td class="text-end">
              <div class="action-buttons">
                <button class="btn-icon edit" @click="openModal('edit', artist)" title="Chỉnh sửa">
                  ✎
                </button>
                <button class="btn-icon delete" @click="deleteItem(artist)" title="Xóa">
                  ×
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="filteredArtists.length === 0">
            <td colspan="5" class="text-center py-5 text-muted">
              <div class="empty-state">
                <span>🕵️</span>
                <p>Không tìm thấy họa sĩ nào khớp với "{{ searchQuery }}"</p>
              </div>
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal" @keydown.esc="closeModal">
      <div class="modal-panel reveal-up">
        <div class="modal-header">
          <h3>{{ modalMode === 'create' ? '✨ Thêm Mới' : '✏️ Cập Nhật' }} Họa Sĩ</h3>
          <button class="btn-close" @click="closeModal">✕</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="saveData">
            <div class="form-group">
              <label>Tên Họa Sĩ <span class="text-danger">*</span></label>
              <input v-model="formData.name" class="form-control" required placeholder="Nhập tên nghệ danh...">
            </div>

            <div class="form-group">
              <label>Avatar URL</label>
              <div class="input-with-preview">
                <input v-model="formData.avatarUrl" class="form-control" placeholder="https://example.com/avatar.jpg">
                <img :src="formData.avatarUrl || 'https://via.placeholder.com/40'" class="preview-img" @error="handleImageError">
              </div>
            </div>

            <div class="form-group">
              <label>Tiểu Sử</label>
              <textarea v-model="formData.bio" class="form-control" rows="4" placeholder="Mô tả ngắn về phong cách, sự nghiệp..."></textarea>
            </div>

            <div class="form-group">
              <label>Liên kết User ID (Tùy chọn)</label>
              <input v-model.number="formData.userId" type="number" class="form-control" placeholder="Nhập ID tài khoản User...">
              <small class="text-muted d-block mt-1">
                ℹ️ Nhập ID của tài khoản người dùng để cấp quyền quản lý profile này cho họ.
              </small>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeModal">Hủy bỏ</button>
              <button type="submit" class="btn-save" :disabled="isSaving">
                {{ isSaving ? 'Đang lưu...' : (modalMode === 'create' ? 'Tạo Mới' : 'Lưu Thay Đổi') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <transition name="fade">
      <div v-if="toast.show" class="toast-notification" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import axios from 'axios';

/* --- Interfaces --- */
interface Artist {
  id?: number;
  name: string;
  bio: string;
  avatarUrl: string;
  userId?: number | null;
}

/* --- State --- */
const artists = ref<Artist[]>([]);
const loading = ref(false);
const isSaving = ref(false);
const showModal = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const formData = ref<Partial<Artist>>({});
const searchQuery = ref('');
const toast = ref({ show: false, message: '', type: 'success' });

/* --- Computed --- */
const filteredArtists = computed(() => {
  if (!searchQuery.value) return artists.value;
  const lowerQuery = searchQuery.value.toLowerCase();
  return artists.value.filter(a =>
      a.name.toLowerCase().includes(lowerQuery) ||
      a.id?.toString().includes(lowerQuery) ||
      (a.userId && a.userId.toString().includes(lowerQuery))
  );
});

/* --- Helpers --- */
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  toast.value = { show: true, message: msg, type };
  setTimeout(() => toast.value.show = false, 3000);
};

const handleImageError = (e: Event) => {
  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40?text=Error';
};

/* --- API Actions --- */
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/artists');
    artists.value = res.data;
  } catch (e) {
    showToast("Lỗi tải dữ liệu họa sĩ.", 'error');
  } finally {
    loading.value = false;
  }
};

const saveData = async () => {
  isSaving.value = true;
  try {
    const payload = {
      ...formData.value,
      userId: formData.value.userId ? Number(formData.value.userId) : null
    };

    if (modalMode.value === 'create') {
      await axios.post('/admin/artists', payload);
      showToast('Thêm họa sĩ mới thành công!');
    } else {
      await axios.put(`/admin/artists/${payload.id}`, payload);
      showToast('Cập nhật thông tin thành công!');
    }

    closeModal();
    await fetchData();
  } catch (e) {
    showToast("Có lỗi xảy ra khi lưu dữ liệu.", 'error');
  } finally {
    isSaving.value = false;
  }
};

const deleteItem = async (artist: Artist) => {
  if (!confirm(`Bạn có chắc muốn xóa họa sĩ "${artist.name}"?\nCác tác phẩm liên quan có thể bị ảnh hưởng.`)) return;

  try {
    await axios.delete(`/admin/artists/${artist.id}`);
    showToast("Đã xóa thành công!");
    // Optimistic UI Update: Xóa khỏi list ngay lập tức
    artists.value = artists.value.filter(a => a.id !== artist.id);
  } catch (e) {
    showToast("Không thể xóa (Lỗi server).", 'error');
  }
};

/* --- UI Actions --- */
const openModal = (mode: 'create' | 'edit', item?: Artist) => {
  modalMode.value = mode;
  if (mode === 'edit' && item) {
    formData.value = { ...item };
  } else {
    formData.value = { name: '', bio: '', avatarUrl: '', userId: null };
  }
  showModal.value = true;
};

const closeModal = () => showModal.value = false;

// Handle ESC key
const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && showModal.value) closeModal();
};

onMounted(() => {
  fetchData();
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* --- Layout Header --- */
.view-header-modern {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 25px; flex-wrap: wrap; gap: 15px;
}
.title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0; }
.subtitle { font-size: 14px; color: #64748b; margin: 5px 0 0; }

.header-actions { display: flex; gap: 12px; align-items: center; }

/* --- Search Box --- */
.search-wrapper { position: relative; width: 280px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 14px; }
.search-input {
  width: 100%; padding: 10px 10px 10px 36px;
  border: 1px solid #e2e8f0; border-radius: 8px;
  background: #fff; font-size: 14px; outline: none; transition: 0.2s;
}
.search-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

/* --- Buttons --- */
.btn-create-new {
  background: #0052cc; color: #fff; border: none; padding: 10px 20px;
  border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;
  transition: 0.2s; white-space: nowrap; display: flex; align-items: center; gap: 6px;
}
.btn-create-new:hover { background: #0747a6; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,82,204,0.2); }

/* --- Card & Table --- */
.card-box {
  background: #fff; border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden;
}
.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th {
  background: #f8fafc; color: #64748b; font-weight: 600; font-size: 12px;
  text-transform: uppercase; padding: 16px 24px; border-bottom: 1px solid #e2e8f0;
}
.modern-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; transition: background 0.2s; }
.modern-table tr:hover td { background-color: #f8fafc; }

/* --- Artist Info --- */
.artist-profile { display: flex; align-items: center; gap: 15px; }
.avatar-wrapper { width: 48px; height: 48px; border-radius: 50%; overflow: hidden; border: 1px solid #e2e8f0; background: #f1f5f9; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; }
.artist-name { font-weight: 600; color: #334155; font-size: 15px; }

.bio-text {
  max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  color: #64748b; font-size: 13px;
}
.badge-user {
  background: #eff6ff; color: #2563eb; padding: 4px 10px; border-radius: 6px;
  font-size: 12px; font-weight: 600; font-family: monospace; border: 1px solid #dbeafe;
}

/* --- Action Buttons --- */
.action-buttons { display: flex; justify-content: flex-end; gap: 8px; }
.btn-icon {
  width: 34px; height: 34px; border-radius: 8px; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: 0.2s; font-size: 16px;
}
.btn-icon.edit { background: #e0f2fe; color: #0284c7; }
.btn-icon.edit:hover { background: #bae6fd; }
.btn-icon.delete { background: #fee2e2; color: #dc2626; font-size: 18px; }
.btn-icon.delete:hover { background: #fecaca; }

/* --- Modal Styles --- */
.modal-backdrop {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(15, 23, 42, 0.6); z-index: 1050;
  display: flex; justify-content: center; align-items: center;
  backdrop-filter: blur(4px);
}
.modal-panel {
  background: #fff; width: 550px; max-width: 90%;
  border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  overflow: hidden; display: flex; flex-direction: column;
  animation: slideIn 0.3s ease-out;
}
@keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.modal-header {
  padding: 20px 24px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;
  display: flex; justify-content: space-between; align-items: center;
}
.modal-header h3 { margin: 0; font-size: 18px; font-weight: 700; color: #1e293b; }
.btn-close { background: none; border: none; font-size: 20px; color: #94a3b8; cursor: pointer; transition: 0.2s; }
.btn-close:hover { color: #ef4444; }

.modal-body { padding: 24px; }
.form-group { margin-bottom: 20px; }
.form-group label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 13px; color: #475569; }
.form-control {
  width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px;
  font-size: 14px; transition: 0.2s;
}
.form-control:focus { border-color: #3b82f6; outline: none; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

.input-with-preview { display: flex; gap: 12px; align-items: center; }
.preview-img { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 1px solid #e2e8f0; background: #f1f5f9; }

.modal-footer {
  padding: 20px 24px; border-top: 1px solid #f1f5f9; background: #fcfcfc;
  display: flex; justify-content: flex-end; gap: 12px;
}
.btn-cancel { padding: 9px 18px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; color: #64748b; transition: 0.2s; }
.btn-cancel:hover { background: #f1f5f9; }
.btn-save { padding: 9px 18px; background: #0052cc; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: 0.2s; }
.btn-save:hover { background: #0747a6; }
.btn-save:disabled { opacity: 0.7; cursor: not-allowed; }

/* Toast */
.toast-notification {
  position: fixed; bottom: 30px; right: 30px;
  padding: 12px 24px; border-radius: 8px; color: #fff; font-weight: 600;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); z-index: 2000;
  animation: fadeIn 0.3s;
}
.toast-notification.success { background: #10b981; }
.toast-notification.error { background: #ef4444; }

/* Empty State */
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.empty-state span { font-size: 32px; }

/* Loading */
.loading-state { padding: 60px; text-align: center; color: #94a3b8; }
.spinner {
  width: 30px; height: 30px; border: 3px solid #e2e8f0;
  border-top-color: #3b82f6; border-radius: 50%; margin: 0 auto 10px;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>