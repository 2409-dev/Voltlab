# Third-Party 3D Asset Credits

VoltLab combines custom-authored procedural hardware geometry and PBR silkscreen textures with open-source CAD subassemblies from the KiCad ecosystem:

- **KiCad 3D Model Library (`kicad-packages3D`)** — converted to GLB by **CodePawl (`codepawl/kicad-3d-glb`)**
  - Source: https://huggingface.co/datasets/codepawl/kicad-3d-glb & https://gitlab.com/kicad/libraries/kicad-packages3D
  - License: **CC-BY-SA-4.0** (https://creativecommons.org/licenses/by-sa/4.0/)
  - Used for authentic CAD subassemblies including `ESP32-WROOM-32`, `DIP-8`, `DIP-28` socketed IC, `TQFP-32`, `USB_Micro-B`, `BarrelJack`, `PinHeader_2.54mm`, tactile pushbuttons, and extruded AAVID heatsinks.
  - Derivative `.glb` assemblies containing these parts under `public/models/` are shared under **CC-BY-SA-4.0**.
