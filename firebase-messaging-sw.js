
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBaEFzkHsao53SgxA1tMUlkCA9bTN8UjNY",
  authDomain: "kilta-55ff4.firebaseapp.com",
  projectId: "kilta-55ff4",
  storageBucket: "kilta-55ff4.firebasestorage.app",
  messagingSenderId: "1057487643980",
  appId: "1:1057487643980:web:a9d27ea30c75a73f441be9"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("KILTA Background Message:", payload);

  // Display data-only notifications.
  if (payload.data) {
    const title = payload.data.title || "KILTA";
    const options = {
      body: payload.data.body || "You have a new update.",
      icon: "/favicon.png",
      data: {
        url: payload.data.url || "/"
      }
    };

    self.registration.showNotification(title, options);
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin)) {
          return client.focus();
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
