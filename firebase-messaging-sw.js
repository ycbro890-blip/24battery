importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyCUyvGyiFoC7M4Cmo2T98A91Z6wPaGUTGQ",
  authDomain: "bbatteryman-b0050.firebaseapp.com",
  projectId: "bbatteryman-b0050",
  storageBucket: "bbatteryman-b0050.firebasestorage.app",
  messagingSenderId: "369339535570",
  appId: "1:369339535570:web:30690078cf06936d941d0b"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// 백그라운드 푸시 수신 시 (고유 tag로 알림이 덮어씌워지지 않고 목록으로 쌓임)
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const notif = payload.notification || {};
  const title = data.title || notif.title || '빳데리쟁이 알림';
  const body = data.body || notif.body || '';
  const targetTab = data.targetTab || 'orders';
  const orderId = data.orderId || '';
  const uniqueTag = data.tag || ('bbattery-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));

  self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',     // 알림창 내 컬러 아이콘
    badge: './badge-96.png',    // 상단 상태바용 투명 배경 흰색 아이콘
    tag: uniqueTag,
    renotify: true,
    requireInteraction: false,
    data: {
      targetTab: targetTab,
      orderId: orderId,
      url: './?tab=' + encodeURIComponent(targetTab) + (orderId ? '&orderId=' + encodeURIComponent(orderId) : '')
    }
  });
});

// 알림 클릭 시 해당 탭으로 앱 열기
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const targetTab = data.targetTab || 'orders';
  const orderId = data.orderId || '';
  const targetUrl = './?tab=' + encodeURIComponent(targetTab) + (orderId ? '&orderId=' + encodeURIComponent(orderId) : '');

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if ('focus' in client) {
          client.postMessage({ type: 'OPEN_TAB', tab: targetTab, orderId: orderId });
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// 앱 열었을 때 기존 알림 닫기 요청 처리
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_NOTIFICATIONS') {
    self.registration.getNotifications().then((list) => {
      list.forEach((n) => n.close());
    });
  }
});
