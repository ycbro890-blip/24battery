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

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  var d = (payload && payload.data) || {};
  var n = (payload && payload.notification) || {};

  if (!d.title && !d.body && n.title) {
    return;
  }

  var title = d.title || n.title || '⚡ 빳데리쟁이 알림';
  var body = d.body || n.body || '';
  var dedupeTag = d.tag || (d.orderId ? ('order-' + d.orderId + '-' + (d.eventKey || 'ev')) : 'bbattery-alert');

  var options = {
    body: body,
    icon: './icon-192.png',
    badge: './badge-96.png',
    vibrate: [400, 120, 400],
    tag: dedupeTag,
    renotify: true,
    requireInteraction: true,
    data: {
      targetTab: d.targetTab || 'orders',
      orderId: d.orderId || ''
    }
  };
  return self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var data = (event.notification && event.notification.data) || {};
  var targetTab = data.targetTab || 'orders';
  var orderId = data.orderId || '';

  // 하위 경로(GitHub Pages 등) 404 방지를 위해 실제 SW scope 기준 사용
  var baseUrl = (self.registration && self.registration.scope)
    ? self.registration.scope
    : new URL('./', self.location.href).href;
  var sep = baseUrl.indexOf('?') === -1 ? '?' : '&';
  var urlWithParams = baseUrl + sep + 'tab=' + encodeURIComponent(targetTab) + (orderId ? '&orderId=' + encodeURIComponent(orderId) : '');

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      var payload = { type: 'OPEN_TAB', tab: targetTab, orderId: orderId };
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url.indexOf(baseUrl) === 0 && 'focus' in client) {
          client.postMessage(payload);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlWithParams);
      }
    })
  );
});

self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'CLEAR_NOTIFICATIONS') {
    if (self.registration && self.registration.getNotifications) {
      self.registration.getNotifications().then(function(list) {
        list.forEach(function(n) { n.close(); });
      });
    }
  }
});
