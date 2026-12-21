# Where files go

Which file goes on which page or platform. Upload the PNG unless a platform takes SVG.

## Avatars and icons

| Where | File |
|---|---|
| GitHub organisation, Modrinth, Discord, social profiles | [`avatar/avatar.png`](../avatar/avatar.png) (1024×1024) |
| Favicon of a studio site | [`avatar/favicon.svg`](../avatar/favicon.svg), with [`avatar/favicon.png`](../avatar/favicon.png) (64×64) as the fallback |
| iOS home screen | [`avatar/apple-touch-icon.png`](../avatar/apple-touch-icon.png) (180×180) |
| A person's profile picture (Google, GitHub, Discord) | [`people/zachary.png`](../people/zachary.png): their initial in Ion Blue on a `space` tile |
| Google Workspace logo (Admin console → Account → Personalization) | [`workspace/logo.png`](../workspace/logo.png): the short XENA in black, since Google frames logos in white |

## Banners and link previews

| Where | File |
|---|---|
| xenastudios.co link preview (`og:image`) | [`social/og-card.png`](../social/og-card.png) (1200×630 at 2×) |
| X header, GitHub profile header | [`social/x-header.png`](../social/x-header.png) (1500×500 at 2×) |
| Discord server banner | [`social/discord-banner.png`](../social/discord-banner.png) (1920×1080) |
| Site and slide backgrounds | [`scene/horizon.png`](../scene/horizon.png) (2400×900) |

## Studio repositories

Each studio repository gets a README banner at the top of its README and a social preview.
GitHub has no API for social previews: upload them under **Settings → General → Social
preview**.

| Repository | README banner | Social preview |
|---|---|---|
| `brand` | [`github/brand-banner.png`](../github/brand-banner.png) | [`github/brand.png`](../github/brand.png) |
| `website` | [`github/website-banner.png`](../github/website-banner.png) | [`github/website.png`](../github/website.png) |
| `.github` (the organisation's profile) | [`github/dotgithub-banner.png`](../github/dotgithub-banner.png) | [`github/dotgithub.png`](../github/dotgithub.png) |

Products make theirs in their own repositories, from their own brand.

## Linking a file

To show a file from another repository or page, link its raw copy on `main`, such as
`https://raw.githubusercontent.com/xena-studios/brand/main/avatar/avatar.png`. File names
don't change without a note in the commit (a `!` in its type), so links keep working.
