self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('ImDram',{body:'Այսօր խնայատուփդ լիցքավորելու օրն է։',tag:'weekly',icon:'/mark.svg'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/dashboard.html#boxes'))});
