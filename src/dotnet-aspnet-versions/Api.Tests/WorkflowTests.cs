using System.Runtime.CompilerServices;
using System.Text.RegularExpressions;
using System.Xml.Linq;

namespace Api.Tests;

/// <summary>Finds the repository root from the test output or, failing that, from this source file.</summary>
internal static class RepoRoot
{
    private static readonly string Marker = Path.Combine(".github", "workflows", "dotnet-aspnet-versions.yml");

    public static string Folder { get; } = Find();

    private static string Find([CallerFilePath] string sourceFile = "") =>
        Walk(AppContext.BaseDirectory) ?? Walk(Path.GetDirectoryName(sourceFile))
            ?? throw new DirectoryNotFoundException($"No parent folder holds {Marker}.");

    private static string? Walk(string? start)
    {
        for (var dir = start is null ? null : new DirectoryInfo(start); dir is not null; dir = dir.Parent)
        {
            if (File.Exists(Path.Combine(dir.FullName, Marker)))
            {
                return dir.FullName;
            }
        }

        return null;
    }

    public static string Workflow => Path.Combine(Folder, Marker);

    public static string Component(params string[] parts) =>
        Path.Combine([Folder, "src", "dotnet-aspnet-versions", .. parts]);
}

// Covers 0000028 REQ-003: the workflow pins its image, SDK band, and actions, and spares main.
public sealed class WorkflowTests
{
    private static string Workflow() =>
        File.ReadAllText(RepoRoot.Workflow);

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

    // Covers 0000040 REQ-004 AC-1: push and pull_request trigger on main alone.
    [Fact]
    public void WorkflowTriggersOnMainOnly()
    {
        var workflow = Workflow();
        var branches = workflow.Split('\n').Where(line => line.TrimStart().StartsWith("branches:", StringComparison.Ordinal)).ToList();

        Assert.Equal(2, branches.Count);
        Assert.All(branches, line => Assert.Equal("branches: [ main ]", line.Trim()));
        Assert.DoesNotContain("master", workflow, StringComparison.Ordinal);
    }

    // Covers 0000040 REQ-004 AC-1: restore clears machine sources and maps every package to nuget.org.
    [Fact]
    public void NuGetConfigPinsOneSource()
    {
        var config = XDocument.Load(RepoRoot.Component("nuget.config")).Root!;

        var sources = config.Element("packageSources")!;
        Assert.Equal("clear", sources.Elements().First().Name.LocalName);
        var add = Assert.Single(sources.Elements("add"));
        Assert.Equal("nuget.org", add.Attribute("key")?.Value);
        Assert.Equal("https://api.nuget.org/v3/index.json", add.Attribute("value")?.Value);

        var mapped = Assert.Single(config.Element("packageSourceMapping")!.Elements("packageSource"));
        Assert.Equal("nuget.org", mapped.Attribute("key")?.Value);
        Assert.Equal("*", Assert.Single(mapped.Elements("package")).Attribute("pattern")?.Value);
    }
}
