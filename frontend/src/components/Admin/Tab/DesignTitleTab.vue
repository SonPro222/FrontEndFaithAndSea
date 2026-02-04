<template>
  <div class="design-studio reveal-up">

    <div class="section-intro">
      <h2>Quản Lý Tiêu Đề Trang Chủ</h2>
      <p>Chỉnh sửa các câu Slogan và Tiêu đề hiển thị trên trang chủ. Thay đổi sẽ cập nhật ngay lập tức.</p>
    </div>

    <div class="row">
      <div class="col-md-6 mb-4">
        <div class="card-box">
          <div class="card-header-custom">
            <span class="badge-custom">Title 1</span>
            <h3>Hành Trình & Bộ Sưu Tập</h3>
          </div>

          <div class="card-body-custom">
            <div v-if="loading.t1" class="loading-state">
              <div class="spinner"></div>
            </div>

            <div v-else>
              <div v-for="(item, index) in listTitle1" :key="'t1-'+item.id" class="form-group-item">
                <div class="item-id">ID: #{{ item.id }}</div>

                <div class="mb-3">
                  <label>Tiêu đề phụ</label>
                  <input type="text" v-model="item.subTitle" class="form-control-custom" placeholder="Ví dụ: HÀNH TRÌNH">
                </div>

                <div class="mb-3">
                  <label>Tiêu đề chính</label>
                  <input type="text" v-model="item.mainTitle" class="form-control-custom" placeholder="Ví dụ: Faith & Sea Collections">
                </div>

                <div class="text-end">
                  <button class="btn-save" @click="saveTitle(item, 1)" :disabled="savingId === item.id">
                    <span v-if="savingId === item.id" class="spinner-sm"></span>
                    <span v-else>Lưu thay đổi</span>
                  </button>
                </div>
                <hr v-if="index < listTitle1.length - 1" class="divider">
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6 mb-4">
        <div class="card-box">
          <div class="card-header-custom">
            <span class="badge-custom info">Title 2</span>
            <h3>Góc Nhìn & Câu Chuyện</h3>
          </div>

          <div class="card-body-custom">
            <div v-if="loading.t2" class="loading-state">
              <div class="spinner"></div>
            </div>

            <div v-else>
              <div v-for="(item, index) in listTitle2" :key="'t2-'+item.id" class="form-group-item">
                <div class="item-id">ID: #{{ item.id }}</div>

                <div class="mb-3">
                  <label>Tiêu đề phụ</label>
                  <input type="text" v-model="item.subTitle" class="form-control-custom" placeholder="Ví dụ: GÓC NHÌN NGHỆ THUẬT">
                </div>

                <div class="mb-3">
                  <label>Tiêu đề chính</label>
                  <input type="text" v-model="item.mainTitle" class="form-control-custom" placeholder="Ví dụ: Câu Chuyện Đằng Sau...">
                </div>

                <div class="text-end">
                  <button class="btn-save btn-info-custom" @click="saveTitle(item, 2)" :disabled="savingId === item.id">
                    <span v-if="savingId === item.id" class="spinner-sm"></span>
                    <span v-else>Lưu thay đổi</span>
                  </button>
                </div>
                <hr v-if="index < listTitle2.length - 1" class="divider">
              </div>
            </div>
          </div>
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

// Interfaces
interface TitleItem { id: number; mainTitle: string; subTitle: string; }

// State
const listTitle1 = ref<TitleItem[]>([]);
const listTitle2 = ref<TitleItem[]>([]);
const loading = reactive({ t1: false, t2: false });
const savingId = ref<number | null>(null);
const toast = reactive({ show: false, message: '', type: 'success' });

// Helpers
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  toast.message = msg;
  toast.type = type;
  toast.show = true;
  setTimeout(() => toast.show = false, 3000);
};

