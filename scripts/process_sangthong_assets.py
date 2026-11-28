import os
import sys
import json
import time
import av
from PIL import Image

DOWNLOAD_DIR = r"C:\Users\PAT\Downloads\BuildHybridAI"
OUTPUT_BASE = r"C:\Users\PAT\Desktop\Software_PyGrassRealAi\PyGrassReal-Parametric\pygrassreal-sangthong\assets"

SCROLL_DIR = os.path.join(OUTPUT_BASE, "scroll_webp")
LOOP_DIR = os.path.join(OUTPUT_BASE, "loops")

def get_mp4_in_dir(folder_name):
    folder_path = os.path.join(DOWNLOAD_DIR, folder_name)
    if not os.path.exists(folder_path):
        raise FileNotFoundError(f"Folder not found: {folder_path}")
    files = [f for f in os.listdir(folder_path) if f.endswith(".mp4")]
    if not files:
        raise FileNotFoundError(f"No MP4 found in: {folder_path}")
    return os.path.join(folder_path, files[0])

def convert_scroll_frames(video_path, out_dir, target_width=1280, step=2, quality=78):
    os.makedirs(out_dir, exist_ok=True)
    print(f"\n[Scroll Frames] Processing: {os.path.basename(video_path)} -> {out_dir}")
    
    container = av.open(video_path)
    stream = container.streams.video[0]
    orig_fps = float(stream.average_rate) if stream.average_rate else 24.0
    
    frame_idx = 0
    saved_idx = 0
    t0 = time.time()
    
    for packet in container.demux(stream):
        for frame in packet.decode():
            if frame_idx % step == 0:
                img = frame.to_image()
                w, h = img.size
                if w > target_width:
                    new_h = int(h * (target_width / w))
                    img = img.resize((target_width, new_h), Image.Resampling.LANCZOS)
                
                out_name = f"frame_{saved_idx:04d}.webp"
                out_path = os.path.join(out_dir, out_name)
                img.save(out_path, format="WEBP", quality=quality, method=3)
                saved_idx += 1
                
                if saved_idx % 20 == 0:
                    print(f"  Saved {saved_idx} frames...")
            frame_idx += 1
            
    manifest = {
        "clip": os.path.basename(out_dir),
        "source": os.path.basename(video_path),
        "total_frames": saved_idx,
        "sample_step": step,
        "effective_fps": orig_fps / step,
        "width": target_width,
        "height": 720
    }
    
    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        
    elapsed = time.time() - t0
    print(f"  [OK] Extracted {saved_idx} frames in {elapsed:.1f}s")
    return saved_idx

def create_animated_loop(video_path, out_paths, target_width=1280, max_frames=60, step=2, fps=12, quality=68):
    for p in out_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        
    print(f"\n[Loop WebP] Processing: {os.path.basename(video_path)} -> {[os.path.basename(p) for p in out_paths]}")
    container = av.open(video_path)
    stream = container.streams.video[0]
    
    frames = []
    frame_idx = 0
    t0 = time.time()
    
    for packet in container.demux(stream):
        for frame in packet.decode():
            if frame_idx % step == 0:
                img = frame.to_image()
                w, h = img.size
                if w > target_width:
                    new_h = int(h * (target_width / w))
                    img = img.resize((target_width, new_h), Image.Resampling.LANCZOS)
                frames.append(img)
                if len(frames) >= max_frames:
                    break
            frame_idx += 1
        if len(frames) >= max_frames:
            break
            
    if not frames:
        print("  [ERROR] No frames extracted for loop!")
        return False
        
    duration_per_frame = int(1000 / fps)
    
    for out_path in out_paths:
        frames[0].save(
            out_path,
            format="WEBP",
            save_all=True,
            append_images=frames[1:],
            duration=duration_per_frame,
            loop=0,
            quality=quality,
            method=3
        )
        sz_mb = os.path.getsize(out_path) / (1024 * 1024)
        print(f"  [OK] Created {os.path.basename(out_path)}: {sz_mb:.2f} MB ({len(frames)} frames) in {time.time() - t0:.1f}s")
    return True

def main():
    print("=================================================================")
    print("🐚 PyGrassReal SangThong - Asset Processing Pipeline")
    print("Stage 1: Clip 1 (Scroll) -> Clip 3 (Loop)")
    print("Stage 2: Clip 2 (Scroll) -> Clip 4 (Loop)")
    print("=================================================================")
    
    # Locate inputs
    video_1 = get_mp4_in_dir("1") # Scroll Clip 1
    video_2 = get_mp4_in_dir("2") # Scroll Clip 2
    video_3 = get_mp4_in_dir("3") # Loop 1
    video_4 = get_mp4_in_dir("4") # Loop 2
    
    # 1. Process Scroll Frames for Stage 1 (from folder 1)
    clip_01_dir = os.path.join(SCROLL_DIR, "clip_01")
    convert_scroll_frames(video_1, clip_01_dir, target_width=1280, step=2, quality=78)
    
    # 2. Process Scroll Frames for Stage 2 (from folder 2)
    clip_02_dir = os.path.join(SCROLL_DIR, "clip_02")
    convert_scroll_frames(video_2, clip_02_dir, target_width=1280, step=2, quality=78)
    
    # 3. Process Loop for Stage 1 (from folder 3)
    loop_1_paths = [
        os.path.join(LOOP_DIR, "loop_stage_1.webp"),
        os.path.join(LOOP_DIR, "loop_clip_01.webp")
    ]
    create_animated_loop(video_3, loop_1_paths, target_width=1280, max_frames=60, step=2, fps=12, quality=68)
    
    # 4. Process Loop for Stage 2 (from folder 4)
    loop_2_paths = [
        os.path.join(LOOP_DIR, "loop_stage_2.webp"),
        os.path.join(LOOP_DIR, "loop_clip_02.webp")
    ]
    create_animated_loop(video_4, loop_2_paths, target_width=1280, max_frames=60, step=2, fps=12, quality=68)
    
    print("\n🎉 ALL ASSETS CONVERTED SUCCESSFULLY FOR PYGRASSREAL SANGTHONG!")

if __name__ == "__main__":
    main()
