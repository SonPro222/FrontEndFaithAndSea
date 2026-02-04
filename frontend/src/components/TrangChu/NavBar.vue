<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-transparent main-navbar fixed-top"
       :class="{ 'nav-hidden': isNavHidden, 'mobile-menu-active': isMobileMenuOpen }">
    <div class="container-fluid px-lg-5">

      <router-link to="/" class="navbar-brand p-0" @click="closeMobileMenu">
        <img
            src="https://res.cloudinary.com/deo0x4uxc/image/upload/v1769323006/tunglogo_lodfkn_f9acht.webp"
            alt="Logo"
            width="120"
            height="60"
            class="nav-logo-img"
        >
      </router-link>

      <button
          class="navbar-toggler border-0"
          type="button"
          @click="toggleMobileMenu"
          aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" :class="{ 'show': isMobileMenuOpen }" id="navbarNav">

        <div class="nav-center-container mx-auto">
          <ul class="navbar-nav nav-menu">
            <li class="nav-item" v-for="link in navLinks" :key="link.path">
              <router-link
                  :to="link.path"
                  class="nav-link"
                  :class="{'lg-ml-20': link.margin}"
                  @click="closeMobileMenu"
              >
                {{ link.text }}
              </router-link>
            </li>
            <li class="nav-item lg-ml-20" v-if="isAdmin">
              <router-link to="/admin" class="nav-link" @click="closeMobileMenu">Quản Trị</router-link>
            </li>
          </ul>
        </div>

        <div class="nav-right-actions d-flex align-items-center mt-3 mt-lg-0">

          <div class="search-box me-3" ref="searchBoxRef">
            <input
                v-model="searchQuery"
                type="text"
                class="form-control-sm border-0 border-bottom search-input"
                :class="{ 'mobile-search-visible': isMobileMenuOpen }"
                placeholder="Tìm kiếm..."
                @input="handleSearchInput"
                @focus="handleSearchFocus"
            />
            <button class="action-btn" aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </svg>
            </button>

            <div v-show="showDropdown" class="search-dropdown-custom">
              <div v-if="loading" class="p-3 text-center text-muted">
                <div class="spinner-border spinner-border-sm" role="status"></div>
              </div>

              <template v-else-if="searchResults.length > 0">
                <div v-for="(item, index) in searchResults" :key="item.id || index" class="search-item-custom" @click="selectResult(item)">
                  <img :src="item.image || 'https://via.placeholder.com/40'" class="thumb-custom" alt="thumbnail" loading="lazy">
                  <div class="info-custom">
                    <div class="title-custom">{{ item.title }}</div>
                    <div class="desc-custom">
                      <span class="type-badge">{{ TYPE_MAP[item.type] || 'Khác' }}</span> {{ item.description }}
                    </div>
                  </div>
                </div>
              </template>

              <div v-else-if="searchQuery" class="p-2 text-center text-muted">
                <small style="font-size: 11px;">Không tìm thấy kết quả.</small>
              </div>
            </div>
          </div>

          <button v-if="!userStore.user" class="action-btn me-3" @click="handleLoginNavigation" title="Đăng nhập / Đăng ký">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </button>

          <div v-else class="dropdown me-3 user-dropdown-container" ref="userDropdownRef">
            <div class="user-avatar-wrapper" @click="toggleUserMenu">
              <img :src="userStore.user?.avatarUrl || 'https://via.placeholder.com/32'" alt="User" class="avatar-img">
            </div>

            <ul class="dropdown-menu custom-user-menu fade-up" :class="{ 'show': isUserMenuOpen }">
              <li class="user-info-header">
                <div class="fw-bold text-dark text-truncate" style="max-width: 100%;">
                  {{ userStore.user.fullName }}
                </div>
                <div class="small text-muted text-truncate" style="font-size: 11px; max-width: 100%;">
                  {{ userStore.user.email }}
                </div>
              </li>

              <li><hr class="dropdown-divider m-0"></li>

              <li>
                <button class="dropdown-item text-danger py-2 mt-1 fw-500 d-flex align-items-center justify-content-center justify-content-lg-start" @click="handleLogout">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="me-2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  Đăng xuất
                </button>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  </nav>

  <div v-if="isMobileMenuOpen" class="mobile-overlay" @click="closeMobileMenu"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { useUserStore } from '@/stores/userStore';

// --- CONSTANTS & CONFIG ---
const TYPE_MAP = {
  ARTWORK: 'Tác phẩm',
  POST: 'Bài viết',
  COLLECTION: 'Bộ sưu tập',
  ARTIST: 'Họa sĩ'
};

