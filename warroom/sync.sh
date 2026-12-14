#!/bin/sh
# The page imports the same round logic the edge function runs. Copy it before deploying the page.
cp "$(dirname "$0")/supabase/functions/warroom/core.js" "$(dirname "$0")/page/core.js"
