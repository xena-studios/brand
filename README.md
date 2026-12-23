<img src="github/brand-banner.png" alt="XENA STUDIOS // BRAND: Brand. Logos, colours and graphics for every Xena brand.">

# Xena Studios brand

The logos, colours and graphics for Xena Studios, and where each of its products keeps
its own. Use the files unmodified, as [LICENSE](LICENSE) says. Which file goes where is in
[docs/where-files-go.md](docs/where-files-go.md).

## The studio

Type only, Ion Blue on deep space.

### Logo

The logo is the Ethnocentric type itself, with no symbol. Use the widest version that fits.

| Version | Use | Files |
|---|---|---|
| **XENA STUDIOS** | Primary: site header, banners, the endorsement on product graphics | `logo/xena-studios*` |
| **XENA** | Tight spaces, footers, merch | `logo/xena*` |
| **X** | Avatar, favicon, app icon | `logo/x*`, `avatar/` |

<img src="logo/xena-studios.png" width="420" alt="XENA STUDIOS"> &nbsp; <img src="logo/xena-blue.png" width="200" alt="XENA"> &nbsp; <img src="avatar/avatar.png" width="96" alt="The X avatar">

Each comes in four colours, as SVG and PNG: the default (`text`, for dark backgrounds),
`-blue`, `-white` (`#FFFFFF`) and `-black` (`#0A0B10`). That black and white are only for
the logos, so they aren't tokens.

- **Clear space:** half the cap height on every side. The files include it.
- **Minimum width:** XENA STUDIOS 120 px, XENA 64 px, X 16 px.
- **Backgrounds:** blue only on `void` or `space`. On light or photo backgrounds, use
  white or black.
- **Don't** add a symbol, stars, outlines, gradients or a second accent, and don't set
  Ethnocentric in lower case or as live web text.

### Colour

Ion Blue is the only accent. Everything else is neutral.

| Token | Hex | Role |
|---|---|---|
| `void` | `#06080D` | Page background |
| `space` | `#0A0E16` | Tiles, the avatar |
| `surface` | `#121824` | Raised panels, the planet's body |
| `line` | `#222B3B` | Borders |
| `muted` | `#8A93A6` | Secondary text |
| `text` | `#EDF1F7` | Text, the logo |
| `accent` | `#5CB4FF` | Ion Blue: the X, the horizon's glow |

As CSS variables (`--xena-*`) in [tokens/colors.css](tokens/colors.css), and as JSON in
[tokens/colors.json](tokens/colors.json), the one to edit.

### Type

| Role | Face |
|---|---|
| Logo | **Ethnocentric**: capitals only, always outlined |
| Everything else | **JetBrains Mono**: Light for taglines, Regular for text and labels, SemiBold for titles |

Labels are upper case with a `//` in front: `// BRAND`. Ethnocentric's free licence only
covers logos and outlined images, so the font isn't in this repo and every letter is a
vector path. Buy a webfont licence before using it as live text anywhere.

### The horizon

Every studio graphic uses one scene: a flat sky and one huge planet arcing across the
bottom, its rim lit in Ion Blue. Nothing else, and no stars.

<img src="scene/horizon.png" width="600" alt="The horizon: a dark planet's edge lit in Ion Blue">

### The footer row

Every Xena Studios site ends with one row: the XENA logo, linking to
[xenastudios.co](https://xenastudios.co), and `© <year> Xena Studios` in mono upper case.
On a product's own site that row is the only place the studio appears: never over the
hero or the title. On xenastudios.co itself the logo heads the page instead, so the row is
the copyright and the links.

### Voice

Plain words that say what a thing does. No slogans, no catchphrases, no claims we can't
point to: if we say something works, there's code, documentation or a release that shows
it.

## Products

Each product keeps its brand in its own repository, next to its code. This repo doesn't
copy it, so there's one source for each.

| Product | What it is | Accent | Its brand |
|---|---|---|---|
| **Raptr** | Host game servers on your own computer ([raptr.dev](https://raptr.dev)) | Signal Red `#F05653` | [Guide](https://github.com/xena-studios/raptr/blob/main/docs/BRAND.md) · [press kit](https://github.com/xena-studios/raptr/tree/main/assets/brand/press) |
| **Swoop** | A Minecraft launcher and client, not released yet (swoopclient.com) | None: monotone, ink `#14120F` and warm white `#F3EFE7` | [Guide](https://github.com/xena-studios/swoop/blob/main/assets/brand/BRAND.md) · [logo files](https://github.com/xena-studios/swoop/tree/main/assets/brand/press) |

What ties them to the studio:

- **Their own accent, or none.** No product uses Ion Blue, and no two share an accent. Swoop is
  monotone.
- **The footer row** on their sites, as above.
- **The endorsement:** XENA STUDIOS top left on graphics that travel on their own, such as
  README banners and social previews.
- **JetBrains Mono** for what the machine says and for labels.

A new product gets a row here, with a link to its guide.

## Using the marks

The marks are Xena Studios' own and aren't under an open-source licence. You may use the
logos unmodified to refer to Xena Studios and its products: in articles, reviews, videos,
listings and documentation. Don't change them, combine them with other marks, use them in
your own product's name or logo, or suggest Xena Studios made or endorses something it
didn't. The details are in [LICENSE](LICENSE); for anything else, ask
[contact@xenastudios.co](mailto:contact@xenastudios.co).

## Working on this repo

The art is committed as finished files: SVGs with their PNGs beside them.

```sh
node scripts/brand.mjs           # write tokens/colors.css from tokens/colors.json
node scripts/brand.mjs --check   # what CI runs: tokens current, every file there, whole
                                 # and the right size, only brand colours, links right
```

How to change things, commit style and the sign-off are in [CONTRIBUTING.md](CONTRIBUTING.md);
help is in [SUPPORT.md](SUPPORT.md), and security reports go privately, as
[SECURITY.md](SECURITY.md) explains.
