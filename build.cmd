@echo off
call readProps.cmd ..\panopset\deploy.properties
call readProps.cmd deploy.properties
echo ERRORLEVEL is %ERRORLEVEL% at start of build.cmd.
if [%ERRORLEVEL%] neq [0] exit /b %ERRORLEVEL%
call checkenv.cmd
if [%ERRORLEVEL%] neq [0] exit /b %ERRORLEVEL%
echo *******************************************************************
echo *** Building %PAN%                                              ***
echo *******************************************************************
call mvn -f projects/shoring/%PAN%/ install
rmdir /s /q dist
npm run build
