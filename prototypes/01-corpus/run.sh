#!/bin/sh
# Prototype 1: the corpus that `sdlc setup` leaves, checked with the published libraries.
# Run `npm install` first, then `sh run.sh`. It changes nothing under my-repo/.
set -u
cd "$(dirname "$0")" || exit 1

bin="$PWD/node_modules/.bin"
PATH="$bin:$PATH"
corpus=docs/planning

step() { printf '\n== %s\n' "$1"; }
# Runs a command, shows it, and prints its exit code.
show() {
  printf '$ %s\n' "$*"
  "$@"
  printf '[exit %s]\n' "$?"
}
# A fresh copy of the project in work/, which is below node_modules, so the profile resolves.
copy() {
  rm -rf "work/$1"
  mkdir -p work
  cp -R my-repo "work/$1"
  cd "work/$1" || exit 1
}
back() { cd ../.. || exit 1; }

rm -rf work

step "1. The project on disk"
(cd my-repo && find . -type f | sort)

step "2. It validates against the sdlc profile"
(cd my-repo && show corpus-schema validate .)

step "3. Create a record: one call writes one valid record"
copy create
show corpus-schema new --json '{"title":"Summit","created":"2026-12-15","state":"open/draft"}' $corpus terms TM-0002
cat $corpus/terms/TM-0002.md
back

step "4. A record that breaks the schema is refused, and nothing is written"
copy refuse
show corpus-schema new --json '{"title":"Summit","created":"today"}' $corpus terms TM-0002
ls $corpus/terms
back

step "5. A state the kind does not list"
copy state
sed -i.bak 's#state: open/planned#state: open/shipped#' $corpus/capabilities/C-0001-plan-a-route.md
show corpus-schema validate .
back

step "6. A link to a product that does not exist"
copy link
sed -i.bak 's#PR-0001#PR-0009#' $corpus/drivers/DR-0001-no-signal-on-the-trail.md
show corpus-schema validate .
back

step "7. A principle that names a standard, a kind this corpus does not use"
copy standard
sed -i.bak 's#^state: open/draft#related: ["[[S-0001]]"]#' $corpus/principles/P-0001-works-with-no-signal.md
show corpus-schema validate .
back

step "8. The same project where the profile is not installed above it"
outside=$(mktemp -d)
cp -R my-repo "$outside/my-repo"
(cd "$outside/my-repo" && show corpus-schema validate .)
rm -rf "$outside"

step "9. A kind folder that git would drop: empty, then with a .gitkeep"
copy empty
rm -rf $corpus/terms
show corpus-schema new --json '{"title":"Summit","created":"2026-12-15"}' $corpus terms TM-0002
mkdir $corpus/terms && touch $corpus/terms/.gitkeep
show corpus-schema validate .
back

step "10. TypeScript types from the corpus (the driver)"
corpus-schema types my-repo/$corpus | awk '/^export interface Drivers /,/^}/'

rm -rf work
