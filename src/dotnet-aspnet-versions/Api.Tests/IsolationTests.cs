using System.Reflection;
using System.Text.RegularExpressions;

namespace Api.Tests
{
    // Covers 0000040 REQ-003: no version namespace names another version namespace.
    public sealed partial class IsolationTests
    {
        private const BindingFlags Declared =
            BindingFlags.DeclaredOnly | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static;

        // Covers 0000040 REQ-003 AC-1.
        [Fact]
        public void VersionsStayApart()
        {
            var types = typeof(Program).Assembly.GetTypes().Where(type => Version(type.Namespace) is not null).ToList();
            var folder = RepoRoot.Component("Api", "Versions");
            var sources = Directory.EnumerateFiles(folder, "*.cs", SearchOption.AllDirectories)
                .Select(path => (path, File.ReadAllText(path)))
                .ToList();

            Assert.Contains(types, type => type.Namespace == "Api.Versions.V1");
            Assert.Contains(types, type => type.Namespace == "Api.Versions.V2");
            Assert.Contains(sources, source => FileVersion(source.path) is not null);
            Assert.Empty(Violations(types, sources));
        }

        // Covers 0000040 REQ-003 AC-2: a planted V2 type that names a V1 type is reported.
        [Fact]
        public void PlantedTypeReferenceIsReported()
        {
            var violations = Violations([typeof(Planted.Versions.V2.Leaky), typeof(Planted.Versions.V2.Clean)], []);

            Assert.Equal(
                [
                    "Api.Tests.Planted.Versions.V2.Leaky names Api.Tests.Planted.Versions.V1.Shape",
                    "Api.Tests.Planted.Versions.V2.Leaky names Api.Tests.Planted.Versions.V1.MarkerAttribute",
                ],
                violations);
        }

        // Covers 0000040 REQ-003 AC-2: a planted V2 source file that names V1 is reported.
        [Fact]
        public void PlantedSourceReferenceIsReported()
        {
            var sources = new[]
            {
                ("src/Api/Versions/V2/Leaky.cs", "namespace Api.Versions.V2;\nusing Api.Versions.V1;\n"),
                ("src/Api/Versions/V2/Clean.cs", "namespace Api.Versions.V2;\nusing Api.Versions;\n"),
                ("src/Api/Versions/V2/Relative.cs", "namespace Api.Versions.V2;\nclass S { object M() => new V1.UserV1(1, \"x\"); }\n"),
                ("src/Api/Versions/V2/Own.cs", "namespace Api.Versions.V2;\nclass T { object M() => new V2.UserV2(1, \"x\", \"y\"); }\n"),
            };

            Assert.Equal(
                ["src/Api/Versions/V2/Leaky.cs names Versions.V1", "src/Api/Versions/V2/Relative.cs names Versions.V1"],
                Violations([], sources));
        }

        /// <summary>Lists each signature or source file in one version that names another version.</summary>
        internal static List<string> Violations(IEnumerable<Type> types, IEnumerable<(string Path, string Text)> sources)
        {
            var found = new List<string>();
            foreach (var type in types)
            {
                var own = Version(type.Namespace);
                found.AddRange(Referenced(type)
                    .Where(named => Version(named.Namespace) is { } other && other != own)
                    .Select(named => $"{type.FullName} names {named.FullName}")
                    .Distinct());
            }

            foreach (var (path, text) in sources)
            {
                var own = FileVersion(path);
                found.AddRange(VersionReference().Matches(text).Concat(RelativeVersionReference().Matches(text))
                    .Select(match => match.Groups[1].Value)
                    .Where(other => own is not null && other != own)
                    .Distinct()
                    .Select(other => $"{path} names Versions.V{other}"));
            }

            return found;
        }

        private static IEnumerable<Type> Referenced(Type type)
        {
            var named = new List<Type>();
            if (type.BaseType is { } baseType)
            {
                named.Add(baseType);
            }

            named.AddRange(type.GetInterfaces());
            named.AddRange(AttributeTypes(type));
            named.AddRange(type.GetFields(Declared).SelectMany(field => AttributeTypes(field).Append(field.FieldType)));
            named.AddRange(type.GetProperties(Declared).SelectMany(property => AttributeTypes(property).Append(property.PropertyType)));
            named.AddRange(type.GetEvents(Declared).SelectMany(e => AttributeTypes(e).Append(e.EventHandlerType!)));
            foreach (var method in type.GetMethods(Declared).Cast<MethodBase>().Concat(type.GetConstructors(Declared)))
            {
                named.AddRange(AttributeTypes(method));
                if (method is MethodInfo info)
                {
                    named.Add(info.ReturnType);
                    named.AddRange(AttributeTypes(info.ReturnParameter));
                }

                foreach (var parameter in method.GetParameters())
                {
                    named.Add(parameter.ParameterType);
                    named.AddRange(AttributeTypes(parameter));
                }
            }

            return named.SelectMany(Expand);
        }

        private static IEnumerable<Type> AttributeTypes(ICustomAttributeProvider provider) => provider switch
        {
            MemberInfo member => member.GetCustomAttributesData().Select(data => data.AttributeType),
            ParameterInfo parameter => parameter.GetCustomAttributesData().Select(data => data.AttributeType),
            _ => [],
        };

        // Unwraps arrays, references, pointers, and generic arguments.
        private static IEnumerable<Type> Expand(Type type)
        {
            if (type.HasElementType)
            {
                return Expand(type.GetElementType()!);
            }

            if (type.IsGenericParameter)
            {
                return [];
            }

            return type.IsGenericType ? type.GetGenericArguments().SelectMany(Expand).Prepend(type) : [type];
        }

        private static string? Version(string? ns) => ns is null ? null : NamespaceVersion().Match(ns) is { Success: true } m ? m.Groups[1].Value : null;

        private static string? FileVersion(string path) =>
            FolderVersion().Match(path.Replace('\\', '/')) is { Success: true } m ? m.Groups[1].Value : null;

        [GeneratedRegex(@"(?:^|\.)Versions\.V([0-9]+)(?:\.|$)")]
        private static partial Regex NamespaceVersion();

        [GeneratedRegex(@"/Versions/V([0-9]+)/")]
        private static partial Regex FolderVersion();

        [GeneratedRegex(@"\bVersions\.V([0-9]+)\b")]
        private static partial Regex VersionReference();

        // A qualifier such as V1.UserV1 resolves through the enclosing Api.Versions namespace.
        [GeneratedRegex(@"(?<![\w.])V([0-9]+)\.[A-Za-z_]")]
        private static partial Regex RelativeVersionReference();
    }
}

// Planted types for the isolation check. No test outside IsolationTests reads them.
namespace Api.Tests.Planted.Versions.V1
{
    internal sealed class Shape;

    [AttributeUsage(AttributeTargets.All)]
    internal sealed class MarkerAttribute : Attribute;
}

namespace Api.Tests.Planted.Versions.V2
{
    internal sealed class Leaky
    {
        [V1.Marker]
        public List<V1.Shape> Shapes { get; } = [];
    }

    internal sealed class Clean
    {
        public string Name { get; } = "clean";
    }
}
