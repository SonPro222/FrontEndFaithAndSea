<template>
  <div class="auth-page-wrapper">
    <div class="container-fluid p-0">
      <div class="row g-0">

        <div class="col-lg-6 d-none d-lg-block">
          <div class="auth-image-side">
            <img src="https://res.cloudinary.com/deo0x4uxc/image/upload/v1769177791/gl23_rizuft.webp" alt="Art Register" class="bg-image">
            <div class="overlay-text reveal-up">
              <h2 class="brand-title">Tham gia cùng Faith & Sea</h2>
              <p class="brand-subtitle">Khám phá và chia sẻ những tác phẩm nghệ thuật đỉnh cao.</p>
            </div>
          </div>
        </div>

        <div class="col-lg-6 auth-form-side">
          <div class="form-content-wrapper reveal-up-delay">
            <div class="text-center mb-4">
              <h1 class="form-title">Tạo tài khoản mới</h1>
              <p class="text-muted">Nhập email để nhận mã xác thực.</p>
            </div>

            <div v-if="message" :class="['alert', messageType === 'success' ? 'alert-success' : 'alert-danger', 'custom-alert']" role="alert">
              {{ message }}
            </div>

            <form @submit.prevent="handleRegister">

              <div class="mb-3">
                <label class="form-label">Họ và tên</label>
                <input
                    v-model="registerData.fullName"
                    type="text"
                    class="form-control custom-input"
                    placeholder="Ví dụ: Nguyễn Văn A"
                    required
                >
              </div>

              <div class="mb-3">
                <label class="form-label">Tên đăng nhập (Username)</label>
                <input
                    v-model="registerData.username"
                    type="text"
                    class="form-control custom-input"
                    placeholder="username_khong_dau"
                    required
                >
              </div>

              <div class="mb-3">
                <label class="form-label">Email</label>
                <div class="input-group">
                  <input
                      v-model="registerData.email"
                      type="email"
                      class="form-control custom-input"
                      placeholder="email@example.com"
                      :disabled="otpSent"
                      required
                  >
                  <button
                      type="button"
                      class="btn btn-dark"
                      @click="handleSendOtp"
                      :disabled="isSendingOtp || otpSent || !registerData.email"
                  >
                    <span v-if="isSendingOtp" class="spinner-border spinner-border-sm"></span>
                    <span v-else>{{ otpSent ? 'Đã gửi' : 'Gửi mã' }}</span>
                  </button>
                </div>
                <small v-if="otpSent" class="text-success fst-italic mt-1 d-block">
                  * Mã xác thực đã được gửi vào email của bạn.
                </small>
              </div>

              <div v-if="otpSent" class="mb-3 reveal-up">
                <label class="form-label text-danger fw-bold">Nhập Mã Xác Thực (OTP)</label>
                <input
                    v-model="registerData.otp"
                    type="text"
                    class="form-control custom-input border-danger"
                    placeholder="Nhập 6 số trong email..."
                    required
                >
              </div>

              <div class="mb-4">
                <label class="form-label">Mật khẩu</label>
                <input
                    v-model="registerData.password"
                    type="password"
                    class="form-control custom-input"
                    placeholder="••••••••"
                    required
                >
              </div>

              <button type="submit" class="btn btn-dark w-100 btn-auth" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang xử lý...' : 'Đăng Ký' }}
              </button>
            </form>

            <div class="text-center mt-4 footer-text">
              Bạn đã có tài khoản?
              <router-link to="/login" class="register-link">Đăng nhập ngay</router-link>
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

const router = useRouter();

// Dữ liệu form
const registerData = ref({
  fullName: '',
  username: '',
  email: '',
  password: '',
  otp: '' // Thêm trường OTP
});

// Trạng thái UI
const isLoading = ref(false);       // Loading nút Đăng ký
const isSendingOtp = ref(false);    // Loading nút Gửi mã
const otpSent = ref(false);         // Check xem đã gửi OTP chưa để hiện ô nhập
const message = ref('');            // Thông báo lỗi/thành công
const messageType = ref('danger');  // Màu thông báo (danger/success)

// --- HÀM 1: Gửi OTP ---
const handleSendOtp = async () => {
  if (!registerData.value.email) {
    message.value = "Vui lòng nhập email trước!";
    messageType.value = "danger";
    return;
  }

  isSendingOtp.value = true;
  message.value = "";

  try {
    // Gọi API Backend: /api/auth/send-otp?email=...
    const response = await axios.post(`/auth/send-otp?email=${registerData.value.email}`);

    // Thành công
    otpSent.value = true; // Hiện ô nhập OTP
    message.value = response.data; // "Mã xác thực đã gửi..."
    messageType.value = "success";

  } catch (error) {
    console.error(error);
    messageType.value = "danger";
    if (error.response) {
      message.value = error.response.data; // Lỗi từ backend (Email tồn tại...)
    } else {
      message.value = "Lỗi kết nối Server!";
    }
  } finally {
    isSendingOtp.value = false;
  }
};

// --- HÀM 2: Đăng Ký (Gửi cả OTP lên) ---
const handleRegister = async () => {
  if (!otpSent.value) {
    message.value = "Vui lòng bấm 'Gửi mã' và xác thực email trước!";
    messageType.value = "danger";
    return;
  }

  isLoading.value = true;
  message.value = "";

  try {
    // Gọi API Backend: /api/auth/register
    await axios.post('/auth/register', registerData.value);

    // Thành công
    messageType.value = "success";
    message.value = "Đăng ký thành công! Đang chuyển hướng đăng nhập...";

    // Đợi 2 giây rồi chuyển qua trang Login
    setTimeout(() => {
      router.push('/login');
    }, 2000);

  } catch (error) {
    console.error(error);
    messageType.value = "danger";
    if (error.response) {
      message.value = error.response.data; // Lỗi OTP sai, Username trùng...
    } else {
      message.value = "Đăng ký thất bại. Vui lòng thử lại.";
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* Copy y nguyên Style từ Login.vue của em để đồng bộ */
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

/* Custom cho Input Group (Chứa nút gửi mã) */
.input-group .custom-input { border-top-right-radius: 0; border-bottom-right-radius: 0; }
.input-group .btn { border-top-left-radius: 0; border-bottom-left-radius: 0; }

.btn-auth { padding: 12px; border-radius: 8px; font-weight: 600; letter-spacing: 0.5px; margin-top: 10px; background: #111; border: none; transition: transform 0.2s; }
.btn-auth:hover { background: #333; transform: translateY(-2px); }

.register-link { color: #111; font-weight: 600; text-decoration: none; }
.register-link:hover { text-decoration: underline; }
.custom-alert { font-size: 0.9rem; border-radius: 8px; margin-bottom: 20px; }
.footer-text { font-size: 0.95rem; color: #666; }

.reveal-up { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; transform: translateY(20px); }
.reveal-up-delay { animation: fadeInUp 0.8s ease-out 0.2s forwards; opacity: 0; transform: translateY(20px); }
@keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
@media (max-width: 991px) { .auth-form-side { padding: 40px 20px; } }
</style>