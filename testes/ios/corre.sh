#!/bin/bash
# No Mac: faz a janela, liga um simulador do iOS mais novo e outro do mais antigo que houver, e corre lá o comando.mjs.
set -u
cd "$(dirname "$0")/../.."
sudo xcode-select -s "$(ls -d /Applications/Xcode_[0-9]*.app | grep -vi beta | sort -V | tail -1)"; xcodebuild -version | tr '\n' ' '; echo; node --version
system_profiler SPAudioDataType | grep -v '^$' | head -20
if ! system_profiler SPAudioDataType | grep -q 'Output Channels'; then echo 'sem saída de som: instala uma a fingir'; brew install --cask blackhole-2ch > /tmp/bh.txt 2>&1 || tail -5 /tmp/bh.txt; sudo killall coreaudiod; sleep 5; system_profiler SPAudioDataType | grep -v '^$' | head -20; fi
A=/tmp/Prova.app; mkdir -p $A
# com as ferramentas do iOS 26 a janela fecha-se logo no iOS 18: faz-se com as mais novas do Xcode 16, que servem para os dois
VELHO=$(ls -d /Applications/Xcode_16*.app | grep -vi beta | sort -V | tail -1); echo "janela feita com $VELHO"
DEVELOPER_DIR=${VELHO:+$VELHO/Contents/Developer} xcrun -sdk iphonesimulator swiftc -swift-version 5 -parse-as-library -target "$(uname -m)-apple-ios16.0-simulator" testes/ios/App.swift -o $A/Prova -Xlinker -weak-lswiftWebKit || exit 1 # o iOS 18 não traz esta biblioteca
xcrun otool -L $A/Prova | grep -i webkit
cat > $A/Info.plist <<'X'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>pt.escolaplay.prova</string><key>CFBundleExecutable</key><string>Prova</string><key>CFBundleName</key><string>Prova</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>1</string><key>LSRequiresIPhoneOS</key><true/><key>MinimumOSVersion</key><string>16.0</string><key>UILaunchScreen</key><dict/><key>UIDeviceFamily</key><array><integer>1</integer><integer>2</integer></array><key>NSAppTransportSecurity</key><dict><key>NSAllowsArbitraryLoads</key><true/></dict>
</dict></plist>
X
codesign -s - $A
xcrun simctl list runtimes
QUAIS=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
d = json.load(sys.stdin)['devices']; ios = {}
for k, v in d.items():
    if 'iOS-' in k:
        n = tuple(int(x) for x in k.split('iOS-')[1].split('-')); p = [x for x in v if x['name'].startswith('iPhone')]
        if p: ios[n] = p[0]['udid']
o = sorted(ios); print(' '.join(dict.fromkeys(ios[n] for n in (o[-1], o[0]))))")
mal=0
for U in $QUAIS; do
  echo "=== $(xcrun simctl list devices | grep "$U")"; date -u
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b | tail -1; date -u
  xcrun simctl install "$U" $A; node testes/ios/comando.mjs "$U" & N=$!; sleep 3; for n in 1 2 3 4 5 6 7 8 9 10; do xcrun simctl launch "$U" pt.escolaplay.prova && break; sleep 20; done; wait $N || mal=1 # logo depois de ligar, às vezes recusa abrir apps
  for f in $(ls -t ~/Library/Logs/DiagnosticReports/Prova*.ips 2>/dev/null | head -1); do echo "a janela caiu: $f"; head -c 2500 "$f"; echo; grep -nE "termination|Symbol|Library|reason" "$f" | head -20; done; rm -f ~/Library/Logs/DiagnosticReports/Prova*.ips
  xcrun simctl shutdown "$U"
done
exit $mal
