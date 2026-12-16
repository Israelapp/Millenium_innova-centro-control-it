# Centro de Control IT - Reparar / diagnosticar la conexión en red.
#
# - En el SERVIDOR: quita los bloqueos que Windows crea para CentroControlIT.exe
#   (al pulsar "Cancelar" en el aviso del firewall) y abre el puerto 8765 solo
#   para equipos de la red local, en cualquier tipo de red.
# - En un CLIENTE: comprueba si llega al servidor y explica qué falla.
#
# Uso: doble clic en "Reparar conexion de red.bat" (pide permisos de administrador).
# El instalador lo ejecuta con -Silencioso en el modo servidor.

param([switch]$Silencioso)

$ErrorActionPreference = 'Continue'
$Regla = 'Centro de Control IT'
$ReglaPrograma = 'Centro de Control IT (programa)'
$ReglaBusqueda = 'Centro de Control IT (busqueda)'
$Puerto = 8765
$PuertoBusqueda = 8766
$Config = Join-Path $env:ProgramData 'CentroControlIT\config.json'
$Exe = Join-Path $PSScriptRoot 'CentroControlIT.exe'

function Escribir($texto, $color = 'Gray') { if (-not $Silencioso) { Write-Host $texto -ForegroundColor $color } }
function Ok($t)    { Escribir "  [OK]    $t" 'Green' }
function Aviso($t) { Escribir "  [AVISO] $t" 'Yellow' }
function Fallo($t) { Escribir "  [FALLO] $t" 'Red' }

$modo = 'local'; $servidor = ''
if (Test-Path $Config) {
    try {
        $cfg = Get-Content $Config -Raw | ConvertFrom-Json
        if ($cfg.modo) { $modo = $cfg.modo }
        if ($cfg.servidor) { $servidor = $cfg.servidor }
        if ($cfg.puerto) { $Puerto = [int]$cfg.puerto }
    } catch { Aviso "No se pudo leer $Config" }
}

Escribir ''
Escribir '=== Centro de Control IT - Conexión en red ===' 'Cyan'
Escribir "Modo de este equipo: $modo"
Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } |
    ForEach-Object { Escribir "IP de este equipo:   $($_.IPAddress)  ($($_.InterfaceAlias))" }
Escribir ''

