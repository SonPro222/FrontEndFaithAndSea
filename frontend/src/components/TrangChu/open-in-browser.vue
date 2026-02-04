<template>
  <div class="text-center p-4">
    <h3>Tiếp tục bằng trình duyệt</h3>
    <p>
      Để đăng nhập Google, vui lòng mở trang này bằng Safari hoặc Chrome.
    </p>

    <button class="btn btn-dark" @click="openBrowser">
      Mở bằng trinh duyệt
    </button>
    <a href="googlechrome://faithandsea.com" class="btn btn-outline-dark mt-2">
      Mở bằng Chrome
    </a>
  </div>
</template>

<script setup>
const openBrowser = () => {
  window.open('https://faithandsea.com', '_blank');
};
</script>
