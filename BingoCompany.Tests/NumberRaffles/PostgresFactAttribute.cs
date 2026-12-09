namespace BingoCompany.Tests.NumberRaffles;

[AttributeUsage(AttributeTargets.Method)]
public sealed class PostgresFactAttribute : FactAttribute
{
	public PostgresFactAttribute()
	{
		if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("BINGO_TEST_POSTGRES")))
			Skip = "Execute o script Test-NumberRafflesPostgres.ps1 para usar uma instância PostgreSQL isolada.";
	}
}
