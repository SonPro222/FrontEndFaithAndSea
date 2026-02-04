<template>
  <div class="view-container reveal-up">

    <div class="view-header-modern">
      <div class="view-info">
        <h2 class="title">Quản Lý Người Dùng</h2>
        <p class="subtitle">Tổng số: <b>{{ totalElements }}</b> thành viên</p>
      </div>

      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input
            v-model="searchInput"
            @input="handleSearchInput"
            type="text"
            class="search-input"
            placeholder="Tìm theo tên, email..."
        >
      </div>
    </div>

    <div class="card-box">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>

      <div v-else>
        <div class="table-responsive">
          <table class="modern-table">
            <thead>
            <tr>
              <th width="80">ID</th>
              <th>Thông Tin Thành Viên</th>
              <th>Vai Trò</th>
              <th>Trạng Thái</th>
              <th class="text-end">Hành Động</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="user in users" :key="user.id">
              <td class="text-muted fw-bold">#{{ user.id }}</td>

              <td>
                <div class="user-profile">
                  <div class="avatar-wrapper">
                    <img
                        :src="user.avatarUrl || `https://ui-avatars.com/api/?name=${user.fullName}&background=random&color=fff&size=128`"
                        class="avatar-img"
                        alt="Avatar"
                        loading="lazy"
                    >
                  </div>
                  <div class="user-info">
                    <div class="user-name">{{ user.fullName }}</div>
                    <div class="user-email">{{ user.email }}</div>
                  </div>
                </div>
              </td>

              <td>
                  <span class="status-badge role"
                        :class="{
                      'role-admin': user.role === 'ADMIN',
                      'role-artist': user.role === 'ARTIST',
                      'role-user': user.role === 'USER'
                    }">
                    {{ user.role }}
                  </span>
              </td>

              <td>
                  <span class="status-badge status"
                        :class="user.status === 'ACTIVE' ? 'status-active' : 'status-blocked'">
                    <span class="dot"></span>
                    {{ user.status === 'ACTIVE' ? 'Hoạt Động' : 'Đã Khóa' }}
                  </span>
              </td>

              <td class="text-end">
                <div class="dropdown d-inline-block">
                  <button class="btn-icon" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <span class="dots">•••</span>
                  </button>
                  <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0 custom-dropdown">
                    <li>
                      <a class="dropdown-item" href="#" @click.prevent="toggleUserStatus(user)">
                        <span class="icon">{{ user.status === 'ACTIVE' ? '🔒' : '🔓' }}</span>
                        {{ user.status === 'ACTIVE' ? 'Khóa Tài Khoản' : 'Mở Khóa' }}
                      </a>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li v-if="user.role === 'USER'">
                      <a class="dropdown-item text-primary-custom" href="#" @click.prevent="promoteToArtist(user.id)">
                        🎨 Cấp Quyền Họa Sĩ
                      </a>
                    </li>
                    <li v-if="user.role === 'ARTIST'">
                      <a class="dropdown-item text-danger-custom" href="#" @click.prevent="demoteToUser(user.id)">
                        ⬇️ Thu Hồi Quyền
                      </a>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>

            <tr v-if="users.length === 0">
              <td colspan="5" class="text-center py-5 text-muted">
                Không tìm thấy kết quả nào.
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination-server mt-4 d-flex justify-content-center align-items-center gap-3" v-if="totalPages > 1">
          <button
              class="btn-page"
              :disabled="currentPage === 0"
              @click="changePage(currentPage - 1)"
          >
            ← Trước
          </button>

          <span class="page-info">
            Trang <b>{{ currentPage + 1 }}</b> / {{ totalPages }}
          </span>

          <button
              class="btn-page"
              :disabled="currentPage >= totalPages - 1"
              @click="changePage(currentPage + 1)"
          >
            Sau →
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import axios from 'axios';
import { ref, onMounted, shallowRef } from 'vue';

/* --- Interfaces --- */
interface UserDTO {
  id: number;
  email: string;
  fullName: string;
  avatarUrl: string;
  role: string;
  status: string;
}

/* --- State --- */
// Dùng shallowRef cho list user (tối ưu performance Vue)
const users = shallowRef<UserDTO[]>([]);
const loading = ref(false);

const searchInput = ref('');
let debounceTimer: ReturnType<typeof setTimeout>;

// Pagination State
const currentPage = ref(0);
const pageSize = 10; // Load 10 user mỗi lần
const totalPages = ref(0);
const totalElements = ref(0);

/* --- API Actions --- */

const fetchData = async () => {
  loading.value = true;
  try {
    const params: any = {
      page: currentPage.value,
      size: pageSize
    };

    // Nếu có từ khóa tìm kiếm, gửi lên server
    if (searchInput.value) {
      params.search = searchInput.value;
    }

    const res = await axios.get('/admin/users', { params });

    // Cập nhật state từ Page object trả về
    users.value = Object.freeze(res.data.content); // Freeze object để Vue không observe sâu
    totalPages.value = res.data.totalPages;
    totalElements.value = res.data.totalElements;

  } catch(e: any) {
    if (e.response && e.response.status === 403) {
      alert("Bạn không có quyền Admin!");
    }
    console.error(e);
  } finally {
    loading.value = false;
  }
};

