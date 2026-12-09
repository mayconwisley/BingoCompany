using BingoCompany.Application.NumberRaffles;
using Microsoft.AspNetCore.Mvc;

namespace BingoCompany.Api.Controllers;

public sealed partial class NumberRafflesController
{
	[HttpPut("{code}/configuration")]
	public async Task<IActionResult> Configure(string code, ConfigureNumberRaffle request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try
		{
			var result = await service.Configure(code, companyId, actorId, request, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
	[HttpPost("{code}/printed-numbers")]
	public async Task<IActionResult> IssuePrinted(string code, IssuePrintedRaffleNumbers request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try
		{
			var result = await service.IssuePrinted(code, companyId, actorId, request, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
	[HttpGet("{code}/issued-numbers")]
	public async Task<IActionResult> Issued(string code, [FromQuery] Guid? participantId = null, [FromQuery] int page = 1, CancellationToken cancellationToken = default)
	{
		if (!TryIdentity(out var companyId, out _)) return Forbid();
		return Ok(await service.IssuedTickets(code, companyId, participantId, page, cancellationToken));
	}
}
