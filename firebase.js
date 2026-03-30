import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyCxPaI92_LNH8CXqypqP_HaaB2rBObIcVQ',
  authDomain: 'techelite-8d22b.firebaseapp.com',
  databaseURL: 'https://techelite-8d22b-default-rtdb.firebaseio.com',
  projectId: 'techelite-8d22b',
  storageBucket: 'techelite-8d22b.appspot.com',
  messagingSenderId: '734556807752',
  appId: '1:734556807752:web:58dfcac5e0b7f87e0fae7d',
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
export const auth = getAuth(app)
export const storage = getStorage(app)
export default app
