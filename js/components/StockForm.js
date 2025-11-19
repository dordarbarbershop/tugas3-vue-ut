const StockForm = {
 props: ['state', 'form', 'editItem'],
  emits: ['save', 'cancel'],

  template: `
    <div class="form-modal" @click.self="$emit('cancel')">
        <div class="form-card">
            <h3>{{ editItem ? 'Edit Bahan Ajar' : 'Tambah Bahan Ajar' }}</h3>
            <form @submit.prevent="$emit('save')">
                
                 <input v-model="form.kode" placeholder="Kode Barang" required :readonly="editItem" />
                <input v-model="form.judul" placeholder="Judul Bahan Ajar" required />
                
                <select v-model="form.kategori" required>
                    <option value="" disabled>Pilih Kategori</option>
                    <option v-for="k in state.database.kategoriList" :value="k">{{ k }}</option>
                </select>

                <select v-model="form.upbjj" required>
                    <option value="" disabled>Pilih UPBJJ</option>
                    <option v-for="u in state.database.upbjjList" :value="u">{{ u }}</option>
                </select>

                <input v-model="form.lokasiRak" placeholder="Lokasi Rak" required />
                <input type="number" v-model.number="form.harga" placeholder="Harga" required />
                <input type="number" v-model.number="form.qty" placeholder="Stok Tersedia (Qty)" required /> 
                <input type="number" v-model.number="form.safety" placeholder="Safety Stock" required /> 
                <input v-model="form.catatanHTML" placeholder="Catatan (Opsional)" />

                <div class="form-actions">
                    <button type="submit" class="btn-save"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
                    <button type="button" class="btn-cancel" @click="$emit('cancel')"><i class="fa-solid fa-xmark"></i> Batal</button>
                </div>
            </form>
        </div>
    </div>
  `,
  setup() { return {}; }
};