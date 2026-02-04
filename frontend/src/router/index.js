import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/userStore';
import { isIOS, isInAppBrowser } from '@/utils/openBrowser';
const Content = () => import('@/components/TrangChu/Content.vue');
const Artwork = () => import('@/components/TrangChu/Artworks.vue');
const Detail = () => import('@/components/TrangChu/Details.vue');
const Favorite = () => import('@/components/TrangChu/Favorite.vue');
const Admin = () => import('@/components/Admin/Admin.vue');
const Artist = () => import('@/components/TrangChu/Artist.vue');
const ArtistsTab = () => import('@/components/Admin/Tab/ArtistsTab.vue');
const ArtworksTab = () => import('@/components/Admin/Tab/ArtworksTab.vue');
const CollectionsTab = () => import('@/components/Admin/Tab/CollectionsTab.vue');
const DashboardTab = () => import('@/components/Admin/Tab/DashboardTab.vue');
const PostsTab = () => import('@/components/Admin/Tab/PostsTab.vue');
const UsersTab = () => import('@/components/Admin/Tab/UsersTab.vue');
const DesignTitleTab = () => import('@/components/Admin/Tab/DesignTitleTab.vue');
const PosterManagerTab = () => import('@/components/Admin/Tab/TabPoster.vue');
const AdminMilestone = () => import('@/components/Admin/Tab/AdminMilestone.vue');
const Open = () => import('@/components/TrangChu/open-in-browser.vue');
const Login=() => import('@/components/TrangChu/Login.vue');
const Register=() => import('@/components/TrangChu/Register.vue');
const routes = [

    {
        path: '/login',
        name: 'Login',
        component: Login
    },
    {
        path: '/register',
        name: 'Register',
        component:Register ,// Nếu bạn có trang đăng ký
    },
    {
        path: '/artist',
        name: 'artist',
        component: Artist
    },
    {
        path: '/admin',
        component: Admin, // File Admin.vue (Layout chính)
        meta: { requiresAuth: true, role: 'ADMIN' },
        children: [
            { path: 'dashboard',
                component: DashboardTab },
            { path: 'users',
                component: UsersTab },
            { path: 'postsTab',
                component: PostsTab },
            { path: 'collectionsTab',
                component: CollectionsTab },
            { path: 'artworksTab',
                component: ArtworksTab },
            { path: 'artistsTab',
                component: ArtistsTab },
            {
                path: 'designtitletab',
                component: DesignTitleTab,
                meta: { title: 'Quản Lý Giao Diện' },

            },
            {
                path: 'poster-manager',
                component: PosterManagerTab,
                meta: { title: 'Quản Lý Poster' }
            },
            {
                path: 'milestone',
                component: AdminMilestone,

            }
        ]
    },

    {
        path: '/',
        name: 'Home',
        component: Content
    },
    {
        path: '/artwork',
        name: 'Artwork',
        component: Artwork
    },
    {
        path: '/details/:id',
        name: 'Detail',
        component: Detail
    },
    {
        path: '/favorite',
        name: 'Favorite',
        component: Favorite,
        meta: { requiresAuth: true }
    },
    {
        path: '/open-in-browser',
        name: 'OpenInBrowser',
        component:Open
    }

];
const router = createRouter({
    history: createWebHistory(),
    routes
});


router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore();

    if (!userStore.isInitialized) {
        await userStore.fetchUser();
    }

    // 3. Nếu trang KHÔNG yêu cầu auth -> Cho qua luôn
    if (!to.meta.requiresAuth) {
        // (Tùy chọn) Nếu đã login rồi mà cố vào trang Login/Register -> Đá về Home
        if (userStore.user && (to.path === '/login' || to.path === '/register')) {
            return next('/');
        }
        return next();
    }

    // 4. Đến đây nghĩa là trang CÓ yêu cầu auth (meta.requiresAuth = true)
    // Kiểm tra: Có user chưa?
    if (!userStore.user) {
        return next('/login');
    }

    // 5. Kiểm tra quyền (Role) nếu trang yêu cầu cụ thể
    if (to.meta.role && userStore.user.role !== to.meta.role) {
        alert("Bạn không có quyền truy cập trang này!");
        return next('/'); // Hoặc trang báo lỗi 403
    }

    next();
});

export default router;