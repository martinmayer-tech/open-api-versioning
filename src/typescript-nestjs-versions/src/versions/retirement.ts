/** The headers a retiring version adds to each of its responses. */
export interface RetirementHeaders {
  Deprecation: string;
  Sunset: string;
}

/**
 * The deprecation and sunset times of one major version.
 * A version module exports one as `RETIREMENT` to mark the version as retiring.
 */
export class Retirement {
  constructor(
    readonly deprecatedAt: Date,
    readonly sunsetAt: Date,
  ) {
    if (Number.isNaN(deprecatedAt.getTime()) || Number.isNaN(sunsetAt.getTime())) {
      throw new RangeError('Retirement needs two valid dates.');
    }
    if (sunsetAt.getTime() <= deprecatedAt.getTime()) {
      throw new RangeError('The sunset must come after the deprecation.');
    }
  }

  /** `Deprecation` follows RFC 9745 and `Sunset` follows RFC 8594. */
  headers(): RetirementHeaders {
    return {
      Deprecation: `@${Math.floor(this.deprecatedAt.getTime() / 1000)}`,
      Sunset: this.sunsetAt.toUTCString(),
    };
  }
}
