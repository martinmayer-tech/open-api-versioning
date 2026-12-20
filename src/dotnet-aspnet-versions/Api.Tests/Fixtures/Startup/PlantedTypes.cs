using System.Reflection;
using System.Reflection.Emit;
using Api.Versions;
using Microsoft.AspNetCore.Mvc.ApplicationParts;

namespace Api.Tests.Fixtures.Startup;

/// <summary>Builds types in a throwaway assembly, so a test can plant a bad version without touching the real app.</summary>
public static class PlantedTypes
{
    /// <summary>Creates a public sealed type named <paramref name="fullName"/> that derives from <paramref name="parent"/>.</summary>
    public static Type Make(string fullName, Type parent, bool parameterless = true)
    {
        var module = AssemblyBuilder.DefineDynamicAssembly(new AssemblyName("Planted"), AssemblyBuilderAccess.Run).DefineDynamicModule("Planted");
        var builder = module.DefineType(fullName, TypeAttributes.Public | TypeAttributes.Sealed | TypeAttributes.Class, parent);
        if (parameterless)
        {
            builder.DefineDefaultConstructor(MethodAttributes.Public);
        }
        else
        {
            var ctor = builder.DefineConstructor(MethodAttributes.Public, CallingConventions.Standard, [typeof(int)]);
            var il = ctor.GetILGenerator();
            il.Emit(OpCodes.Ldarg_0);
            il.Emit(OpCodes.Call, parent.GetConstructor(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic, global::System.Type.EmptyTypes)!);
            il.Emit(OpCodes.Ret);
        }

        return builder.CreateType();
    }
}

/// <summary>An application part that serves only the planted types.</summary>
public sealed class PlantedPart(params Type[] types) : ApplicationPart, IApplicationPartTypeProvider
{
    /// <inheritdoc/>
    public override string Name => "Planted";

    /// <inheritdoc/>
    public IEnumerable<TypeInfo> Types => types.Select(type => type.GetTypeInfo());
}

/// <summary>A valid retirement for planted types to derive from.</summary>
public abstract class GoodRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement { get; } = new(
        new DateTimeOffset(2040, 1, 1, 0, 0, 0, TimeSpan.Zero),
        new DateTimeOffset(2041, 1, 1, 0, 0, 0, TimeSpan.Zero));
}

/// <summary>A retirement whose sunset comes before its deprecation.</summary>
public abstract class BackwardRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement => new(
        new DateTimeOffset(2041, 1, 1, 0, 0, 0, TimeSpan.Zero),
        new DateTimeOffset(2040, 1, 1, 0, 0, 0, TimeSpan.Zero));
}

/// <summary>A retirement that returns no value.</summary>
public abstract class NullRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement => null!;
}

/// <summary>A retirement whose constructor throws, because its sunset comes before its deprecation.</summary>
public abstract class ThrowingRetirement : IVersionRetirement
{
    /// <inheritdoc/>
    public Retirement Retirement { get; } = new(
        new DateTimeOffset(2041, 1, 1, 0, 0, 0, TimeSpan.Zero),
        new DateTimeOffset(2040, 1, 1, 0, 0, 0, TimeSpan.Zero));
}
