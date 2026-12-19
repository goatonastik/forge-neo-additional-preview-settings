# Forge Neo Additional Preview Settings

Make room for generation controls and adjust the output preview in Stable Diffusion WebUI Forge Neo.

## Controls

- In **img2img**, select **Minimize input image** above the mode tabs. **Show input image** brings the editor back. The mode tabs stay accessible and Batch remains visible. The editor starts expanded on a new page load.
- In **txt2img** or **img2img**, open an output image and select the diagonal arrow next to Download and Close. **Height** sets the gallery height relative to the browser window. **Width** adjusts how much of the row goes to results. Click outside or press Escape to dismiss the menu.
- Each gallery remembers its own dimensions in browser storage. **Reset** restores the underlying layout, including custom gallery CSS. Dragging the native column divider gives width control back to Forge.
- Width is automatic below 960 pixels of available row space. The slider reserves at least 520 pixels for settings on wider layouts. A tall preview can move the controls below the fold. Scroll to reach them.

## Installation

In Forge Neo, open **Extensions → Install from URL** and enter

    https://github.com/goatonastik/forge-neo-additional-preview-settings.git

Install, restart Forge Neo and reload the page. Alternatively, clone this repository directly into Forge Neo’s extensions folder. To disable, uncheck it under **Extensions → Installed** and restart.

## Compatibility

Requires a modern browser with native HTML popover support. Targets Forge Neo with Gradio 4.40.0. Uses JavaScript and CSS only. No Python packages, model changes or network requests. The controls depend on Forge and Gradio markup and may need updates for other versions.

See [design and verification notes](DECISIONS.md).
