#!/bin/sh
# Renders the app icons and social previews. Needs ImageMagick 7 and Google Chrome;
# run from the repository root.
set -eu
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
DIR=scripts/brand

ICON=apple/Dacapo/Resources/Assets.xcassets/AppIcon.appiconset/Ruby.png
magick "$ICON" -resize 192x192 -strip public/icons/icon-192.png
magick "$ICON" -resize 512x512 -strip public/icons/icon-512.png
# Leave room for Ruby's ears when a launcher applies a circular mask.
magick "$ICON" -virtual-pixel edge -distort SRT '0.77 0' -resize 512x512 -strip public/icons/icon-maskable-512.png
magick "$ICON" -resize 180x180 -strip public/icons/apple-touch-icon.png

card() {
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --virtual-time-budget=2000 \
    --window-size="$1,$2" --screenshot="$3" "file://$PWD/$DIR/card.html"
}
card 1200 630 public/social-card.png
card 1280 640 docs/images/social-preview.png
