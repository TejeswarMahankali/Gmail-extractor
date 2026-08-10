import os
from PIL import Image, ImageDraw, ImageFont

os.makedirs('C:/Users/Admin/.gemini/antigravity/scratch/job-apply-gmail-extension/icons', exist_ok=True)

sizes = [16, 48, 128]

for size in sizes:
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw rounded rectangle container with gradient indigo-purple
    corner_radius = int(size * 0.2)
    
    # Simple crisp draw
    # Gradient colors: top-left #6366F1, bottom-right #A855F7
    for y in range(size):
        r = int(99 + (168 - 99) * (y / size))
        g = int(102 + (85 - 102) * (y / size))
        b = int(241 + (247 - 241) * (y / size))
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    # Add envelope / mail icon symbol in white
    padding = int(size * 0.22)
    left = padding
    top = int(size * 0.28)
    right = size - padding
    bottom = size - padding
    
    # Draw envelope border
    draw.rectangle([left, top, right, bottom], outline=(255, 255, 255, 255), width=max(1, int(size * 0.08)))
    # Draw envelope flap V
    draw.line([left, top, size // 2, top + int(size * 0.22)], fill=(255, 255, 255, 255), width=max(1, int(size * 0.08)))
    draw.line([size // 2, top + int(size * 0.22), right, top], fill=(255, 255, 255, 255), width=max(1, int(size * 0.08)))
    
    out_path = f'C:/Users/Admin/.gemini/antigravity/scratch/job-apply-gmail-extension/icons/icon{size}.png'
    img.save(out_path, 'PNG')
    print(f'Generated {out_path}')
