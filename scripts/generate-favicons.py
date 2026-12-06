"""Make static, Google-crawlable CDC favicon images from the existing NGO logo.

No recreation/redesign of the logo is performed, only proportional resizing onto
square white canvases. Run after changing the organisation's brand image.
"""
from __future__ import annotations

import io
import os
import time
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGO_URL = os.environ.get(
    "CDC_ORGANISATION_LOGO_URL",
    "https://cdc-media.edusentia-enterprise-neon.workers.dev/media/images/migration/website_settings/value/2026/08/66471ec8-6788-4837-b39c-eaa6b967a735.webp",
)

def fetch_original() -> Image.Image:
    last_error = None
    for attempt in range(3):
        try:
            request = urllib.request.Request(
                LOGO_URL, headers={"User-Agent": "CDC-Production-Favicon-Builder/1.0"}
            )
            with urllib.request.urlopen(request, timeout=30) as response:
                content_type = response.headers.get("Content-Type", "")
                if not content_type.startswith("image/"):
                    raise ValueError(f"Logo endpoint did not return an image: {content_type}")
                data = response.read(12 * 1024 * 1024 + 1)
            if len(data) > 12 * 1024 * 1024:
                raise ValueError("Organisation logo exceeds 12 MiB limit")
            with Image.open(io.BytesIO(data)) as source:
                source.load()
                if source.width < 48 or source.height < 48:
                    raise ValueError(f"Source logo is too small: {source.size}")
                return source.convert("RGBA")
        except Exception as error:
            last_error = error
            if attempt < 2:
                time.sleep(3)
    raise RuntimeError(f"Failed to fetch the official organisation logo: {last_error}")

def render(source: Image.Image, size: int) -> Image.Image:
    """Keep the logo intact and centred with modest whitespace."""
    background = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    foreground = source.copy()
    pad = max(1, round(size * 0.035))
    foreground.thumbnail((size - pad * 2, size - pad * 2), Image.Resampling.LANCZOS)
    background.alpha_composite(
        foreground, ((size - foreground.width) // 2, (size - foreground.height) // 2)
    )
    return background.convert("RGB")

def main() -> None:
    source = fetch_original()
    print(f"Original logo: {source.width}x{source.height}, verified image.")
    for dest, size in [
        ("favicon.png", 96),
        ("apple-touch-icon.png", 180),
        ("assets/organisation-logo.png", 512),
    ]:
        path = ROOT / dest
        path.parent.mkdir(parents=True, exist_ok=True)
        render(source, size).save(path, format="PNG", optimize=True)
        print(f"Created {dest}: {size}x{size}")
    # The browser-standard /favicon.ico contains multiple resolutions.
    render(source, 256).save(
        ROOT / "favicon.ico", format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print("Created favicon.ico with 16, 32, 48, 64, 128 and 256 pixel sizes.")

if __name__ == "__main__":
    main()