/* --- User Actions (Update) --- */
// Helper cập nhật 1 user trong danh sách hiện tại (tránh reload lại cả trang)
const updateUserInList = (updatedUser: UserDTO) => {
  const index = users.value.findIndex(u => u.id === updatedUser.id);
  if (index !== -1) {
    const newList = [...users.value];
    newList[index] = updatedUser;
    // users.value = Object.freeze(newList);
    users.value = newList;
  }
};

const toggleUserStatus = async (user: UserDTO) => {
  const actionName = user.status === 'ACTIVE' ? 'KHÓA' : 'MỞ KHÓA';
  if(!confirm(`Bạn có chắc muốn ${actionName} tài khoản ${user.email}?`)) return;

  try {
    const res = await axios.patch(`/admin/users/${user.id}/toggle-status`);
    updateUserInList(res.data);
    alert(`Đã ${actionName} thành công!`);
  } catch(e) { alert("Lỗi cập nhật trạng thái."); }
}

const promoteToArtist = async (id: number) => {
  if(!confirm("Xác nhận cấp quyền Họa Sĩ?")) return;
  try {
    const res = await axios.patch(`/admin/users/${id}/promote`);
    updateUserInList(res.data);
    alert("Đã nâng cấp lên Họa Sĩ!");
  } catch(e) { alert("Lỗi cập nhật quyền."); }
}

const demoteToUser = async (id: number) => {
  if(!confirm("Xác nhận thu hồi quyền Họa Sĩ?")) return;
  try {
    const res = await axios.patch(`/admin/users/${id}/demote`);
    updateUserInList(res.data);
    alert("Đã thu hồi quyền thành công!");
  } catch(e) { alert("Lỗi cập nhật quyền."); }
}

/* --- Pagination & Search Actions --- */

const changePage = (newPage: number) => {
  if (newPage >= 0 && newPage < totalPages.value) {
    currentPage.value = newPage;
    fetchData();
    // Scroll lên đầu bảng
    document.querySelector('.card-box')?.scrollIntoView({ behavior: 'smooth' });
  }
};

const handleSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    currentPage.value = 0; // Reset về trang 1 khi tìm kiếm mới
    fetchData();
  }, 500); // Debounce 500ms
};

onMounted(() => fetchData());
</script>

<style scoped>
/* --- Layout Header --- */
.view-header-modern { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
.title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0; }
.subtitle { font-size: 14px; color: #64748b; margin: 5px 0 0; }

/* --- Search Box --- */
.search-wrapper { position: relative; width: 300px; max-width: 100%; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 14px; }
.search-input { width: 100%; padding: 10px 10px 10px 36px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-size: 14px; transition: all 0.2s; outline: none; }
.search-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

/* --- Card & Table --- */
.card-box { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; overflow: hidden; padding-bottom: 15px; }
.modern-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.modern-table th { background: #f8fafc; color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; padding: 14px 24px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.5px; }
.modern-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.modern-table tr:hover { background-color: #f8fafc; }

/* --- Pagination Styles --- */
.pagination-server { padding: 10px 0; }
.btn-page { padding: 8px 16px; background: #fff; border: 1px solid #dfe1e6; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500; transition: 0.2s; }
.btn-page:hover:not(:disabled) { background: #f4f5f7; border-color: #0052cc; color: #0052cc; }
.btn-page:disabled { opacity: 0.5; cursor: not-allowed; background: #f9fafb; }
.page-info { font-size: 14px; color: #42526e; }

/* --- User Profile Info --- */
.user-profile { display: flex; align-items: center; gap: 12px; }
.avatar-wrapper { width: 40px; height: 40px; border-radius: 50%; padding: 2px; border: 1px solid #e2e8f0; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.user-name { font-weight: 600; color: #334155; font-size: 14px; }
.user-email { color: #94a3b8; font-size: 12px; }

/* --- Badges --- */
.status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
.role-admin { background: #fee2e2; color: #dc2626; }
.role-artist { background: #e0e7ff; color: #4f46e5; }
.role-user { background: #f1f5f9; color: #64748b; }
.status-active { background: #dcfce7; color: #166534; }
.status-blocked { background: #f3f4f6; color: #6b7280; }
.dot { width: 6px; height: 6px; border-radius: 50%; background-color: currentColor; }

/* --- Action Button --- */
.btn-icon { width: 32px; height: 32px; border: 1px solid transparent; background: transparent; border-radius: 6px; color: #94a3b8; display: flex; align-items: center; justify-content: center; transition: all 0.2s; cursor: pointer; }
.btn-icon:hover { background: #f1f5f9; color: #334155; }
.dots { font-weight: bold; padding-bottom: 6px; font-size: 18px; }

/* --- Dropdown --- */
.custom-dropdown { border-radius: 8px; overflow: hidden; font-size: 13px; }
.dropdown-item { padding: 8px 16px; display: flex; align-items: center; gap: 8px; }
.dropdown-item:hover { background: #f8fafc; }
.text-primary-custom { color: #0052cc; font-weight: 500; }
.text-danger-custom { color: #dc2626; font-weight: 500; }
.icon { font-size: 14px; }

/* --- Loading --- */
.loading-state { padding: 40px; text-align: center; color: #94a3b8; }
.spinner { width: 30px; height: 30px; border: 3px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; margin: 0 auto 10px; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>