import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail } from "firebase/auth";

// Cấu hình Firebase của bạn
const firebaseConfig = {
  apiKey: "AIzaSyCC6IRVNIMnrMZribm0C6T6YIQ1Ht5lQZg",
  authDomain: "jobflow-8d1a0.firebaseapp.com",
  projectId: "jobflow-8d1a0",
  storageBucket: "jobflow-8d1a0.firebasestorage.app",
  messagingSenderId: "290056821589",
  appId: "1:290056821589:web:88c65c829350b81393eddc",
  measurementId: "G-HR0772RHRR",
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Khởi tạo Authentication
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Xuất các hàm cần thiết để sử dụng trong ứng dụng
export { auth, googleProvider, signInWithPopup, sendPasswordResetEmail, analytics };