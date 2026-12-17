; Instalador de Centro de Control IT - Millenium Innova
; Generado para distribuir la app de escritorio (Windows + WebView2).

#define AppName "Centro de Control IT"
#define AppVersion "1.3.1"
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
; Herramienta para reparar/diagnosticar la conexión en red.
Source: "reparar-red.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "Reparar conexion de red.bat"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"
Name: "{autoprograms}\Reparar conexion de red ({#AppName})"; Filename: "{app}\Reparar conexion de red.bat"; WorkingDir: "{app}"; IconFilename: "{app}\{#AppExeName}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(AppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent

[InstallDelete]
; Limpia restos de builds antiguas al actualizar
Type: filesandordirs; Name: "{app}\_internal"

[UninstallRun]
; Quita la regla de firewall del modo servidor (no falla si no existe).
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#AppName}"""; Flags: runhidden; RunOnceId: "BorrarReglaFirewall"
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#AppName} (programa)"""; Flags: runhidden; RunOnceId: "BorrarReglaPrograma"
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#AppName} (busqueda)"""; Flags: runhidden; RunOnceId: "BorrarReglaBusqueda"

[Code]
const
  PUERTO_RED = '8765';

var
  ModoPage: TInputOptionWizardPage;
  ServidorPage: TInputQueryWizardPage;

function ModoElegido(): String;
begin
  case ModoPage.SelectedValueIndex of
    1: Result := 'servidor';
    2: Result := 'cliente';
  else
    Result := 'local';
  end;
end;

procedure InitializeWizard();
var
  Previo: String;
begin
  ModoPage := CreateInputOptionPage(wpSelectDir,
    'Uso en red', '¿Cómo se va a usar este ordenador?',
    'Para que varios ordenadores compartan los mismos datos, instala uno como SERVIDOR ' +
    '(debe estar encendido y con la aplicación abierta) y el resto como CLIENTES.',
    True, False);
  ModoPage.Add('Independiente: datos solo en este ordenador');
  ModoPage.Add('Servidor: este ordenador guarda los datos compartidos');
  ModoPage.Add('Cliente: conectarse al ordenador servidor');

  ServidorPage := CreateInputQueryPage(ModoPage.ID,
    'Servidor', 'Búsqueda automática del servidor',
    'No hace falta saber la IP: al abrirse, la aplicación busca sola el ordenador servidor ' +
    'en la red de la oficina.' + #13#10#13#10 +
    'Opcional: si la búsqueda automática no lo encuentra, escribe aquí el NOMBRE del ' +
    'ordenador servidor (aparece en el título de su ventana: "SERVIDOR nombre").');
  ServidorPage.Add('Nombre del servidor (opcional, dejar vacío = automático):', False);

  // Al actualizar, recuerda lo elegido en la instalación anterior.
  Previo := GetPreviousData('Modo', 'local');
  if Previo = 'servidor' then ModoPage.SelectedValueIndex := 1
  else if Previo = 'cliente' then ModoPage.SelectedValueIndex := 2
  else ModoPage.SelectedValueIndex := 0;
  ServidorPage.Values[0] := GetPreviousData('Servidor', '');
end;

procedure RegisterPreviousData(PreviousDataKey: Integer);
begin
  SetPreviousData(PreviousDataKey, 'Modo', ModoElegido());
  SetPreviousData(PreviousDataKey, 'Servidor', Trim(ServidorPage.Values[0]));
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := (PageID = ServidorPage.ID) and (ModoElegido() <> 'cliente');
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  Dir, Json: String;
  Codigo: Integer;
begin
  if CurStep <> ssPostInstall then Exit;

  Dir := ExpandConstant('{commonappdata}\CentroControlIT');
  ForceDirectories(Dir);
  Json := '{"modo": "' + ModoElegido() + '", "servidor": "' + Trim(ServidorPage.Values[0]) +
          '", "puerto": ' + PUERTO_RED + '}';
  SaveStringToFile(Dir + '\config.json', Json, False);

  // Firewall: siempre se quita la regla antigua; en el servidor se ejecuta
  // reparar-red.ps1, que además elimina los BLOQUEOS que Windows crea para el
  // programa (tienen prioridad sobre cualquier regla de permitir).
  Exec(ExpandConstant('{sys}\netsh.exe'),
    'advfirewall firewall delete rule name="{#AppName}"', '', SW_HIDE, ewWaitUntilTerminated, Codigo);
  if ModoElegido() = 'servidor' then
    Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
      '-NoProfile -ExecutionPolicy Bypass -File "' + ExpandConstant('{app}\reparar-red.ps1') + '" -Silencioso',
      '', SW_HIDE, ewWaitUntilTerminated, Codigo);
end;
