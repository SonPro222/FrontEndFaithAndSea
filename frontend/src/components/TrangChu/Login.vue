<template>
  <div class="auth-page-wrapper">
    <div class="container-fluid p-0">
      <div class="row g-0">
        <div class="col-lg-6 d-none d-lg-block">
          <div class="auth-image-side">
            <img src="https://res.cloudinary.com/deo0x4uxc/image/upload/v1769177791/gl23_rizuft.webp" alt="Art Login" class="bg-image">
            <div class="overlay-text reveal-up">
              <h2 class="brand-title">Faith & Sea</h2>
              <p class="brand-subtitle">Nơi cảm xúc thăng hoa cùng nghệ thuật.</p>
            </div>
          </div>
        </div>
        <div class="col-lg-6 auth-form-side">
          <div class="form-content-wrapper reveal-up-delay">
            <div class="text-center mb-5">
              <h1 class="form-title">Chào mừng trở lại</h1>
              <p class="text-muted">Đăng nhập để tiếp tục hành trình.</p>
            </div>
            <div v-if="errorMessage" class="alert alert-danger custom-alert" role="alert">
              {{ errorMessage }}
            </div>
            <form @submit.prevent="handleLogin">
              <div class="mb-4">
                <label class="form-label">Email hoặc Username</label>
                <input
                    v-model="loginData.usernameOrEmail"
                    type="text"
                    class="form-control custom-input"
                    placeholder="Nhập email hoặc tên đăng nhập"
                    required
                >
              </div>
              <div class="mb-4">
                <div class="d-flex justify-content-between">
                  <label class="form-label">Mật khẩu</label>
                  <a href="#" class="forgot-link">Quên mật khẩu?</a>
                </div>
                <input
                    v-model="loginData.password"
                    type="password"
                    class="form-control custom-input"
                    placeholder="••••••••"
                    required
                >
              </div>
              <button type="submit" class="btn btn-dark w-100 btn-auth" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang xác thực...' : 'Đăng Nhập' }}
              </button>
            </form>
            <div class="divider-text">hoặc</div>
            <button type="button" class="btn btn-outline-secondary w-100 btn-google" @click="loginWithGoogle">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width="20" class="me-2">
              Tiếp tục với Google
            </button>
            <div class="text-center mt-4 footer-text">
              Bạn chưa có tài khoản?
              <router-link to="/register" class="register-link">Đăng ký ngay</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>







<script setup>

import { ref } from 'vue';

import { useRouter } from 'vue-router';

import axios from 'axios';

import { useUserStore } from '@/stores/userStore';



const router = useRouter();

const userStore = useUserStore();



const loginData = ref({

  usernameOrEmail: '',

  password: ''

});



const isLoading = ref(false);

const errorMessage = ref('');



const handleLogin = async () => {

  isLoading.value = true;

  errorMessage.value = '';



  try {

// 1. Gọi API Login

    await axios.post('/auth/login', loginData.value);



// 2. QUAN TRỌNG: Gọi store cập nhật user ngay lập tức

    console.log("Login thành công, đang lấy thông tin user...");

    await userStore.fetchUser();



// 3. Kiểm tra nếu store đã có user thì mới chuyển trang

    if (userStore.user) {

      router.push('/'); // Về trang chủ

    } else {

      errorMessage.value = "Không thể lấy thông tin người dùng.";

    }



  } catch (error) {

    console.error(error);

    if (error.response) {

      errorMessage.value = error.response.data || 'Đăng nhập thất bại';

    } else {

      errorMessage.value = 'Lỗi kết nối Server';

    }

  } finally {

    isLoading.value = false;

  }

};



const loginWithGoogle = () => {

  // window.location.href = 'http://localhost:8080/oauth2/authorization/google';

window.location.href = '/oauth2/authorization/google';

};

</script>





<style scoped>

@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap');



.auth-page-wrapper { height: 100vh; overflow: hidden; font-family: 'Inter', sans-serif; background: #fff; }

.auth-image-side { height: 100vh; position: relative; overflow: hidden; }

.bg-image { width: 100%; height: 100%; object-fit: cover; transition: transform 10s ease; }

.auth-image-side:hover .bg-image { transform: scale(1.05); }

.overlay-text { position: absolute; bottom: 0; left: 0; width: 100%; padding: 60px; background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); color: #fff; z-index: 2; }

.brand-title { font-family: 'Playfair Display', serif; font-size: 3rem; margin-bottom: 10px; }

.brand-subtitle { font-size: 1.1rem; opacity: 0.9; font-weight: 300; letter-spacing: 0.5px; }



.auth-form-side { height: 100vh; display: flex; align-items: center; justify-content: center; background-color: #fff; overflow-y: auto; }

.form-content-wrapper { width: 100%; max-width: 420px; padding: 20px; }

.form-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 2.2rem; color: #111; margin-bottom: 10px; }

.form-label { font-size: 0.9rem; font-weight: 500; color: #333; }

.custom-input { padding: 12px 15px; border-radius: 8px; border: 1px solid #e0e0e0; background: #f9f9f9; transition: all 0.3s; font-size: 14px; }

.custom-input:focus { background: #fff; border-color: #111; box-shadow: 0 0 0 4px rgba(0,0,0,0.05); }



.btn-auth { padding: 12px; border-radius: 8px; font-weight: 600; letter-spacing: 0.5px; margin-top: 10px; background: #111; border: none; transition: transform 0.2s; }

.btn-auth:hover { background: #333; transform: translateY(-2px); }

.btn-google { padding: 10px; border-radius: 8px; font-weight: 500; border-color: #e0e0e0; background: #fff; color: #333; transition: all 0.2s; }

.btn-google:hover { background: #f8f8f8; border-color: #ccc; }



.forgot-link { font-size: 0.85rem; color: #666; text-decoration: none; }

.forgot-link:hover { text-decoration: underline; color: #111; }

.divider-text { display: flex; align-items: center; text-align: center; color: #999; font-size: 0.85rem; margin: 25px 0; }

.divider-text::before, .divider-text::after { content: ''; flex: 1; border-bottom: 1px solid #eee; }

.divider-text::before { margin-right: 10px; }

.divider-text::after { margin-left: 10px; }

.footer-text { font-size: 0.95rem; color: #666; }

.register-link { color: #111; font-weight: 600; text-decoration: none; }

.register-link:hover { text-decoration: underline; }

.custom-alert { font-size: 0.9rem; border-radius: 8px; }



.reveal-up { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; transform: translateY(20px); }

.reveal-up-delay { animation: fadeInUp 0.8s ease-out 0.2s forwards; opacity: 0; transform: translateY(20px); }

@keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }

@media (max-width: 991px) { .auth-form-side { padding: 40px 20px; } }

</style>.