#!/bin/bash
# A IA Livre em fundo no Mac, para o iPhone: o launchd arranca, ao entrar na sessao, o icone dos oculos na barra de
# menus (ia/barra.swift), que arranca o servidor (ia/janela.py --fundo), sem janela. O modelo so carrega quando alguem se
# liga (a app do iPhone ou uma janela) e fecha-se 10 min depois de o ultimo sair (ONDA_IA_DORME, em segundos), para
# devolver a memoria. A app IA Livre do Mac abre a janela sobre ele; se ja estiver aberta quando o servico arranca, ele
# espera que feche. O menu do icone mostra o estado, liberta a memoria e para (ate entrar outra vez, ou de vez).
#   ia/fundo.sh liga      compila o icone, instala e arranca (fica a arrancar sozinho ao entrar)
#   ia/fundo.sh desliga   para e desinstala
#   ia/fundo.sh           diz se esta ligado
D="$(cd "$(dirname "$0")" && pwd)"
ROTULO=com.nelsonsous.ialivre-fundo
PL="$HOME/Library/LaunchAgents/$ROTULO.plist"
LOG="$HOME/Library/Logs/IA Livre.log"
PASTA="$HOME/Library/Application Support/IA Livre"
BIN="$PASTA/IA Livre em fundo"
case "$1" in
liga)
  mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs" "$PASTA/mc"
  swiftc -O -module-cache-path "$PASTA/mc" "$D/barra.swift" -o "$BIN.tmp" && mv "$BIN.tmp" "$BIN" || { echo "nao compilou o icone"; exit 1; }
  cat > "$PL" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$ROTULO</string>
  <key>ProgramArguments</key><array>
    <string>$BIN</string><string>$D</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ProcessType</key><string>Interactive</string>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict></plist>
EOF
  launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null
  # o anterior ainda a sair: o bootstrap falhava com «5: Input/output error»
  for _ in $(seq 30); do launchctl print "gui/$(id -u)/$ROTULO" >/dev/null 2>&1 || break; sleep 0.5; done
  launchctl bootstrap "gui/$(id -u)" "$PL" && echo "ligado: a IA Livre fica em fundo, com os oculos na barra de menus (registo em $LOG)"
  ;;
desliga)
  rm -f "$PL"
  launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null
  echo "desligado"
  ;;
*)
  if [ -f "$PL" ] && launchctl print "gui/$(id -u)/$ROTULO" 2>/dev/null | grep -q "state = running"; then echo ligado
  elif [ -f "$PL" ]; then echo "instalado, parado (arranca ao entrar no Mac)"; else echo desligado; fi
  ;;
esac
