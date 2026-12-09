using System.Security.Claims;
using BingoCompany.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace BingoCompany.Api.Controllers;

[ApiController, Route("api/number-raffles")]
public sealed class PublicNumberRafflesController(INumberRaffleService service) : ControllerBase
{
	[HttpGet("{code}")]
	public async Task<IActionResult> Get(string code, CancellationToken cancellationToken)
	{
		var result = await service.Get(code, cancellationToken);
		return result is null ? NotFound() : Ok(result);
	}
	[HttpGet("{code}/audit")]
	public async Task<IActionResult> Audit(string code, [FromQuery] int page = 1, CancellationToken cancellationToken = default) =>
	 Ok(await service.Audit(code, page, cancellationToken));
	[HttpGet("mine"), Authorize]
	public async Task<IActionResult> Mine([FromQuery] int page = 1, CancellationToken cancellationToken = default)
	{
		if (!Guid.TryParse(User.FindFirstValue("participant_account_id"), out var accountId)) return Forbid();
		return Ok(await service.Mine(accountId, page, cancellationToken));
	}
	[HttpGet("{code}/ticket"), Authorize]
	public async Task<IActionResult> Ticket(string code, CancellationToken cancellationToken)
	{
		if (!Guid.TryParse(User.FindFirstValue("participant_account_id"), out var accountId)) return Forbid();
		return Ok(await service.GetTicket(code, accountId, cancellationToken));
	}
	[HttpPost("{code}/join"), Authorize, EnableRateLimiting("public-join")]
	public async Task<IActionResult> Join(string code, CancellationToken cancellationToken)
	{
		if (!Guid.TryParse(User.FindFirstValue("participant_account_id"), out var accountId)) return Forbid();
		try
		{
			var result = await service.Join(code, accountId, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (UnauthorizedAccessException) { return Forbid(); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
}
