#!/usr/bin/env bash
set -euo pipefail

# Usage: scripts/prepare-hero-video.sh /workspace/forza-reel-v3/final-v4 v4
# The source folder must contain forza-reel-60s-1080p-web.mp4 and poster.jpg.
source_dir="$1"
version="$2"
if [[ -z "$source_dir" || ! "$version" =~ ^[a-zA-Z0-9_-]+$ ]]; then
  echo "Usage: scripts/prepare-hero-video.sh SOURCE_FOLDER VERSION" >&2
  exit 1
fi

root="$(cd "$(dirname "$0")/.." && pwd)"
source_dir="$(cd "$source_dir" && pwd)"
out="$root/public/video/homepage/$version"
mkdir -p "$out"

# Encode the file that includes audio; the homepage starts it muted.
encode() {
  ffmpeg -y -hide_banner -loglevel error -i "$source_dir/forza-reel-60s-1080p-web.mp4" \
    -map 0:v:0 -map 0:a:0 \
    -vf "$1" -c:v libx264 -preset fast -profile:v high -pix_fmt yuv420p \
    -crf "$3" -maxrate "$2" -bufsize "$2" \
    -c:a aac -b:a 96k -map_metadata -1 -movflags +faststart "$4"
}

encode 'scale=1920:1080' 1900k 23 "$out/reel-1080p.mp4"
encode 'scale=1280:720' 1000k 25 "$out/reel-720p.mp4"

ffmpeg -y -hide_banner -loglevel error -i "$source_dir/poster.jpg" -map_metadata -1 -q:v 4 "$out/poster.jpg"
printf "export const HERO_VIDEO_BASE = '/video/homepage/%s'\n" "$version" > "$root/lib/hero-video.ts"
ls -l "$out"
