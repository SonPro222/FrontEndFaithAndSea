<template>
  <div class="view-container reveal-up">

    <div class="view-header-modern">
      <div class="view-info">
        <h2 class="title">Quản Lý Chặng Đường (Timeline)</h2>
        <p class="subtitle">Tổng số: <b>{{ milestones.length }}</b> cột mốc</p>
      </div>
      <div class="action-wrapper">
        <button class="btn-add" @click="openModal('create')">
          <span class="icon">+</span> Thêm Cột Mốc Mới
        </button>
      </div>
    </div>

    <div class="card-box">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Đang đồng bộ dữ liệu...</p>
      </div>

      <div v-else class="table-responsive">
        <table class="modern-table">
          <thead>
          <tr>
            <th width="80">Năm</th>
            <th width="100">Hình Ảnh</th>
            <th>Tiêu Đề & Mô Tả</th>
            <th width="120" class="text-end">Hành Động</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="item in sortedMilestones" :key="item.id">
            <td>
              <span class="year-badge">{{ item.eventYear }}</span>
            </td>

            <td>
              <div class="img-preview-box">
                <img
                    :src="item.imageUrl || 'https://via.placeholder.com/50?text=No+Img'"
                    alt="img"
                    loading="lazy"
                    decoding="async"
                >
              </div>
            </td>

            <td>
              <div class="content-info">
                <div class="item-title">{{ item.title }}</div>
                <div class="item-desc" :title="item.description">{{ item.description }}</div>
              </div>
            </td>

            <td class="text-end">
              <button class="btn-icon edit" @click="openModal('edit', item)" title="Chỉnh sửa">
                ✎
              </button>
              <button class="btn-icon delete" @click="deleteItem(item)" title="Xóa bỏ">
                ✕
              </button>
            </td>
          </tr>

          <tr v-if="milestones.length === 0">
            <td colspan="4" class="text-center py-5 text-muted">
              <div class="empty-state">
                <span>📭</span>
                <p>Chưa có dữ liệu chặng đường nào.</p>
              </div>
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal" @keydown.esc="closeModal">
      <div class="custom-modal reveal-up">
        <div class="modal-header">
          <h3>{{ modalMode === 'create' ? '✨ Thêm Cột Mốc Mới' : '✏️ Cập Nhật Cột Mốc' }}</h3>
          <button class="btn-close" @click="closeModal">✕</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="saveData">
            <div class="row">
              <div class="col-4">
                <div class="form-group">
                  <label>Năm sự kiện (*)</label>
                  <input type="number" v-model.number="formData.eventYear" class="form-control" required placeholder="VD: 2025">
                </div>
              </div>
              <div class="col-8">
                <div class="form-group">
                  <label>Tiêu đề (*)</label>
                  <input type="text" v-model="formData.title" class="form-control" required placeholder="VD: Thành lập công ty...">
                </div>
              </div>
            </div>

            <div class="form-group">
              <label>Link Ảnh (URL)</label>
              <input type="text" v-model="formData.imageUrl" class="form-control" placeholder="https://example.com/image.jpg">

              <div class="preview-area" v-if="formData.imageUrl">
                <img :src="formData.imageUrl" alt="Preview" @error="handleImageError">
                <span>Xem trước hình ảnh</span>
              </div>
            </div>

            <div class="form-group">
              <label>Mô tả chi tiết</label>
              <textarea v-model="formData.description" class="form-control" rows="3" placeholder="Mô tả chi tiết về sự kiện này..."></textarea>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeModal">Đóng</button>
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
import { ref, computed, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

/* --- Interfaces --- */
interface Milestone {
  id?: number;
  eventYear: number;
  title: string;
  description: string;
  imageUrl: string;
}

/* --- State --- */
const milestones = ref<Milestone[]>([]);
const loading = ref(false);
const isSaving = ref(false); // Trạng thái nút lưu
const showModal = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const formData = ref<Partial<Milestone>>({});

// Toast State
const toast = ref({ show: false, message: '', type: 'success' });

/* --- Computed --- */
// Tự động sắp xếp theo năm giảm dần (Mới nhất lên đầu)
const sortedMilestones = computed(() => {
  return [...milestones.value].sort((a, b) => b.eventYear - a.eventYear);
});

/* --- Helpers --- */
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  toast.value = { show: true, message: msg, type };
  setTimeout(() => toast.value.show = false, 3000);
};

const handleImageError = (e: Event) => {
  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/60?text=Error';
};

/* --- API Actions --- */
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/milestones');
    milestones.value = res.data;
  } catch (e) {
    showToast("Không thể tải dữ liệu.", 'error');
  } finally {
    loading.value = false;
  }
};

const saveData = async () => {
  isSaving.value = true;
  try {
    if (modalMode.value === 'create') {
      await axios.post('/admin/milestones', formData.value);
      showToast("Thêm mới thành công!");
    } else {
      await axios.put(`/admin/milestones/${formData.value.id}`, formData.value);
      showToast("Cập nhật thành công!");
    }
    closeModal();
    await fetchData();
  } catch (e) {
    showToast("Lỗi khi lưu dữ liệu.", 'error');
  } finally {
    isSaving.value = false;
  }
};

