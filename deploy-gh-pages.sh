#!/usr/bin/env bash
set -e

REPO_BASE="/ursinho-sabido/"
BRANCH="gh-pages"

echo "1. Ajustando caminhos para base: $REPO_BASE..."
node -e "
const fs = require('fs');

// 1. vite.config.ts
let vite = fs.readFileSync('vite.config.ts', 'utf8');
if (!vite.includes('base:')) {
  vite = vite.replace('return {', \"return {\n    base: '$REPO_BASE',\");
  fs.writeFileSync('vite.config.ts', vite);
}

// 2. Caminhos absolutos em arquivos ts/tsx
const files = [
  'src/types/game.ts',
  'src/audio/soundEngine.ts',
  'src/components/UrsinhoBento.tsx',
  'src/components/GlobalHud.tsx'
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  content = content
    .replaceAll(\"'/src/assets/\", \"'${REPO_BASE}src/assets/\")
    .replaceAll('\`/audio/', '\`${REPO_BASE}audio/')
    .replaceAll(\"'/sprites/\", \"'${REPO_BASE}sprites/\")
    .replaceAll('\"/sprites/', '\"${REPO_BASE}sprites/');
  fs.writeFileSync(file, content);
}
"

echo "2. Gerando build..."
npm run build

echo "3. Revertendo arquivos de origem..."
git checkout -- vite.config.ts src/types/game.ts src/audio/soundEngine.ts src/components/UrsinhoBento.tsx src/components/GlobalHud.tsx

echo "4. Publicando dist/ na branch $BRANCH..."
cd dist
git init -b "$BRANCH"
git add -A
git commit -m "deploy: github pages"
git push -f "$(git -C .. remote get-url origin)" "$BRANCH"
cd ..

echo "Concluído."
