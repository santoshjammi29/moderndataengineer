#!/usr/bin/env python3
"""
Convert all whiteboard architecture diagrams (.webp) from white background to dark background.
Applies high-fidelity dark blueprint transformations:
  1. Invert(0.92)
  2. W3C Hue-rotate(180deg) color matrix (preserves semantic colors: blue, emerald, amber, purple, coral)
  3. Contrast(1.12)
  4. Brightness(1.02)
Saves using WebP quality=90, method=6 for pristine line art and sharp typography.
"""

import os
from pathlib import Path
import shutil
import numpy as np
from PIL import Image

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIAGRAMS = os.path.join(WORKSPACE, "public", "diagrams")

# W3C Hue-rotate(180deg) transformation matrix
HUE_ROTATE_180_MAT = np.array([
    [-0.574,  1.430,  0.144],
    [ 0.426,  0.430,  0.144],
    [ 0.426,  1.430, -0.856]
], dtype=np.float32)

def transform_to_dark_bg(img: Image.Image) -> Image.Image:
    """Transforms a white background whiteboard diagram to a dark slate blueprint."""
    arr = np.array(img.convert("RGB"), dtype=np.float32) / 255.0

    # 1. Invert(0.92): val -> 0.08 * val + 0.92 * (1.0 - val)
    arr = 0.08 * arr + 0.92 * (1.0 - arr)

    # 2. Hue-rotate(180deg) via W3C color matrix
    arr = np.dot(arr, HUE_ROTATE_180_MAT.T)

    # 3. Contrast(1.12): (val - 0.5) * 1.12 + 0.5
    arr = (arr - 0.5) * 1.12 + 0.5

    # 4. Brightness(1.02)
    arr = arr * 1.02

    # Clamp bounds to [0, 1]
    arr = np.clip(arr, 0.0, 1.0)
    return Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8))

def main():
    """Refresh web dark variants and their default aliases from light masters."""
    for source in sorted(Path(PUBLIC_DIAGRAMS).glob("*-light.webp")):
        stem = source.name.removesuffix("-light.webp")
        dark = source.with_name(f"{stem}-dark.webp")
        with Image.open(source) as image:
            transform_to_dark_bg(image).save(dark, "WEBP", quality=90, method=6)
        shutil.copyfile(dark, source.with_name(f"{stem}.webp"))


if __name__ == "__main__":
    main()
