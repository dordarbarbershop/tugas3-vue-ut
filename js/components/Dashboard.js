const Dashboard = {
  props: ['state'],
  template: `
    <section class="cards">
      <div class="card">
            <h3><i class="fa-solid fa-boxes-stacked"></i> Total Bahan Ajar</h3>
            <p>{{ totalBahan }}</p>
        </div>
      <div class="card">
            <h3><i class="fa-solid fa-cubes"></i> Stok Tersedia</h3>
            <p>{{ stokTotal }}</p>
        </div>
      <div class="card">
            <h3><i class="fa-solid fa-map-location-dot"></i> Total Lokasi Aktif</h3>
            <p>{{ totalLokasi }}</p>
        </div>
    </section>

    <section class="table-section">
      <div class="table-header">
        <h2><i class="fa-solid fa-list-ul"></i> Daftar Bahan Ajar</h2>

        <div class="filters" style="display: flex; gap: 10px;">
                    <div class="filter-section">
            <label for="filterUpbjj">Filter UPBJJ:</label>
            <select id="filterUpbjj" v-model="selectedUpbjj">
              <option value="">Semua UPBJJ</option>
              <option v-for="upbjj in state.database.upbjjList" :key="upbjj" :value="upbjj">{{ upbjj }}</option>
            </select>
          </div>

                    <div class="filter-section">
            <label for="filterKategori">Filter Kategori:</label>
            <select id="filterKategori" v-model="selectedKategori">
              <option value="">Semua Kategori</option>
              <option v-for="kategori in state.database.kategoriList" :key="kategori" :value="kategori">{{ kategori }}</option>
            </select>
          </div>
          
          <button 
              v-if="selectedUpbjj || selectedKategori" 
              @click="resetFilters" 
              class="btn-clear" 
              style="background: #ccc; color: #333; border: none; padding: 0 10px; border-radius: 4px; cursor: pointer; white-space: nowrap; margin-left: auto;"
          >
              <i class="fa-solid fa-xmark"></i> Reset Filter
          </button>
        </div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Judul</th>
              <th>Kategori</th>
              <th>Lokasi</th>
              <th>Stok</th>
              <th>Safety Stock</th>
              <th>Status</th>
              <th>UPBJJ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredData" :key="item.kode">
              <td>{{ item.kode }}</td>
              <td>{{ item.judul }}</td>
              <td>{{ item.kategori }}</td>
              <td>{{ item.lokasiRak }}</td>
              <td>{{ item.qty }}</td>
              <td>{{ item.safety }}</td>
              <td :class="getStatusClass(item)">{{ getStatusText(item) }}</td>
              <td>{{ item.upbjj }}</td>
            </tr>
             <tr v-if="filteredData.length === 0">
                 <td colspan="9" style="text-align: center; color: #888;">Tidak ada data Bahan Ajar yang sesuai dengan filter.</td>
             </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  setup(props) {
    const { ref, computed } = Vue;

    // --- STATISTIK ---
    const totalBahan = computed(() => props.state.database.dataBahanAjar.length);
    const stokTotal = computed(() =>
      props.state.database.dataBahanAjar.reduce((sum, item) => sum + item.qty, 0)
    );
    const totalLokasi = computed(() =>
      new Set(props.state.database.dataBahanAjar.map(item => item.lokasiRak)).size
    );

    // --- FILTER STATE ---
    const selectedUpbjj = ref('');
    const selectedKategori = ref('');

    // --- FUNGSI RESET FILTER ---
    const resetFilters = () => {
        selectedUpbjj.value = '';
        selectedKategori.value = '';
    };

    // --- FILTERED DATA (Computed) ---
    const filteredData = computed(() => {
        if (!props.state.database || !props.state.database.dataBahanAjar) return [];

      return props.state.database.dataBahanAjar.filter(item => {
        const matchUpbjj = selectedUpbjj.value ? item.upbjj === selectedUpbjj.value : true;
        const matchKategori = selectedKategori.value ? item.kategori === selectedKategori.value : true;
        return matchUpbjj && matchKategori;
      });
    });
    
    // --- STATUS HELPER ---
    const getStatusText = (item) => {
      if (item.qty === 0) return 'Kosong';
      if (item.qty <= item.safety) return 'Menipis';
      return 'Aman';
    };
    const getStatusClass = (item) => {
      if (item.qty === 0) return 'status kosong';
      if (item.qty <= item.safety) return 'status menipis';
      return 'status aman';
    };

    return {
      totalBahan, stokTotal, totalLokasi, 
      selectedUpbjj, selectedKategori, 
      resetFilters,
      filteredData, 
      getStatusText, getStatusClass
    };
  }
};