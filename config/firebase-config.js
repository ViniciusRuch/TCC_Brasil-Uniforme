
const firebaseConfig = {
  apiKey: "AIzaSyDTzsnzPxIJuxoJ4vDU8YHL9Q27v7iU0UU",
  authDomain: "brasil-uniformes.firebaseapp.com",
  projectId: "brasil-uniformes",
  storageBucket: "brasil-uniformes.firebasestorage.app",
  messagingSenderId: "623544443584",
  appId: "1:623544443584:web:f90695805425b420394325",
  measurementId: "G-4R4D2FKNFR"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

db.settings({
    timestampsInSnapshots: true
});

window.firebaseAuth = auth;
window.firebaseDB = db;

console.log('Firebase inicializado com sucesso!');