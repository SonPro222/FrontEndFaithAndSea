import { defineStore } from 'pinia';
import axios from 'axios';

export const useUserStore = defineStore('user', {
    state: () => ({
        user: null,       // Chứa thông tin user (id, name, avatar...)
        isLoading: false,
        isInitialized: false
    }),

    getters: {
        isAuthenticated: (state) => !!state.user, // Trả về true nếu đã đăng nhập
    },

    actions: {
        async fetchUser() {
            this.isLoading = true;
            try {
                const res = await axios.get('/auth/me');
                this.user = res.data;
                console.log(" Đã đăng nhập:", this.user.fullName);
                return true;
            } catch (error) {
                this.user = null;
                // Log lỗi chi tiết xem Backend trả về gì (401 hay 403 hay 500)
                console.error("⚠️ Fetch User thất bại:", error.response ? error.response.status : error.message);
                return false;
            } finally {
                this.isLoading = false;
                this.isInitialized = true;
            }
        },

        // Hàm đăng xuất
        async logout() {
            try {
                await axios.post('/auth/logout');
            } catch (error) {
                console.error("Lỗi logout backend", error);
            } finally {
                this.user = null;
                this.isInitialized = false;
            }
        }


    }
});