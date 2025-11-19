const TrackingForm = {
  props: ['state', 'form', 'editItem'],
  emits: ['save', 'cancel'],

  template: `
    <div class="form-modal" @click.self="$emit('cancel')">
        <div class="form-card tracking-form-card">
            <h3>{{ editItem ? 'Edit DO: ' + (form.nomorDO || 'Baru') : 'Tambah DO Baru' }}</h3>
            
            <form @submit.prevent="$emit('save')">
                <div class="form-group-cols" style="display: flex; gap: 20px;">
                    <div class="col-half" style="flex: 1;">
                        <h4>Info Dasar DO</h4>
                        <input v-model="form.nama" placeholder="Nama Penerima" required />
                        <input v-model="form.nim" placeholder="NIM" required />
                        <input v-model="form.alamat" placeholder="Alamat Tujuan (Opsional)" />
                        
                        <select v-model="form.ekspedisi" required>
                            <option value="" disabled>Pilih Ekspedisi</option>
                            <option v-for="p in state.database.pengirimanList" :value="p.nama">{{ p.nama }}</option>
                        </select>
                        
                        <input v-model="form.status" placeholder="Status Saat Ini (e.g., Diterima, Dalam Perjalanan)" required />
                        <input type="date" v-model="form.tanggalKirim" placeholder="Tanggal Kirim" required />
                    </div>

                    <div class="col-half perjalanan-input" style="flex: 1;">
                        <h4>Detail Perjalanan (Tracking)</h4>
                        
                        <div class="perjalanan-list" style="max-height: 200px; overflow-y: auto; border: 1px solid #eee; padding: 10px; border-radius: 8px; margin-bottom: 15px;">
                            <div v-for="(p, index) in form.perjalanan.slice().reverse()" :key="p.waktu + index" class="perjalanan-item" style="border-bottom: 1px dashed #ddd; padding: 5px 0; position: relative;">
                                <strong style="display:block;">{{ p.waktu }}</strong> 
                                {{ p.keterangan }}
                                <i class="fa-solid fa-trash-can delete-step" @click="removePerjalananStep(index)" style="position: absolute; right: 0; top: 8px; cursor: pointer; color: #dc3545; font-size: 0.9em;"></i>
                            </div>
                            <p v-if="form.perjalanan.length === 0" style="font-style: italic; text-align: center; color: #777;">Belum ada langkah perjalanan.</p>
                        </div>

                        <div class="add-perjalanan-box" style="background: #f8faff; padding: 10px; border-radius: 8px;">
                            <h5>Tambah Langkah Baru:</h5>
                            <input type="datetime-local" v-model="newStep.waktu" placeholder="Tanggal & Waktu" required />
                            <input v-model="newStep.keterangan" placeholder="Keterangan / Lokasi" required />
                            <button type="button" class="btn-secondary" @click="addPerjalananStep" style="background: #007bff; color: white; border: none; margin-top: 5px;">
                                <i class="fa-solid fa-plus"></i> Tambah Langkah
                            </button>
                        </div>
                    </div>
                </div>

                <div class="form-actions" style="margin-top: 20px;">
                    <button type="submit" class="btn-save">
                        <i class="fa-solid fa-floppy-disk"></i> Simpan DO
                    </button>
                    <button type="button" class="btn-cancel" @click="$emit('cancel')">
                        <i class="fa-solid fa-xmark"></i> Batal
                    </button>
                </div>
            </form>
        </div>
    </div>
  `,
  setup(props) {
    const { ref, reactive } = Vue;
    const newStep = reactive({
        waktu: '',
        keterangan: '',
    });

    const addPerjalananStep = () => {
        if (newStep.waktu && newStep.keterangan) {
            props.form.perjalanan.push({ 
                waktu: newStep.waktu.replace('T', ' '),
                keterangan: newStep.keterangan 
            });
            
            // Urutkan berdasarkan waktu
            props.form.perjalanan.sort((a, b) => new Date(a.waktu) - new Date(b.waktu));

            Object.keys(newStep).forEach(k => newStep[k] = '');
        } else {
            alert('Harap isi Tanggal/Waktu dan Keterangan langkah perjalanan.');
        }
    };

    const removePerjalananStep = (index) => {
        // Karena di template kita tampilkan terbalik (reverse()), kita harus mendapatkan index data asli
        const originalIndex = props.form.perjalanan.length - 1 - index;
        
        if (confirm('Yakin ingin menghapus langkah ini?')) {
            props.form.perjalanan.splice(originalIndex, 1);
        }
    };

    return { 
        newStep, 
        addPerjalananStep, 
        removePerjalananStep 
    };
  }
};