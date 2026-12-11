using System.Text.RegularExpressions;

namespace Api.Tests;

// Covers 0000028 REQ-003: the workflow pins its image, SDK band, and actions, and spares main.
public sealed class WorkflowTests
{
    private static string Workflow()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !Directory.Exists(Path.Combine(dir.FullName, ".github")))
        {
            dir = dir.Parent;
        }

        return File.ReadAllText(Path.Combine(dir!.FullName, ".github", "workflows", "dotnet-aspnet-versions.yml"));
    }

    // Covers 0000028 REQ-003 AC-1.
    [Fact]
    public void WorkflowIsPinned()
    {
        var workflow = Workflow();
        foreach (var want in new[]
        {
            "runs-on: ubuntu-26.04",
            "dotnet-version: 10.0.4xx",
            "dotnet --version | grep -q '^10\\.0\\.4'",
            "dotnet --list-runtimes",
            "dotnet list package --vulnerable",
            "cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}",
        })
        {
            Assert.Contains(want, workflow);
        }

        Assert.DoesNotContain("ubuntu-latest", workflow);
    }

    // Covers 0000028 REQ-003 AC-2.
    [Fact]
    public void ActionsPinExactReleases()
    {
        var lines = Workflow().Split('\n').Where(line => line.Contains("uses:")).ToList();

        Assert.NotEmpty(lines);
        Assert.All(lines, line => Assert.Matches(new Regex(@"@[0-9a-f]{40} # v\d+\.\d+\.\d+\s*$"), line));
    }
}
