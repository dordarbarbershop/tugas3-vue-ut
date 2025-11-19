const Sidebar = {
  props: ['currentPage'],
  emits: ['change-page', 'logout'],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <img src="assets/logo-ut.svg" class="sidebar-logo" />
        <h2>SITTA</h2>
      </div>
      <nav>
        <ul>
          <li :class="{active: currentPage==='dashboard'}">
            <a href="#" @click.prevent="$emit('change-page','dashboard')">
             <i class="fa-solid fa-house"></i> Dashboard
            </a>
          </li>

          <li :class="{active: currentPage==='tracking'}">
            <a href="#" @click.prevent="$emit('change-page','tracking')">
             <i class="fa-solid fa-truck"></i> Tracking Pengiriman
            </a>
          </li>

          <li :class="{active: currentPage==='stock'}">
            <a href="#" @click.prevent="$emit('change-page','stock')">
            <i class="fa-solid fa-box-archive"></i>Stock BahanAjar
            </a>
          </li>
        </ul>
      </nav>
      <button class="logout-btn" @click="$emit('logout')">
        <i class="fa-solid fa-right-from-bracket"></i>Keluar
      </button>
    </aside>
  `,
  setup(props, { emit }) {
    return {}; 
  }
};