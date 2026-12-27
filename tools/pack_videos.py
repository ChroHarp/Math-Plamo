"""Pack the two large MP4s into browser-loadable, lossless chunks."""
from pathlib import Path
import base64
import hashlib
import json

root = Path(__file__).resolve().parents[1]
out = root / "assets" / "video-parts"
out.mkdir(exist_ok=True)
manifest = {}
for name in ("star", "window"):
    source = root / "assets" / (name + ".mp4")
    if not source.is_file():
        raise FileNotFoundError(source)
    raw = source.read_bytes()
    parts = []
    for i, start in enumerate(range(0, len(raw), 3600000)):
        file = f"{name}-{i:02d}.js"
        part = raw[start:start + 3600000]
        (out / file).write_text(
            'window.acceptMathPlamoVideoPart("' + base64.b64encode(part).decode("ascii") + '");\n',
            encoding="ascii")
        parts.append(file)
    manifest[name] = {"parts": parts, "size": len(raw), "sha256": hashlib.sha256(raw).hexdigest()}
(out / "manifest.js").write_text("const videoParts = " + json.dumps(manifest, indent=2) + ";\n", encoding="ascii")
