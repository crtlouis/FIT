Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
Name "FIT"
OutFile "..\dist\FIT-Setup-2.2.0-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\FIT"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "2.2.0.0"
VIAddVersionKey "ProductName" "FIT"
VIAddVersionKey "FileDescription" "FIT Setup"
VIAddVersionKey "FileVersion" "2.2.0"
VIAddVersionKey "LegalCopyright" "FIT contributors"
!define MUI_ICON "..\src\FIT.ico"
!define MUI_UNICON "..\src\FIT.ico"
!define MUI_ABORTWARNING
!define MUI_LANGDLL_ALLLANGUAGES
!define MUI_LANGDLL_REGISTRY_ROOT "HKCU"
!define MUI_LANGDLL_REGISTRY_KEY "Software\FITLauncher"
!define MUI_LANGDLL_REGISTRY_VALUENAME "Language"
!define MUI_LANGDLL_ALWAYSSHOW
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\FIT.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "French"
LangString DesktopLink 1033 "Desktop shortcut"
LangString DesktopLink 1036 "Raccourci sur le bureau"
LangString CloseFIT 1033 "Close FIT before continuing."
LangString CloseFIT 1036 "Ferme FIT avant de continuer."
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\FITLauncher"
Function .onInit
 !insertmacro MUI_LANGDLL_DISPLAY
 ${IfNot} ${RunningX64}
  MessageBox MB_OK "Windows x64 required / Windows 64 bits requis"
  Abort
 ${EndIf}
FunctionEnd
Function un.onInit
 !insertmacro MUI_UNGETLANGUAGE
FunctionEnd
Section "FIT 2.2.0"
 SectionIn RO
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File "..\dist\FIT.exe"
 File "..\vendor\*.dll"
 File "..\vendor\*.txt"
 File "..\README.md"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\FIT.lnk" "$INSTDIR\FIT.exe"
 WriteRegStr HKCU "${UNKEY}" "DisplayName" "FIT"
 WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "2.2.0"
 WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\FIT.exe"
 WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
 WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd
Section "$(DesktopLink)"
 CreateShortcut "$DESKTOP\FIT.lnk" "$INSTDIR\FIT.exe"
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 Delete "$INSTDIR\FIT.exe"
 IfFileExists "$INSTDIR\FIT.exe" 0 +3
 MessageBox MB_OK "$(CloseFIT)"
 Abort
 Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
 Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$INSTDIR\LICENSE.txt"
 Delete "$INSTDIR\NOTICE.txt"
 Delete "$INSTDIR\README.md"
 Delete "$SMPROGRAMS\FIT.lnk"
 Delete "$DESKTOP\FIT.lnk"
 ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "FIT"
 StrCmp $0 '"$INSTDIR\FIT.exe"' 0 +2
 DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "FIT"
 DeleteRegKey HKCU "${UNKEY}"
 DeleteRegKey HKCU "Software\FITLauncher"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd
