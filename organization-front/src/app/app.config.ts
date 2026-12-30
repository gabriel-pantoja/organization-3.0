import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { sessionInterceptor } from './core/interceptors/session.interceptor';
import { skipUnwantedTransition } from './core/services/view-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: skipUnwantedTransition,
      }),
    ),
    provideHttpClient(withInterceptors([sessionInterceptor])),
  ],
};
