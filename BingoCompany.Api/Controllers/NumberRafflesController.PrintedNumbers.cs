using BingoCompany.Application.NumberRaffles;
using Microsoft.AspNetCore.Mvc;
namespace BingoCompany.Api.Controllers;

public sealed partial class NumberRafflesController
{
	[HttpPost("{code}/printed-numbers/generate")]
	public async Task<IActionResult> GeneratePrinted(string code, GeneratePrintedRaffleNumbers request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try
		{
			var result = await service.GeneratePrinted(code, companyId, actorId, request, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
	[HttpPost("{code}/printed-numbers/register")]
	public async Task<IActionResult> RegisterPrinted(string code, RegisterPrintedRaffleNumber request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try
		{
			var result = await service.RegisterPrinted(code, companyId, actorId, request, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
	[HttpGet("{code}/printed-numbers")]
	public async Task<IActionResult> PrintedNumbers(string code, [FromQuery] Guid? batchId = null, [FromQuery] Guid? participantId = null, [FromQuery] int page = 1, CancellationToken cancellationToken = default)
	{
		if (!TryIdentity(out var companyId, out _)) return Forbid();
		return Ok(await service.PrintedNumbers(code, companyId, batchId, participantId, page, cancellationToken));
	}
}
