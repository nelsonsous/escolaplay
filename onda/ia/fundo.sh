#!/bin/bash
# A IA Livre em fundo no Mac, para o iPhone: o launchd arranca o servidor (ia/janela.py --fundo) ao entrar na sessao,
# sem janela. O modelo so carrega quando alguem se liga (a app do iPhone ou uma janela) e fecha-se 10 min depois de o
# ultimo sair (ONDA_IA_DORME, em segundos), para devolver a memoria. A app IA Livre do Mac abre a janela sobre ele; se ja
# estiver aberta quando o servico arranca, ele espera que feche.
#   ia/fundo.sh liga      instala e arranca (fica a arrancar sozinho ao entrar)
#   ia/fundo.sh desliga   para e desinstala
#   ia/fundo.sh           diz se esta ligado
D="$(cd "$(dirname "$0")" && pwd)"
ROTULO=com.nelsonsous.ialivre-fundo
PL="$HOME/Library/LaunchAgents/$ROTULO.plist"
LOG="$HOME/Library/Logs/IA Livre.log"
case "$1" in
liga)
  mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
  cat > "$PL" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$ROTULO</string>
  <key>ProgramArguments</key><array>
    <string>/usr/bin/python3</string><string>$D/janela.py</string><string>--fundo</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ProcessType</key><string>Interactive</string>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict></plist>
EOF
  launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null
  launchctl bootstrap "gui/$(id -u)" "$PL" && echo "ligado: a IA Livre fica em fundo (registo em $LOG)"
  ;;
desliga)
  launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null
  rm -f "$PL"
  echo "desligado"
  ;;
*)
  if launchctl print "gui/$(id -u)/$ROTULO" >/dev/null 2>&1; then echo ligado; else echo desligado; fi
  ;;
esac
