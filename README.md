# Forge Neo Additional Preview Settings

Make room for generation controls and adjust image previews in Stable Diffusion WebUI Forge Neo.

## Input image

Open **Settings → User Interface → Additional Preview Settings**, choose defaults and click **Apply settings**. Within img2img, use the caret to collapse or restore the editor. The selector beside it switches modes temporarily. Reloading the page restores the configured default.

| Mode | Input area |
| --- | --- |
| Open | Normal Forge editor. This is the initial default. |
| Minimized | Keeps the input bar and mode tabs visible. Batch stays accessible. |
| Minimal | A 68 px strip accepts a dropped image file. The Forge canvas shows “Drop images here” when empty and a thumbnail when loaded. Switch to Open to edit or remove the image. |
| Custom | Uses the specified X and Y in CSS pixels. Defaults to 512 × 320 with a 64 px minimum per axis. Width fits the available column. |

These dimensions only change the preview. Forge keeps the original image and generation resolution. Inpaint upload uses Gradio's own upload field. In Minimal mode switch to Open to edit its mask.

## Visibility and zoom

Enable **Include invisible icon** independently for input and output. Click the eye to conceal the image and the crossed eye to show it again. Output also hides thumbnails and live image previews. These controls affect the current page only. They do not erase files, exclude images from generation, or provide access control.

**Mouse wheel zoom on input** applies to Forge canvases. **Forge default** preserves existing behavior. **Disabled** lets ordinary wheel events scroll the page. Choose **Wheel**, **Alt + wheel**, **Ctrl + wheel**, or **Z + wheel** to zoom around the pointer. The Ctrl binding takes priority over browser zoom on a loaded canvas. Forge's W, A and S brush controls retain priority.

## Output size

In **txt2img** or **img2img**, open an output image and select the diagonal arrow beside Download and Close. Height is relative to the window. Width shares the row with settings. Click outside or press Escape to dismiss.

Each gallery remembers its dimensions in browser storage. **Reset** restores the underlying layout, including custom gallery CSS. Dragging the native divider gives width control back to Forge. Width is automatic below 960 pixels of row space. Wider layouts reserve at least 520 pixels for settings. Tall previews can move controls below the fold.

## Installation

Open **Extensions → Install from URL** and enter

    https://github.com/goatonastik/forge-neo-additional-preview-settings.git

Install, restart Forge Neo and reload the page. When updating from the original JavaScript-only version, restart the backend so Forge loads the settings script. No additional packages are required.

## Compatibility

Targets Forge Neo with Gradio 4.40.0 and a modern browser with native HTML popover support. Uses Forge's settings callback, gallery markup and ForgeCanvas methods. Other versions may need adjustments. See the [design and verification notes](DECISIONS.md).
