
<script setup>
import { onMounted } from 'vue';
import { useUserStore } from '@/stores/userStore';
import NavBar from '@/components/TrangChu/NavBar.vue'; // Ví dụ
import Footer from '@/components/TrangChu/FooterBar.vue';

const userStore = useUserStore();

onMounted(() => {
  userStore.fetchUser();
});
</script>

<template>
  <NavBar />
  <router-view />
  <Footer />
</template>