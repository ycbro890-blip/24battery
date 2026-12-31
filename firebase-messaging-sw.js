importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCUyvGyiFoC7M4Cmo2T98A91Z6wPaGUTGQ",
  authDomain: "bbatteryman-b0050.firebaseapp.com",
  projectId: "bbatteryman-b0050",
  storageBucket: "bbatteryman-b0050.firebasestorage.app",
  messagingSenderId: "369339535570",
  appId: "1:369339535570:web:30690078cf06936d941d0b"
});

const messaging = firebase.messaging();

// 상단바 알림 모두 지우는 공통 함수
async function clearAllNotifications() {
  const notifications = await self.registration.getNotifications();
  notifications.forEach((n) => n.close());
}

// 앱이 꺼져 있거나 화면이 꺼진 상태에서 푸시가 올 때 실행
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;

  const title = payload.data?.title || '빳데리쟁이 알림';
  const body = payload.data?.body || '';

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './badge-96.png',
    tag: 'bbatteryman-alert',
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200]
  });
});

// 상단바 알림을 눌렀을 때: 모든 알림 닫고 앱 열기
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clearAllNotifications().then(() => {
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
        for (let i = 0; i < list.length; i++) {
          if ('focus' in list[i]) return list[i].focus();
        }
        if (self.clients.openWindow) return self.clients.openWindow('./');
      });
    })
  );
});

// 앱을 직접 실행하거나 화면으로 돌아왔을 때 상단바 알림 모두 지우기
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_NOTIFICATIONS') {
    event.waitUntil(clearAllNotifications());
  }
});
