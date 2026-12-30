{
  description = "Snake Game";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
      forSystems = nixpkgs.lib.genAttrs systems;
    in {
      packages = forSystems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          python = pkgs.python314.withPackages (ps: [ ps.pygame-ce ]);
          config = builtins.readFile ./src/config.py;
          version = builtins.head (builtins.match ''.*VERSION = "([^"]+)".*'' config);
        in {
          default = pkgs.stdenvNoCC.mkDerivation {
            pname = "snake-game";
            inherit version;
            src = ./src;
            nativeBuildInputs = [ pkgs.makeWrapper ];
            dontBuild = true;
            installPhase = ''
              runHook preInstall
              mkdir -p "$out/bin" "$out/share/snake-game"
              cp ./*.py "$out/share/snake-game/"
              makeWrapper ${python}/bin/python "$out/bin/snake-game" \
                --add-flags "$out/share/snake-game/main.py" \
                --run 'export SNAKE_DATA_DIR="''${SNAKE_DATA_DIR:-''${XDG_DATA_HOME:-$HOME/.local/share}/snake-game}"'
              runHook postInstall
            '';
            meta = {
              description = "Desktop Snake game with single-player, local multiplayer, and AI";
              homepage = "https://github.com/AradPilevarJavid/snake-game";
              license = pkgs.lib.licenses.mit;
              mainProgram = "snake-game";
            };
          };
        });
    };
}