const deleteItem = async (item: Milestone) => {
  if (!confirm(`Xác nhận xóa sự kiện năm ${item.eventYear}?`)) return;

  try {
    await axios.delete(`/admin/milestones/${item.id}`);
    showToast("Đã xóa thành công!");
    // Xóa trực tiếp khỏi mảng để không phải gọi lại API (Tối ưu performance)
    milestones.value = milestones.value.filter(m => m.id !== item.id);
  } catch (e) {
    showToast("Không thể xóa bản ghi này.", 'error');
  }
};

/* --- UI Actions --- */
const openModal = (mode: 'create' | 'edit', item?: Milestone) => {
  modalMode.value = mode;
  if (mode === 'edit' && item) {
    formData.value = { ...item };
  } else {
    formData.value = {
      eventYear: new Date().getFullYear(),
      title: '',
      description: '',
      imageUrl: ''
    };
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

// Hỗ trợ đóng modal bằng phím ESC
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
/* --- Layout & Typography --- */
.view-header-modern { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0; }
.subtitle { font-size: 14px; color: #64748b; margin: 5px 0 0; }

/* --- Buttons --- */
.btn-add {
  background: #111; color: #fff; border: none; padding: 10px 20px;
  border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer;
  display: flex; align-items: center; gap: 8px; transition: all 0.2s ease;
}
.btn-add:hover { background: #333; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }

/* --- Table Card --- */
.card-box { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden; }
.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th { background: #f8fafc; color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; padding: 16px 24px; border-bottom: 1px solid #e2e8f0; }
.modern-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; transition: background 0.2s; }
.modern-table tr:hover td { background-color: #f8fafc; }

/* Items */
.year-badge { background: #eff6ff; color: #2563eb; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 14px; border: 1px solid #dbeafe; }
.img-preview-box { width: 48px; height: 48px; border-radius: 8px; overflow: hidden; border: 1px solid #eee; background: #f8fafc; }
.img-preview-box img { width: 100%; height: 100%; object-fit: cover; }
.item-title { font-weight: 600; color: #334155; font-size: 15px; margin-bottom: 4px; }
.item-desc { color: #64748b; font-size: 13px; max-width: 350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }

/* Actions */
.btn-icon { width: 36px; height: 36px; border: none; background: transparent; border-radius: 8px; cursor: pointer; transition: 0.2s; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; margin-left: 4px; }
.edit { color: #3b82f6; background: #eff6ff; }
.edit:hover { background: #dbeafe; }
.delete { color: #ef4444; background: #fef2f2; }
.delete:hover { background: #fee2e2; }

/* --- Modal --- */
.modal-backdrop {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(15, 23, 42, 0.6); z-index: 1050;
  display: flex; justify-content: center; align-items: center;
  backdrop-filter: blur(4px);
}
.custom-modal {
  background: #fff; width: 550px; max-width: 95%;
  border-radius: 12px; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  animation: slideIn 0.3s ease-out;
}
@keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.modal-header { padding: 20px 24px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; background: #f8fafc; }
.modal-header h3 { margin: 0; font-size: 18px; font-weight: 700; color: #1e293b; }
.modal-body { padding: 24px; }

/* Form Elements */
.row { display: flex; gap: 15px; }
.col-4 { width: 33.33%; } .col-8 { width: 66.66%; }
.form-group { margin-bottom: 20px; }
.form-group label { display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 6px; }
.form-control {
  width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px;
  font-size: 14px; outline: none; transition: 0.2s;
}
.form-control:focus { border-color: #3b82f6; ring: 2px solid #93c5fd; }
textarea.form-control { resize: vertical; min-height: 80px; }

.preview-area { margin-top: 10px; display: flex; align-items: center; gap: 12px; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px dashed #cbd5e1; }
.preview-area img { width: 50px; height: 50px; object-fit: cover; border-radius: 6px; }
.preview-area span { font-size: 12px; color: #64748b; font-style: italic; }

.modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; }
.btn-cancel { background: #fff; color: #64748b; border: 1px solid #cbd5e1; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; transition: 0.2s; }
.btn-cancel:hover { background: #f1f5f9; }
.btn-save { background: #111; color: #fff; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; transition: 0.2s; }
.btn-save:hover { background: #333; }
.btn-save:disabled { opacity: 0.7; cursor: not-allowed; }

/* Toast Notification */
.toast-notification {
  position: fixed; bottom: 30px; right: 30px;
  padding: 12px 24px; border-radius: 8px; color: #fff; font-weight: 600;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); z-index: 2000;
  display: flex; align-items: center; gap: 8px;
}
.toast-notification.success { background: #10b981; }
.toast-notification.error { background: #ef4444; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.5s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>