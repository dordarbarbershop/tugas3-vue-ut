const Tracking = {
  components: { TrackingForm },
  props: ['state'],
  template: `
    <section class="search-section">
      <h2><i class="fa-solid fa-truck-fast"></i> Cek Status Pengiriman</h2>
      <div class="search-box">
        <input type="text" v-model="nomorDOInput" placeholder="Masukkan Nomor DO atau NIM" @keyup.enter="handleSearch" />
        <button @click="handleSearch">Cari</button>
        <button class="btn-add" @click="showAddForm = true">
          <i class="fa-solid fa-plus"></i> Tambah DO
        </button>
        <button class="btn-list" @click="showList = !showList">
          <i class="fa-solid fa-list"></i> List DO
        </button>
      </div>
      <p v-if="errorMessage" style="color: #dc3545; font-weight: 600; margin-top: 10px;">{{ errorMessage }}</p>
    </section>

    <TrackingForm 
        v-if="showAddForm || editItem" 
        :state="state" 
        :form="form" 
        :edit-item="editItem"
        @save="saveDO" 
        @cancel="cancelForm"
    />

    <section v-if="showList" class="table-section">
      <h2><i class="fa-solid fa-list"></i> Daftar DO</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Nomor DO</th>
              <th>Status</th>
              <th>Ekspedisi</th>
              <th>Tanggal Kirim</th>
              <th>Nama Penerima</th>
              <th>NIM</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(doItem, key) in sortedDO" :key="key">
              <td>{{ key }}</td>
              <td>{{ doItem.status }}</td>
              <td>{{ doItem.ekspedisi }}</td>
              <td>{{ doItem.tanggalKirim }}</td>
              <td>{{ doItem.nama }}</td>
              <td>{{ doItem.nim }}</td>
              <td>
                <button class="action-btn" @click="editDO(doItem, key)">
                  <i class="fa-solid fa-pen-to-square" style="color: #007bff;"></i>
                </button>
                <button class="action-btn" @click="deleteDO(key)">
                  <i class="fa-solid fa-trash-can" style="color: #dc3545;"></i>
                </button>
              </td>
            </tr>
            <tr v-if="Object.keys(state.database.dataTracking).length===0">
              <td colspan="7" style="text-align:center;">Belum ada DO</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="trackingResult" class="tracking-result" style="animation: fadeIn 0.5s ease;">
      <h2>Informasi Pengiriman</h2>
      <div class="tracking-info">
        <p><strong>Nomor DO:</strong> <span>{{ trackingResult.nomorDO }}</span></p>
        <p><strong>Status:</strong> <span class="status delivered">{{ trackingResult.status }}</span></p>
        <p><strong>Ekspedisi:</strong> <span>{{ trackingResult.ekspedisi }}</span></p>
        <p><strong>Tanggal Kirim:</strong> <span>{{ trackingResult.tanggalKirim }}</span></p>
        <p><strong>Nama Penerima:</strong> <span>{{ trackingResult.nama }} ({{ trackingResult.nim }})</span></p>
      </div>
      
      <h3>Riwayat Perjalanan</h3>
      <ul id="trackingSteps">
        <li v-for="step in trackingResult.perjalanan.slice().reverse()" :key="step.waktu">
          <strong>{{ step.waktu }}</strong> — {{ step.keterangan }}
        </li>
      </ul>
      
      <button class="back-btn" @click="resetSearch">
        <i class="fa-solid fa-arrow-left"></i> Kembali
      </button>
    </section>
  `,

  setup(props) {
    const { ref, reactive, computed } = Vue;

    const nomorDOInput = ref('');
    const trackingResult = ref(null);
    const errorMessage = ref('');

    const showAddForm = ref(false);
    const editItem = ref(null);
    const editKey = ref(null);
    const showList = ref(false);

    const form = reactive({
      status: '',
      ekspedisi: '',
      tanggalKirim: '',
      nama: '',
      nim: '',
      alamat: '',
      perjalanan: [] 
    });

    // ===========================
    // PENCARIAN DO ATAU NIM
    // ===========================
    const handleSearch = () => {
      const input = nomorDOInput.value.trim().toLowerCase();
      errorMessage.value = '';
      trackingResult.value = null;
    
      if (!input) {
        errorMessage.value = "Masukkan nomor DO atau NIM terlebih dahulu.";
        return;
      }
    
      const dataTracking = props.state.database.dataTracking;
    
      // 1️⃣ CARI BERDASARKAN NOMOR DO (CASE-INSENSITIVE)
      const foundDOKey = Object.keys(dataTracking).find(
        key => key.toLowerCase() === input
      );
    
      if (foundDOKey) {
        trackingResult.value = dataTracking[foundDOKey];
        return;
      }
    
      // 2️⃣ CARI BERDASARKAN NIM (CASE-INSENSITIVE)
      const foundNIM = Object.values(dataTracking).find(
        item => item.nim && item.nim.toLowerCase() === input
      );
    
      if (foundNIM) {
        trackingResult.value = foundNIM;
        return;
      }
    
      //  Tidak ditemukan
      errorMessage.value = `Data dengan input '${nomorDOInput.value}' tidak ditemukan.`;
    };
    

    const resetSearch = () => {
      trackingResult.value = null;
      nomorDOInput.value = '';
    };

    const sortedDO = computed(() => { 
      return Object.keys(props.state.database.dataTracking)
        .sort((a,b) => b.localeCompare(a))
        .reduce((acc, key) => {
          acc[key] = props.state.database.dataTracking[key];
          return acc;
        }, {});
    });

    const saveDO = () => {
      const dataTracking = props.state.database.dataTracking;

      if (editItem.value) {
        dataTracking[editKey.value] = { ...form, nomorDO: editKey.value };
      } else {
        const lastNumber = Object.keys(dataTracking)
          .map(key => parseInt(key.replace('DO2025-', '')))
          .sort((a,b)=>b-a)[0] || 0;

        const nextNumber = lastNumber + 1;
        const nomorDO = `DO2025-${nextNumber.toString().padStart(4,'0')}`;

        dataTracking[nomorDO] = { ...form, nomorDO };
      }

      cancelForm();
      showList.value = true;
    };

    const editDO = (item, key) => { 
      Object.assign(form, { ...item, perjalanan: [...(item.perjalanan || [])] });
      editItem.value = item;
      editKey.value = key;
      showAddForm.value = true;
    };

    const deleteDO = (key) => { 
      if (confirm(`Yakin ingin menghapus DO ${key}?`)) {
        delete props.state.database.dataTracking[key];
      }
    };

    const cancelForm = () => {
      showAddForm.value = false;
      editItem.value = null;
      editKey.value = null;
      Object.keys(form).forEach(k => form[k] = (k === 'perjalanan' ? [] : ''));
    };

    return {
      nomorDOInput, trackingResult, errorMessage, showAddForm, showList, editItem,
      form, sortedDO, handleSearch, resetSearch, saveDO, editDO, deleteDO, cancelForm
    };
  }
};
