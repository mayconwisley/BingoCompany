using System.Net;
using BingoCompany.Api.Health;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Logging;

namespace BingoCompany.Tests;

public sealed class HealthEndpointsTests
{
	[Theory]
	[InlineData("/health/live", true)]
	[InlineData("/health/ready", true)]
	[InlineData("/health/ready/other", false)]
	[InlineData("/api/events", false)]
	public void Only_health_routes_bypass_https_redirection(string path, bool expected)
	{
		Assert.Equal(expected, BingoHealthEndpoints.IsHealthCheck(new PathString(path)));
	}

	[Theory]
	[InlineData("/health/live", false, HttpStatusCode.OK, "mcnwly.com.br")]
	[InlineData("/health/ready", true, HttpStatusCode.OK, "mcnwly.com.br")]
	[InlineData("/health/ready", false, HttpStatusCode.ServiceUnavailable, "mcnwly.com.br")]
	[InlineData("/healthz", false, HttpStatusCode.OK, "mcnwly.com.br")]
	[InlineData("/readyz", false, HttpStatusCode.ServiceUnavailable, "mcnwly.com.br")]
	[InlineData("/health/ready", true, HttpStatusCode.BadRequest, "127.0.0.1")]
	public async Task Health_endpoint_returns_expected_status_without_authentication(string path, bool databaseAvailable, HttpStatusCode expected, string host)
	{
		var builder = WebApplication.CreateBuilder();
		builder.Logging.ClearProviders();
		builder.Logging.AddJsonConsole();
		builder.Configuration["AllowedHosts"] = "mcnwly.com.br";
		builder.Services.AddHttpsRedirection(options => options.HttpsPort = 443);
		builder.WebHost.UseUrls("http://127.0.0.1:0");
		builder.Services.AddHealthChecks().AddCheck("postgres", () => databaseAvailable
			? HealthCheckResult.Healthy()
			: HealthCheckResult.Unhealthy("sensitive-database-details"), tags: ["ready"]);
		await using var app = builder.Build();
		app.UseWhen(context => !BingoHealthEndpoints.IsHealthCheck(context.Request.Path), branch => branch.UseHttpsRedirection());
		app.MapBingoHealthChecks();
		await app.StartAsync(CancellationToken.None);
		using var client = new HttpClient(new HttpClientHandler { UseProxy = false, AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.Single()) };

		client.DefaultRequestHeaders.Host = host;

		using var response = await client.GetAsync(path, CancellationToken.None);

		Assert.Equal(expected, response.StatusCode);
		Assert.DoesNotContain("sensitive-database-details", await response.Content.ReadAsStringAsync(CancellationToken.None));
		await app.StopAsync(CancellationToken.None);
	}
}
