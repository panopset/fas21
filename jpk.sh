#!/bin/bash
if [[ -z "${JAVA_HOME}" ]]; then
echo "JAVA_HOME is not defined, exiting."
exit 1
fi
echo "Packaging apps for ${OSTYPE}..."
source ../panopset/deploy.properties
source ../deploy.properties

if [[ -z "${PV}" ]]; then
echo "Exiting because PV is undefined"
exit 1
fi

if [[ $OSTYPE == "darwin"* ]]; then
  echo "*** MAC platform ***"
  source appmac.properties
else
  RPM="$(which rpm)"
  echo $RPM
  if [[ $RPM == "/usr/bin/rpm" ]]
  then
    echo "*** RPM platform ***"
    source applinuxrpm.properties
  else
    echo "*** DEB platform ***"
    source applinuxdeb.properties
  fi
fi

export R=$HOME/.m2/repository
echo "PLATFORM_KEY is ${PLATFORM_KEY}"
echo "PLATFORM_NAME is ${PLATFORM_NAME}"
echo "Repository base is $R "
echo "Panopset version (PV) is $PV"

export MP=\
$R/org/jetbrains/kotlin/kotlin-stdlib/$KV/kotlin-stdlib-$KV.jar:\
$R/org/jetbrains/kotlin/kotlin-reflect/$KV/kotlin-reflect-$KV.jar:\
$R/org/openjfx/javafx-base/$FXV/javafx-base-$FXV-$FX_ARCH.jar:\
$R/org/openjfx/javafx-graphics/$FXV/javafx-graphics-$FXV-$FX_ARCH.jar:\
$R/org/openjfx/javafx-controls/$FXV/javafx-controls-$FXV-$FX_ARCH.jar:\
$R/org/openjfx/javafx-web/$FXV/javafx-web-$FXV-$FX_ARCH.jar:\
$R/org/openjfx/javafx-media/$FXV/javafx-media-$FXV-$FX_ARCH.jar:\
$R/org/openjfx/jdk-jsobject/$FXV/jdk-jsobject-$FXV-$FX_ARCH.jar:\
$R/com/fasterxml/jackson/core/jackson-annotations/$JA/jackson-annotations-$JA.jar:\
$R/tools/jackson/core/jackson-core/$JV/jackson-core-$JV.jar:\
$R/tools/jackson/core/jackson-databind/$JV/jackson-databind-$JV.jar:\
$R/com/github/mwiede/jsch/$SV/jsch-$SV.jar:\
$R/com/panopset/compat/$PV/compat-$PV.jar:\
$R/com/panopset/desk/$PV/desk-$PV.jar:\
$R/com/panopset/flywheel/$PV/flywheel-$PV.jar:\
$R/com/panopset/fxapp/$PV/fxapp-$PV.jar:\
$R/com/panopset/fsbengine/$PV/fsbengine-$PV.jar:\
$R/com/panopset/fsbdesk/$PV/fsbdesk-$PV.jar:\


rm -rf target

export c="jpackage \
  -n fas21 \
  -p ${MP}:${JAVA_HOME}/jmods \
  -m com.panopset.fsb.fsbdesk.games/com.panopset.fsb.fsbdesk.games.Blackjack \
  --java-options '--enable-native-access=javafx.graphics' \
  --vendor 'Panopset' \
  --copyright '1996-2026 Karl Dinwiddie' \
  --license-file LICENSE \
  --description 'Fas21 blackjack trainer.' \
  --add-launcher gi=launchers/gi.properties \
  --app-version $PV \
  --dest target/installer \
  $INSTALLER_XTR"
echo $c
eval $c

export c="jpackage \
  -n fas21 \
  -p ${MP}:${JAVA_HOME}/jmods \
  -m com.panopset.fsb.fsbdesk.games/com.panopset.fsb.fsbdesk.games.Blackjack \
  --java-options '--enable-native-access=javafx.graphics' \
  --vendor 'Panopset' \
  --copyright '1996-2026 Karl Dinwiddie' \
  --description 'Fas21 blackjack trainer.' \
  --add-launcher gi=launchers/gi.properties \
  --app-version $PV \
  --dest target/standalone \
  --type app-image"
eval $c

if [[ $OSTYPE == "darwin"* ]]; then
  echo "*** Creating json for MAC platform ***"
  target/standalone/fas21.app/Contents/MacOS/gi appmac
else
  RPM="$(which rpm)"
  echo $RPM
  if [[ $RPM == "/usr/bin/rpm" ]]
  then
    echo "*** Creating json for RPM platform ***"
    target/standalone/fas21/bin/gi applinuxrpm
  else
    echo "*** Creating json for DEB platform ***"
    target/standalone/fas21/bin/gi applinuxdeb
  fi
fi
