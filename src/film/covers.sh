#!/bin/sh
# The covers, and one picture of how they sit side by side in the profile grid (its middle 3:4).
cd "$(dirname "$0")/../.." || exit 1
for r in store booking system tour email; do timeout 50 node src/film/render.mjs $r cover & done; wait
cd brand/film && ffmpeg -nostdin -y -v error -i cover-store.jpg -i cover-booking.jpg -i cover-system.jpg -i cover-tour.jpg -filter_complex "[0]crop=1080:1440,scale=450:-1[a];[1]crop=1080:1440,scale=450:-1[b];[2]crop=1080:1440,scale=450:-1[c];[3]crop=1080:1440,scale=450:-1[d];[a][b][c][d]hstack=4" -update 1 work/reels/grid.jpg
ffmpeg -nostdin -y -v error -i cover-store.jpg -i cover-booking.jpg -i cover-system.jpg -i cover-tour.jpg -filter_complex "hstack=4,scale=1900:-1" -update 1 work/reels/covers.jpg
