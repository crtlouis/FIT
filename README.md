# FIT · PC game launcher

**[Download FIT for Windows x64](https://github.com/crtlouis/FIT/releases/latest)** · [Français](#français) · [Build from source](#build-from-source)

FIT brings PC games into one local library. Browse installed games, track playtime, organize collections, and find new games on Steam. Choose English or French. No FIT account is required.

### Quick start

1. Download **FIT-Setup-2.2.0-x64.exe** from [Releases](https://github.com/crtlouis/FIT/releases/latest). Close any running FIT window before installing.
2. Select your language and optionally add a desktop shortcut. FIT installs for the current Windows user.
3. Choose **Find my games**. The first screen also offers an offline start. Change languages at any time using **EN / FR** in the header.
4. Use **Add game** for custom folders, executables, shortcuts and installed Store apps. Only launch files you trust.
5. Under **Statistics**, choose **Import from this PC** to read local Steam playtime. Daily charts cover sessions measured by FIT.

Windows 10/11 x64 with .NET Framework 4.8 and [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) is required. The installer is unsigned and Windows may show a security warning. Compare the output below with SHA256SUMS.txt from the release.

```powershell
Get-FileHash .\FIT-Setup-2.2.0-x64.exe -Algorithm SHA256
```

### How it works

- FIT checks Steam libraries, Epic manifests, common Riot and Minecraft paths, GOG registry entries and standard game folders across fixed drives. It also checks common EA and Ubisoft folders. Detection depends on the installation layout. FIT does not search every file on your PC.
- The Store links to Steam. Bookmarks stay in FIT. Public catalog data can change or become unavailable. Game updates and sign-in stay with the official clients.
- Choose **Appearance** for themes and artwork. Click your profile for backup, Windows startup and optional Discord activity. Use **F11** for full screen and **Ctrl + K** for search.
- Playtime depends on accessible game processes. Some launchers and protected games cannot be measured reliably. Refreshing a Steam import keeps the higher known total for each title to reduce double counting.

### Privacy and removal

FIT reads local game metadata and checks running process names and executable paths to identify play sessions. Your history, settings and custom media stay under `%LOCALAPPDATA%\OrbitGames` for compatibility with earlier versions. The installer uses `%LOCALAPPDATA%\Programs\FIT`.

Online features contact Steam and its image servers for the catalog, reviews, screenshots and game data using app IDs, language and region. No FIT server receives your library. Discord sharing is optional and disabled by default. Offline mode applies to FIT, not to separate game clients. Only restore trusted backups. Backups can contain local paths and personal notes.

Uninstall from **Windows Settings → Apps**. Games and local preferences remain. Keep your backups private. Do not attach configuration folders or credentials to public issues.

## Français

**[Télécharger FIT pour Windows](https://github.com/crtlouis/FIT/releases/latest)**

1. Fermez FIT puis téléchargez **FIT-Setup-2.2.0-x64.exe**. Les archives « Source code » sont destinées au développement.
2. Choisissez la langue et, si vous le souhaitez, le raccourci sur le Bureau. L’installation concerne le compte Windows courant.
3. Cliquez sur **Détecter mes jeux**. Le mode hors ligne est disponible dès le premier démarrage. Le bouton **FR / EN** permet de changer de langue.
4. Pour les installations atypiques, utilisez **Ajouter un jeu**, puis sélectionnez un dossier, un fichier fiable ou une application du Microsoft Store.
5. Dans **Statistiques**, choisissez **Importer depuis ce PC** pour récupérer les heures enregistrées dans le profil Steam local.

FIT vérifie les bibliothèques Steam, les manifestes Epic, le registre GOG et les dossiers courants des disques locaux. Certains jeux demandent un ajout manuel. La détection des sessions dépend de la visibilité des processus. Les clients officiels restent nécessaires pour certains lancements et les mises à jour.

L’installateur Windows 10/11 x64 est non signé. Windows peut afficher un avertissement. Vérifiez le SHA-256 avec la commande ci-dessus. .NET Framework 4.8 et [Microsoft WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) sont requis.

Les réglages et l’historique sont locaux. FIT consulte les chemins des processus pour mesurer les sessions. En ligne, les données publiques et les images viennent de Steam, auquel FIT transmet des identifiants de jeux, la langue et la région. Le partage Discord est désactivé par défaut. La désinstallation via **Paramètres → Applications** conserve les jeux et le dossier de données `%LOCALAPPDATA%\OrbitGames`. Les sauvegardes peuvent contenir des chemins et des notes privées.

## Build from source

Use Windows x64 with the .NET Framework 4.x C# compiler, PowerShell and NSIS 3 with Modern UI 2. No GitHub key or Steam API key is needed.

```powershell
.\build.ps1 -AppOnly
.\build.ps1 -MakeNSIS "C:\Program Files (x86)\NSIS\makensis.exe"
```

Output is written to `dist`. The app uses C# WinForms and WebView2. Web assets are embedded in the executable. The installer definition lives in `installer/FIT.nsi`. Microsoft WebView2 SDK 1.0.2903.40 runtime libraries and their notices are in [vendor](vendor). The third-party notices apply to those components only.

FIT is independent of Valve, Epic Games, Riot Games, GOG and Microsoft. No games, game artwork, account profiles or save files are distributed in this repository.
