"""Forge Neo settings for input and output preview controls."""

import gradio as gr

from modules import script_callbacks
from modules.shared import OptionInfo, opts


def register_settings():
    section = {"section": ("npc_preview", "Additional Preview Settings"), "category_id": "ui"}

    def add(key, default, label, component=None, args=None):
        opts.add_option("npc_" + key, OptionInfo(default, label, component, args, **section))

    modes = ["Open", "Minimized", "Minimal", "Custom"]
    add("input_mode", "Open", "Default input preview", gr.Radio, {"choices": modes})
    for axis, label, default in [("x", "width", 512), ("y", "height", 320)]:
        add("input_" + axis, default, f"Custom input {label} ({axis.upper()}, pixels)", gr.Number, {"precision": 0, "minimum": 64})
    add("input_eye", False, "Include invisible icon on input")
    add("output_eye", False, "Include invisible icon on output")
    bindings = ["Forge default", "Disabled", "Wheel", "Alt + wheel", "Ctrl + wheel", "Z + wheel"]
    add("zoom", "Forge default", "Mouse wheel zoom on input (Disabled lets the page scroll)", gr.Radio, {"choices": bindings})


script_callbacks.on_ui_settings(register_settings)
