; Instalador de Centro de Control IT - Millenium Innova
; Generado para distribuir la app de escritorio (Windows + WebView2).

#define AppName "Centro de Control IT"
#define AppVersion "1.0.0"
#define AppPublisher "Millenium Innova"
#define AppExeName "CentroControlIT.exe"

[Setup]
AppId={{D7B8A5C2-2E6D-4D5C-9F2A-8B1C3D4E5F60}}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
OutputDir=output
OutputBaseFilename=CentroControlIT-Setup
SetupIconFile=icon.ico
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
UninstallDisplayName={#AppName}
CloseApplications=yes

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "..\backend\dist\CentroControlIT\{#AppExeName}"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\backend\dist\CentroControlIT\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(AppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent

[InstallDelete]
; Limpia restos de builds antiguas al actualizar
Type: filesandordirs; Name: "{app}\_internal"
