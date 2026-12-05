; Reopen the app after an in-app update (electron-updater runs the installer with /S --force-run).
; electron-builder's own relaunch uses ExecShellAsUser, which does nothing on some PCs.
; If both work, main.js's single-instance lock closes the second copy.
!macro customInstall
  ${if} ${Silent}
  ${andIf} ${isForceRun}
    Exec '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --updated'
  ${endIf}
!macroend
