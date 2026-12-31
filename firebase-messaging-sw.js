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
  // notification 필드가 오면 FCM이 자동 표시하므로 중복 방지
  if (payload.notification) return;

  const title = payload.data?.title || '빳데리쟁이 알림';
  const body = payload.data?.body || '';

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',   // 알림창 내렸을 때 보이는 컬러 번개 아이콘
    badge: './badge-96.png',  // 상단바에 뜨는 투명 배경 흰색 번개 아이콘
    tag: 'bbatteryman-alert',
    renotify: true,
    requireInteraction: true,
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
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
