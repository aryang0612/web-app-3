#!/bin/bash
# fix-git-icon-refs.sh
# Remove corrupted Icon and Icon? refs from .git and verify repo health

set -e

# Remove all Icon? refs and logs (files and directories)
find .git -name "Icon?" -exec rm -rf {} +

# Remove all Icon refs and logs (files and directories)
find .git -name "Icon" -exec rm -rf {} +

# Double-check for any remaining Icon refs
find .git -iname "*icon*"

# Run git fsck to verify
if git fsck --full | grep -q 'error:'; then
  echo "❌ Some git ref errors remain. Please check manually."
else
  echo "✅ All corrupted Icon refs removed. Git repo is healthy."
fi 