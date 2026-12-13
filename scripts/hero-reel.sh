#!/usr/bin/env bash
# Builds public/hero/party-reel.mp4: the blurred party and shopping montage
# behind the homepage search box. Needs curl and ffmpeg.
#
# Every clip is from Pexels under the Pexels License (free for commercial
# use, no attribution required): https://www.pexels.com/license/
# A clip's page is https://www.pexels.com/video/<id>/ .
#
# Each clip gives ~3.8 s from its middle, sped up 1.6x (so ~2.4 s on
# screen), softly blurred, then everything is joined and compressed into a
# ~58 s loop, twice: a wide cut for desktop (party-reel.mp4, 854x480) and a
# centre-cropped tall cut for phones (party-reel-tall.mp4, 432x768).
set -euo pipefail

# Pexels file names, in play order: party, shopping, party, ...
CLIPS=(
  8688587-hd_1280_720_50fps 5935462-hd_1280_720_25fps 9003381-hd_1280_720_25fps
  7100933-hd_1280_720_30fps 6760670-hd_1280_720_25fps 8688590-hd_1280_720_50fps
  8423929-hd_1366_720_25fps 5935561-hd_1280_720_25fps 7482034-hd_1280_720_25fps
  5889063-hd_1280_720_25fps 10578566-hd_1366_720_25fps 9003390-hd_1280_720_25fps
  6760668-hd_1280_720_25fps 8386979-hd_1366_720_25fps 5885986-hd_1280_720_25fps
  8688674-hd_1280_720_50fps 5889074-hd_1280_720_25fps 7119628-hd_1280_720_25fps
  5935470-hd_1280_720_25fps 5644312-hd_1366_720_25fps 8039425-hd_1366_720_25fps
  6174236-hd_1280_720_30fps 5889062-hd_1280_720_25fps 5935458-hd_1280_720_25fps
)
SPEED=1.6       # playback speed (at most 2x)
TAKE=3.84       # seconds of source per clip
BLUR=40         # gaussian blur sigma (very heavy: soft moving colour only)

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$root/public/hero"
for name in "${CLIPS[@]}"; do
  id=${name%%-*}
  curl -sfL -o "$work/$name.mp4" "https://videos.pexels.com/video-files/$id/$name.mp4"
done

# build <out name> <width> <height> <crf>
build() {
  local out=$1 w=$2 h=$3 crf=$4 i=0
  : > "$work/list.txt"
  for name in "${CLIPS[@]}"; do
    local src="$work/$name.mp4" seg dur start
    seg="$work/$out-$(printf %02d $i).mp4"
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
    start=$(echo "s=$dur/2-$TAKE/2; if (s<0) s=0; s" | bc -l)
    ffmpeg -v error -y -ss "$start" -t "$TAKE" -i "$src" -an \
      -vf "setpts=PTS/$SPEED,fps=25,scale=$w:$h:force_original_aspect_ratio=increase,crop=$w:$h,setsar=1,gblur=sigma=$BLUR,eq=saturation=1.15" \
      -c:v libx264 -crf 16 -preset veryfast "$seg"
    echo "file '$seg'" >> "$work/list.txt"
    i=$((i + 1))
  done
  ffmpeg -v error -y -f concat -safe 0 -i "$work/list.txt" \
    -c:v libx264 -crf "$crf" -preset slow -profile:v high -pix_fmt yuv420p \
    -movflags +faststart -g 50 "$root/public/hero/$out.mp4"
  ffmpeg -v error -y -ss 5.6 -i "$root/public/hero/$out.mp4" -frames:v 1 -q:v 5 \
    "$root/public/hero/$out.jpg"
}

build party-reel 854 480 31
build party-reel-tall 432 768 31
ls -la "$root/public/hero"
