# Construction Saathi media

Imported from the TechBuilder checkout at `2fdf54c`. The [Expo configuration](../../app.config.ts) uses the launcher artwork in [assets/brand](../../assets/brand). The rest of this library lives under `docs/`, which the existing EAS ignore rules exclude from build uploads.

| Local files                                                 | TechBuilder source                                                          | Use                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| [App logo](../../assets/brand/logo.webp)                    | `web/public/assets/logo/07-web/logo-256.webp`                               | Compact logo for native screens                      |
| [Launcher icon](../../assets/brand/icon.png)                | `web/public/assets/logo/01-master/logo-master-1024.png`                     | Expo app icon                                        |
| [Adaptive foreground](../../assets/brand/adaptive-icon.png) | `web/public/assets/logo/04-app-icon-android/ic_launcher_foreground-512.png` | Android launcher foreground                          |
| [Splash artwork](brand/splash.png)                          | `twa/app/src/main/res/drawable-xxxhdpi/splash.png`                          | Source artwork for a native splash screen            |
| [Wide banner](social/youtube-2560x1440.jpg)                 | `web/public/assets/logo/10-social/youtube-2560x1440.jpg`                    | Landscape promotional artwork                        |
| [Link preview](social/og-image-1200x630.jpg)                | `web/public/assets/logo/10-social/og-image-1200x630.jpg`                    | Sharing artwork                                      |
| [Construction photos](onboarding/)                          | `web/public/onboarding/{record,offline,visibility}.png`                     | Field and office imagery for onboarding or promotion |
| [Store icon](play-store/icon.png)                           | `twa/store_icon.png`                                                        | Existing 512 × 512 listing artwork                   |

For the new Google Play listing, capture screenshots from the native release candidate and create the 1024 × 500 feature graphic. See the [Play checklist](../00-MASTER-PLAN.md#6-play-store-checklist).
