<template>
  <div class="poster-manager reveal-up">
    <div class="section-intro">
      <div class="intro-text">
        <h2>Quản Lý Poster Triển Lãm</h2>
        <p>Cập nhật hình ảnh, nội dung và tùy chỉnh giao diện hiển thị cho Poster sự kiện.</p>
      </div>
      <button class="btn-refresh" @click="fetchPosters" title="Làm mới dữ liệu">
        🔄 Tải lại
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Đang đồng bộ dữ liệu...</p>
    </div>

    <div v-else-if="posters.length === 0" class="empty-state">
      <p>Chưa có poster nào được tạo.</p>
    </div>

    <div v-else>
      <div v-for="(item, index) in posters" :key="item.id" class="poster-card mb-5">

        <div class="poster-card-header">
          <div class="d-flex align-items-center gap-2">
            <span class="id-badge">#{{ item.id }}</span>
            <span class="status-dot"></span>
          </div>
          <button class="btn-delete" @click="deletePoster(item.id)">
            <span class="icon">🗑️</span> Xóa Poster
          </button>
        </div>

        <div class="poster-card-body">
          <div class="row">
            <div class="col-lg-7 border-end pe-lg-4">
              <h5 class="section-label">1. Nội Dung Chi Tiết</h5>

              <div class="row mb-3">
                <div class="col-md-6">
                  <label>Tiêu đề phụ (Tag nhỏ)</label>
                  <input type="text" v-model="item.subTitle" class="form-control-custom" placeholder="Vd: TRIỂN LÃM ĐẶC BIỆT...">
                </div>
                <div class="col-md-6">
                  <label>Tiêu đề chính (Tên sự kiện)</label>
                  <input type="text" v-model="item.mainTitle" class="form-control-custom font-weight-bold" placeholder="Vd: TRUSTING FAITH">
                </div>
              </div>

              <div class="mb-3">
                <label>Nội dung bài viết / Thơ</label>
                <textarea v-model="item.content" class="form-control-custom" rows="6" placeholder="Nhập nội dung bài viết..."></textarea>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <label>Địa điểm tổ chức</label>
                  <input type="text" v-model="item.location" class="form-control-custom" placeholder="Vd: Đồi Thiên An, Huế">
                </div>
                <div class="col-md-6">
                  <label>Thời gian diễn ra</label>
                  <input type="text" v-model="item.eventTime" class="form-control-custom" placeholder="Vd: 01/01/2026 - 31/12/2026">
                </div>
                <div class="col-12 mt-3">
                  <label>Tên nghệ sĩ / Họa sĩ</label>
                  <input type="text" v-model="item.artistName" class="form-control-custom" placeholder="Vd: Nguyễn Văn Tùng">
                </div>
              </div>
            </div>

            <div class="col-lg-5 ps-lg-4 mt-4 mt-lg-0">
              <h5 class="section-label">2. Giao Diện & Hình Ảnh</h5>

              <div class="mb-3">
                <label>Đường dẫn ảnh nền (URL)</label>
                <input type="text" v-model="item.imageUrl" class="form-control-custom" placeholder="https://...">
              </div>

              <div class="image-preview mb-3">
                <img :src="item.imageUrl || 'https://via.placeholder.com/400x200?text=No+Image'" alt="Preview" loading="lazy">
                <div class="preview-overlay">
                  <span class="preview-label">Xem trước ảnh nền</span>
                </div>
              </div>

              <div class="row align-items-center">
                <div class="col-md-6">
                  <label>Màu chữ chủ đạo</label>
                  <div class="color-picker-wrapper">
                    <input type="color" v-model="item.textColor" class="color-input">
                    <input type="text" v-model="item.textColor" class="color-text">
                  </div>
                </div>

                <div class="col-md-6 mt-3 mt-md-0">
                  <label>Vị trí nội dung</label>
                  <select v-model="item.contentPosition" class="form-control-custom">
                    <option value="left">Căn Trái (Left)</option>
                    <option value="center">Căn Giữa (Center)</option>
                    <option value="right">Căn Phải (Right)</option>
                  </select>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div class="poster-card-footer text-end">
          <button class="btn-save" @click="updatePoster(item)" :disabled="updatingId === item.id">
            <span v-if="updatingId === item.id" class="spinner-sm"></span>
            <span v-else>💾 Lưu Cập Nhật</span>
          </button>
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
import { ref, onMounted, reactive } from 'vue';
import axios from 'axios';

/* --- Interfaces --- */
interface Poster {
  id: number;
  subTitle: string;
  mainTitle: string;
  content: string;
  location: string;
  eventTime: string;
  artistName: string;
  imageUrl: string;
  textColor: string;
  contentPosition: string;
}

/* --- State --- */
const posters = ref<Poster[]>([]);
const loading = ref(false);
const updatingId = ref<number | null>(null);
const toast = reactive({ show: false, message: '', type: 'success' });

/* --- Helpers --- */
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  toast.message = msg;
  toast.type = type;
  toast.show = true;
  setTimeout(() => toast.show = false, 3000);
};

