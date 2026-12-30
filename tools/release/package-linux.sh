#!/usr/bin/env bash
set -euo pipefail

distro=$1
version=$2
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

mkdir -p "$work/root/opt/snake-game" "$work/root/usr/bin" release
tar -xf linux-payload.tar -C "$work/root/opt/snake-game"
install -Dm644 LICENSE "$work/root/usr/share/licenses/snake-game/LICENSE"
install -Dm644 tools/release/snake-game.desktop "$work/root/usr/share/applications/snake-game.desktop"
cat > "$work/root/usr/bin/snake-game" <<'LAUNCHER'
#!/bin/sh
exec /opt/snake-game/Snake "$@"
LAUNCHER
chmod 755 "$work/root/usr/bin/snake-game"

case "$distro" in
  debian)
    mkdir "$work/root/DEBIAN"
    cat > "$work/root/DEBIAN/control" <<CONTROL
Package: snake-game
Version: $version
Section: games
Priority: optional
Architecture: amd64
Maintainer: Snake Game contributors <noreply@github.com>
Depends: libc6 (>= 2.35), libgcc-s1, libstdc++6, libx11-6, libgl1
Description: Desktop Snake game with local multiplayer and AI
CONTROL
    artifact="release/snake-game_${version}_amd64.deb"
    dpkg-deb --root-owner-group --build "$work/root" "$artifact"
    apt-get install -y "./$artifact"
    ;;
  fedora)
    mkdir -p "$work/rpm/SPECS"
    cat > "$work/rpm/SPECS/snake-game.spec" <<SPEC
%global debug_package %{nil}
%global __os_install_post %{nil}
Name: snake-game
Version: $version
Release: 1%{?dist}
Summary: Desktop Snake game with local multiplayer and AI
License: MIT
URL: https://github.com/AradPilevarJavid/snake-game
AutoReqProv: no
Requires: glibc >= 2.35, libgcc, libstdc++, libX11, libglvnd-glx

%description
Desktop Snake game with local multiplayer and AI.

%install
mkdir -p %{buildroot}
cp -a "$work/root/." %{buildroot}/

%files
/opt/snake-game
/usr/bin/snake-game
/usr/share/applications/snake-game.desktop
%license /usr/share/licenses/snake-game/LICENSE
SPEC
    rpmbuild --define "_topdir $work/rpm" -bb "$work/rpm/SPECS/snake-game.spec"
    cp "$work/rpm/RPMS/x86_64/"*.rpm release/
    dnf -y install ./release/*.rpm
    ;;
  arch)
    tar -cf "$work/package-root.tar" -C "$work/root" .
    cat > "$work/PKGBUILD" <<PKGBUILD
pkgname=snake-game
pkgver=$version
pkgrel=1
pkgdesc='Desktop Snake game with local multiplayer and AI'
arch=('x86_64')
url='https://github.com/AradPilevarJavid/snake-game'
license=('MIT')
depends=('glibc' 'libgcc' 'libstdc++' 'libx11' 'libglvnd')
options=('!strip' '!debug')

package() {
  tar --no-same-owner -xf "\$startdir/package-root.tar" -C "\$pkgdir"
}
PKGBUILD
    chmod 755 "$work"
    chown nobody "$work"
    # Package the prebuilt payload, then let pacman resolve runtime dependencies.
    (cd "$work" && runuser -u nobody -- makepkg --nodeps --cleanbuild --noconfirm)
    cp "$work/"*.pkg.tar.zst release/
    pacman -U --noconfirm ./release/*.pkg.tar.zst
    ;;
  *)
    printf 'Unknown Linux package format: %s\n' "$distro" >&2
    exit 1
    ;;
esac

python3 tools/release/smoke.py snake-game
