param(
	[string]$PostgresBin = 'C:\Programas\PostgreSQL\18\bin',
	[string]$Configuration = 'Debug'
)

$ErrorActionPreference = 'Stop'
$workspacePath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$runPath = Join-Path $workspacePath ('.build-raffle-postgres/' + [Guid]::NewGuid().ToString('N'))
$dataPath = Join-Path $runPath 'data'
$logPath = Join-Path $runPath 'postgres.log'
$passwordPath = Join-Path $runPath 'password.tmp'
$previousPassword = $env:PGPASSWORD
$previousConnection = $env:BINGO_TEST_POSTGRES
$startAttempted = $false

foreach ($executable in @('initdb.exe', 'pg_ctl.exe', 'createdb.exe')) {
	if (-not (Test-Path -LiteralPath (Join-Path $PostgresBin $executable))) {
		throw "Executável $executable não encontrado. Informe -PostgresBin com a pasta bin do PostgreSQL."
	}
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = $listener.LocalEndpoint.Port
$listener.Stop()
New-Item -ItemType Directory -Path $runPath -Force | Out-Null
$password = [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
[System.IO.File]::WriteAllText($passwordPath, $password, [System.Text.UTF8Encoding]::new($false))

try {
	& (Join-Path $PostgresBin 'initdb.exe') -D $dataPath -U raffle_test -A scram-sha-256 --encoding=UTF8 --locale=C --pwfile=$passwordPath
	if ($LASTEXITCODE -ne 0) { throw 'Não foi possível inicializar a instância PostgreSQL de testes.' }
	Remove-Item -LiteralPath $passwordPath
	$startAttempted = $true
	$startArguments = @('-D', "`"$dataPath`"", '-l', "`"$logPath`"", '-o', "`"-h 127.0.0.1 -p $port`"", '-w', '-t', '30', 'start')
	$process = Start-Process -FilePath (Join-Path $PostgresBin 'pg_ctl.exe') -ArgumentList $startArguments -WindowStyle Hidden -PassThru
	$process.WaitForExit()
	if ($process.ExitCode -ne 0) { throw "Não foi possível iniciar o PostgreSQL de testes. Consulte $logPath." }
	$env:PGPASSWORD = $password
	& (Join-Path $PostgresBin 'createdb.exe') -h 127.0.0.1 -p $port -U raffle_test bingo_raffle_tests
	if ($LASTEXITCODE -ne 0) { throw 'Não foi possível criar o banco isolado de testes.' }
	$env:BINGO_TEST_POSTGRES = "Host=127.0.0.1;Port=$port;Database=bingo_raffle_tests;Username=raffle_test;Password=$password;Timeout=10;Command Timeout=30"
	dotnet test (Join-Path $workspacePath 'BingoCompany.Tests/BingoCompany.Tests.csproj') --no-restore --configuration $Configuration -v minimal --filter 'Category=PostgreSQL'
	if ($LASTEXITCODE -ne 0) { throw 'Os testes de integração PostgreSQL falharam.' }
}
finally {
	if ($startAttempted) {
		$statusArguments = @('-D', "`"$dataPath`"", 'status')
		$process = Start-Process -FilePath (Join-Path $PostgresBin 'pg_ctl.exe') -ArgumentList $statusArguments -WindowStyle Hidden -PassThru
		$process.WaitForExit()
		if ($process.ExitCode -eq 0) {
			$stopArguments = @('-D', "`"$dataPath`"", '-m', 'fast', '-w', '-t', '30', 'stop')
			$process = Start-Process -FilePath (Join-Path $PostgresBin 'pg_ctl.exe') -ArgumentList $stopArguments -WindowStyle Hidden -PassThru
			$process.WaitForExit()
			if ($process.ExitCode -ne 0) { Write-Warning "Verifique o encerramento da instância de testes em $dataPath." }
		}
	}
	$env:PGPASSWORD = $previousPassword
	$env:BINGO_TEST_POSTGRES = $previousConnection
	if (Test-Path -LiteralPath $passwordPath) { Remove-Item -LiteralPath $passwordPath }
	Write-Host "Artefatos da instância isolada preservados em: $runPath"
}
