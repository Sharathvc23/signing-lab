#!/bin/sh
set -eu
mkdir -p dist
cp index.html style.css dist/
./node_modules/.bin/esbuild app.js --bundle --outfile=dist/app.js
for package in curves hashes post-quantum; do
  cat "node_modules/@noble/$package/LICENSE"
done > dist/THIRD-PARTY-LICENSES.txt
zip -q -FS dist/source.zip README.md CONTRIBUTING.md LICENSE package.json package-lock.json index.html style.css app.js core.js verify.js test.js build.sh .gitignore
