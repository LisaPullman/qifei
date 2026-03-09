// Service Worker Registration for PWA
// This file handles the registration and lifecycle of the service worker

type ServiceWorkerRegistration = {
  waiting?: ServiceWorker;
  installing?: ServiceWorker;
  active?: ServiceWorker;
  update(): void;
  unregister(): Promise<boolean>;
};

declare global {
  interface Window {
    workbox?: ServiceWorkerRegistration;
  }
}

let registration: ServiceWorkerRegistration | null = null;

export function registerSW() {
  if (import.meta.env.DEV) {
    console.log('[SW] Development mode - service worker not registered');
    return;
  }

  if ('serviceWorker' in navigator) {
    // Only register service worker in production
    window.addEventListener('load', async () => {
      try {
        const swUrl = `/sw.js`;
        const reg = await navigator.serviceWorker.register(swUrl);
        registration = reg;

        console.log('[SW] Service Worker registered:', reg);

        // Check for updates
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[SW] New content is available; please refresh.');
                // Notify user about update
                showUpdateNotification();
              }
            });
          }
        });

        // Handle service worker controlling the page
        if (navigator.serviceWorker.controller) {
          console.log('[SW] Service Worker is controlling the page');
        }

        // Handle waiting service worker
        if (reg.waiting) {
          console.log('[SW] Service Worker is waiting');
          showUpdateNotification();
        }
      } catch (error) {
        console.error('[SW] Service Worker registration failed:', error);
      }
    });

    // Handle service worker messages
    navigator.serviceWorker.addEventListener('message', (event) => {
      console.log('[SW] Message from service worker:', event.data);
    });
  } else {
    console.warn('[SW] Service Workers are not supported in this browser');
  }
}

function showUpdateNotification() {
  // Create a simple notification
  const notification = document.createElement('div');
  notification.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; z-index: 10000;
                background: linear-gradient(135deg, #0ea5e9, #8b5cf6);
                color: white; padding: 16px 24px; border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                font-family: system-ui, -apple-system, sans-serif;
                animation: slideIn 0.3s ease-out;">
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="font-size: 24px;">🔄</div>
        <div>
          <div style="font-weight: 600; margin-bottom: 4px;">新版本可用</div>
          <div style="font-size: 14px; opacity: 0.9;">点击刷新以获取最新版本</div>
        </div>
        <button onclick="location.reload()" style="background: rgba(255,255,255,0.2);
                border: none; color: white; padding: 8px 16px; border-radius: 8px;
                cursor: pointer; font-weight: 500; margin-left: 8px;">
          刷新
        </button>
      </div>
    </div>
    <style>
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    </style>
  `;

  document.body.appendChild(notification);

  // Auto-remove after 30 seconds
  setTimeout(() => {
    notification.remove();
  }, 30000);
}

export function unregisterSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.unregister();
    });
  }
}

// Handle hot module replacement
if (import.meta.env.DEV) {
  unregisterSW();
}
