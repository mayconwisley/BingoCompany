using System.Security.Claims;
using BingoCompany.Api.Contracts;
using BingoCompany.Application.Interfaces;
using BingoCompany.Application.NumberRaffles;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BingoCompany.Api.Controllers;

[ApiController, Route("api/company/number-raffles"), Authorize(Policy = "company-user")]
public sealed partial class NumberRafflesController(INumberRaffleService service) : ControllerBase
{
	[HttpGet]
	public async Task<IActionResult> List([FromQuery] int page = 1, CancellationToken cancellationToken = default) =>
	 Ok(await service.List(Guid.Parse(User.FindFirstValue("company_id")!), page, cancellationToken));
	[HttpPost]
	public async Task<IActionResult> Create(CreateNumberRaffle request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try { return Ok(await service.Create(companyId, actorId, request, cancellationToken)); }
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
	}
	[HttpPost("{code}/{actionName}")]
	public async Task<IActionResult> Execute(string code, string actionName, RaffleCommandRequest request, CancellationToken cancellationToken)
	{
		if (!TryIdentity(out var companyId, out var actorId)) return Forbid();
		try
		{
			var result = await service.Execute(code, companyId, actorId, actionName, request.RequestId, request.ExpectedPosition, request.ExtractionId, request.Reason, cancellationToken);
			return result is null ? NotFound() : Ok(result);
		}
		catch (ArgumentException exception) { return BadRequest(exception.Message); }
		catch (InvalidOperationException exception) { return Conflict(exception.Message); }
	}
	private bool TryIdentity(out Guid companyId, out Guid actorId)
	{
		var validCompany = Guid.TryParse(User.FindFirstValue("company_id"), out companyId);
		var validActor = Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub"), out actorId);
		return validCompany && validActor;
	}
}
