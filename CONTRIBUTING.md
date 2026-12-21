# Contributing

Thanks for helping. The [README](README.md) is the guide: what each file is and the rules
for using it. [docs/where-files-go.md](docs/where-files-go.md) says which file goes where.

## Layout

```
logo/        XENA STUDIOS, XENA and X, each in four colours (SVG and PNG)
avatar/      the X avatar, favicons and the iOS icon
scene/       the horizon on its own
social/      link previews and banners for X and Discord
github/      the studio repositories' README banners and social previews
people/      team profile pictures
workspace/   the Google Workspace logo
tokens/      the colours: colors.json (edit this) and colors.css (generated)
scripts/     brand.mjs (writes and checks the files) and check-dco.sh
docs/        where each file goes
```

## Checks

```sh
node scripts/brand.mjs           # write tokens/colors.css after changing tokens/colors.json
node scripts/brand.mjs --check   # what CI runs
```

Only Node 24 is needed; there's nothing to install. CI also runs shellcheck on `scripts/`,
checks sign-offs on pull requests, and CodeQL scans the script and the workflows.

## Changing the art

The art is committed as finished files: every SVG has its PNG beside it, exported at 2×
unless [the size table](scripts/brand.mjs) says otherwise. The logos are drawn from
Ethnocentric, which is licensed: it's never committed, and redrawing them needs a licensed
copy (THIRD_PARTY_NOTICES.md). Look at a change on dark and light backgrounds and at the
smallest size it's used before opening a pull request.

Product brands live in their own repositories ([Raptr's](https://github.com/xena-studios/raptr/blob/main/docs/BRAND.md));
change them there.

## Developer Certificate of Origin (DCO)

As in Raptr, contributions are under the [Developer Certificate of Origin
1.1](https://developercertificate.org/) instead of a CLA. Every commit must be signed off:

```sh
git commit -s -m "feat(logo): a one-colour XENA for embroidery"
```

The name and email must match the commit author; CI checks it on pull requests
(`scripts/check-dco.sh`). Forgot? `git commit --amend -s`, or `git rebase --signoff main`.
What you contribute becomes Xena Studios' under [LICENSE](LICENSE), like the rest of the
repository.

## Commits

A branch per change and a pull request into `main`, squash-merged, so its title becomes
the commit: write it as a [Conventional Commit](https://www.conventionalcommits.org). Types:
`feat`, `fix`, `docs`, `build`, `ci`, `chore`. A file renamed, moved or removed breaks
links to it: give that commit a `!` (`feat(logo)!: …`) and say so in CHANGELOG.md.
