const Stock = {
  components: { StockForm },
  props: ['state'],

  template: `
    <section class="table-section">
      <div class="table-header">
        <h2><i class="fa-solid fa-box-archive"></i> Daftar Bahan Ajar</h2>
        <button class="btn-add" @click="showAddForm = true">
          <i class="fa-solid fa-plus"></i> Tambah
        </button>
      </div>

      <div class="filters" style="display: flex; gap: 10px; margin-bottom: 15px;">
        <input type="text" v-model="searchKeyword" placeholder="Cari Kode/Judul Bahan Ajar..." style="padding: 0.5rem; border-radius: 4px; border: 1px solid #ccc; flex-grow: 1;" />
        
        <div class="filter-section">
          <select id="filterKategori" v-model="filterKategori">
              <option value="">Semua Kategori</option>
              <option v-for="k in state.database.kategoriList" :value="k">{{ k }}</option>
          </select>
        </div>
        
        <div class="filter-section">
          <select id="filterUPBJJ" v-model="filterUPBJJ">
              <option value="">Semua UPBJJ</option>
              <option v-for="u in state.database.upbjjList" :value="u">{{ u }}</option>
          </select>
        </div>
        
        <button v-if="isFilterActive || searchKeyword" @click="resetFilters" class="btn-clear" style="background: #ccc; color: #333; border: none; padding: 0 10px; border-radius: 4px; cursor: pointer; white-space: nowrap;">
            <i class="fa-solid fa-xmark"></i> Reset Filter
        </button>
      </div>
      <div class="table-container">
        <table id="stockTable">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Judul</th>
              <th>Kategori</th>
              <th>UPBJJ</th>
              <th>Lokasi</th>
              <th>Stok</th>
              <th>Safety Stock</th> 
              <th>Status</th> 
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in filteredDataBahanAjar" :key="item.kode"> 
              <td>{{ item.kode }}</td>
               <td>{{ item.judul }}</td>
              <td>{{ item.kategori }}</td>
              <td>{{ item.upbjj }}</td>
              <td>{{ item.lokasiRak }}</td>
              <td>{{ item.qty }}</td>
              <td>{{ item.safety }}</td> 
              <td :class="getStatusClass(item)">
                {{ getStatusText(item) }}
              </td>
              <td>
                                <button class="action-btn" @click="editData(item)">
                  <i class="fa-solid fa-pen-to-square" style="color: #007bff;"></i>
                </button>
                <button class="action-btn" @click="deleteData(item)">
                  <i class="fa-solid fa-trash-can" style="color: #dc3545;"></i>
                </button>
              </td>
              </tr>
              <tr v-if="filteredDataBahanAjar.length === 0">
                  <td colspan="10" style="text-align: center; color: #888;">Tidak ada data Bahan Ajar yang sesuai dengan filter.</td>
              </tr>
          </tbody>
        </table>
      </div>
    </section>
    
    <StockForm 
        v-if="showAddForm || editItem" 
        :state="state" 
        :form="form" 
        :edit-item="editItem"
        @save="saveItem" 
        @cancel="cancelForm"
    />
  `,

  setup(props) {

    const { ref, reactive, computed, watch } = Vue;
    const showAddForm = ref(false);
    const editItem = ref(null);
    const editIndex = ref(null);


    // --- STATE UNTUK FILTER ---
    const searchKeyword = ref('');
    const filterKategori = ref('');
    const filterUPBJJ = ref('');

    const form = reactive({
      kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '',
      harga: 0, qty: 0, safety: 0, catatanHTML: ''
    });

    // ===  WATCHER untuk Reset Search ===
    watch([filterKategori, filterUPBJJ], () => {
        searchKeyword.value = '';
    });

    const isFilterActive = computed(() => {
        return filterKategori.value !== '' || filterUPBJJ.value !== '';
    });

    const resetFilters = () => {
        filterKategori.value = '';
        filterUPBJJ.value = '';
        searchKeyword.value = '';
    };

    // === Logika Filter Utama (Computed) ===
    const filteredDataBahanAjar = computed(() => {
        if (!props.state.database || !props.state.database.dataBahanAjar) return [];

        let data = props.state.database.dataBahanAjar;

        if (filterKategori.value) {
            data = data.filter(item => item.kategori === filterKategori.value);
        }

        if (filterUPBJJ.value) {
            data = data.filter(item => item.upbjj === filterUPBJJ.value);
        }
        
        if (searchKeyword.value) {
            const keyword = searchKeyword.value.toLowerCase();
            data = data.filter(item => 
                item.kode.toLowerCase().includes(keyword) || 
                item.judul.toLowerCase().includes(keyword)
            );
        }

        return data;
    });

    // === Fungsi Status ===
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

    // === Logika CRUD ===
    const saveItem = () => {
      const dataAjar = props.state.database.dataBahanAjar;
        
      // Cek duplikasi kode saat mode tambah
      if (!editItem.value) {
          const isDuplicate = dataAjar.some(item => item.kode === form.kode);
          if (isDuplicate) {
              alert("Kode barang sudah ada! Gunakan kode yang unik.");
              return;
          }
      }
        
      if (editItem.value) {
        
        Object.assign(dataAjar[editIndex.value], { ...form });
      } else {
       
        dataAjar.push({ ...form });
      }
      cancelForm();
    };

    const editData = (item) => { 
      editItem.value = { ...item };
      
      
      const globalIndex = props.state.database.dataBahanAjar.findIndex(d => d.kode === item.kode);
      editIndex.value = globalIndex;
      
      Object.assign(form, item);
      showAddForm.value = true;
    };

    const deleteData = (item) => { 
      
        const globalIndex = props.state.database.dataBahanAjar.findIndex(d => d.kode === item.kode);

      if (globalIndex > -1 && confirm(`Yakin ingin menghapus data dengan Kode ${item.kode}?`)) {
        props.state.database.dataBahanAjar.splice(globalIndex, 1);
      }
    };

    const cancelForm = () => {
      showAddForm.value = false;
      editItem.value = null;
      editIndex.value = null;
      // Reset field form
      Object.keys(form).forEach(k => {
          form[k] = (k === 'qty' || k === 'safety' || k === 'harga' ? 0 : '');
      });
        form.kategori = ''; 
        form.upbjj = '';
    };

    return {
      showAddForm, editItem, form, saveItem, editData, deleteData, cancelForm,
      getStatusText, getStatusClass,
      searchKeyword, filterKategori, filterUPBJJ, filteredDataBahanAjar,
      isFilterActive, 
      resetFilters
    };
  }
};