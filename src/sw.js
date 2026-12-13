/* 꿈첩 서비스 워커 — 휴대폰 '홈 화면에 추가'(설치) 조건만 채운다. 아무것도 저장(캐시)하지 않고 모든 요청은 그대로 네트워크로. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
