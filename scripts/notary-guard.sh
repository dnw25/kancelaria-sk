#!/usr/bin/env bash
# Fails if "notariusz" or "notarialn*" appears in the given paths.
# He is an adwokat, not a notary. See docs/design-spec.md §0.
set -u
paths=("$@")
[ ${#paths[@]} -eq 0 ] && paths=(app content lib)
existing=()
for p in "${paths[@]}"; do [ -e "$p" ] && existing+=("$p"); done
[ ${#existing[@]} -eq 0 ] && exit 0
if grep -rniE 'notariusz|notarialn' "${existing[@]}"; then
  echo "Notary guard: forbidden word found (see above)." >&2
  exit 1
fi
exit 0
