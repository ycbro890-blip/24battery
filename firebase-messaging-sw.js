importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCUyvGyiFoC7M4Cmo2T98A91Z6wPaGUTGQ",
  authDomain: "bbatteryman-b0050.firebaseapp.com",
  projectId: "bbatteryman-b0050",
  storageBucket: "bbatteryman-b0050.firebasestorage.app",
  messagingSenderId: "369339535570",
  appId: "1:369339535570:web:30690078cf06936d941d0b"
});

const messaging = firebase.messaging();

// 백그라운드(화면 꺼짐/앱 종료) 상태에서 푸시 수신
messaging.onBackgroundMessage(function(payload) {
  const data = payload.data || {};
  const notif = payload.notification || {};
  const title = notif.title || data.title || "빳데리쟁이 알림";
  const body = notif.body || data.body || "";

  self.registration.showNotification(title, {
    body: body,
    icon: "./icon-192.png",
    badge: "./badge-96.png",
    vibrate: [300, 100, 300, 100, 300],
    tag: "bbattery-" + Date.now(),
    renotify: true,
    requireInteraction: true, // 사용자가 닫기 전까지 팝업 유지
    silent: false,            // 소리/진동 강제 허용
    data: {
      targetTab: data.targetTab || "orders",
      orderId: data.orderId || ""
    }
  });
});

// 알림 클릭 시 종류별 메뉴(탭)로 앱 열기 / 포커스 이동
self.addEventListener("notificationclick", function(event) {
  event.notification.close();
  const data = event.notification.data || {};
  const targetTab = data.targetTab || "orders";
  const orderId = data.orderId || "";
  const targetUrl = "./?tab=" + encodeURIComponent(targetTab) + (orderId ? "&orderId=" + encodeURIComponent(orderId) : "");

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if ("focus" in client) {
          client.postMessage({ type: "OPEN_TAB", tab: targetTab, orderId: orderId });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

// 앱 열었을 때 기존 알림 일괄 정리
self.addEventListener("message", function(event) {
  if (event.data && event.data.type === "CLEAR_NOTIFICATIONS") {
    self.registration.getNotifications().then(function(list) {
      list.forEach(function(n) { n.close(); });
    });
  }
});