// --- SETUP ---
const router = useRouter();
const userStore = useUserStore();
const isAdmin = computed(() => userStore.user?.role === 'ADMIN');

// --- [SỬA] NAV LINKS COMPUTED ---
// Tự động thêm chữ "Đăng nhập" vào menu nếu chưa login
const navLinks = computed(() => {
  const links = [
    { path: '/', text: 'Trang chủ', margin: false },
    { path: '/artist', text: 'Họa sĩ', margin: true },
    { path: '/favorite', text: 'Yêu Thích', margin: true },
  ];

  if (!userStore.user) {
    links.push({ path: '/login', text: 'Đăng nhập', margin: true });
  }

  return links;
});

// --- STATE ---
const isNavHidden = ref(false);
const isMobileMenuOpen = ref(false);
const isUserMenuOpen = ref(false);
const searchQuery = ref('');
const searchResults = ref([]);
const showDropdown = ref(false);
const loading = ref(false);

const searchBoxRef = ref(null);
const userDropdownRef = ref(null);

// --- MENU LOGIC ---
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
  document.body.style.overflow = isMobileMenuOpen.value ? 'hidden' : '';
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
  document.body.style.overflow = '';
  isUserMenuOpen.value = false;
};

const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value;
};

// --- SEARCH LOGIC ---
let debounceTimer = null;

const handleSearchInput = () => {
  if (!searchQuery.value.trim()) {
    showDropdown.value = false;
    searchResults.value = [];
    return;
  }
  showDropdown.value = true;
  loading.value = true;

  if (debounceTimer) clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    try {
      const res = await axios.get('/search', { params: { keyword: searchQuery.value } });
      searchResults.value = res.data;
    } catch (error) {
      console.error('Search error:', error);
      searchResults.value = [];
    } finally {
      loading.value = false;
    }
  }, 300);
};

const handleSearchFocus = () => {
  if (searchQuery.value.trim()) {
    showDropdown.value = true;
  }
};

const selectResult = (item) => {
  showDropdown.value = false;
  searchQuery.value = '';
  closeMobileMenu();

  const routes = {
    ARTWORK: { name: 'Detail', params: { id: item.id } },
    POST: { name: 'Detail', params: { id: item.id } },
    COLLECTION: { name: 'Artwork', query: { collection: item.id } },
    ARTIST: { path: '/artist', query: { id: item.id } }
  };

  const target = routes[item.type];
  if (target) router.push(target);
};

// --- AUTH LOGIC (ĐÃ TÍCH HỢP) ---

// 1. Chuyển hướng sang trang Login chung (có cả GG và Local)
const handleLoginNavigation = () => {
  router.push('/login');
  closeMobileMenu();
};

// 2. Đăng xuất (Dùng chung cho cả Google và Tài khoản thường)
const handleLogout = async () => {
  try {
    await userStore.logout(); // Pinia lo hết
  } catch (e) {
    console.error("Logout error", e);
  } finally {
    router.push('/');
  }
};

// --- SCROLL & CLICK OUTSIDE ---
let lastScrollY = 0;
let ticking = false;

const onScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 100 && currentScrollY > lastScrollY && !isMobileMenuOpen.value) {
        isNavHidden.value = true;
      } else {
        isNavHidden.value = false;
      }
      lastScrollY = currentScrollY;
      ticking = false;
    });
    ticking = true;
  }
};

const handleClickOutside = (event) => {
  if (searchBoxRef.value && !searchBoxRef.value.contains(event.target)) {
    showDropdown.value = false;
  }
  if (userDropdownRef.value && !userDropdownRef.value.contains(event.target)) {
    isUserMenuOpen.value = false;
  }
};

