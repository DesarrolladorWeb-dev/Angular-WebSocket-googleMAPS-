import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { io } from 'socket.io-client';
import { environment } from '../environments/environment';

// import { provideGoogleMaps } from '@angular/google-maps';

// ---------------------------
// import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),

    provideHttpClient(),
    // provideGoogleMaps(),
    {
      provide: 'SOCKET_IO',
      useFactory: () => {
        const socket = io(environment.wsUrl || 'http://localhost:5000', {
          transports: ['websocket', 'polling'],
        });
        return socket;
      },
    },
  ],
};
