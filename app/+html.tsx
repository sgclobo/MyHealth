import { ScrollViewStyleReset } from "expo-router/html";
import { type PropsWithChildren } from "react";
import appConfig from "../app.json";

const APP_VERSION = appConfig.expo.version;

const swRegistrationScript = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/service-worker.js?v=${APP_VERSION}', { scope: '/', updateViaCache: 'none' }).catch(function (error) {
      console.warn('Service worker registration failed:', error);
    });
  });
}
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <meta
          name="description"
          content="Saúde Diak helps you track medicines, reminders, vitals, labs, and medical history in one place."
        />
        <meta name="theme-color" content="#009688" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Saúde Diak" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <ScrollViewStyleReset />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: swRegistrationScript }} />
      </body>
    </html>
  );
}
