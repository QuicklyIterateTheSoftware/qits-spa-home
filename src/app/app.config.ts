import { provideBrowserGlobalErrorListeners, type ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideQitsIntegration, withFeatureCapture } from '@qits/angular';
import { provideQitsNavigation, provideQitsProjects } from '@qits/ui-components';
import { routes } from './app.routes';

/**
 * Six providers, in @qits/angular's documented order, and each one is required by another:
 *
 * - `provideBrowserGlobalErrorListeners` funnels genuinely-global errors and unhandled rejections
 *   into the `ErrorHandler` that `provideQitsIntegration` replaces. Without it the integration's
 *   handler only ever sees what Angular itself catches.
 * - `provideRouter` comes before the integration because the integration's Navigation spans and
 *   `app.route.*` stamping have nothing to report without it — with it, every span and log record
 *   carries the matched route pattern rather than a raw URL.
 * - `withFetch` is not a preference: the default XHR backend is invisible to the OTLP fetch
 *   instrumentation, so HTTP calls would produce neither client spans nor trace propagation.
 * - `provideQitsIntegration` installs the telemetry ErrorHandler, Navigation spans and
 *   `app.route.*` stamping; `withFeatureCapture` adds the floaty capture button.
 * - `provideQitsNavigation` gives `QitsMainLayout` its left navigation, by asking the gateway for
 *   `/main-navigation` once at startup. The list is the gateway's answer now — derived from the
 *   routes it actually serves — not a list compiled into @qits/ui-components; without this provider
 *   the chrome renders no links at all. It needs the `provideHttpClient` above.
 *
 * Everything here is inert until `initQitsIntegration` (main.ts) finds a relay in
 * `api/config.json` — see public/api/config.json for what this deployment currently reports.
 * - `provideQitsProjects` puts the project picker in the chrome's top-left slot, where the wordmark
 *   was, from one `GET /projects/api/projects`. Every resource on this platform belongs to a
 *   project, so which one is open is the outermost fact about a page rather than a filter inside
 *   one of them — above the links, because it scopes them. It also installs the library's default
 *   scope, which carries a pick in `?project=` on the current URL; the pages here do not read that
 *   parameter yet, and the picker is the chrome's regardless of which of them have been scoped.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideQitsIntegration(withFeatureCapture()),
    provideQitsNavigation(),
    provideQitsProjects(),
  ],
};
