<template>
  <div class="admin-studio" style="margin-top: 9rem;">
    <div
        v-if="isSidebarOpen"
        class="sidebar-overlay"
        @click="toggleSidebar"
    ></div>

    <aside class="sidebar" :class="{ 'open': isSidebarOpen }">
      <div class="brand">
        <h1>SonSFT.DEV</h1>
        <span class="version">v1.0.0</span>
        <button class="btn-close-sidebar d-md-none" @click="toggleSidebar">✕</button>
      </div>

      <div class="nav-scroll">
        <div class="nav-group">
          <label>Tổng Quan</label>
          <router-link to="/admin/dashboard" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">📊</span> Bảng Điều Khiển
          </router-link>
        </div>

        <div class="nav-group">
          <label>Quản Lý Dữ Liệu</label>
          <router-link to="/admin/users" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">👥</span> Người Dùng
          </router-link>

          <router-link to="/admin/artistsTab" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">🎨</span> Họa Sĩ
          </router-link>

          <router-link to="/admin/collectionsTab" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">📂</span> Bộ Sưu Tập
          </router-link>

          <router-link to="/admin/artworksTab" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">🖼</span> Tác Phẩm
          </router-link>

          <router-link to="/admin/postsTab" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">📝</span> Bài Viết
          </router-link>

          <router-link to="/admin/designtitletab" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">✨</span> Tiêu Đề & Slogan
          </router-link>

          <router-link to="/admin/poster-manager" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">🖼️</span> Poster Triển Lãm
          </router-link>

          <router-link to="/admin/milestone" class="nav-link" active-class="active" @click="closeOnMobile">
            <span class="icon">🚩</span> Chặng Đường
          </router-link>
        </div>
      </div>
    </aside>

    <main class="main-content">
      <header class="top-header">
        <div class="d-flex align-items-center gap-3">
          <button class="btn-menu d-md-none" @click="toggleSidebar">
            ☰
          </button>

          <div class="breadcrumbs d-none d-sm-block">
            <span>Hệ Thống</span> / <span class="current">{{ pageTitle }}</span>
          </div>
        </div>

        <div class="admin-actions">
          <div class="profile-mini">
            <img :src="userStore.user?.avatarUrl || 'https://via.placeholder.com/40'" alt="Admin">
            <span class="d-none d-sm-inline">{{ userStore.user?.fullName || 'Admin' }}</span>
          </div>
        </div>
      </header>

      <div class="content-body">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useUserStore } from '@/stores/userStore';

const route = useRoute();
const userStore = useUserStore();

// State quản lý đóng mở menu mobile
const isSidebarOpen = ref(false);

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

// Đóng menu khi click vào link (trải nghiệm tốt hơn trên mobile)
const closeOnMobile = () => {
  if (window.innerWidth < 768) {
    isSidebarOpen.value = false;
  }
};

const pageTitle = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Bảng Thống Kê';
  if (path.includes('users')) return 'Quản Lý Người Dùng';
  if (path.includes('artists')) return 'Quản Lý Họa Sĩ';
  if (path.includes('collections')) return 'Bộ Sưu Tập';
  if (path.includes('artworks')) return 'Tác Phẩm';
  if (path.includes('posts')) return 'Bài Viết';
  if (path.includes('poster')) return 'Poster Triển Lãm';
  if (path.includes('milestone')) return 'Chặng Đường';
  return 'Quản Trị Hệ Thống';
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@300;400;500;600&display=swap');

.admin-studio {
  display: flex;
  min-height: 100vh;
  background-color: #f4f5f7;
  font-family: 'Inter', sans-serif;
  color: #172b4d;
  position: relative;
  overflow-x: hidden;
}

/* --- SIDEBAR --- */
.sidebar {
  width: 260px;
  background: #ffffff;
  border: 1px solid #dfe1e6;
  border-left: none;
  border-bottom-right-radius: 8px;

  display: flex;
  flex-direction: column;

  position: fixed;
  top: 9rem;
  left: 0;
  bottom: auto;
  height: fit-content;
  max-height: calc(100vh - 10rem);

  /* QUAN TRỌNG: Tăng z-index để nằm trên overlay */
  z-index: 1050;

  transition: transform 0.3s ease;
  transform: translateX(0);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.nav-scroll {
  flex: none;
  overflow-y: auto;
  padding: 20px 0;
}

.brand {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f4f5f7;
}
.brand h1 { font-family: 'Playfair Display', serif; font-size: 20px; margin: 0; }
.version { font-size: 10px; color: #97a0af; font-weight: 600; background: #f4f5f7; padding: 2px 6px; border-radius: 4px; }

.nav-group { margin-bottom: 25px; }
.nav-group label { display: block; padding: 0 24px 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6b778c; }
.nav-link { display: flex; align-items: center; gap: 12px; padding: 10px 24px; text-decoration: none; color: #42526e; font-size: 14px; font-weight: 500; border-left: 3px solid transparent; transition: 0.2s; }
.nav-link:hover { background: #f4f5f7; color: #172b4d; }
.nav-link.active { background: #ebecf0; color: #0052cc; border-left-color: #0052cc; font-weight: 600; }

/* --- MAIN CONTENT --- */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 260px; /* Chừa chỗ cho sidebar trên desktop */
  min-height: 100vh;
  transition: margin-left 0.3s ease;
  width: 100%;
}

.top-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #dfe1e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  position: sticky;
  top: 0;
  z-index: 900;
}

.content-body {
  flex: 1;
  padding: 20px;
  overflow-x: hidden;
}

/* Avatar Admin */
.profile-mini { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.profile-mini img { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #dfe1e6; }
.profile-mini span { font-weight: 600; font-size: 14px; color: #172b4d; }

/* --- MOBILE & RESPONSIVE CSS --- */
@media (max-width: 768px) {
  /* 1. Sidebar ẩn đi mặc định */
  .sidebar {
    transform: translateX(-100%);
    width: 280px;

    /* FIX UI Mobile: Full chiều cao và sát lề trên */
    top: 0 !important;
    height: 100vh !important;
    max-height: 100vh !important;
    border-radius: 0;
  }

  /* Khi mở menu */
  .sidebar.open {
    transform: translateX(0);
    box-shadow: 5px 0 15px rgba(0,0,0,0.1);
  }

  /* 2. Overlay che mờ nền */
  .sidebar-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5);
    z-index: 1040; /* Thấp hơn sidebar (1050) */
    backdrop-filter: blur(2px);
  }

  /* 3. Main content tràn full màn hình */
  .main-content {
    margin-left: 0;
  }

  /* 4. Nút menu burger */
  .btn-menu {
    background: transparent;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #42526e;
    padding: 0;
  }

  /* 5. Nút đóng sidebar */
  .btn-close-sidebar {
    background: transparent;
    border: none;
    font-size: 20px;
    color: #6b778c;
  }

  .content-body {
    padding: 15px;
  }
}

/* --- FIX TABLE RESPONSIVE --- */
:deep(.table-responsive) {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
:deep(.modern-table) {
  min-width: 600px;
}
</style>