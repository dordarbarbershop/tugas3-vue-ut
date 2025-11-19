const Login = {
  props: ['state'],
  emits: ['login-success'],
  template: `
    <div class="login-container">
      <div class="login-card">
        <img src="assets/logo-ut.svg" class="logo-ut" />
        <h2>Sistem Informasi Tracking & Transaksi Ajar (SITTA)</h2>
        <p class="subtitle">Universitas Terbuka</p>
        <form @submit.prevent="handleLogin">
          <input type="email" v-model="email" placeholder="Email UT" required />
          <input type="password" v-model="password" placeholder="Kata Sandi" required />
          <p v-if="loginError" class="error-message">{{ loginError }}</p>
          <button type="submit" class="btn-login">Masuk</button>
        </form>
      </div>
    </div>
  `,
  setup(props, { emit }) {
    const { ref } = Vue;
    const email = ref('');
    const password = ref('');
    const loginError = ref(null); 
    
    const handleLogin = () => {
      loginError.value = null;
      const user = props.state.database.dataPengguna.find(u => 
        u.email === email.value && u.password === password.value
      );
      if (user) {
        emit('login-success', user);
      } else {
        loginError.value = "Email atau kata sandi salah!"; 
      }
    };
    return { email, password, handleLogin, loginError };
  }
};