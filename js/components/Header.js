const Header = {
  props: ['user'],
  template: `
    <header class="header">
      <h1>{{ greeting }}, {{ user.nama }}! 👋</h1>
      <div class="user-info">{{ user.role }}</div>
    </header>
  `,
  setup() {
    const { computed } = Vue;
    const greeting = computed(() => {
      const hour = new Date().getHours();
      if (hour < 12) return "Selamat Pagi";
      if (hour < 16) return "Selamat Siang";
      if (hour < 19) return "Selamat Sore";
      return "Selamat Malam";
    });
    return { greeting };
  }
};