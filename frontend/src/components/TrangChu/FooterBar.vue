<template>
  <div class="flex flex-col bg-gray-100 min-h-screen">

    <main class="flex-grow flex flex-col items-center justify-center p-10 min-h-[400px]">

      <transition name="fade" mode="out-in">

        <div v-if="showMockContent" key="content" class="text-center w-full">
          <h1 class="display-4 fw-bold mb-4">Sunflower (SFT)</h1>
          <p class="lead text-secondary">Footer đã được cập nhật thông tin nhóm.</p>
        </div>

<!--        <div v-else key="loading" class="text-center text-muted">-->
<!--          <div class="spinner-border text-primary mb-3" role="status"></div>-->
<!--          <p>Đang tải dữ liệu...</p>-->
<!--        </div>-->

      </transition>

    </main>

    <footer class="bg-dark text-white pt-5 pb-4 mt-auto w-full" style="contain: content;">
      <div class="container text-center text-md-start">
        <div class="row text-center text-md-start">

          <div class="col-md-3 col-lg-3 col-xl-3 mx-auto mt-3">
            <h5 class="text-uppercase mb-4 font-weight-bold text-primary d-flex align-items-center justify-content-center justify-content-md-start">
              Sunflower <span class="badge bg-secondary text-white ms-2 text-[0.7rem]">SFT</span>
            </h5>
            <p class="text-secondary text-sm leading-relaxed">
              SFT mang đến những giải pháp phần mềm tối ưu và sáng tạo.
            </p>
            <div class="mt-4">
              <ul class="list-unstyled list-inline flex justify-center md:justify-start">
                <li class="list-inline-item me-3" v-for="social in socialIcons" :key="social.name">
                  <a href="javascript:void(0)" @click.prevent class="text-white hover-text-primary transition-all d-inline-block" v-html="social.icon"></a>
                </li>
              </ul>
            </div>
          </div>

          <div class="col-md-2 col-lg-2 col-xl-2 mx-auto mt-3">
            <h5 class="text-uppercase mb-4 font-weight-bold">Liên kết nhanh</h5>
            <hr class="bg-primary mb-4 mt-0 d-inline-block mx-auto w-[60px] h-[2px]" />
            <p v-for="link in navLinks" :key="link.path" class="mb-2">
              <a href="javascript:void(0)" @click.prevent class="text-secondary text-decoration-none transition-all text-[0.95rem] hover:text-white">{{ link.name }}</a>
            </p>
          </div>

          <div class="col-md-3 col-lg-2 col-xl-3 mx-auto mt-3">
            <h5 class="text-uppercase mb-4 font-weight-bold">Liên hệ</h5>
            <hr class="bg-primary mb-4 mt-0 d-inline-block mx-auto w-[60px] h-[2px]" />
            <div class="text-secondary d-flex align-items-start mb-3 justify-content-center justify-content-md-start">
              <span class="me-2 text-primary mt-1" v-html="icons.mapPin"></span>
              <span class="text-start">CV Phần Mềm Quang Trung,<br>Quận 12, TP.HCM</span>
            </div>
            <p class="text-secondary d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
              <span class="me-2 text-primary" v-html="icons.mail"></span>
              <span class="text-break">lehoangson11041996@gmail.com</span>
            </p>
            <p class="text-secondary d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
              <span class="me-2 text-primary" v-html="icons.phone"></span>
              0898 988 818
            </p>
          </div>

          <div class="col-md-4 col-lg-3 col-xl-3 mx-auto mt-3">
            <h5 class="text-uppercase mb-4 font-weight-bold">Bản tin</h5>
            <hr class="bg-primary mb-4 mt-0 d-inline-block mx-auto w-[60px] h-[2px]" />
            <p class="text-secondary mb-4 text-sm">Đăng ký để nhận thông tin mới nhất.</p>
            <form @submit.prevent="handleSubscribe">
              <div class="input-group mb-3">
                <input type="email" class="form-control bg-transparent text-white border-secondary text-sm" placeholder="Email của bạn" v-model="email" required />
                <button class="btn btn-primary d-flex align-items-center justify-content-center w-[45px]" type="submit" :disabled="status.type === 'loading'">
                  <span v-if="status.type !== 'loading'" v-html="icons.send"></span>
                  <span v-else class="spinner-border spinner-border-sm"></span>
                </button>
              </div>
              <div v-if="status.message" :class="['small mt-2', status.type === 'success' ? 'text-success' : 'text-danger']">
                {{ status.message }}
              </div>
            </form>
          </div>

        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';

const props = defineProps({ showMockContent: { type: Boolean, default: false } });

// --- Các phần code JS/Icon giữ nguyên như cũ ---
const icons = {
  facebook: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>',
  twitter: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>',
  instagram: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>',
  linkedin: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>',
  mapPin: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
  mail: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
  phone: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>',
  send: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>'
};

const email = ref('');
const status = reactive({ type: '', message: '' });
const socialIcons = [
  { name: 'Facebook', icon: icons.facebook },
  { name: 'Twitter', icon: icons.twitter },
  { name: 'Instagram', icon: icons.instagram },
  { name: 'Linkedin', icon: icons.linkedin }
];
const navLinks = [
  { name: 'Trang chủ', path: '#' },
  { name: 'Giới thiệu', path: '#' },
  { name: 'Dịch vụ', path: '#' },
  { name: 'Dự án', path: '#' },
  { name: 'Liên hệ', path: '#' }
];

const handleSubscribe = async () => {
  status.type = 'loading';
  status.message = 'Đang xử lý...';
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    status.type = 'success';
    status.message = 'Đăng ký thành công!';
    email.value = '';
  } catch (error) {
    status.type = 'error';
    status.message = 'Lỗi hệ thống.';
  }
};
</script>

<style scoped>
/* Transition Fade mượt mà cho nội dung */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.transition-all { transition: all 0.3s ease; }
.hover-text-primary:hover { color: #0d6efd !important; transform: translateY(-3px); }
.hover-text-white:hover { color: white !important; }
footer .form-control:focus { background-color: transparent !important; color: white !important; border-color: #0d6efd !important; box-shadow: none; }
footer a:not(.btn):hover { padding-left: 2px; }
.text-break { word-break: break-word; }
</style>