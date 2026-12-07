<!-- header:begin (generated from project metadata) -->
<h1 align="center">
  <img src="https://raw.githubusercontent.com/seb5594/Home-Assistant-Cryptgeon-App/main/cryptgeon/logo.png" alt="Cryptgeon" width="250" height="100">
  <br>
  Cryptgeon
</h1>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fseb5594%2FHome-Assistant-Cryptgeon-App"><img src="https://img.shields.io/static/v1?label=Home%20Assistant&amp;message=Add%20app%20repository&amp;color=18BCF2&amp;logo=homeassistant&amp;logoColor=white&amp;style=for-the-badge" alt="Home Assistant" height="28"></a><br>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App/releases"><img src="https://img.shields.io/static/v1?label=app%20version&amp;message=RC%204&amp;color=1877A5&amp;style=for-the-badge" alt="app version" height="28"></a><br>
  <img src="https://img.shields.io/static/v1?label=stage&amp;message=experimental&amp;color=2F855A&amp;style=flat" alt="stage" height="20">
  <img src="https://img.shields.io/static/v1?label=ingress&amp;message=enabled&amp;color=7C3AED&amp;style=flat" alt="ingress" height="20">
  <img src="https://img.shields.io/static/v1?label=arch&amp;message=amd64%20%C2%B7%20aarch64&amp;color=157F71&amp;style=flat" alt="arch" height="20">
  <a href="https://github.com/seb5594/home-assistant-base-multi-arch"><img src="https://img.shields.io/static/v1?label=base%20image&amp;message=3.25-2026.11.1&amp;color=1877A5&amp;style=flat" alt="base image" height="20"></a><br>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App/stargazers"><img src="https://img.shields.io/github/stars/seb5594/Home-Assistant-Cryptgeon-App?label=stars&amp;style=flat" alt="stars" height="20"></a>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App/forks"><img src="https://img.shields.io/github/forks/seb5594/Home-Assistant-Cryptgeon-App?label=forks&amp;style=flat" alt="forks" height="20"></a>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/seb5594/Home-Assistant-Cryptgeon-App/ci.yml?branch=main&amp;label=checks&amp;style=flat" alt="checks" height="20"></a>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App/issues"><img src="https://img.shields.io/github/issues/seb5594/Home-Assistant-Cryptgeon-App?label=issues&amp;style=flat" alt="issues" height="20"></a><br>
  <a href="https://paypal.me/seb5594"><img src="https://img.shields.io/static/v1?label=Support&amp;message=PayPal&amp;color=0070BA&amp;logo=paypal&amp;logoColor=white&amp;style=for-the-badge" alt="PayPal" height="24"></a>
  <a href="https://buymeacoffee.com/seb5594"><img src="https://raw.githubusercontent.com/seb5594/Home-Assistant-Apps/473dc258f963096745aac327df54950eb9b59066/.github/assets/support-beer.svg" alt="Buy me a beer" height="24"></a><br>
  <a href="https://github.com/seb5594/Home-Assistant-Cryptgeon-App#license"><img src="https://img.shields.io/github/license/seb5594/Home-Assistant-Cryptgeon-App?label=license&amp;style=flat" alt="license" height="20"></a>
</p>
<!-- header:end -->

Cryptgeon is a self-hosted, ephemeral note and file-sharing service. This Home Assistant app builds upstream Cryptgeon from source and opens it through Supervisor ingress.

## Highlights

- Home Assistant ingress with no host port exposed by default.
- Browser-side encryption and one-time or expiring notes from upstream Cryptgeon.
- RAM-only Valkey cache; notes disappear on expiry, eviction, or restart.
- Optional direct HTTP listener for an HTTPS reverse proxy and a configurable public share URL.
- Daily upstream release tracking, including release candidates, with the original upstream changelog carried into app releases.
- Marked experimental while upstream v3 remains a pre-release.

## Install

1. In Home Assistant, open **Settings → Apps → App store → ⋮ → Repositories**.
2. Add `https://github.com/seb5594/Home-Assistant-Cryptgeon-App`.
3. Install **Cryptgeon**, then open it from the app page. The default configuration uses ingress and does not publish a host port.

For externally accessible share links, configure an HTTPS reverse proxy to optional app port `8098/tcp`, enable that port mapping in the app settings, and set **Public HTTPS URL** to the matching base URL. The URL option changes generated links; it does not configure DNS, TLS, or the reverse proxy. See [the app documentation](cryptgeon/DOCS.md).

## Entwicklung / Development

The app follows the shared [`hass-workflows`](https://github.com/seb5594/hass-workflows) engine. The daily upstream follower tracks `cupcakearmy/cryptgeon` releases and includes the version's original `CHANGELOG.md` section in app release notes.

<!-- support:begin (generated, shared text) -->
## Say thanks ☕

I spend a lot of my free time building these projects because I genuinely enjoy turning new Home Assistant ideas into something useful and sharing them with the community. Many of the smart home gadgets I buy end up here sooner or later – preferably local and cloud-free! As much as I enjoy it, there is still a lot of time and work behind each project.

If you like one of my projects or it makes your everyday life a little easier, a GitHub star ⭐, feedback or a hot drink for my next sleepless night would mean a lot to me. Every bit of support keeps me motivated to bring more ideas to life!

[![PayPal](https://img.shields.io/static/v1?label=Support&message=PayPal&color=0070BA&logo=paypal&logoColor=white&style=for-the-badge)](https://paypal.me/seb5594) [![Buy me a beer](https://raw.githubusercontent.com/seb5594/Home-Assistant-Apps/473dc258f963096745aac327df54950eb9b59066/.github/assets/support-beer.svg)](https://buymeacoffee.com/seb5594)
<!-- support:end -->

<!-- license:begin (generated from the license file) -->
## License

[![license](https://img.shields.io/static/v1?label=license&message=MIT&color=5B6770&style=flat)](LICENSE)

Published under the [MIT License](LICENSE).
<!-- license:end -->
