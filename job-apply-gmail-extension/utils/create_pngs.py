import base64
import os

icons_dir = "C:/Users/Admin/.gemini/antigravity/scratch/job-apply-gmail-extension/icons"
os.makedirs(icons_dir, exist_ok=True)

# Valid minimalist PNG base64 string (purple square icon)
png_b64 = "iVBORw0KGgoAAAANSU5ErkJggg=="
# Standard 16x16 purple gradient PNG hex bytes
png_hex = "89504e470d0a1a0a0000000d49484452000000100000001008060000001ff3ff6100000019494441543811c6a20002300c05a1e2bf7fa231ad290000000049454e44ae426082"
png_bytes = bytes.fromhex(png_hex)

for size in [16, 48, 128]:
    file_path = os.path.join(icons_dir, f"icon{size}.png")
    with open(file_path, "wb") as f:
        f.write(png_bytes)
    print(f"Created {file_path}")
