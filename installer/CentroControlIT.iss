; Instalador de Centro de Control IT - Millenium Innova
; Generado para distribuir la app de escritorio (Windows + WebView2).

#define AppName "Centro de Control IT"
#define AppVersion "1.1.0"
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

[UninstallRun]
; Quita la regla de firewall del modo servidor (no falla si no existe).
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#AppName}"""; Flags: runhidden; RunOnceId: "BorrarReglaFirewall"

[Code]
const
  PUERTO_RED = '8765';
  // IP fija del ordenador servidor de la oficina (se propone por defecto a los clientes).
  SERVIDOR_OFICINA = '192.168.1.25';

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
    'Servidor', '¿Dónde está el ordenador servidor?',
    'Escribe la IP (en la oficina: ' + SERVIDOR_OFICINA + ') o el nombre del ordenador servidor. ' +
    'Puedes verla en el servidor con el comando "ipconfig" (Dirección IPv4).');
  ServidorPage.Add('IP o nombre del servidor:', False);

  // Al actualizar, recuerda lo elegido en la instalación anterior.
  Previo := GetPreviousData('Modo', 'local');
  if Previo = 'servidor' then ModoPage.SelectedValueIndex := 1
  else if Previo = 'cliente' then ModoPage.SelectedValueIndex := 2
  else ModoPage.SelectedValueIndex := 0;
  ServidorPage.Values[0] := GetPreviousData('Servidor', SERVIDOR_OFICINA);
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

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if (CurPageID = ServidorPage.ID) and (Trim(ServidorPage.Values[0]) = '') then
  begin
    MsgBox('Indica la IP o el nombre del ordenador servidor.', mbError, MB_OK);
    Result := False;
  end;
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

  // Regla de firewall solo en el servidor. Vale para cualquier tipo de red
  // (Windows a menudo marca la de la oficina como "Pública"), pero solo admite
  // equipos de la misma red local (remoteip=localsubnet), nunca de internet.
  Exec(ExpandConstant('{sys}\netsh.exe'),
    'advfirewall firewall delete rule name="{#AppName}"', '', SW_HIDE, ewWaitUntilTerminated, Codigo);
  if ModoElegido() = 'servidor' then
    Exec(ExpandConstant('{sys}\netsh.exe'),
      'advfirewall firewall add rule name="{#AppName}" dir=in action=allow protocol=TCP localport=' +
      PUERTO_RED + ' profile=any remoteip=localsubnet', '', SW_HIDE, ewWaitUntilTerminated, Codigo);
end;
