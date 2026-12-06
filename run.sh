#!/bin/bash
# TunnelCalc — script de inicio
# Uso: ./run.sh
# La aplicación queda disponible en http://localhost:8080

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JAR="$SCRIPT_DIR/target/tunnelcalc-1.0.0.jar"

export JAVA_HOME=/usr/lib/jvm/java-25-openjdk-amd64

# Compilar si el jar no existe o hay fuentes más nuevas
if [ ! -f "$JAR" ] || find "$SCRIPT_DIR/src" -newer "$JAR" | grep -q .; then
  echo "Compilando..."
  cd "$SCRIPT_DIR"
  mvn clean package -DskipTests -q
fi

echo ""
echo "  TunnelCalc — http://localhost:8080"
echo "  Presiona Ctrl+C para detener."
echo ""

exec java -jar "$JAR"
