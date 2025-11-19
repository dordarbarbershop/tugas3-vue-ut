// --- SETUP VUE (Menggunakan Composition API) ---
const { createApp, ref, computed, reactive, watch, nextTick } = Vue; 

// 1. Variabel reaktif untuk menampung data (mulai dengan null)
const appState = reactive({
    database: null, // Data akan dimuat ke sini dari JSON
    user: JSON.parse(localStorage.getItem("userLogin") || 'null'),
    currentPage: 'dashboard'
});

// === ROOT APP ===
const App = {
  // Pastikan semua komponen Anda dideklarasikan di sini
  components: { Login, Dashboard, Header, Sidebar, Stock, Tracking }, 
  template: `
    <div id="app-content"> 
      <div v-if="!appState.database" class="loading-screen" style="text-align: center; padding: 50px;">
          <i class="fa-solid fa-spinner fa-spin-pulse" style="font-size: 2.5em; color: #0073e6;"></i>
          <p style="margin-top: 15px; font-weight: 600;">Memuat Data Aplikasi...</p>
      </div>

      <template v-else>
        <Login v-if="!appState.user" @login-success="login" :state="appState" />
        <template v-else>
          <Sidebar :currentPage="appState.currentPage" @change-page="changePage" @logout="logout" />
          <main class="main-content">
            <Header :user="appState.user" />
            <component :is="currentView" :state="appState" />
          </main>
        </template>
      </template>
    </div>
  `,
  setup() {
    
    watch(() => appState.user, (val) => { 
        const body = document.body;
        if (val) {
            body.classList.add('dashboard-body');
            body.classList.remove('login-body');
        } else {
            body.classList.add('login-body');
            body.classList.remove('dashboard-body');
        }
    }, { immediate: true });

    const login = (user) => {
      appState.user = user;
      localStorage.setItem("userLogin", JSON.stringify(user));
      appState.currentPage = 'dashboard';
    };

    const logout = () => {
      appState.user = null;
      localStorage.removeItem("userLogin");
    };

    const changePage = (pageName) => appState.currentPage = pageName;

    const currentView = computed(() => {
      switch (appState.currentPage) {
        case 'dashboard': return Dashboard;
        case 'stock': return Stock;    
        case 'tracking': return Tracking; 
        default: return Dashboard;
      }
    });

    return { appState, login, logout, changePage, currentView };
  }
};

// 2. FUNGSI ASINKRON UNTUK FETCH DATA DAN MOUNTING
async function initializeApp() {
    try {
        // PENTING: Panggil file JSON lokal murni
        const response = await fetch('/js/data/database.json');
        
        if (!response.ok) {
            throw new Error(`Gagal memuat database. Status: ${response.status}`);
        }
        
        // Konversi response ke objek JavaScript
        const data = await response.json();
        
        // 3. SET STATE: Simpan data yang dimuat ke state reaktif.
        appState.database = data;
        
        // Mount aplikasi Vue setelah data berhasil dimuat
        createApp(App).mount('#app');

    } catch (error) {
        // Tampilkan pesan error jika gagal
        document.getElementById('app').innerHTML = `
            <div style="padding: 20px; color: #dc3545; text-align: center;">
                <h2>Gagal Memuat Data Aplikasi!</h2>
                <p>Pastikan file <b>data/database.json</b> ada dan *web server* lokal Anda berjalan.</p>
                <p style="font-size: 0.9em;">Detail Error: ${error.message}</p>
            </div>
        `;
    }
}

// Jalankan fungsi inisialisasi
initializeApp();