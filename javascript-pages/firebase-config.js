// ================= FIREBASE CONFIG =================

const firebaseConfig = {
  apiKey: "AIzaSyAK4gxiljBHTCkG6OJIoah-j5EwtJt-y5E",
  authDomain: "monarch-of-shadows.firebaseapp.com",
  databaseURL: "https://monarch-of-shadows-default-rtdb.firebaseio.com",
  projectId: "monarch-of-shadows",
  storageBucket: "monarch-of-shadows.firebasestorage.app",
  messagingSenderId: "774648478156",
  appId: "1:774648478156:web:4b8d31244d0249a0220569",
  measurementId: "G-9JFXHRB3SE",
};

// Inicializa apenas uma vez
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

window.auth = firebase.auth();
window.db = firebase.database();

console.log("🔥 Firebase inicializado");