/* --- API Actions --- */
const fetchPosters = async () => {
  loading.value = true;
  try {
    const response = await axios.get('/content/poster');
    posters.value = response.data;
  } catch (error) {
    showToast("Không thể tải danh sách Poster.", 'error');
  } finally {
    loading.value = false;
  }
};

const updatePoster = async (item: Poster) => {
  if (!confirm("Xác nhận cập nhật thông tin cho Poster này?")) return;

  updatingId.value = item.id;
  try {
    await axios.put(`/admin/content/poster/${item.id}`, item);
    showToast("Cập nhật Poster thành công!");
  } catch (error) {
    showToast("Lỗi khi lưu dữ liệu!", 'error');
  } finally {
    updatingId.value = null;
  }
};

const deletePoster = async (id: number) => {
  if (!confirm("Bạn có chắc muốn xóa Poster này? Hành động không thể phục hồi!")) return;
  try {
    await axios.delete(`/admin/content/poster/${id}`);
    posters.value = posters.value.filter(p => p.id !== id);
    showToast("Đã xóa poster thành công!");
  } catch (error) {
    showToast("Lỗi khi xóa poster.", 'error');
  }
};

onMounted(() => {
  fetchPosters();
});
</script>

<style scoped>
/* GENERAL LAYOUT */
.poster-manager { font-family: 'Inter', sans-serif; color: #172b4d; padding-bottom: 50px; }

/* HEADER */
.section-intro { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
.section-intro h2 { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; margin-bottom: 5px; color: #1e293b; }
.section-intro p { color: #64748b; font-size: 14px; margin: 0; }
.btn-refresh { background: #fff; border: 1px solid #cbd5e1; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; color: #475569; transition: 0.2s; }
.btn-refresh:hover { background: #f8fafc; border-color: #94a3b8; }

/* CARD STYLE */
.poster-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); overflow: hidden; transition: transform 0.2s; }
.poster-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }

.poster-card-header { background: #f8fafc; padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.id-badge { font-weight: 700; color: #475569; font-size: 13px; background: #fff; padding: 2px 8px; border-radius: 4px; border: 1px solid #e2e8f0; }
.status-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; display: inline-block; }

.btn-delete { background: #fee2e2; border: 1px solid #fecaca; color: #dc2626; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; display: flex; align-items: center; gap: 6px; }
.btn-delete:hover { background: #fecaca; border-color: #fca5a5; }

.poster-card-body { padding: 24px; }
.section-label { font-size: 13px; text-transform: uppercase; color: #2563eb; font-weight: 700; margin-bottom: 16px; letter-spacing: 0.5px; border-bottom: 2px solid #eff6ff; display: inline-block; padding-bottom: 4px; }

/* FORM INPUTS */
label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; }
.form-control-custom { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; color: #1e293b; transition: all 0.2s; margin-bottom: 5px; }
.form-control-custom:focus { border-color: #2563eb; outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }
textarea.form-control-custom { line-height: 1.6; resize: vertical; }

/* IMAGE PREVIEW */
.image-preview { width: 100%; height: 200px; background: #f1f5f9; border-radius: 8px; overflow: hidden; position: relative; border: 1px dashed #cbd5e1; }
.image-preview img { width: 100%; height: 100%; object-fit: cover; }
.preview-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.5), transparent); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 10px; opacity: 0; transition: 0.3s; }
.image-preview:hover .preview-overlay { opacity: 1; }
.preview-label { color: #fff; font-size: 12px; font-weight: 600; text-shadow: 0 1px 2px rgba(0,0,0,0.5); }

/* COLOR PICKER */
.color-picker-wrapper { display: flex; align-items: center; gap: 8px; border: 1px solid #cbd5e1; padding: 4px 8px; border-radius: 6px; background: #fff; }
.color-input { width: 32px; height: 32px; border: none; padding: 0; background: none; cursor: pointer; border-radius: 4px; }
.color-text { border: none; outline: none; font-size: 13px; color: #475569; font-family: monospace; width: 80px; text-transform: uppercase; }

/* FOOTER BUTTON */
.poster-card-footer { padding: 16px 24px; border-top: 1px solid #e2e8f0; background: #f8fafc; }
.btn-save { background: #2563eb; color: #fff; border: none; padding: 10px 24px; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2); }
.btn-save:hover { background: #1d4ed8; transform: translateY(-1px); }
.btn-save:disabled { opacity: 0.7; cursor: not-allowed; }

/* Loading & Toast */
.loading-state { padding: 60px; text-align: center; color: #94a3b8; }
.spinner { width: 30px; height: 30px; border: 3px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; margin: 0 auto 10px; animation: spin 1s linear infinite; }
.spinner-sm { width: 14px; height: 14px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; display: inline-block; animation: spin 1s linear infinite; }

.toast-notification { position: fixed; bottom: 30px; right: 30px; padding: 12px 24px; border-radius: 8px; color: #fff; font-weight: 600; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); z-index: 2000; animation: slideIn 0.3s; }
.toast-notification.success { background: #10b981; }
.toast-notification.error { background: #ef4444; }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>