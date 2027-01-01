{
  description = "A living, scary lock screen for Hyprland";
  inputs.nixpkgs.url = "github:nixos/nixpkgs/release-25.11";
  outputs = {
    self,
    nixpkgs,
  }: let
    pkgs = nixpkgs.legacyPackages.x86_64-linux;
  in {
    packages.x86_64-linux.default = pkgs.writeShellApplication {
      name = "hyprland-horror-lockscreen";
      runtimeInputs = [pkgs.quickshell pkgs.pipewire pkgs.hyprland];
      text = ''
        export QML_IMPORT_PATH=${pkgs.qt6.qtquick3d}/lib/qt-6/qml
        if [ "''${1:-}" = lock ]; then exec qs -p ${self} ipc call gate lock; fi
        exec qs -p ${self}
      '';
    };
  };
}
