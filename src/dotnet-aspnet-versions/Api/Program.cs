using Api;

var app = AppSetup.Build(args);

// ADR-0034: the prototype has no auth, so it never listens beyond loopback.
var refused = LoopbackUrls.Refused(app.Configuration);
if (refused.Count > 0)
{
    await Console.Error.WriteLineAsync($"Refusing to listen on {string.Join(", ", refused)}. Use a loopback address such as http://127.0.0.1:5000 (ADR-0004).");
    return 2;
}

await app.RunAsync();
return 0;

/// <summary>Entry point. Tests use it as the <c>WebApplicationFactory</c> anchor.</summary>
public partial class Program;
