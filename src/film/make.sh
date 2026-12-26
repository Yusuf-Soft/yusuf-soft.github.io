#!/bin/sh
# The whole film again. sh src/film/make.sh              music and effects, no voice
#                       sh src/film/make.sh my-voice.m4a the founder's own recording
set -e; PY=/g/ai-tools/kokoro/env/Scripts/python; cd "$(dirname "$0")/../.."
$PY -X utf8 src/film/voice.py "$@"; $PY -X utf8 src/film/sound.py; node src/film/render.mjs h; node src/film/render.mjs v
