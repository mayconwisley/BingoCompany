namespace BingoCompany.Domain.NumberRaffles;

public sealed class RafflePrizePhoto
{
	public const int MaximumBytes = 2 * 1024 * 1024;
	public const int MaximumEncodedLength = 2_800_000;
	public RafflePrizePhoto(string dataUrl)
	{
		if (dataUrl.Length > MaximumEncodedLength) throw InvalidPhoto();
		var comma = dataUrl.IndexOf(',');
		if (comma < 0) throw InvalidPhoto();
		var header = dataUrl[..comma];
		if (header is not ("data:image/png;base64" or "data:image/jpeg;base64" or "data:image/webp;base64")) throw InvalidPhoto();
		byte[] bytes;
		try { bytes = Convert.FromBase64String(dataUrl[(comma + 1)..]); }
		catch (FormatException) { throw InvalidPhoto(); }
		if (bytes.Length > MaximumBytes || !MatchesHeader(header, bytes)) throw InvalidPhoto();
		DataUrl = dataUrl;
	}
	public string DataUrl { get; }
	private bool MatchesHeader(string header, byte[] bytes) => header switch
	{
		"data:image/png;base64" => bytes.AsSpan().StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
		"data:image/jpeg;base64" => bytes.AsSpan().StartsWith(new byte[] { 255, 216, 255 }),
		"data:image/webp;base64" => bytes.Length >= 12 && bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) && bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8),
		_ => false
	};
	private ArgumentException InvalidPhoto() => new("A foto deve ser JPEG, PNG ou WebP válido, de até 2 MB.");
}
