"""Forge Neo settings for input and output preview controls."""

import gradio as gr

from modules import script_callbacks
from modules.options import OptionHTML
from modules.shared import OptionInfo, opts


def register_settings():
    section = ("npc_preview", "Additional Preview Settings")

    def register(key, option):
        option.section = section
        option.category_id = "ui"
        opts.add_option("npc_" + key, option)

    def heading(title):
        register("heading_" + title.lower(), OptionHTML(f"<h3>{title}</h3>"))

    def flag(key, label, default=False):
        register(key, OptionInfo(default, label))

    def choice(key, label, choices):
        register(key, OptionInfo(choices[0], label, gr.Radio, {"choices": choices}))

    def number(key, label, default, low, high):
        register(key, OptionInfo(default, label, gr.Number, {"precision": 0, "minimum": low, "maximum": high}))

    modes = ["Open", "Minimized", "Minimal", "Custom"]
    heading("Input")
    choice("input_mode", "Default input preview", modes)
    number("input_x", "Custom width (X, px)", 512, 64, 16384)
    number("input_y", "Custom height (Y, px)", 320, 64, 16384)
    choice("collapse", "Automatically shrink input", ["Never", "After upload", "On generation", "Both"])
    choice("shrink", "Shrink to", ["Minimal", "Minimized"])
    flag("hover", "Enlarge Minimal input on hover")
    number("hover_size", "Hover preview size (px)", 440, 96, 1600)
    number("delay", "Hover delay (ms)", 350, 0, 3000)

    heading("Output")
    flag("tools", "Show output toolbar with size modes, comparison and layouts", True)
    choice("output_mode", "Default output preview", modes)
    number("output_x", "Custom output width (X, px)", 720, 200, 16384)
    number("output_y", "Custom output height (Y, px)", 600, 120, 16384)
    flag("fit", "Fit open output to remaining window height")
    number("thumb", "Thumbnail size (px, 0 uses Forge)", 0, 0, 160)
    number("count", "Thumbnails visible at once (0 uses Forge)", 0, 0, 64)
    for key, label in [("download", "Download"), ("close", "Close"), ("resize", "Resize"), ("float", "Float"), ("pin", "Pin")]:
        flag("hide_" + key, f"Hide {label} button")

    heading("Visibility")
    flag("input_eye", "Include invisible icon on input")
    flag("output_eye", "Include invisible icon on output")
    flag("hold", "Reveal concealed images only while holding the eye")
    flag("live", "Hide intermediate images during generation")
    flag("away", "Hide previews when the window loses focus")

    heading("Comparison")
    flag("compare", "Enable comparison, previous generation and reference pinning", True)
    flag("sync", "Synchronize zoom and pan across comparison layers", True)

    heading("Shortcuts")
    choice("zoom", "Input mouse wheel zoom", ["Forge default", "Disabled", "Wheel", "Alt + wheel", "Ctrl + wheel", "Z + wheel"])
    choice("compare_key", "Hold to see reference", ["C", "V", "B", "Off"])
    choice("privacy_key", "Toggle all image previews", ["Off", "Alt + H", "Alt + J", "Alt + V"])

    heading("Workspace")
    flag("drag", "Drag the lower edge or corner to resize previews", True)
    flag("badges", "Show image dimensions", True)
    flag("sticky", "Keep generation controls accessible when scrolled away")
    flag("swap", "Show output to the left of settings on wide screens")
    flag("remember", "Remember preview modes, sizes and eye states in this browser")
    register("transfer", OptionHTML('<div id="npc-transfer"></div>'))


script_callbacks.on_ui_settings(register_settings)
