
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import { useUserStore } from '@/stores/userStore'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// --- 1. CẤU HÌNH AXIOS ---
// axios.defaults.baseURL = 'http://localhost:8080/api';
axios.defaults.baseURL = '/api'

axios.defaults.withCredentials = true; // Bắt buộc để gửi Cookie Session

// --- 2. KHỞI TẠO APP & PINIA ---
const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// --- 3. HÀM KHỞI TẠO ỨNG DỤNG (ASYNC) ---
const initApp = async () => {
    const userStore = useUserStore();


    app.use(router);
    app.mount('#app');
};

// Chạy hàm khởi tạo
initApp();
