using System.Diagnostics;

namespace Api.Tests.System;

// Covers 0000028 REQ-002 AC-3: the built app exits with status 2 on an address that is not loopback.
public sealed class StartCheckTests
{
    [Fact]
    public async Task AppRefusesAnyInterface()
    {
        var info = new ProcessStartInfo("dotnet")
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            WorkingDirectory = AppContext.BaseDirectory,
        };
        foreach (var arg in new[] { Path.Combine(AppContext.BaseDirectory, "Api.dll"), "--urls", "http://0.0.0.0:5055" })
        {
            info.ArgumentList.Add(arg);
        }

        using var process = Process.Start(info)!;
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(20));
        try
        {
            await process.WaitForExitAsync(timeout.Token);
        }
        catch (OperationCanceledException)
        {
            process.Kill(entireProcessTree: true);
            Assert.Fail("The app kept running on 0.0.0.0.");
        }

        var error = await process.StandardError.ReadToEndAsync(TestContext.Current.CancellationToken);
        Assert.Equal(2, process.ExitCode);
        Assert.Contains("0.0.0.0", error);
    }
}
