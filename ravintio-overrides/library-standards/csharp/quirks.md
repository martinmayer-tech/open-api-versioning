# csharp: Library quirks

## .NET 10 instead of .NET 11

- Constraint: the build host offers the .NET 10 SDK only. Its apt feed lists no .NET 11 SDK, and its network blocks the .NET install host.
- Effect: `dotnet-aspnet-versions` targets `net10.0`. `Microsoft.AspNetCore.Mvc.Testing` stays on the 10.0 line, because 11.0 needs `net11.0`.
- Every package with no runtime tie uses its latest stable release.
- Record: ADR-0014.
- Lift it: when the host offers a .NET 11 SDK, move both projects to `net11.0` and the Microsoft packages to 11.0.
