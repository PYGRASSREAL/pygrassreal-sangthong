import os
import av
from PIL import Image

base = r"C:\Users\PAT\Downloads\BuildHybridAI"
out_dir = r"C:\Users\PAT\Desktop\Software_PyGrassRealAi\PyGrassReal-Parametric\pygrassreal-sangthong\assets"

for folder in ["1", "2", "3", "4"]:
    p = os.path.join(base, folder)
    if not os.path.exists(p):
        print("Not found:", p)
        continue
    files = [f for f in os.listdir(p) if f.endswith(".mp4")]
    for f in files:
        full = os.path.join(p, f)
        container = av.open(full)
        stream = container.streams.video[0]
        # get total frames approx
        fps = float(stream.average_rate) if stream.average_rate else 24.0
        dur = float(container.duration) / 1000000.0 if container.duration else 0.0
        
        # grab first and last frame
        frames = []
        for packet in container.demux(stream):
            for frame in packet.decode():
                frames.append(frame.to_image())
                if len(frames) > 200:
                    break
            if len(frames) > 200:
                break
        
        if frames:
            first_img = frames[0]
            last_img = frames[-1]
            first_path = os.path.join(out_dir, f"thumb_folder_{folder}_first.jpg")
            last_path = os.path.join(out_dir, f"thumb_folder_{folder}_last.jpg")
            first_img.save(first_path)
            last_img.save(last_path)
            print(f"Folder [{folder}] File: {f}")
            print(f"  Duration: {dur:.2f}s, Decoded frames: {len(frames)}")
            print(f"  Saved first frame -> {first_path}")
            print(f"  Saved last frame  -> {last_path}")