// API Actions
const fetchData = async () => {
  loading.t1 = true;
  loading.t2 = true;
  try {
    const [res1, res2] = await Promise.all([
      axios.get('/content/homepage-title-1'),
      axios.get('/content/homepage-title-2')
    ]);
    listTitle1.value = res1.data;
    listTitle2.value = res2.data;
  } catch (error) {
    showToast("Lỗi tải dữ liệu!", 'error');
  } finally {
    loading.t1 = false;
    loading.t2 = false;
  }
};

const saveTitle = async (item: TitleItem, type: 1 | 2) => {
  savingId.value = item.id;
  try {
    const endpoint = type === 1
        ? `/admin/content/homepage-title-1/${item.id}`
        : `/admin/content/homepage-title-2/${item.id}`;

    await axios.put(endpoint, item);
    showToast(`Cập nhật Title ${type} thành công!`);
  } catch (error) {
    showToast("Lỗi khi cập nhật!", 'error');
  } finally {
    savingId.value = null;
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
/* GENERAL LAYOUT */
.design-studio { font-family: 'Inter', sans-serif; color: #172b4d; padding-bottom: 50px; }

.section-intro { margin-bottom: 30px; }
.section-intro h2 { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; margin-bottom: 5px; color: #1e293b; }
.section-intro p { color: #64748b; font-size: 14px; }

/* CARD STYLES */
.card-box {
  background: #fff; border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9;
  height: 100%; transition: transform 0.2s, box-shadow 0.2s;
}
.card-box:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }

.card-header-custom {
  padding: 20px 24px; border-bottom: 1px solid #f1f5f9;
  background: #f8fafc; border-top-left-radius: 12px; border-top-right-radius: 12px;
}
.card-header-custom h3 { font-size: 16px; font-weight: 700; margin: 8px 0 0; color: #334155; }

.badge-custom {
  background: #2563eb; color: #fff; font-size: 10px; font-weight: 700;
  text-transform: uppercase; padding: 4px 8px; border-radius: 4px; letter-spacing: 0.5px;
}
.badge-custom.info { background: #0891b2; }

.card-body-custom { padding: 24px; }

/* FORM STYLES */
.form-group-item { position: relative; }
.item-id {
  position: absolute; top: 0; right: 0;
  font-size: 11px; color: #94a3b8; font-weight: 600;
  background: #f1f5f9; padding: 2px 6px; border-radius: 4px;
}

label { display: block; font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 6px; text-transform: uppercase; }

.form-control-custom {
  width: 100%; padding: 10px 12px;
  border: 1px solid #cbd5e1; border-radius: 6px;
  font-size: 14px; color: #334155; transition: all 0.2s;
}
.form-control-custom:focus { border-color: #2563eb; outline: none; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1); }

.divider { border: 0; border-top: 1px dashed #e2e8f0; margin: 24px 0; }

/* BUTTONS */
.btn-save {
  background: #2563eb; color: #fff; border: none; padding: 8px 16px;
  border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer;
  transition: background 0.2s; display: inline-flex; align-items: center; gap: 6px;
}
.btn-save:hover { background: #1d4ed8; }
.btn-save:disabled { opacity: 0.7; cursor: not-allowed; }

.btn-info-custom { background: #0891b2; }
.btn-info-custom:hover { background: #0e7490; }

/* Loading & Toast */
.loading-state { padding: 40px; text-align: center; }
.spinner { width: 24px; height: 24px; border: 2px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; margin: 0 auto; animation: spin 1s linear infinite; }
.spinner-sm { width: 14px; height: 14px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; display: inline-block; animation: spin 1s linear infinite; }

.toast-notification {
  position: fixed; bottom: 30px; right: 30px;
  padding: 12px 24px; border-radius: 8px; color: #fff; font-weight: 600;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); z-index: 2000;
}
.toast-notification.success { background: #10b981; }
.toast-notification.error { background: #ef4444; }

@keyframes spin { to { transform: rotate(360deg); } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>