// --- LIFECYCLE ---
onMounted(() => {
  // userStore.fetchUser();
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  document.removeEventListener('click', handleClickOutside);
  document.body.style.overflow = '';
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Inter:wght@300;400;500&display=swap');

/* --- LOGO --- */
.nav-logo-img {
  width: auto; height: 50px; object-fit: contain; mix-blend-mode: multiply; display: block; transition: transform 0.3s ease;
}
@media (min-width: 992px) { .nav-logo-img { height: 70px; } .lg-ml-20 { margin-left: 20px; } }

/* --- NAVBAR CHUNG --- */
.main-navbar {
  padding: 0.8rem 0; font-family: 'Inter', sans-serif; z-index: 1050;
  transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), background-color 0.3s ease;
  will-change: transform;
}
.main-navbar.nav-hidden { transform: translateY(-100%); }

/* --- MENU ITEMS --- */
.nav-menu .nav-link {
  text-decoration: none; color: #000 !important; font-family: 'Playfair Display', serif;
  font-size: 16px; font-weight: 500; letter-spacing: 1px; position: relative;
  padding: 0.5rem 1.2rem; text-transform: uppercase;
}
@media (min-width: 992px) {
  .nav-menu .nav-link::after { content: ''; position: absolute; bottom: 0; left: 50%; width: 0; height: 1.5px; background-color: #000; transition: width 0.3s ease; transform: translateX(-50%); }
  .nav-menu .nav-link:hover::after, .nav-menu .router-link-active::after { width: 70%; }
}

/* --- SEARCH BOX --- */
.search-box { position: relative; display: flex; align-items: center; }
.search-input { width: 0; opacity: 0; transition: width 0.4s ease, opacity 0.4s ease; outline: none; border-radius: 0; background: transparent !important; color: #000; border-bottom: 1px solid #000; }
@media (min-width: 992px) { .search-box:hover .search-input, .search-input:focus { width: 200px; opacity: 1; padding: 0 10px; } }

.search-dropdown-custom {
  position: absolute; top: 100%; right: 0; width: 320px; max-height: 400px; overflow-y: auto; background: #fff;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 4px; z-index: 2000; margin-top: 15px; border: 1px solid #f0f0f0; scrollbar-width: thin;
}
.search-item-custom { display: flex; align-items: center; padding: 12px; cursor: pointer; border-bottom: 1px solid #f9f9f9; transition: background 0.2s; }
.search-item-custom:hover { background-color: #f8f8f8; }
.thumb-custom { width: 45px; height: 45px; object-fit: cover; border-radius: 4px; margin-right: 12px; background: #eee; }
.info-custom { flex: 1; min-width: 0; }
.title-custom { font-size: 14px; font-weight: 600; color: #222; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.desc-custom { font-size: 12px; color: #666; margin-top: 3px; }
.type-badge { background: #e9ecef; color: #495057; padding: 2px 6px; border-radius: 3px; font-size: 10px; text-transform: uppercase; font-weight: 700; margin-right: 4px; }

/* --- ACTION BUTTONS & USER DROPDOWN --- */
.action-btn { background: none; border: none; cursor: pointer; color: #000; display: flex; align-items: center; padding: 5px; }
.action-btn:hover { color: #555; }
.user-avatar-wrapper { width: 36px; height: 36px; border-radius: 50%; overflow: hidden; cursor: pointer; border: 1px solid #ddd; transition: box-shadow 0.2s; }
.user-avatar-wrapper:hover { box-shadow: 0 0 0 2px rgba(0,0,0,0.1); }
.avatar-img { width: 100%; height: 100%; object-fit: cover; }

.user-dropdown-container { position: relative; }
.custom-user-menu {
  border: none; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.12);
  padding: 0; min-width: 240px; max-width: 280px; margin-top: 12px; overflow: hidden; background-color: #fff;
}
.user-info-header { padding: 16px; background-color: #f8f9fa; border-bottom: 1px solid #f0f0f0; }
.text-truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.dropdown-item { font-size: 14px; transition: all 0.2s; padding: 10px 16px; }
.dropdown-item:hover { background-color: #fff1f1; color: #dc3545 !important; }

@media (min-width: 992px) {
  .custom-user-menu { position: absolute; right: 0; left: auto; transform-origin: top right; }
}

/* --- MOBILE SPECIFIC --- */
@media (max-width: 991px) {
  .navbar-collapse {
    position: fixed; top: 75px; left: 0; right: 0; background: #fff; padding: 20px;
    border-bottom: 1px solid #eee; box-shadow: 0 10px 20px rgba(0,0,0,0.05); max-height: calc(100vh - 80px); overflow-y: auto; z-index: 1060;
  }
  .nav-menu .nav-link { padding: 15px 0; border-bottom: 1px solid #f5f5f5; text-align: center; font-size: 18px; }
  .nav-right-actions { margin-top: 25px; justify-content: center; width: 100%; flex-wrap: wrap; gap: 15px; }
  .search-box { width: 100%; max-width: 300px; margin-right: 0 !important; margin-bottom: 15px; }
  .search-input.mobile-search-visible { width: 100%; opacity: 1; padding: 8px 0; }
  .search-dropdown-custom { position: fixed; left: 50%; transform: translateX(-50%); width: 90%; top: 140px; max-height: 50vh; }
  .custom-user-menu { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); width: 260px; text-align: center; z-index: 2000; }
  .user-info-header { text-align: center; }
  .dropdown-item { justify-content: center !important; }
}

.mobile-overlay {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.4); z-index: 1040; backdrop-filter: blur(3px); animation: fadeIn 0.3s;
}
.main-navbar.mobile-menu-active { background-color: #fff !important; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>