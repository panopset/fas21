#!/bin/bash
mvn -f projects/shoring/fas21 clean install
rm -rf dist
npm run build