if ($modo -eq 'cliente') {
    if (-not $servidor) {
        # Búsqueda automática (la misma que hace la aplicación al abrirse).
        Escribir 'Buscando el servidor en la red...' 'Cyan'
        try {
            $udp = New-Object System.Net.Sockets.UdpClient
            $udp.EnableBroadcast = $true
            $udp.Client.ReceiveTimeout = 2500
            $msg = [Text.Encoding]::ASCII.GetBytes('MILLENIUM_INNOVA_BUSCAR_SERVIDOR_V1')
            [void]$udp.Send($msg, $msg.Length, '255.255.255.255', $PuertoBusqueda)
            $origen = New-Object System.Net.IPEndPoint([Net.IPAddress]::Any, 0)
            $resp = [Text.Encoding]::ASCII.GetString($udp.Receive([ref]$origen)).Split(' ')
            $servidor = $origen.Address.ToString()
            Ok "Servidor encontrado: $($resp[2]) ($servidor)"
        } catch {
            Fallo 'Ningún servidor ha respondido a la búsqueda automática.'
            Escribir '   -> Comprueba que el servidor está encendido con la aplicación abierta y que'
            Escribir '      en él se ha ejecutado "Reparar conexion de red".'
            $servidor = $null
        } finally { if ($udp) { $udp.Close() } }
    }
}
if ($modo -eq 'cliente' -and $servidor) {
    Escribir "Probando conexión con el servidor $servidor`:$Puerto ..." 'Cyan'
    $r = Test-NetConnection -ComputerName $servidor -Port $Puerto -WarningAction SilentlyContinue
    if ($r.TcpTestSucceeded) {
        Ok 'El servidor responde. La aplicación debería abrir sin problemas.'
    } elseif ($r.PingSucceeded) {
        Fallo 'El servidor existe en la red pero NO deja entrar por el puerto.'
        Escribir '   -> En el ORDENADOR SERVIDOR: abre Centro de Control IT y ejecuta allí'
        Escribir '      "Reparar conexion de red" (menú Inicio) como administrador.'
    } else {
        Fallo "No se encuentra el servidor $servidor."
        Escribir '   -> Comprueba que el servidor está encendido, que su IP sigue siendo esa'
        Escribir '      (ipconfig en el servidor) y que ambos están en la misma red.'
        Escribir '   -> Si la IP ha cambiado, vuelve a ejecutar el instalador en este equipo.'
    }
}
elseif ($modo -eq 'servidor') {
    Escribir 'Reparando el firewall de Windows...' 'Cyan'

    # 1) Bloqueos creados por Windows para el programa: tienen prioridad sobre
    #    cualquier regla de "permitir", por eso abrir el puerto no bastaba.
    $bloqueos = Get-NetFirewallApplicationFilter -ErrorAction SilentlyContinue |
        Where-Object { $_.Program -like '*CentroControlIT.exe' } |
        Get-NetFirewallRule -ErrorAction SilentlyContinue |
        Where-Object { $_.Action -eq 'Block' }
    if ($bloqueos) {
        $bloqueos | Remove-NetFirewallRule
        Ok "Eliminadas $(@($bloqueos).Count) reglas que BLOQUEABAN CentroControlIT.exe"
    } else {
        Ok 'No hay reglas que bloqueen el programa'
    }

    # 2) Reglas propias: puerto y programa, cualquier perfil, solo red local.
    Remove-NetFirewallRule -DisplayName $Regla -ErrorAction SilentlyContinue
    Remove-NetFirewallRule -DisplayName $ReglaPrograma -ErrorAction SilentlyContinue
    Remove-NetFirewallRule -DisplayName $ReglaBusqueda -ErrorAction SilentlyContinue
    New-NetFirewallRule -DisplayName $Regla -Direction Inbound -Action Allow -Protocol TCP `
        -LocalPort $Puerto -Profile Any -RemoteAddress LocalSubnet | Out-Null
    Ok "Puerto $Puerto abierto para la red local"
    New-NetFirewallRule -DisplayName $ReglaBusqueda -Direction Inbound -Action Allow -Protocol UDP `
        -LocalPort $PuertoBusqueda -Profile Any -RemoteAddress LocalSubnet | Out-Null
    Ok "Búsqueda automática (UDP $PuertoBusqueda) permitida para la red local"
    if (Test-Path $Exe) {
        New-NetFirewallRule -DisplayName $ReglaPrograma -Direction Inbound -Action Allow `
            -Program $Exe -Profile Any -RemoteAddress LocalSubnet | Out-Null
        Ok 'Programa CentroControlIT.exe permitido para la red local'
    }

    # 3) Diagnóstico de cosas que una regla no puede arreglar.
    Get-NetFirewallProfile | Where-Object { $_.Enabled -and $_.AllowInboundRules -eq 'False' } | ForEach-Object {
        Fallo "El perfil '$($_.Name)' tiene activado 'Bloquear todas las conexiones entrantes'."
        Escribir '   -> Desactívalo en Seguridad de Windows > Firewall y protección de red.'
    }
    $escucha = Get-NetTCPConnection -LocalPort $Puerto -State Listen -ErrorAction SilentlyContinue
    if ($escucha) { Ok "La aplicación está escuchando en el puerto $Puerto" }
    else { Aviso "La aplicación no está abierta ahora. Ábrela para que los clientes puedan conectarse." }

    $otros = Get-CimInstance -Namespace root/SecurityCenter2 -ClassName FirewallProduct -ErrorAction SilentlyContinue
    if ($otros) {
        Aviso "Hay otro firewall/antivirus instalado: $(($otros.displayName) -join ', ')."
        Escribir '   -> Si los clientes siguen sin conectar, añade CentroControlIT.exe o el'
        Escribir "      puerto $Puerto como permitido también en ese programa."
    }
}
elseif ($modo -ne 'cliente') {
    Aviso 'Este equipo está en modo independiente (sin red). Vuelve a ejecutar el instalador'
    Escribir '   y elige Servidor o Cliente.'
}

Escribir ''
if (-not $Silencioso) { Read-Host 'Pulsa Enter para cerrar' | Out-Null }
