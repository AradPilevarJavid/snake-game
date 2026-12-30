#!/usr/bin/env bash
set -euo pipefail

distro=$1
version=$2
workspace=$PWD
mkdir -p release
case "$distro" in
  arch)
    work=$(mktemp -d)
    trap 'rm -rf "$work"' EXIT
    cp arcade-bundles/PKGBUILD arcade-bundles/*.tar.gz "$work/"
    chown -R nobody "$work"
    (cd "$work" && runuser -u nobody -- makepkg --nodeps --cleanbuild --noconfirm)
    cp "$work/"*.pkg.tar.zst release/
    pacman -U --noconfirm ./release/*.pkg.tar.zst
    ;;
  debian)
    cp arcade-bundles/*.deb "release/SnakeArcade-$version-linux-amd64.deb"
    apt-get install -y --no-install-recommends ./release/*.deb
    ;;
  fedora)
    cp arcade-bundles/*.rpm "release/SnakeArcade-$version-linux-x86_64.rpm"
    dnf -y install ./release/*.rpm
    ;;
  *)
    printf 'Unknown Linux package format: %s\n' "$distro" >&2
    exit 1
    ;;
esac

entry='/usr/share/applications/Snake Arcade.desktop'
desktop-file-validate "$entry"
grep -Fx 'Categories=Game;ArcadeGame;' "$entry"
grep -Fx 'Icon=snake-arcade' "$entry"
test -f /usr/share/icons/hicolor/128x128/apps/snake-arcade.png
test -x /usr/bin/snake-arcade
python3 "$workspace/tools/release/smoke-engine.py" /usr/bin/snake-engine "$version"
