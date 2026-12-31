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

// 앱이 꺼져 있거나 화면이 꺼진 상태에서 푸시가 올 때 실행
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || '빳데리쟁이 알림';
  const body = payload.notification?.body || payload.data?.body || '';
  const iconUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' rx='40' fill='%232563eb'/%3E%3Cpath d='M108 32L52 108h40l-8 52 56-76h-40l8-52z' fill='%23facc15' stroke='%23ffffff' stroke-width='4' stroke-linejoin='round'/%3E%3C/svg%3E";

  return self.registration.showNotification(title, {
    body: body,
    icon: iconUrl,
    badge: iconUrl,
    tag: 'bbatteryman-' + Date.now(), // 고유 태그: 이전 알림을 덮어쓰지 않고 계속 쌓이게 함
    renotify: true,
    requireInteraction: true,         // 기사님이 직접 눌러 확인하기 전까지 상단바에 계속 남김
    vibrate: [200, 100, 200]
  });
});

// 상단바 알림을 눌렀을 때 앱 열기
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (let i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});
