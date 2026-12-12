#!/usr/bin/env bash
# Prepara o LibreWolf para instalar a extensão não assinada.
# Não instala o XPI: isso é feito em about:addons, por segurança.
set -euo pipefail

CFG_DIR="${HOME}/.config/librewolf/librewolf"
CFG="${CFG_DIR}/librewolf.overrides.cfg"
LINE='defaultPref("xpinstall.signatures.required", false);'

mkdir -p "$CFG_DIR"

if [[ -f "$CFG" ]] && grep -qF 'xpinstall.signatures.required' "$CFG"; then
  echo "já configurado: $CFG"
else
  if [[ -f "$CFG" ]]; then
    cp -n "$CFG" "$CFG.bak.$(date +%Y%m%d%H%M%S)"
  fi
  {
    echo ""
    echo "// Mono — permitir XPI local não assinado"
    echo "$LINE"
  } >> "$CFG"
  echo "adicionado a $CFG:"
  echo "  $LINE"
fi

cat <<'EOF'

Próximos passos:
  1. Fecha e reabre o LibreWolf (ou reinicia o perfil).
  2. Gera o pacote:   ./scripts/package.sh
  3. about:addons -> roda dentada -> Install Add-on From File...
     escolhe dist/mono-newtab.xpi
  4. Abre um novo separador e clica em "Keep changes".

Nota: esta alteração só permite instalar XPI não assinados. O LibreWolf
continua a bloquear outras extensões não assinadas que não instales tu.
EOF
