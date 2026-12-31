# Forge Neo Additional Preview Settings

Make room for generation controls and adjust image previews in Stable Diffusion WebUI Forge Neo.

## Input image

Open **Settings → User Interface → Additional Preview Settings**, choose defaults and click **Apply settings**. Within img2img, use the caret to collapse or restore the editor. The **⋯** beside the caret switches modes temporarily. Reloading restores the default unless Remember is enabled.

| Mode | Input area |
| --- | --- |
| Open | Normal Forge editor. This is the initial default. |
| Minimized | Keeps the caret and mode tabs visible. Batch stays accessible. |
| Minimal | A 68 px strip accepts a dropped image file. The Forge canvas shows “Drop images here” when empty and a thumbnail when loaded. Switch to Open to edit or remove the image. |
| Custom | Uses the specified X and Y in CSS pixels. Defaults to 512 × 320 with a 64 px minimum per axis. Width fits the available column. |

These dimensions only change the preview. Forge keeps the original image and generation resolution. Inpaint upload uses Gradio's own upload field. In Minimal mode switch to Open to edit its mask.

## Visibility and zoom

Enable **Include invisible icon** independently for input and output. Click the eye to conceal the image and the crossed eye to show it again. Output also hides thumbnails and live image previews. Eye states can optionally be remembered. They do not erase files, exclude images from generation, or provide access control.

**Mouse wheel zoom on input** applies to Forge canvases. **Forge default** preserves existing behavior. **Disabled** lets ordinary wheel events scroll the page. Choose **Wheel**, **Alt + wheel**, **Ctrl + wheel**, or **Z + wheel** to zoom around the pointer. The Ctrl binding takes priority over browser zoom on a loaded canvas. Forge's W, A and S brush controls retain priority.

## Output size

In **txt2img** or **img2img**, open an output image and select the diagonal arrow beside Download and Close. Height is relative to the window. Width shares the row with settings. Click outside or press Escape to dismiss.

Each gallery remembers its dimensions in browser storage. **Reset** restores the underlying layout, including custom gallery CSS. Dragging the native divider gives width control back to Forge. Width is automatic below 960 pixels of row space. Wider layouts reserve at least 520 pixels for settings. Tall previews can move controls below the fold.

## Shortcuts and workspace

Use **⋯** in the upper left of the gallery for output options. The preview menus share existing space with the editor and gallery. Dimension badges and drag handles appear on hover. Other automation and privacy options start off. For less scrolling, choose **After upload → Minimal**, enable hover enlargement, and turn on sticky generation controls. When Generate scrolls above the window, the dock forwards clicks to Forge's native actions.

- Drag the lower edge for height or the lower right corner for both dimensions. Custom widths fit within the current column. Use the divider to allocate more space. The swap option moves output to the left on wide screens.
- Choose **Open**, **Minimized**, **Minimal**, **Custom** or **Fit** from the output menu. When minimized, click **▸ Output** and choose **Open** to restore. Fit uses the remaining window height when activated. **Float** opens a movable preview inside the browser. Drag its header to move it and its corner to resize. Use the settings page to adjust thumbnail size and visible count or hide individual buttons.
- **Pin** keeps the selected output as a reference until unpinned or reloaded. **Previous** uses the image selected when the last generation started. **Input** uses the current source image, without brush strokes. Each tab has its own output references.
- Pick a reference from **Compare** and drag the vertical line. Scroll to zoom, drag the image to pan, and double-click to reset. Synchronization links the two comparison layers. Choose **Compare** again to exit. Hold **C** for a temporary reference view. By default it uses the input, then a pin or previous output if no input is available.
- Optional concealment covers intermediate images, window focus loss, and a global Alt shortcut. Hold-to-reveal keeps a hidden image concealed after release. Disable the hold option to resume click toggling. Concealment affects preview display only. It does not protect files, history, other extensions, or downloaded images.
- **Layouts → Save as…** records the current input and output modes, sizes and eye states. Selecting a layout preserves existing concealment. **Remember** restores the last workspace on reload. Named layouts live in browser storage.
- Under **Workspace**, export saved preferences and layouts to JSON. Import on the full settings page. Same-name layouts are replaced immediately. Choose **Apply settings** to commit the imported Forge preferences. No images, references or prompts are exported.

## Installation

Open **Extensions → Install from URL** and enter

    https://github.com/goatonastik/forge-neo-additional-preview-settings.git

Install, restart Forge Neo and reload the page. When updating from the original JavaScript-only version, restart the backend so Forge loads the settings script. No additional packages are required.

## Compatibility

Targets Forge Neo with Gradio 4.40.0 and a modern browser with native HTML popover support. Uses Forge's settings callback, gallery markup and ForgeCanvas methods. Other versions may need adjustments. See the [design and verification notes](DECISIONS.md).
