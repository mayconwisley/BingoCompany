using BingoCompany.Api.Security;
using BingoCompany.Application;
using BingoCompany.Infrastructure;
using BingoCompany.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.IdentityModel.Tokens;
using System.Net;
using System.Threading.RateLimiting;
using System.Text;
using System.Text.Json.Serialization;
using System.Diagnostics;
using BingoCompany.Api.Health;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddJsonConsole();
builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();
builder.Services.AddHttpsRedirection(options => options.HttpsPort = 443);
builder.Services.AddHealthChecks().AddCheck<PostgresReadinessHealthCheck>("postgres", tags: ["ready"]);
builder.Services.AddScoped<CompanyEventOwnerFilter>();
var authenticationConfiguration = builder.Configuration.GetSection(AuthenticationConfiguration.SectionName).Get<AuthenticationConfiguration>() ?? new AuthenticationConfiguration();
var corsConfiguration = builder.Configuration.GetSection(CorsConfiguration.SectionName).Get<CorsConfiguration>() ?? new CorsConfiguration();
var allowedOrigins = corsConfiguration.AllowedOrigins.Where(origin => Uri.TryCreate(origin, UriKind.Absolute, out _)).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();

if (allowedOrigins.Length == 0)
{
	throw new InvalidOperationException("Configure ao menos uma origem permitida em Cors:AllowedOrigins.");
}

if (authenticationConfiguration.TokenLifetimeMinutes is < 5 or > 720)
{
	throw new InvalidOperationException("Authentication:TokenLifetimeMinutes deve estar entre 5 e 720.");
}

if (!builder.Environment.IsDevelopment() && allowedOrigins.All(origin => new Uri(origin).IsLoopback))
{
	throw new InvalidOperationException("Configure origens HTTPS de produção em Cors:AllowedOrigins.");
}

if (!builder.Environment.IsDevelopment() && !authenticationConfiguration.CookieName.StartsWith("__Secure-", StringComparison.Ordinal))
{
	throw new InvalidOperationException("Authentication:CookieName deve usar o prefixo __Secure- em produção.");
}

var jwtKeyProvider = new JwtKeyProvider(builder.Configuration, builder.Environment);
var jwtKey = jwtKeyProvider.GetKey();
builder.Services.AddSingleton(authenticationConfiguration);
builder.Services.AddSingleton(jwtKeyProvider);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
	options.TokenValidationParameters = new TokenValidationParameters
	{
		ValidateIssuer = true,
		ValidIssuer = authenticationConfiguration.Issuer,
		ValidateAudience = true,
		ValidAudience = authenticationConfiguration.Audience,
		ValidateLifetime = true,
		ClockSkew = TimeSpan.FromMinutes(1),
		ValidateIssuerSigningKey = true,
		IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
	};
	options.Events = new JwtBearerEvents
	{
		OnMessageReceived = context =>
		{
			if (string.IsNullOrWhiteSpace(context.Token))
			{
				context.Token = context.Request.Cookies[authenticationConfiguration.CookieName];
			}

			return Task.CompletedTask;
		}
	};
});
builder.Services.AddAuthorization(options => options.AddPolicy("company-user", policy => policy.RequireClaim("company_id")));
builder.Services.AddBingoApplication();
builder.Services.AddBingoInfrastructure(builder.Configuration);
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddRateLimiter(options =>
{
	options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
	options.AddPolicy("auth", context => RateLimitPartition.GetFixedWindowLimiter(
		context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
		_ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
	options.AddPolicy("public-join", context => RateLimitPartition.GetFixedWindowLimiter(
		context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
		_ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
});
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
	options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
	options.KnownIPNetworks.Clear();
	options.KnownProxies.Clear();
	options.ForwardLimit = 1;
	options.KnownProxies.Add(IPAddress.Loopback);
	options.KnownProxies.Add(IPAddress.IPv6Loopback);
});

var app = builder.Build();
const double SlowRequestThresholdMilliseconds = 500;
using (var scope = app.Services.CreateScope())
{
	var db = scope.ServiceProvider.GetRequiredService<BingoDbContext>();
	await db.Database.MigrateAsync(app.Lifetime.ApplicationStopping);
}
if (app.Environment.IsDevelopment())
{
	app.UseSwagger();
	app.UseSwaggerUI();
}
app.UseExceptionHandler();
app.UseForwardedHeaders();
app.UseCors();
app.Use(async (context, next) =>
{
	var startedAt = Stopwatch.GetTimestamp();
	using var scope = app.Logger.BeginScope(new Dictionary<string, object?>
	{
		["TraceId"] = context.TraceIdentifier,
		["RequestPath"] = context.Request.Path.Value
	});

	await next();
	var elapsedMilliseconds = Stopwatch.GetElapsedTime(startedAt).TotalMilliseconds;
	if (elapsedMilliseconds >= SlowRequestThresholdMilliseconds)
	{
		app.Logger.LogWarning(
			"HTTP {Method} {Path} respondeu {StatusCode} em {ElapsedMilliseconds} ms.",
			context.Request.Method,
			context.Request.Path,
			context.Response.StatusCode,
			elapsedMilliseconds);
	}
	else if (app.Logger.IsEnabled(LogLevel.Debug))
	{
		app.Logger.LogDebug(
			"HTTP {Method} {Path} respondeu {StatusCode} em {ElapsedMilliseconds} ms.",
			context.Request.Method,
			context.Request.Path,
			context.Response.StatusCode,
			elapsedMilliseconds);
	}
});
if (!app.Environment.IsDevelopment())
{
	app.UseWhen(context => !BingoHealthEndpoints.IsHealthCheck(context.Request.Path), branch =>
	{
		branch.UseHttpsRedirection();
	});
}
app.UseAuthentication();
app.Use(async (context, next) =>
{
	if (HttpMethods.IsPost(context.Request.Method) || HttpMethods.IsPut(context.Request.Method) || HttpMethods.IsPatch(context.Request.Method) || HttpMethods.IsDelete(context.Request.Method))
	{
		var hasAuthenticationCookie = context.Request.Cookies.ContainsKey(authenticationConfiguration.CookieName);
		if (hasAuthenticationCookie && context.Request.Path.StartsWithSegments("/api"))
		{
			var origin = context.Request.Headers.Origin.ToString();
			if (!allowedOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase))
			{
				context.Response.StatusCode = StatusCodes.Status403Forbidden;
				return;
			}
		}
	}

	await next();
});
app.UseAuthorization();
app.UseRateLimiter();
app.MapBingoHealthChecks();
app.MapControllers();
app.MapHub<BingoCompany.Api.Hubs.BingoHub>("/hubs/bingo");
app.MapHub<BingoCompany.Infrastructure.NumberRaffles.NumberRaffleHub>("/hubs/number-raffles");
app.Run();
public partial class Program;
