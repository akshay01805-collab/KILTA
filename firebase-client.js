
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getMessaging,
  getToken,
  onMessage
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyBaEFzkHsao53SgxA1tMUlkCA9bTN8UjNY",
  authDomain: "kilta-55ff4.firebaseapp.com",
  projectId: "kilta-55ff4",
  storageBucket: "kilta-55ff4.firebasestorage.app",
  messagingSenderId: "1057487643980",
  appId: "1:1057487643980:web:a9d27ea30c75a73f441be9"
};

const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

const VAPID_KEY = "BB3Ayo6swFRSMMqpyk_s3rQcUnFywUnAc1r8wRNaU7jHqFk_8maylmOAKZPuw9-a5Pbk4GWTCustNrZEcLY6RTg";

window.kiltaPush = {

  async enable() {

    if (!("Notification" in window) ||
        !("serviceWorker" in navigator)) {
      throw new Error("Browser does not support notifications.");
    }

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      throw new Error("Notification permission not granted.");
    }

    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js",
      { scope: "/" }
    );

    const activeRegistration = await navigator.serviceWorker.ready;

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: activeRegistration
    });

    if (!token) {
      throw new Error("Unable to generate FCM token.");
    }

    return token;
  },

  onForegroundMessage(callback) {
    return onMessage(messaging, callback);
  }

};
