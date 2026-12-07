using Microsoft.AspNetCore.Diagnostics.HealthChecks;

namespace BingoCompany.Api.Health;

public static class BingoHealthEndpoints
{
	private static readonly string[] LivePaths = ["/health/live", "/healthz"];
	private static readonly string[] ReadyPaths = ["/health/ready", "/readyz"];

	public static bool IsHealthCheck(PathString path) =>
		LivePaths.Concat(ReadyPaths).Any(candidate => path.Equals(new PathString(candidate)));

	public static void MapBingoHealthChecks(this IEndpointRouteBuilder endpoints)
	{
		foreach (var path in LivePaths)
		{
			endpoints.MapHealthChecks(path, new HealthCheckOptions { Predicate = _ => false }).AllowAnonymous();
		}

		foreach (var path in ReadyPaths)
		{
			endpoints.MapHealthChecks(path, new HealthCheckOptions
			{
				Predicate = check => check.Tags.Contains("ready")
			}).AllowAnonymous();
		}
	}
}
