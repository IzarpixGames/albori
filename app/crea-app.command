#!/bin/zsh
# Pubblica il gioco, costruisce Albori.app e la mette in Applicazioni.
set -e; cd "$(dirname "$0")/.."; node strumenti/pubblica.mjs; A="$(mktemp -d)/Albori.app"; mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
swiftc -O app/Albori.swift -o "$A/Contents/MacOS/Albori"
cp app/Albori.icns "$A/Contents/Resources/"
cat > "$A/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>CFBundleName</key><string>Albori</string><key>CFBundleDisplayName</key><string>Albori</string><key>CFBundleIdentifier</key><string>io.github.izarpix.albori</string><key>CFBundleExecutable</key><string>Albori</string><key>CFBundleIconFile</key><string>Albori</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1.0</string><key>CFBundleVersion</key><string>1</string><key>LSMinimumSystemVersion</key><string>12.0</string><key>LSApplicationCategoryType</key><string>public.app-category.simulation-games</string><key>NSHighResolutionCapable</key><true/><key>NSHumanReadableCopyright</key><string>Creato da Izarpix</string><key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict></dict></plist>
P
codesign --force -s - "$A" 2>/dev/null; rm -rf "/Applications/Albori.app"; mv "$A" /Applications/; print "Fatto: /Applications/Albori.app"
