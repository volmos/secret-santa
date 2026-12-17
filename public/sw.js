// Service worker: shows notifications, both Web Push ones (page closed) and local ones (page open).
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// A Web Push message sent by the server: {title, body, url}.
self.addEventListener('push', (event) => {
    let message = {title: 'Amigo invisible', body: 'Hay novedades en tu sorteo', url: '/'};
    try {
        message = {...message, ...event.data?.json()};
    } catch {
        // Not JSON: keep the generic message.
    }
    const url = new URL(message.url, self.location.origin).href;
    event.waitUntil(self.registration.showNotification(message.title, {
        body: message.body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: `secret-santa-${new URL(url).pathname}`,
        data: {url},
    }));
});

// Focus the game tab (or open it) when a notification is clicked.
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = event.notification.data?.url ?? '/';
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
        const existing = windows.find((client) => client.url === url) ?? windows[0];
        if (existing) {
            await existing.focus();
            if (existing.url !== url && 'navigate' in existing) {
                await existing.navigate(url);
            }
            return;
        }
        await self.clients.openWindow(url);
    })());
});
