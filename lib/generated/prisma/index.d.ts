
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model EmailVerificationToken
 * 
 */
export type EmailVerificationToken = $Result.DefaultSelection<Prisma.$EmailVerificationTokenPayload>
/**
 * Model RefreshToken
 * 
 */
export type RefreshToken = $Result.DefaultSelection<Prisma.$RefreshTokenPayload>
/**
 * Model LoginAttempt
 * 
 */
export type LoginAttempt = $Result.DefaultSelection<Prisma.$LoginAttemptPayload>
/**
 * Model GeneratedImage
 * 
 */
export type GeneratedImage = $Result.DefaultSelection<Prisma.$GeneratedImagePayload>
/**
 * Model ImageJob
 * 
 */
export type ImageJob = $Result.DefaultSelection<Prisma.$ImageJobPayload>
/**
 * Model ImageLike
 * 
 */
export type ImageLike = $Result.DefaultSelection<Prisma.$ImageLikePayload>
/**
 * Model ImageComment
 * 
 */
export type ImageComment = $Result.DefaultSelection<Prisma.$ImageCommentPayload>
/**
 * Model CreditSettings
 * 
 */
export type CreditSettings = $Result.DefaultSelection<Prisma.$CreditSettingsPayload>
/**
 * Model LlmSettings
 * 
 */
export type LlmSettings = $Result.DefaultSelection<Prisma.$LlmSettingsPayload>
/**
 * Model Category
 * 
 */
export type Category = $Result.DefaultSelection<Prisma.$CategoryPayload>
/**
 * Model Notification
 * 
 */
export type Notification = $Result.DefaultSelection<Prisma.$NotificationPayload>
/**
 * Model AttendanceSettings
 * 
 */
export type AttendanceSettings = $Result.DefaultSelection<Prisma.$AttendanceSettingsPayload>
/**
 * Model AttendanceCheckIn
 * 
 */
export type AttendanceCheckIn = $Result.DefaultSelection<Prisma.$AttendanceCheckInPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const UserRole: {
  user: 'user',
  admin: 'admin'
};

export type UserRole = (typeof UserRole)[keyof typeof UserRole]


export const AuthProvider: {
  local: 'local',
  kakao: 'kakao'
};

export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider]


export const ImageJobStatus: {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  CANCELED: 'CANCELED',
  EXPIRED: 'EXPIRED'
};

export type ImageJobStatus = (typeof ImageJobStatus)[keyof typeof ImageJobStatus]


export const ImageJobKind: {
  GENERATE: 'GENERATE',
  EDIT: 'EDIT'
};

export type ImageJobKind = (typeof ImageJobKind)[keyof typeof ImageJobKind]


export const NotificationType: {
  LIKE: 'LIKE',
  COMMENT: 'COMMENT',
  GENERATION_DONE: 'GENERATION_DONE',
  GENERATION_FAILED: 'GENERATION_FAILED',
  ATTENDANCE: 'ATTENDANCE'
};

export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType]

}

export type UserRole = $Enums.UserRole

export const UserRole: typeof $Enums.UserRole

export type AuthProvider = $Enums.AuthProvider

export const AuthProvider: typeof $Enums.AuthProvider

export type ImageJobStatus = $Enums.ImageJobStatus

export const ImageJobStatus: typeof $Enums.ImageJobStatus

export type ImageJobKind = $Enums.ImageJobKind

export const ImageJobKind: typeof $Enums.ImageJobKind

export type NotificationType = $Enums.NotificationType

export const NotificationType: typeof $Enums.NotificationType

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Add a middleware
   * @deprecated since 4.16.0. For new code, prefer client extensions instead.
   * @see https://pris.ly/d/extensions
   */
  $use(cb: Prisma.Middleware): void

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.emailVerificationToken`: Exposes CRUD operations for the **EmailVerificationToken** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EmailVerificationTokens
    * const emailVerificationTokens = await prisma.emailVerificationToken.findMany()
    * ```
    */
  get emailVerificationToken(): Prisma.EmailVerificationTokenDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.refreshToken`: Exposes CRUD operations for the **RefreshToken** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more RefreshTokens
    * const refreshTokens = await prisma.refreshToken.findMany()
    * ```
    */
  get refreshToken(): Prisma.RefreshTokenDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.loginAttempt`: Exposes CRUD operations for the **LoginAttempt** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more LoginAttempts
    * const loginAttempts = await prisma.loginAttempt.findMany()
    * ```
    */
  get loginAttempt(): Prisma.LoginAttemptDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.generatedImage`: Exposes CRUD operations for the **GeneratedImage** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more GeneratedImages
    * const generatedImages = await prisma.generatedImage.findMany()
    * ```
    */
  get generatedImage(): Prisma.GeneratedImageDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.imageJob`: Exposes CRUD operations for the **ImageJob** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ImageJobs
    * const imageJobs = await prisma.imageJob.findMany()
    * ```
    */
  get imageJob(): Prisma.ImageJobDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.imageLike`: Exposes CRUD operations for the **ImageLike** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ImageLikes
    * const imageLikes = await prisma.imageLike.findMany()
    * ```
    */
  get imageLike(): Prisma.ImageLikeDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.imageComment`: Exposes CRUD operations for the **ImageComment** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ImageComments
    * const imageComments = await prisma.imageComment.findMany()
    * ```
    */
  get imageComment(): Prisma.ImageCommentDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creditSettings`: Exposes CRUD operations for the **CreditSettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreditSettings
    * const creditSettings = await prisma.creditSettings.findMany()
    * ```
    */
  get creditSettings(): Prisma.CreditSettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.llmSettings`: Exposes CRUD operations for the **LlmSettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more LlmSettings
    * const llmSettings = await prisma.llmSettings.findMany()
    * ```
    */
  get llmSettings(): Prisma.LlmSettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.category`: Exposes CRUD operations for the **Category** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Categories
    * const categories = await prisma.category.findMany()
    * ```
    */
  get category(): Prisma.CategoryDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.notification`: Exposes CRUD operations for the **Notification** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Notifications
    * const notifications = await prisma.notification.findMany()
    * ```
    */
  get notification(): Prisma.NotificationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.attendanceSettings`: Exposes CRUD operations for the **AttendanceSettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AttendanceSettings
    * const attendanceSettings = await prisma.attendanceSettings.findMany()
    * ```
    */
  get attendanceSettings(): Prisma.AttendanceSettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.attendanceCheckIn`: Exposes CRUD operations for the **AttendanceCheckIn** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AttendanceCheckIns
    * const attendanceCheckIns = await prisma.attendanceCheckIn.findMany()
    * ```
    */
  get attendanceCheckIn(): Prisma.AttendanceCheckInDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 6.8.2
   * Query Engine version: 2060c79ba17c6bb9f5823312b6f6b7f4a845738e
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    User: 'User',
    EmailVerificationToken: 'EmailVerificationToken',
    RefreshToken: 'RefreshToken',
    LoginAttempt: 'LoginAttempt',
    GeneratedImage: 'GeneratedImage',
    ImageJob: 'ImageJob',
    ImageLike: 'ImageLike',
    ImageComment: 'ImageComment',
    CreditSettings: 'CreditSettings',
    LlmSettings: 'LlmSettings',
    Category: 'Category',
    Notification: 'Notification',
    AttendanceSettings: 'AttendanceSettings',
    AttendanceCheckIn: 'AttendanceCheckIn'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "user" | "emailVerificationToken" | "refreshToken" | "loginAttempt" | "generatedImage" | "imageJob" | "imageLike" | "imageComment" | "creditSettings" | "llmSettings" | "category" | "notification" | "attendanceSettings" | "attendanceCheckIn"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      EmailVerificationToken: {
        payload: Prisma.$EmailVerificationTokenPayload<ExtArgs>
        fields: Prisma.EmailVerificationTokenFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EmailVerificationTokenFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EmailVerificationTokenFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          findFirst: {
            args: Prisma.EmailVerificationTokenFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EmailVerificationTokenFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          findMany: {
            args: Prisma.EmailVerificationTokenFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>[]
          }
          create: {
            args: Prisma.EmailVerificationTokenCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          createMany: {
            args: Prisma.EmailVerificationTokenCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.EmailVerificationTokenDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          update: {
            args: Prisma.EmailVerificationTokenUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          deleteMany: {
            args: Prisma.EmailVerificationTokenDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EmailVerificationTokenUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.EmailVerificationTokenUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailVerificationTokenPayload>
          }
          aggregate: {
            args: Prisma.EmailVerificationTokenAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEmailVerificationToken>
          }
          groupBy: {
            args: Prisma.EmailVerificationTokenGroupByArgs<ExtArgs>
            result: $Utils.Optional<EmailVerificationTokenGroupByOutputType>[]
          }
          count: {
            args: Prisma.EmailVerificationTokenCountArgs<ExtArgs>
            result: $Utils.Optional<EmailVerificationTokenCountAggregateOutputType> | number
          }
        }
      }
      RefreshToken: {
        payload: Prisma.$RefreshTokenPayload<ExtArgs>
        fields: Prisma.RefreshTokenFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RefreshTokenFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RefreshTokenFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          findFirst: {
            args: Prisma.RefreshTokenFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RefreshTokenFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          findMany: {
            args: Prisma.RefreshTokenFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>[]
          }
          create: {
            args: Prisma.RefreshTokenCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          createMany: {
            args: Prisma.RefreshTokenCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.RefreshTokenDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          update: {
            args: Prisma.RefreshTokenUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          deleteMany: {
            args: Prisma.RefreshTokenDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RefreshTokenUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.RefreshTokenUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RefreshTokenPayload>
          }
          aggregate: {
            args: Prisma.RefreshTokenAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRefreshToken>
          }
          groupBy: {
            args: Prisma.RefreshTokenGroupByArgs<ExtArgs>
            result: $Utils.Optional<RefreshTokenGroupByOutputType>[]
          }
          count: {
            args: Prisma.RefreshTokenCountArgs<ExtArgs>
            result: $Utils.Optional<RefreshTokenCountAggregateOutputType> | number
          }
        }
      }
      LoginAttempt: {
        payload: Prisma.$LoginAttemptPayload<ExtArgs>
        fields: Prisma.LoginAttemptFieldRefs
        operations: {
          findUnique: {
            args: Prisma.LoginAttemptFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.LoginAttemptFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          findFirst: {
            args: Prisma.LoginAttemptFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.LoginAttemptFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          findMany: {
            args: Prisma.LoginAttemptFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>[]
          }
          create: {
            args: Prisma.LoginAttemptCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          createMany: {
            args: Prisma.LoginAttemptCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.LoginAttemptDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          update: {
            args: Prisma.LoginAttemptUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          deleteMany: {
            args: Prisma.LoginAttemptDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.LoginAttemptUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.LoginAttemptUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LoginAttemptPayload>
          }
          aggregate: {
            args: Prisma.LoginAttemptAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateLoginAttempt>
          }
          groupBy: {
            args: Prisma.LoginAttemptGroupByArgs<ExtArgs>
            result: $Utils.Optional<LoginAttemptGroupByOutputType>[]
          }
          count: {
            args: Prisma.LoginAttemptCountArgs<ExtArgs>
            result: $Utils.Optional<LoginAttemptCountAggregateOutputType> | number
          }
        }
      }
      GeneratedImage: {
        payload: Prisma.$GeneratedImagePayload<ExtArgs>
        fields: Prisma.GeneratedImageFieldRefs
        operations: {
          findUnique: {
            args: Prisma.GeneratedImageFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.GeneratedImageFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          findFirst: {
            args: Prisma.GeneratedImageFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.GeneratedImageFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          findMany: {
            args: Prisma.GeneratedImageFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>[]
          }
          create: {
            args: Prisma.GeneratedImageCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          createMany: {
            args: Prisma.GeneratedImageCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.GeneratedImageDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          update: {
            args: Prisma.GeneratedImageUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          deleteMany: {
            args: Prisma.GeneratedImageDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.GeneratedImageUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.GeneratedImageUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GeneratedImagePayload>
          }
          aggregate: {
            args: Prisma.GeneratedImageAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateGeneratedImage>
          }
          groupBy: {
            args: Prisma.GeneratedImageGroupByArgs<ExtArgs>
            result: $Utils.Optional<GeneratedImageGroupByOutputType>[]
          }
          count: {
            args: Prisma.GeneratedImageCountArgs<ExtArgs>
            result: $Utils.Optional<GeneratedImageCountAggregateOutputType> | number
          }
        }
      }
      ImageJob: {
        payload: Prisma.$ImageJobPayload<ExtArgs>
        fields: Prisma.ImageJobFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageJobFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageJobFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          findFirst: {
            args: Prisma.ImageJobFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageJobFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          findMany: {
            args: Prisma.ImageJobFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>[]
          }
          create: {
            args: Prisma.ImageJobCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          createMany: {
            args: Prisma.ImageJobCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.ImageJobDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          update: {
            args: Prisma.ImageJobUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          deleteMany: {
            args: Prisma.ImageJobDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageJobUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ImageJobUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageJobPayload>
          }
          aggregate: {
            args: Prisma.ImageJobAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImageJob>
          }
          groupBy: {
            args: Prisma.ImageJobGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageJobGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageJobCountArgs<ExtArgs>
            result: $Utils.Optional<ImageJobCountAggregateOutputType> | number
          }
        }
      }
      ImageLike: {
        payload: Prisma.$ImageLikePayload<ExtArgs>
        fields: Prisma.ImageLikeFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageLikeFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageLikeFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          findFirst: {
            args: Prisma.ImageLikeFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageLikeFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          findMany: {
            args: Prisma.ImageLikeFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>[]
          }
          create: {
            args: Prisma.ImageLikeCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          createMany: {
            args: Prisma.ImageLikeCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.ImageLikeDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          update: {
            args: Prisma.ImageLikeUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          deleteMany: {
            args: Prisma.ImageLikeDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageLikeUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ImageLikeUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageLikePayload>
          }
          aggregate: {
            args: Prisma.ImageLikeAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImageLike>
          }
          groupBy: {
            args: Prisma.ImageLikeGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageLikeGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageLikeCountArgs<ExtArgs>
            result: $Utils.Optional<ImageLikeCountAggregateOutputType> | number
          }
        }
      }
      ImageComment: {
        payload: Prisma.$ImageCommentPayload<ExtArgs>
        fields: Prisma.ImageCommentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageCommentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageCommentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          findFirst: {
            args: Prisma.ImageCommentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageCommentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          findMany: {
            args: Prisma.ImageCommentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>[]
          }
          create: {
            args: Prisma.ImageCommentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          createMany: {
            args: Prisma.ImageCommentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.ImageCommentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          update: {
            args: Prisma.ImageCommentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          deleteMany: {
            args: Prisma.ImageCommentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageCommentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ImageCommentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageCommentPayload>
          }
          aggregate: {
            args: Prisma.ImageCommentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImageComment>
          }
          groupBy: {
            args: Prisma.ImageCommentGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageCommentGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageCommentCountArgs<ExtArgs>
            result: $Utils.Optional<ImageCommentCountAggregateOutputType> | number
          }
        }
      }
      CreditSettings: {
        payload: Prisma.$CreditSettingsPayload<ExtArgs>
        fields: Prisma.CreditSettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreditSettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreditSettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          findFirst: {
            args: Prisma.CreditSettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreditSettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          findMany: {
            args: Prisma.CreditSettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>[]
          }
          create: {
            args: Prisma.CreditSettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          createMany: {
            args: Prisma.CreditSettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.CreditSettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          update: {
            args: Prisma.CreditSettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          deleteMany: {
            args: Prisma.CreditSettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreditSettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.CreditSettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreditSettingsPayload>
          }
          aggregate: {
            args: Prisma.CreditSettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreditSettings>
          }
          groupBy: {
            args: Prisma.CreditSettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreditSettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreditSettingsCountArgs<ExtArgs>
            result: $Utils.Optional<CreditSettingsCountAggregateOutputType> | number
          }
        }
      }
      LlmSettings: {
        payload: Prisma.$LlmSettingsPayload<ExtArgs>
        fields: Prisma.LlmSettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.LlmSettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.LlmSettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          findFirst: {
            args: Prisma.LlmSettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.LlmSettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          findMany: {
            args: Prisma.LlmSettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>[]
          }
          create: {
            args: Prisma.LlmSettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          createMany: {
            args: Prisma.LlmSettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.LlmSettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          update: {
            args: Prisma.LlmSettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          deleteMany: {
            args: Prisma.LlmSettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.LlmSettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.LlmSettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LlmSettingsPayload>
          }
          aggregate: {
            args: Prisma.LlmSettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateLlmSettings>
          }
          groupBy: {
            args: Prisma.LlmSettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<LlmSettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.LlmSettingsCountArgs<ExtArgs>
            result: $Utils.Optional<LlmSettingsCountAggregateOutputType> | number
          }
        }
      }
      Category: {
        payload: Prisma.$CategoryPayload<ExtArgs>
        fields: Prisma.CategoryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CategoryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CategoryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          findFirst: {
            args: Prisma.CategoryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CategoryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          findMany: {
            args: Prisma.CategoryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>[]
          }
          create: {
            args: Prisma.CategoryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          createMany: {
            args: Prisma.CategoryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.CategoryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          update: {
            args: Prisma.CategoryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          deleteMany: {
            args: Prisma.CategoryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CategoryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.CategoryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CategoryPayload>
          }
          aggregate: {
            args: Prisma.CategoryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCategory>
          }
          groupBy: {
            args: Prisma.CategoryGroupByArgs<ExtArgs>
            result: $Utils.Optional<CategoryGroupByOutputType>[]
          }
          count: {
            args: Prisma.CategoryCountArgs<ExtArgs>
            result: $Utils.Optional<CategoryCountAggregateOutputType> | number
          }
        }
      }
      Notification: {
        payload: Prisma.$NotificationPayload<ExtArgs>
        fields: Prisma.NotificationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.NotificationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.NotificationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findFirst: {
            args: Prisma.NotificationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.NotificationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findMany: {
            args: Prisma.NotificationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          create: {
            args: Prisma.NotificationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          createMany: {
            args: Prisma.NotificationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.NotificationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          update: {
            args: Prisma.NotificationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          deleteMany: {
            args: Prisma.NotificationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.NotificationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.NotificationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          aggregate: {
            args: Prisma.NotificationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateNotification>
          }
          groupBy: {
            args: Prisma.NotificationGroupByArgs<ExtArgs>
            result: $Utils.Optional<NotificationGroupByOutputType>[]
          }
          count: {
            args: Prisma.NotificationCountArgs<ExtArgs>
            result: $Utils.Optional<NotificationCountAggregateOutputType> | number
          }
        }
      }
      AttendanceSettings: {
        payload: Prisma.$AttendanceSettingsPayload<ExtArgs>
        fields: Prisma.AttendanceSettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AttendanceSettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AttendanceSettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          findFirst: {
            args: Prisma.AttendanceSettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AttendanceSettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          findMany: {
            args: Prisma.AttendanceSettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>[]
          }
          create: {
            args: Prisma.AttendanceSettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          createMany: {
            args: Prisma.AttendanceSettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.AttendanceSettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          update: {
            args: Prisma.AttendanceSettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          deleteMany: {
            args: Prisma.AttendanceSettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AttendanceSettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.AttendanceSettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceSettingsPayload>
          }
          aggregate: {
            args: Prisma.AttendanceSettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAttendanceSettings>
          }
          groupBy: {
            args: Prisma.AttendanceSettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<AttendanceSettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.AttendanceSettingsCountArgs<ExtArgs>
            result: $Utils.Optional<AttendanceSettingsCountAggregateOutputType> | number
          }
        }
      }
      AttendanceCheckIn: {
        payload: Prisma.$AttendanceCheckInPayload<ExtArgs>
        fields: Prisma.AttendanceCheckInFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AttendanceCheckInFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AttendanceCheckInFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          findFirst: {
            args: Prisma.AttendanceCheckInFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AttendanceCheckInFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          findMany: {
            args: Prisma.AttendanceCheckInFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>[]
          }
          create: {
            args: Prisma.AttendanceCheckInCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          createMany: {
            args: Prisma.AttendanceCheckInCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          delete: {
            args: Prisma.AttendanceCheckInDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          update: {
            args: Prisma.AttendanceCheckInUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          deleteMany: {
            args: Prisma.AttendanceCheckInDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AttendanceCheckInUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.AttendanceCheckInUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendanceCheckInPayload>
          }
          aggregate: {
            args: Prisma.AttendanceCheckInAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAttendanceCheckIn>
          }
          groupBy: {
            args: Prisma.AttendanceCheckInGroupByArgs<ExtArgs>
            result: $Utils.Optional<AttendanceCheckInGroupByOutputType>[]
          }
          count: {
            args: Prisma.AttendanceCheckInCountArgs<ExtArgs>
            result: $Utils.Optional<AttendanceCheckInCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Defaults to stdout
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events
     * log: [
     *   { emit: 'stdout', level: 'query' },
     *   { emit: 'stdout', level: 'info' },
     *   { emit: 'stdout', level: 'warn' }
     *   { emit: 'stdout', level: 'error' }
     * ]
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
  }
  export type GlobalOmitConfig = {
    user?: UserOmit
    emailVerificationToken?: EmailVerificationTokenOmit
    refreshToken?: RefreshTokenOmit
    loginAttempt?: LoginAttemptOmit
    generatedImage?: GeneratedImageOmit
    imageJob?: ImageJobOmit
    imageLike?: ImageLikeOmit
    imageComment?: ImageCommentOmit
    creditSettings?: CreditSettingsOmit
    llmSettings?: LlmSettingsOmit
    category?: CategoryOmit
    notification?: NotificationOmit
    attendanceSettings?: AttendanceSettingsOmit
    attendanceCheckIn?: AttendanceCheckInOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type GetLogType<T extends LogLevel | LogDefinition> = T extends LogDefinition ? T['emit'] extends 'event' ? T['level'] : never : never
  export type GetEvents<T extends any> = T extends Array<LogLevel | LogDefinition> ?
    GetLogType<T[0]> | GetLogType<T[1]> | GetLogType<T[2]> | GetLogType<T[3]>
    : never

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  /**
   * These options are being passed into the middleware as "params"
   */
  export type MiddlewareParams = {
    model?: ModelName
    action: PrismaAction
    args: any
    dataPath: string[]
    runInTransaction: boolean
  }

  /**
   * The `T` type makes sure, that the `return proceed` is not forgotten in the middleware implementation
   */
  export type Middleware<T = any> = (
    params: MiddlewareParams,
    next: (params: MiddlewareParams) => $Utils.JsPromise<T>,
  ) => $Utils.JsPromise<T>

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    loginAttempts: number
    emailVerificationTokens: number
    refreshTokens: number
    generatedImages: number
    imageLikes: number
    imageComments: number
    imageJobs: number
    notifications: number
    triggeredNotifications: number
    attendanceCheckIns: number
  }

  export type UserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    loginAttempts?: boolean | UserCountOutputTypeCountLoginAttemptsArgs
    emailVerificationTokens?: boolean | UserCountOutputTypeCountEmailVerificationTokensArgs
    refreshTokens?: boolean | UserCountOutputTypeCountRefreshTokensArgs
    generatedImages?: boolean | UserCountOutputTypeCountGeneratedImagesArgs
    imageLikes?: boolean | UserCountOutputTypeCountImageLikesArgs
    imageComments?: boolean | UserCountOutputTypeCountImageCommentsArgs
    imageJobs?: boolean | UserCountOutputTypeCountImageJobsArgs
    notifications?: boolean | UserCountOutputTypeCountNotificationsArgs
    triggeredNotifications?: boolean | UserCountOutputTypeCountTriggeredNotificationsArgs
    attendanceCheckIns?: boolean | UserCountOutputTypeCountAttendanceCheckInsArgs
  }

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountLoginAttemptsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LoginAttemptWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountEmailVerificationTokensArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailVerificationTokenWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountRefreshTokensArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RefreshTokenWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountGeneratedImagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GeneratedImageWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountImageLikesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageLikeWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountImageCommentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageCommentWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountImageJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageJobWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountTriggeredNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountAttendanceCheckInsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AttendanceCheckInWhereInput
  }


  /**
   * Count Type GeneratedImageCountOutputType
   */

  export type GeneratedImageCountOutputType = {
    likes: number
    comments: number
    categories: number
    notifications: number
  }

  export type GeneratedImageCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    likes?: boolean | GeneratedImageCountOutputTypeCountLikesArgs
    comments?: boolean | GeneratedImageCountOutputTypeCountCommentsArgs
    categories?: boolean | GeneratedImageCountOutputTypeCountCategoriesArgs
    notifications?: boolean | GeneratedImageCountOutputTypeCountNotificationsArgs
  }

  // Custom InputTypes
  /**
   * GeneratedImageCountOutputType without action
   */
  export type GeneratedImageCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImageCountOutputType
     */
    select?: GeneratedImageCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * GeneratedImageCountOutputType without action
   */
  export type GeneratedImageCountOutputTypeCountLikesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageLikeWhereInput
  }

  /**
   * GeneratedImageCountOutputType without action
   */
  export type GeneratedImageCountOutputTypeCountCommentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageCommentWhereInput
  }

  /**
   * GeneratedImageCountOutputType without action
   */
  export type GeneratedImageCountOutputTypeCountCategoriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CategoryWhereInput
  }

  /**
   * GeneratedImageCountOutputType without action
   */
  export type GeneratedImageCountOutputTypeCountNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }


  /**
   * Count Type ImageCommentCountOutputType
   */

  export type ImageCommentCountOutputType = {
    replies: number
    notifications: number
  }

  export type ImageCommentCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    replies?: boolean | ImageCommentCountOutputTypeCountRepliesArgs
    notifications?: boolean | ImageCommentCountOutputTypeCountNotificationsArgs
  }

  // Custom InputTypes
  /**
   * ImageCommentCountOutputType without action
   */
  export type ImageCommentCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageCommentCountOutputType
     */
    select?: ImageCommentCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ImageCommentCountOutputType without action
   */
  export type ImageCommentCountOutputTypeCountRepliesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageCommentWhereInput
  }

  /**
   * ImageCommentCountOutputType without action
   */
  export type ImageCommentCountOutputTypeCountNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }


  /**
   * Count Type CategoryCountOutputType
   */

  export type CategoryCountOutputType = {
    images: number
  }

  export type CategoryCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | CategoryCountOutputTypeCountImagesArgs
  }

  // Custom InputTypes
  /**
   * CategoryCountOutputType without action
   */
  export type CategoryCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CategoryCountOutputType
     */
    select?: CategoryCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * CategoryCountOutputType without action
   */
  export type CategoryCountOutputTypeCountImagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GeneratedImageWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserAvgAggregateOutputType = {
    id: number | null
    credits: number | null
  }

  export type UserSumAggregateOutputType = {
    id: number | null
    credits: number | null
  }

  export type UserMinAggregateOutputType = {
    id: number | null
    email: string | null
    password: string | null
    nickname: string | null
    credits: number | null
    role: $Enums.UserRole | null
    provider: $Enums.AuthProvider | null
    emailVerified: boolean | null
    emailVerifiedAt: Date | null
    kakaoId: string | null
    fcmToken: string | null
    createdAt: Date | null
    updatedAt: Date | null
    profileImageUrl: string | null
    deletedAt: Date | null
  }

  export type UserMaxAggregateOutputType = {
    id: number | null
    email: string | null
    password: string | null
    nickname: string | null
    credits: number | null
    role: $Enums.UserRole | null
    provider: $Enums.AuthProvider | null
    emailVerified: boolean | null
    emailVerifiedAt: Date | null
    kakaoId: string | null
    fcmToken: string | null
    createdAt: Date | null
    updatedAt: Date | null
    profileImageUrl: string | null
    deletedAt: Date | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    email: number
    password: number
    nickname: number
    credits: number
    role: number
    provider: number
    emailVerified: number
    emailVerifiedAt: number
    kakaoId: number
    fcmToken: number
    createdAt: number
    updatedAt: number
    profileImageUrl: number
    deletedAt: number
    _all: number
  }


  export type UserAvgAggregateInputType = {
    id?: true
    credits?: true
  }

  export type UserSumAggregateInputType = {
    id?: true
    credits?: true
  }

  export type UserMinAggregateInputType = {
    id?: true
    email?: true
    password?: true
    nickname?: true
    credits?: true
    role?: true
    provider?: true
    emailVerified?: true
    emailVerifiedAt?: true
    kakaoId?: true
    fcmToken?: true
    createdAt?: true
    updatedAt?: true
    profileImageUrl?: true
    deletedAt?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    email?: true
    password?: true
    nickname?: true
    credits?: true
    role?: true
    provider?: true
    emailVerified?: true
    emailVerifiedAt?: true
    kakaoId?: true
    fcmToken?: true
    createdAt?: true
    updatedAt?: true
    profileImageUrl?: true
    deletedAt?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    email?: true
    password?: true
    nickname?: true
    credits?: true
    role?: true
    provider?: true
    emailVerified?: true
    emailVerifiedAt?: true
    kakaoId?: true
    fcmToken?: true
    createdAt?: true
    updatedAt?: true
    profileImageUrl?: true
    deletedAt?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _avg?: UserAvgAggregateInputType
    _sum?: UserSumAggregateInputType
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: number
    email: string
    password: string | null
    nickname: string
    credits: number
    role: $Enums.UserRole
    provider: $Enums.AuthProvider
    emailVerified: boolean
    emailVerifiedAt: Date | null
    kakaoId: string | null
    fcmToken: string | null
    createdAt: Date
    updatedAt: Date
    profileImageUrl: string | null
    deletedAt: Date | null
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    nickname?: boolean
    credits?: boolean
    role?: boolean
    provider?: boolean
    emailVerified?: boolean
    emailVerifiedAt?: boolean
    kakaoId?: boolean
    fcmToken?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    profileImageUrl?: boolean
    deletedAt?: boolean
    loginAttempts?: boolean | User$loginAttemptsArgs<ExtArgs>
    emailVerificationTokens?: boolean | User$emailVerificationTokensArgs<ExtArgs>
    refreshTokens?: boolean | User$refreshTokensArgs<ExtArgs>
    generatedImages?: boolean | User$generatedImagesArgs<ExtArgs>
    imageLikes?: boolean | User$imageLikesArgs<ExtArgs>
    imageComments?: boolean | User$imageCommentsArgs<ExtArgs>
    imageJobs?: boolean | User$imageJobsArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    triggeredNotifications?: boolean | User$triggeredNotificationsArgs<ExtArgs>
    attendanceCheckIns?: boolean | User$attendanceCheckInsArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>



  export type UserSelectScalar = {
    id?: boolean
    email?: boolean
    password?: boolean
    nickname?: boolean
    credits?: boolean
    role?: boolean
    provider?: boolean
    emailVerified?: boolean
    emailVerifiedAt?: boolean
    kakaoId?: boolean
    fcmToken?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    profileImageUrl?: boolean
    deletedAt?: boolean
  }

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "email" | "password" | "nickname" | "credits" | "role" | "provider" | "emailVerified" | "emailVerifiedAt" | "kakaoId" | "fcmToken" | "createdAt" | "updatedAt" | "profileImageUrl" | "deletedAt", ExtArgs["result"]["user"]>
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    loginAttempts?: boolean | User$loginAttemptsArgs<ExtArgs>
    emailVerificationTokens?: boolean | User$emailVerificationTokensArgs<ExtArgs>
    refreshTokens?: boolean | User$refreshTokensArgs<ExtArgs>
    generatedImages?: boolean | User$generatedImagesArgs<ExtArgs>
    imageLikes?: boolean | User$imageLikesArgs<ExtArgs>
    imageComments?: boolean | User$imageCommentsArgs<ExtArgs>
    imageJobs?: boolean | User$imageJobsArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    triggeredNotifications?: boolean | User$triggeredNotificationsArgs<ExtArgs>
    attendanceCheckIns?: boolean | User$attendanceCheckInsArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      loginAttempts: Prisma.$LoginAttemptPayload<ExtArgs>[]
      emailVerificationTokens: Prisma.$EmailVerificationTokenPayload<ExtArgs>[]
      refreshTokens: Prisma.$RefreshTokenPayload<ExtArgs>[]
      generatedImages: Prisma.$GeneratedImagePayload<ExtArgs>[]
      imageLikes: Prisma.$ImageLikePayload<ExtArgs>[]
      imageComments: Prisma.$ImageCommentPayload<ExtArgs>[]
      imageJobs: Prisma.$ImageJobPayload<ExtArgs>[]
      notifications: Prisma.$NotificationPayload<ExtArgs>[]
      triggeredNotifications: Prisma.$NotificationPayload<ExtArgs>[]
      attendanceCheckIns: Prisma.$AttendanceCheckInPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      email: string
      password: string | null
      nickname: string
      credits: number
      role: $Enums.UserRole
      provider: $Enums.AuthProvider
      emailVerified: boolean
      emailVerifiedAt: Date | null
      kakaoId: string | null
      fcmToken: string | null
      createdAt: Date
      updatedAt: Date
      profileImageUrl: string | null
      deletedAt: Date | null
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    loginAttempts<T extends User$loginAttemptsArgs<ExtArgs> = {}>(args?: Subset<T, User$loginAttemptsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    emailVerificationTokens<T extends User$emailVerificationTokensArgs<ExtArgs> = {}>(args?: Subset<T, User$emailVerificationTokensArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    refreshTokens<T extends User$refreshTokensArgs<ExtArgs> = {}>(args?: Subset<T, User$refreshTokensArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    generatedImages<T extends User$generatedImagesArgs<ExtArgs> = {}>(args?: Subset<T, User$generatedImagesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    imageLikes<T extends User$imageLikesArgs<ExtArgs> = {}>(args?: Subset<T, User$imageLikesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    imageComments<T extends User$imageCommentsArgs<ExtArgs> = {}>(args?: Subset<T, User$imageCommentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    imageJobs<T extends User$imageJobsArgs<ExtArgs> = {}>(args?: Subset<T, User$imageJobsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    notifications<T extends User$notificationsArgs<ExtArgs> = {}>(args?: Subset<T, User$notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    triggeredNotifications<T extends User$triggeredNotificationsArgs<ExtArgs> = {}>(args?: Subset<T, User$triggeredNotificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    attendanceCheckIns<T extends User$attendanceCheckInsArgs<ExtArgs> = {}>(args?: Subset<T, User$attendanceCheckInsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'Int'>
    readonly email: FieldRef<"User", 'String'>
    readonly password: FieldRef<"User", 'String'>
    readonly nickname: FieldRef<"User", 'String'>
    readonly credits: FieldRef<"User", 'Int'>
    readonly role: FieldRef<"User", 'UserRole'>
    readonly provider: FieldRef<"User", 'AuthProvider'>
    readonly emailVerified: FieldRef<"User", 'Boolean'>
    readonly emailVerifiedAt: FieldRef<"User", 'DateTime'>
    readonly kakaoId: FieldRef<"User", 'String'>
    readonly fcmToken: FieldRef<"User", 'String'>
    readonly createdAt: FieldRef<"User", 'DateTime'>
    readonly updatedAt: FieldRef<"User", 'DateTime'>
    readonly profileImageUrl: FieldRef<"User", 'String'>
    readonly deletedAt: FieldRef<"User", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to delete.
     */
    limit?: number
  }

  /**
   * User.loginAttempts
   */
  export type User$loginAttemptsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    where?: LoginAttemptWhereInput
    orderBy?: LoginAttemptOrderByWithRelationInput | LoginAttemptOrderByWithRelationInput[]
    cursor?: LoginAttemptWhereUniqueInput
    take?: number
    skip?: number
    distinct?: LoginAttemptScalarFieldEnum | LoginAttemptScalarFieldEnum[]
  }

  /**
   * User.emailVerificationTokens
   */
  export type User$emailVerificationTokensArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    where?: EmailVerificationTokenWhereInput
    orderBy?: EmailVerificationTokenOrderByWithRelationInput | EmailVerificationTokenOrderByWithRelationInput[]
    cursor?: EmailVerificationTokenWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EmailVerificationTokenScalarFieldEnum | EmailVerificationTokenScalarFieldEnum[]
  }

  /**
   * User.refreshTokens
   */
  export type User$refreshTokensArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    where?: RefreshTokenWhereInput
    orderBy?: RefreshTokenOrderByWithRelationInput | RefreshTokenOrderByWithRelationInput[]
    cursor?: RefreshTokenWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RefreshTokenScalarFieldEnum | RefreshTokenScalarFieldEnum[]
  }

  /**
   * User.generatedImages
   */
  export type User$generatedImagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    where?: GeneratedImageWhereInput
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    cursor?: GeneratedImageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: GeneratedImageScalarFieldEnum | GeneratedImageScalarFieldEnum[]
  }

  /**
   * User.imageLikes
   */
  export type User$imageLikesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    where?: ImageLikeWhereInput
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    cursor?: ImageLikeWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageLikeScalarFieldEnum | ImageLikeScalarFieldEnum[]
  }

  /**
   * User.imageComments
   */
  export type User$imageCommentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    where?: ImageCommentWhereInput
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    cursor?: ImageCommentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * User.imageJobs
   */
  export type User$imageJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    where?: ImageJobWhereInput
    orderBy?: ImageJobOrderByWithRelationInput | ImageJobOrderByWithRelationInput[]
    cursor?: ImageJobWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageJobScalarFieldEnum | ImageJobScalarFieldEnum[]
  }

  /**
   * User.notifications
   */
  export type User$notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * User.triggeredNotifications
   */
  export type User$triggeredNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * User.attendanceCheckIns
   */
  export type User$attendanceCheckInsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    where?: AttendanceCheckInWhereInput
    orderBy?: AttendanceCheckInOrderByWithRelationInput | AttendanceCheckInOrderByWithRelationInput[]
    cursor?: AttendanceCheckInWhereUniqueInput
    take?: number
    skip?: number
    distinct?: AttendanceCheckInScalarFieldEnum | AttendanceCheckInScalarFieldEnum[]
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model EmailVerificationToken
   */

  export type AggregateEmailVerificationToken = {
    _count: EmailVerificationTokenCountAggregateOutputType | null
    _avg: EmailVerificationTokenAvgAggregateOutputType | null
    _sum: EmailVerificationTokenSumAggregateOutputType | null
    _min: EmailVerificationTokenMinAggregateOutputType | null
    _max: EmailVerificationTokenMaxAggregateOutputType | null
  }

  export type EmailVerificationTokenAvgAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type EmailVerificationTokenSumAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type EmailVerificationTokenMinAggregateOutputType = {
    id: number | null
    userId: number | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type EmailVerificationTokenMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type EmailVerificationTokenCountAggregateOutputType = {
    id: number
    userId: number
    tokenHash: number
    expiresAt: number
    createdAt: number
    _all: number
  }


  export type EmailVerificationTokenAvgAggregateInputType = {
    id?: true
    userId?: true
  }

  export type EmailVerificationTokenSumAggregateInputType = {
    id?: true
    userId?: true
  }

  export type EmailVerificationTokenMinAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type EmailVerificationTokenMaxAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type EmailVerificationTokenCountAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
    _all?: true
  }

  export type EmailVerificationTokenAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailVerificationToken to aggregate.
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailVerificationTokens to fetch.
     */
    orderBy?: EmailVerificationTokenOrderByWithRelationInput | EmailVerificationTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EmailVerificationTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailVerificationTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailVerificationTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EmailVerificationTokens
    **/
    _count?: true | EmailVerificationTokenCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: EmailVerificationTokenAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: EmailVerificationTokenSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EmailVerificationTokenMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EmailVerificationTokenMaxAggregateInputType
  }

  export type GetEmailVerificationTokenAggregateType<T extends EmailVerificationTokenAggregateArgs> = {
        [P in keyof T & keyof AggregateEmailVerificationToken]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEmailVerificationToken[P]>
      : GetScalarType<T[P], AggregateEmailVerificationToken[P]>
  }




  export type EmailVerificationTokenGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailVerificationTokenWhereInput
    orderBy?: EmailVerificationTokenOrderByWithAggregationInput | EmailVerificationTokenOrderByWithAggregationInput[]
    by: EmailVerificationTokenScalarFieldEnum[] | EmailVerificationTokenScalarFieldEnum
    having?: EmailVerificationTokenScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EmailVerificationTokenCountAggregateInputType | true
    _avg?: EmailVerificationTokenAvgAggregateInputType
    _sum?: EmailVerificationTokenSumAggregateInputType
    _min?: EmailVerificationTokenMinAggregateInputType
    _max?: EmailVerificationTokenMaxAggregateInputType
  }

  export type EmailVerificationTokenGroupByOutputType = {
    id: number
    userId: number
    tokenHash: string
    expiresAt: Date
    createdAt: Date
    _count: EmailVerificationTokenCountAggregateOutputType | null
    _avg: EmailVerificationTokenAvgAggregateOutputType | null
    _sum: EmailVerificationTokenSumAggregateOutputType | null
    _min: EmailVerificationTokenMinAggregateOutputType | null
    _max: EmailVerificationTokenMaxAggregateOutputType | null
  }

  type GetEmailVerificationTokenGroupByPayload<T extends EmailVerificationTokenGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EmailVerificationTokenGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EmailVerificationTokenGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EmailVerificationTokenGroupByOutputType[P]>
            : GetScalarType<T[P], EmailVerificationTokenGroupByOutputType[P]>
        }
      >
    >


  export type EmailVerificationTokenSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailVerificationToken"]>



  export type EmailVerificationTokenSelectScalar = {
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }

  export type EmailVerificationTokenOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "tokenHash" | "expiresAt" | "createdAt", ExtArgs["result"]["emailVerificationToken"]>
  export type EmailVerificationTokenInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $EmailVerificationTokenPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EmailVerificationToken"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      tokenHash: string
      expiresAt: Date
      createdAt: Date
    }, ExtArgs["result"]["emailVerificationToken"]>
    composites: {}
  }

  type EmailVerificationTokenGetPayload<S extends boolean | null | undefined | EmailVerificationTokenDefaultArgs> = $Result.GetResult<Prisma.$EmailVerificationTokenPayload, S>

  type EmailVerificationTokenCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EmailVerificationTokenFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EmailVerificationTokenCountAggregateInputType | true
    }

  export interface EmailVerificationTokenDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EmailVerificationToken'], meta: { name: 'EmailVerificationToken' } }
    /**
     * Find zero or one EmailVerificationToken that matches the filter.
     * @param {EmailVerificationTokenFindUniqueArgs} args - Arguments to find a EmailVerificationToken
     * @example
     * // Get one EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EmailVerificationTokenFindUniqueArgs>(args: SelectSubset<T, EmailVerificationTokenFindUniqueArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EmailVerificationToken that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EmailVerificationTokenFindUniqueOrThrowArgs} args - Arguments to find a EmailVerificationToken
     * @example
     * // Get one EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EmailVerificationTokenFindUniqueOrThrowArgs>(args: SelectSubset<T, EmailVerificationTokenFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailVerificationToken that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenFindFirstArgs} args - Arguments to find a EmailVerificationToken
     * @example
     * // Get one EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EmailVerificationTokenFindFirstArgs>(args?: SelectSubset<T, EmailVerificationTokenFindFirstArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailVerificationToken that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenFindFirstOrThrowArgs} args - Arguments to find a EmailVerificationToken
     * @example
     * // Get one EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EmailVerificationTokenFindFirstOrThrowArgs>(args?: SelectSubset<T, EmailVerificationTokenFindFirstOrThrowArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EmailVerificationTokens that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EmailVerificationTokens
     * const emailVerificationTokens = await prisma.emailVerificationToken.findMany()
     * 
     * // Get first 10 EmailVerificationTokens
     * const emailVerificationTokens = await prisma.emailVerificationToken.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const emailVerificationTokenWithIdOnly = await prisma.emailVerificationToken.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EmailVerificationTokenFindManyArgs>(args?: SelectSubset<T, EmailVerificationTokenFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EmailVerificationToken.
     * @param {EmailVerificationTokenCreateArgs} args - Arguments to create a EmailVerificationToken.
     * @example
     * // Create one EmailVerificationToken
     * const EmailVerificationToken = await prisma.emailVerificationToken.create({
     *   data: {
     *     // ... data to create a EmailVerificationToken
     *   }
     * })
     * 
     */
    create<T extends EmailVerificationTokenCreateArgs>(args: SelectSubset<T, EmailVerificationTokenCreateArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EmailVerificationTokens.
     * @param {EmailVerificationTokenCreateManyArgs} args - Arguments to create many EmailVerificationTokens.
     * @example
     * // Create many EmailVerificationTokens
     * const emailVerificationToken = await prisma.emailVerificationToken.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EmailVerificationTokenCreateManyArgs>(args?: SelectSubset<T, EmailVerificationTokenCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a EmailVerificationToken.
     * @param {EmailVerificationTokenDeleteArgs} args - Arguments to delete one EmailVerificationToken.
     * @example
     * // Delete one EmailVerificationToken
     * const EmailVerificationToken = await prisma.emailVerificationToken.delete({
     *   where: {
     *     // ... filter to delete one EmailVerificationToken
     *   }
     * })
     * 
     */
    delete<T extends EmailVerificationTokenDeleteArgs>(args: SelectSubset<T, EmailVerificationTokenDeleteArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EmailVerificationToken.
     * @param {EmailVerificationTokenUpdateArgs} args - Arguments to update one EmailVerificationToken.
     * @example
     * // Update one EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EmailVerificationTokenUpdateArgs>(args: SelectSubset<T, EmailVerificationTokenUpdateArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EmailVerificationTokens.
     * @param {EmailVerificationTokenDeleteManyArgs} args - Arguments to filter EmailVerificationTokens to delete.
     * @example
     * // Delete a few EmailVerificationTokens
     * const { count } = await prisma.emailVerificationToken.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EmailVerificationTokenDeleteManyArgs>(args?: SelectSubset<T, EmailVerificationTokenDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailVerificationTokens.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EmailVerificationTokens
     * const emailVerificationToken = await prisma.emailVerificationToken.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EmailVerificationTokenUpdateManyArgs>(args: SelectSubset<T, EmailVerificationTokenUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one EmailVerificationToken.
     * @param {EmailVerificationTokenUpsertArgs} args - Arguments to update or create a EmailVerificationToken.
     * @example
     * // Update or create a EmailVerificationToken
     * const emailVerificationToken = await prisma.emailVerificationToken.upsert({
     *   create: {
     *     // ... data to create a EmailVerificationToken
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EmailVerificationToken we want to update
     *   }
     * })
     */
    upsert<T extends EmailVerificationTokenUpsertArgs>(args: SelectSubset<T, EmailVerificationTokenUpsertArgs<ExtArgs>>): Prisma__EmailVerificationTokenClient<$Result.GetResult<Prisma.$EmailVerificationTokenPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EmailVerificationTokens.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenCountArgs} args - Arguments to filter EmailVerificationTokens to count.
     * @example
     * // Count the number of EmailVerificationTokens
     * const count = await prisma.emailVerificationToken.count({
     *   where: {
     *     // ... the filter for the EmailVerificationTokens we want to count
     *   }
     * })
    **/
    count<T extends EmailVerificationTokenCountArgs>(
      args?: Subset<T, EmailVerificationTokenCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EmailVerificationTokenCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EmailVerificationToken.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends EmailVerificationTokenAggregateArgs>(args: Subset<T, EmailVerificationTokenAggregateArgs>): Prisma.PrismaPromise<GetEmailVerificationTokenAggregateType<T>>

    /**
     * Group by EmailVerificationToken.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailVerificationTokenGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends EmailVerificationTokenGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EmailVerificationTokenGroupByArgs['orderBy'] }
        : { orderBy?: EmailVerificationTokenGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, EmailVerificationTokenGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmailVerificationTokenGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EmailVerificationToken model
   */
  readonly fields: EmailVerificationTokenFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EmailVerificationToken.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EmailVerificationTokenClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the EmailVerificationToken model
   */
  interface EmailVerificationTokenFieldRefs {
    readonly id: FieldRef<"EmailVerificationToken", 'Int'>
    readonly userId: FieldRef<"EmailVerificationToken", 'Int'>
    readonly tokenHash: FieldRef<"EmailVerificationToken", 'String'>
    readonly expiresAt: FieldRef<"EmailVerificationToken", 'DateTime'>
    readonly createdAt: FieldRef<"EmailVerificationToken", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EmailVerificationToken findUnique
   */
  export type EmailVerificationTokenFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter, which EmailVerificationToken to fetch.
     */
    where: EmailVerificationTokenWhereUniqueInput
  }

  /**
   * EmailVerificationToken findUniqueOrThrow
   */
  export type EmailVerificationTokenFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter, which EmailVerificationToken to fetch.
     */
    where: EmailVerificationTokenWhereUniqueInput
  }

  /**
   * EmailVerificationToken findFirst
   */
  export type EmailVerificationTokenFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter, which EmailVerificationToken to fetch.
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailVerificationTokens to fetch.
     */
    orderBy?: EmailVerificationTokenOrderByWithRelationInput | EmailVerificationTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailVerificationTokens.
     */
    cursor?: EmailVerificationTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailVerificationTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailVerificationTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailVerificationTokens.
     */
    distinct?: EmailVerificationTokenScalarFieldEnum | EmailVerificationTokenScalarFieldEnum[]
  }

  /**
   * EmailVerificationToken findFirstOrThrow
   */
  export type EmailVerificationTokenFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter, which EmailVerificationToken to fetch.
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailVerificationTokens to fetch.
     */
    orderBy?: EmailVerificationTokenOrderByWithRelationInput | EmailVerificationTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailVerificationTokens.
     */
    cursor?: EmailVerificationTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailVerificationTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailVerificationTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailVerificationTokens.
     */
    distinct?: EmailVerificationTokenScalarFieldEnum | EmailVerificationTokenScalarFieldEnum[]
  }

  /**
   * EmailVerificationToken findMany
   */
  export type EmailVerificationTokenFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter, which EmailVerificationTokens to fetch.
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailVerificationTokens to fetch.
     */
    orderBy?: EmailVerificationTokenOrderByWithRelationInput | EmailVerificationTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EmailVerificationTokens.
     */
    cursor?: EmailVerificationTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailVerificationTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailVerificationTokens.
     */
    skip?: number
    distinct?: EmailVerificationTokenScalarFieldEnum | EmailVerificationTokenScalarFieldEnum[]
  }

  /**
   * EmailVerificationToken create
   */
  export type EmailVerificationTokenCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * The data needed to create a EmailVerificationToken.
     */
    data: XOR<EmailVerificationTokenCreateInput, EmailVerificationTokenUncheckedCreateInput>
  }

  /**
   * EmailVerificationToken createMany
   */
  export type EmailVerificationTokenCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EmailVerificationTokens.
     */
    data: EmailVerificationTokenCreateManyInput | EmailVerificationTokenCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EmailVerificationToken update
   */
  export type EmailVerificationTokenUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * The data needed to update a EmailVerificationToken.
     */
    data: XOR<EmailVerificationTokenUpdateInput, EmailVerificationTokenUncheckedUpdateInput>
    /**
     * Choose, which EmailVerificationToken to update.
     */
    where: EmailVerificationTokenWhereUniqueInput
  }

  /**
   * EmailVerificationToken updateMany
   */
  export type EmailVerificationTokenUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EmailVerificationTokens.
     */
    data: XOR<EmailVerificationTokenUpdateManyMutationInput, EmailVerificationTokenUncheckedUpdateManyInput>
    /**
     * Filter which EmailVerificationTokens to update
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * Limit how many EmailVerificationTokens to update.
     */
    limit?: number
  }

  /**
   * EmailVerificationToken upsert
   */
  export type EmailVerificationTokenUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * The filter to search for the EmailVerificationToken to update in case it exists.
     */
    where: EmailVerificationTokenWhereUniqueInput
    /**
     * In case the EmailVerificationToken found by the `where` argument doesn't exist, create a new EmailVerificationToken with this data.
     */
    create: XOR<EmailVerificationTokenCreateInput, EmailVerificationTokenUncheckedCreateInput>
    /**
     * In case the EmailVerificationToken was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EmailVerificationTokenUpdateInput, EmailVerificationTokenUncheckedUpdateInput>
  }

  /**
   * EmailVerificationToken delete
   */
  export type EmailVerificationTokenDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
    /**
     * Filter which EmailVerificationToken to delete.
     */
    where: EmailVerificationTokenWhereUniqueInput
  }

  /**
   * EmailVerificationToken deleteMany
   */
  export type EmailVerificationTokenDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailVerificationTokens to delete
     */
    where?: EmailVerificationTokenWhereInput
    /**
     * Limit how many EmailVerificationTokens to delete.
     */
    limit?: number
  }

  /**
   * EmailVerificationToken without action
   */
  export type EmailVerificationTokenDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailVerificationToken
     */
    select?: EmailVerificationTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailVerificationToken
     */
    omit?: EmailVerificationTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailVerificationTokenInclude<ExtArgs> | null
  }


  /**
   * Model RefreshToken
   */

  export type AggregateRefreshToken = {
    _count: RefreshTokenCountAggregateOutputType | null
    _avg: RefreshTokenAvgAggregateOutputType | null
    _sum: RefreshTokenSumAggregateOutputType | null
    _min: RefreshTokenMinAggregateOutputType | null
    _max: RefreshTokenMaxAggregateOutputType | null
  }

  export type RefreshTokenAvgAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type RefreshTokenSumAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type RefreshTokenMinAggregateOutputType = {
    id: number | null
    userId: number | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type RefreshTokenMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type RefreshTokenCountAggregateOutputType = {
    id: number
    userId: number
    tokenHash: number
    expiresAt: number
    createdAt: number
    _all: number
  }


  export type RefreshTokenAvgAggregateInputType = {
    id?: true
    userId?: true
  }

  export type RefreshTokenSumAggregateInputType = {
    id?: true
    userId?: true
  }

  export type RefreshTokenMinAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type RefreshTokenMaxAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type RefreshTokenCountAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
    _all?: true
  }

  export type RefreshTokenAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RefreshToken to aggregate.
     */
    where?: RefreshTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RefreshTokens to fetch.
     */
    orderBy?: RefreshTokenOrderByWithRelationInput | RefreshTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RefreshTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RefreshTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RefreshTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned RefreshTokens
    **/
    _count?: true | RefreshTokenCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RefreshTokenAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RefreshTokenSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RefreshTokenMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RefreshTokenMaxAggregateInputType
  }

  export type GetRefreshTokenAggregateType<T extends RefreshTokenAggregateArgs> = {
        [P in keyof T & keyof AggregateRefreshToken]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRefreshToken[P]>
      : GetScalarType<T[P], AggregateRefreshToken[P]>
  }




  export type RefreshTokenGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RefreshTokenWhereInput
    orderBy?: RefreshTokenOrderByWithAggregationInput | RefreshTokenOrderByWithAggregationInput[]
    by: RefreshTokenScalarFieldEnum[] | RefreshTokenScalarFieldEnum
    having?: RefreshTokenScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RefreshTokenCountAggregateInputType | true
    _avg?: RefreshTokenAvgAggregateInputType
    _sum?: RefreshTokenSumAggregateInputType
    _min?: RefreshTokenMinAggregateInputType
    _max?: RefreshTokenMaxAggregateInputType
  }

  export type RefreshTokenGroupByOutputType = {
    id: number
    userId: number
    tokenHash: string
    expiresAt: Date
    createdAt: Date
    _count: RefreshTokenCountAggregateOutputType | null
    _avg: RefreshTokenAvgAggregateOutputType | null
    _sum: RefreshTokenSumAggregateOutputType | null
    _min: RefreshTokenMinAggregateOutputType | null
    _max: RefreshTokenMaxAggregateOutputType | null
  }

  type GetRefreshTokenGroupByPayload<T extends RefreshTokenGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RefreshTokenGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RefreshTokenGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RefreshTokenGroupByOutputType[P]>
            : GetScalarType<T[P], RefreshTokenGroupByOutputType[P]>
        }
      >
    >


  export type RefreshTokenSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["refreshToken"]>



  export type RefreshTokenSelectScalar = {
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }

  export type RefreshTokenOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "tokenHash" | "expiresAt" | "createdAt", ExtArgs["result"]["refreshToken"]>
  export type RefreshTokenInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $RefreshTokenPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "RefreshToken"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      tokenHash: string
      expiresAt: Date
      createdAt: Date
    }, ExtArgs["result"]["refreshToken"]>
    composites: {}
  }

  type RefreshTokenGetPayload<S extends boolean | null | undefined | RefreshTokenDefaultArgs> = $Result.GetResult<Prisma.$RefreshTokenPayload, S>

  type RefreshTokenCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<RefreshTokenFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: RefreshTokenCountAggregateInputType | true
    }

  export interface RefreshTokenDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['RefreshToken'], meta: { name: 'RefreshToken' } }
    /**
     * Find zero or one RefreshToken that matches the filter.
     * @param {RefreshTokenFindUniqueArgs} args - Arguments to find a RefreshToken
     * @example
     * // Get one RefreshToken
     * const refreshToken = await prisma.refreshToken.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RefreshTokenFindUniqueArgs>(args: SelectSubset<T, RefreshTokenFindUniqueArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one RefreshToken that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RefreshTokenFindUniqueOrThrowArgs} args - Arguments to find a RefreshToken
     * @example
     * // Get one RefreshToken
     * const refreshToken = await prisma.refreshToken.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RefreshTokenFindUniqueOrThrowArgs>(args: SelectSubset<T, RefreshTokenFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RefreshToken that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenFindFirstArgs} args - Arguments to find a RefreshToken
     * @example
     * // Get one RefreshToken
     * const refreshToken = await prisma.refreshToken.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RefreshTokenFindFirstArgs>(args?: SelectSubset<T, RefreshTokenFindFirstArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RefreshToken that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenFindFirstOrThrowArgs} args - Arguments to find a RefreshToken
     * @example
     * // Get one RefreshToken
     * const refreshToken = await prisma.refreshToken.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RefreshTokenFindFirstOrThrowArgs>(args?: SelectSubset<T, RefreshTokenFindFirstOrThrowArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more RefreshTokens that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RefreshTokens
     * const refreshTokens = await prisma.refreshToken.findMany()
     * 
     * // Get first 10 RefreshTokens
     * const refreshTokens = await prisma.refreshToken.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const refreshTokenWithIdOnly = await prisma.refreshToken.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RefreshTokenFindManyArgs>(args?: SelectSubset<T, RefreshTokenFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a RefreshToken.
     * @param {RefreshTokenCreateArgs} args - Arguments to create a RefreshToken.
     * @example
     * // Create one RefreshToken
     * const RefreshToken = await prisma.refreshToken.create({
     *   data: {
     *     // ... data to create a RefreshToken
     *   }
     * })
     * 
     */
    create<T extends RefreshTokenCreateArgs>(args: SelectSubset<T, RefreshTokenCreateArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many RefreshTokens.
     * @param {RefreshTokenCreateManyArgs} args - Arguments to create many RefreshTokens.
     * @example
     * // Create many RefreshTokens
     * const refreshToken = await prisma.refreshToken.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RefreshTokenCreateManyArgs>(args?: SelectSubset<T, RefreshTokenCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a RefreshToken.
     * @param {RefreshTokenDeleteArgs} args - Arguments to delete one RefreshToken.
     * @example
     * // Delete one RefreshToken
     * const RefreshToken = await prisma.refreshToken.delete({
     *   where: {
     *     // ... filter to delete one RefreshToken
     *   }
     * })
     * 
     */
    delete<T extends RefreshTokenDeleteArgs>(args: SelectSubset<T, RefreshTokenDeleteArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one RefreshToken.
     * @param {RefreshTokenUpdateArgs} args - Arguments to update one RefreshToken.
     * @example
     * // Update one RefreshToken
     * const refreshToken = await prisma.refreshToken.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RefreshTokenUpdateArgs>(args: SelectSubset<T, RefreshTokenUpdateArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more RefreshTokens.
     * @param {RefreshTokenDeleteManyArgs} args - Arguments to filter RefreshTokens to delete.
     * @example
     * // Delete a few RefreshTokens
     * const { count } = await prisma.refreshToken.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RefreshTokenDeleteManyArgs>(args?: SelectSubset<T, RefreshTokenDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RefreshTokens.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RefreshTokens
     * const refreshToken = await prisma.refreshToken.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RefreshTokenUpdateManyArgs>(args: SelectSubset<T, RefreshTokenUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one RefreshToken.
     * @param {RefreshTokenUpsertArgs} args - Arguments to update or create a RefreshToken.
     * @example
     * // Update or create a RefreshToken
     * const refreshToken = await prisma.refreshToken.upsert({
     *   create: {
     *     // ... data to create a RefreshToken
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RefreshToken we want to update
     *   }
     * })
     */
    upsert<T extends RefreshTokenUpsertArgs>(args: SelectSubset<T, RefreshTokenUpsertArgs<ExtArgs>>): Prisma__RefreshTokenClient<$Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of RefreshTokens.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenCountArgs} args - Arguments to filter RefreshTokens to count.
     * @example
     * // Count the number of RefreshTokens
     * const count = await prisma.refreshToken.count({
     *   where: {
     *     // ... the filter for the RefreshTokens we want to count
     *   }
     * })
    **/
    count<T extends RefreshTokenCountArgs>(
      args?: Subset<T, RefreshTokenCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RefreshTokenCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a RefreshToken.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RefreshTokenAggregateArgs>(args: Subset<T, RefreshTokenAggregateArgs>): Prisma.PrismaPromise<GetRefreshTokenAggregateType<T>>

    /**
     * Group by RefreshToken.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RefreshTokenGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RefreshTokenGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RefreshTokenGroupByArgs['orderBy'] }
        : { orderBy?: RefreshTokenGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RefreshTokenGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRefreshTokenGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the RefreshToken model
   */
  readonly fields: RefreshTokenFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RefreshToken.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RefreshTokenClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the RefreshToken model
   */
  interface RefreshTokenFieldRefs {
    readonly id: FieldRef<"RefreshToken", 'Int'>
    readonly userId: FieldRef<"RefreshToken", 'Int'>
    readonly tokenHash: FieldRef<"RefreshToken", 'String'>
    readonly expiresAt: FieldRef<"RefreshToken", 'DateTime'>
    readonly createdAt: FieldRef<"RefreshToken", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * RefreshToken findUnique
   */
  export type RefreshTokenFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter, which RefreshToken to fetch.
     */
    where: RefreshTokenWhereUniqueInput
  }

  /**
   * RefreshToken findUniqueOrThrow
   */
  export type RefreshTokenFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter, which RefreshToken to fetch.
     */
    where: RefreshTokenWhereUniqueInput
  }

  /**
   * RefreshToken findFirst
   */
  export type RefreshTokenFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter, which RefreshToken to fetch.
     */
    where?: RefreshTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RefreshTokens to fetch.
     */
    orderBy?: RefreshTokenOrderByWithRelationInput | RefreshTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RefreshTokens.
     */
    cursor?: RefreshTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RefreshTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RefreshTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RefreshTokens.
     */
    distinct?: RefreshTokenScalarFieldEnum | RefreshTokenScalarFieldEnum[]
  }

  /**
   * RefreshToken findFirstOrThrow
   */
  export type RefreshTokenFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter, which RefreshToken to fetch.
     */
    where?: RefreshTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RefreshTokens to fetch.
     */
    orderBy?: RefreshTokenOrderByWithRelationInput | RefreshTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RefreshTokens.
     */
    cursor?: RefreshTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RefreshTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RefreshTokens.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RefreshTokens.
     */
    distinct?: RefreshTokenScalarFieldEnum | RefreshTokenScalarFieldEnum[]
  }

  /**
   * RefreshToken findMany
   */
  export type RefreshTokenFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter, which RefreshTokens to fetch.
     */
    where?: RefreshTokenWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RefreshTokens to fetch.
     */
    orderBy?: RefreshTokenOrderByWithRelationInput | RefreshTokenOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing RefreshTokens.
     */
    cursor?: RefreshTokenWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RefreshTokens from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RefreshTokens.
     */
    skip?: number
    distinct?: RefreshTokenScalarFieldEnum | RefreshTokenScalarFieldEnum[]
  }

  /**
   * RefreshToken create
   */
  export type RefreshTokenCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * The data needed to create a RefreshToken.
     */
    data: XOR<RefreshTokenCreateInput, RefreshTokenUncheckedCreateInput>
  }

  /**
   * RefreshToken createMany
   */
  export type RefreshTokenCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many RefreshTokens.
     */
    data: RefreshTokenCreateManyInput | RefreshTokenCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RefreshToken update
   */
  export type RefreshTokenUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * The data needed to update a RefreshToken.
     */
    data: XOR<RefreshTokenUpdateInput, RefreshTokenUncheckedUpdateInput>
    /**
     * Choose, which RefreshToken to update.
     */
    where: RefreshTokenWhereUniqueInput
  }

  /**
   * RefreshToken updateMany
   */
  export type RefreshTokenUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update RefreshTokens.
     */
    data: XOR<RefreshTokenUpdateManyMutationInput, RefreshTokenUncheckedUpdateManyInput>
    /**
     * Filter which RefreshTokens to update
     */
    where?: RefreshTokenWhereInput
    /**
     * Limit how many RefreshTokens to update.
     */
    limit?: number
  }

  /**
   * RefreshToken upsert
   */
  export type RefreshTokenUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * The filter to search for the RefreshToken to update in case it exists.
     */
    where: RefreshTokenWhereUniqueInput
    /**
     * In case the RefreshToken found by the `where` argument doesn't exist, create a new RefreshToken with this data.
     */
    create: XOR<RefreshTokenCreateInput, RefreshTokenUncheckedCreateInput>
    /**
     * In case the RefreshToken was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RefreshTokenUpdateInput, RefreshTokenUncheckedUpdateInput>
  }

  /**
   * RefreshToken delete
   */
  export type RefreshTokenDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
    /**
     * Filter which RefreshToken to delete.
     */
    where: RefreshTokenWhereUniqueInput
  }

  /**
   * RefreshToken deleteMany
   */
  export type RefreshTokenDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RefreshTokens to delete
     */
    where?: RefreshTokenWhereInput
    /**
     * Limit how many RefreshTokens to delete.
     */
    limit?: number
  }

  /**
   * RefreshToken without action
   */
  export type RefreshTokenDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RefreshToken
     */
    select?: RefreshTokenSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RefreshToken
     */
    omit?: RefreshTokenOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RefreshTokenInclude<ExtArgs> | null
  }


  /**
   * Model LoginAttempt
   */

  export type AggregateLoginAttempt = {
    _count: LoginAttemptCountAggregateOutputType | null
    _avg: LoginAttemptAvgAggregateOutputType | null
    _sum: LoginAttemptSumAggregateOutputType | null
    _min: LoginAttemptMinAggregateOutputType | null
    _max: LoginAttemptMaxAggregateOutputType | null
  }

  export type LoginAttemptAvgAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type LoginAttemptSumAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type LoginAttemptMinAggregateOutputType = {
    id: number | null
    userId: number | null
    failedAt: Date | null
    trusted: boolean | null
    ipAddress: string | null
    userAgent: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type LoginAttemptMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    failedAt: Date | null
    trusted: boolean | null
    ipAddress: string | null
    userAgent: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type LoginAttemptCountAggregateOutputType = {
    id: number
    userId: number
    failedAt: number
    trusted: number
    ipAddress: number
    userAgent: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type LoginAttemptAvgAggregateInputType = {
    id?: true
    userId?: true
  }

  export type LoginAttemptSumAggregateInputType = {
    id?: true
    userId?: true
  }

  export type LoginAttemptMinAggregateInputType = {
    id?: true
    userId?: true
    failedAt?: true
    trusted?: true
    ipAddress?: true
    userAgent?: true
    createdAt?: true
    updatedAt?: true
  }

  export type LoginAttemptMaxAggregateInputType = {
    id?: true
    userId?: true
    failedAt?: true
    trusted?: true
    ipAddress?: true
    userAgent?: true
    createdAt?: true
    updatedAt?: true
  }

  export type LoginAttemptCountAggregateInputType = {
    id?: true
    userId?: true
    failedAt?: true
    trusted?: true
    ipAddress?: true
    userAgent?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type LoginAttemptAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LoginAttempt to aggregate.
     */
    where?: LoginAttemptWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LoginAttempts to fetch.
     */
    orderBy?: LoginAttemptOrderByWithRelationInput | LoginAttemptOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: LoginAttemptWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LoginAttempts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LoginAttempts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned LoginAttempts
    **/
    _count?: true | LoginAttemptCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: LoginAttemptAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: LoginAttemptSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: LoginAttemptMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: LoginAttemptMaxAggregateInputType
  }

  export type GetLoginAttemptAggregateType<T extends LoginAttemptAggregateArgs> = {
        [P in keyof T & keyof AggregateLoginAttempt]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLoginAttempt[P]>
      : GetScalarType<T[P], AggregateLoginAttempt[P]>
  }




  export type LoginAttemptGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LoginAttemptWhereInput
    orderBy?: LoginAttemptOrderByWithAggregationInput | LoginAttemptOrderByWithAggregationInput[]
    by: LoginAttemptScalarFieldEnum[] | LoginAttemptScalarFieldEnum
    having?: LoginAttemptScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: LoginAttemptCountAggregateInputType | true
    _avg?: LoginAttemptAvgAggregateInputType
    _sum?: LoginAttemptSumAggregateInputType
    _min?: LoginAttemptMinAggregateInputType
    _max?: LoginAttemptMaxAggregateInputType
  }

  export type LoginAttemptGroupByOutputType = {
    id: number
    userId: number
    failedAt: Date
    trusted: boolean
    ipAddress: string | null
    userAgent: string | null
    createdAt: Date
    updatedAt: Date
    _count: LoginAttemptCountAggregateOutputType | null
    _avg: LoginAttemptAvgAggregateOutputType | null
    _sum: LoginAttemptSumAggregateOutputType | null
    _min: LoginAttemptMinAggregateOutputType | null
    _max: LoginAttemptMaxAggregateOutputType | null
  }

  type GetLoginAttemptGroupByPayload<T extends LoginAttemptGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LoginAttemptGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof LoginAttemptGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], LoginAttemptGroupByOutputType[P]>
            : GetScalarType<T[P], LoginAttemptGroupByOutputType[P]>
        }
      >
    >


  export type LoginAttemptSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    failedAt?: boolean
    trusted?: boolean
    ipAddress?: boolean
    userAgent?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["loginAttempt"]>



  export type LoginAttemptSelectScalar = {
    id?: boolean
    userId?: boolean
    failedAt?: boolean
    trusted?: boolean
    ipAddress?: boolean
    userAgent?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type LoginAttemptOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "failedAt" | "trusted" | "ipAddress" | "userAgent" | "createdAt" | "updatedAt", ExtArgs["result"]["loginAttempt"]>
  export type LoginAttemptInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $LoginAttemptPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "LoginAttempt"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      failedAt: Date
      trusted: boolean
      ipAddress: string | null
      userAgent: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["loginAttempt"]>
    composites: {}
  }

  type LoginAttemptGetPayload<S extends boolean | null | undefined | LoginAttemptDefaultArgs> = $Result.GetResult<Prisma.$LoginAttemptPayload, S>

  type LoginAttemptCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LoginAttemptFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: LoginAttemptCountAggregateInputType | true
    }

  export interface LoginAttemptDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['LoginAttempt'], meta: { name: 'LoginAttempt' } }
    /**
     * Find zero or one LoginAttempt that matches the filter.
     * @param {LoginAttemptFindUniqueArgs} args - Arguments to find a LoginAttempt
     * @example
     * // Get one LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LoginAttemptFindUniqueArgs>(args: SelectSubset<T, LoginAttemptFindUniqueArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one LoginAttempt that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LoginAttemptFindUniqueOrThrowArgs} args - Arguments to find a LoginAttempt
     * @example
     * // Get one LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LoginAttemptFindUniqueOrThrowArgs>(args: SelectSubset<T, LoginAttemptFindUniqueOrThrowArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LoginAttempt that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptFindFirstArgs} args - Arguments to find a LoginAttempt
     * @example
     * // Get one LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LoginAttemptFindFirstArgs>(args?: SelectSubset<T, LoginAttemptFindFirstArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LoginAttempt that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptFindFirstOrThrowArgs} args - Arguments to find a LoginAttempt
     * @example
     * // Get one LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LoginAttemptFindFirstOrThrowArgs>(args?: SelectSubset<T, LoginAttemptFindFirstOrThrowArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more LoginAttempts that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LoginAttempts
     * const loginAttempts = await prisma.loginAttempt.findMany()
     * 
     * // Get first 10 LoginAttempts
     * const loginAttempts = await prisma.loginAttempt.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const loginAttemptWithIdOnly = await prisma.loginAttempt.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends LoginAttemptFindManyArgs>(args?: SelectSubset<T, LoginAttemptFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a LoginAttempt.
     * @param {LoginAttemptCreateArgs} args - Arguments to create a LoginAttempt.
     * @example
     * // Create one LoginAttempt
     * const LoginAttempt = await prisma.loginAttempt.create({
     *   data: {
     *     // ... data to create a LoginAttempt
     *   }
     * })
     * 
     */
    create<T extends LoginAttemptCreateArgs>(args: SelectSubset<T, LoginAttemptCreateArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many LoginAttempts.
     * @param {LoginAttemptCreateManyArgs} args - Arguments to create many LoginAttempts.
     * @example
     * // Create many LoginAttempts
     * const loginAttempt = await prisma.loginAttempt.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends LoginAttemptCreateManyArgs>(args?: SelectSubset<T, LoginAttemptCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a LoginAttempt.
     * @param {LoginAttemptDeleteArgs} args - Arguments to delete one LoginAttempt.
     * @example
     * // Delete one LoginAttempt
     * const LoginAttempt = await prisma.loginAttempt.delete({
     *   where: {
     *     // ... filter to delete one LoginAttempt
     *   }
     * })
     * 
     */
    delete<T extends LoginAttemptDeleteArgs>(args: SelectSubset<T, LoginAttemptDeleteArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one LoginAttempt.
     * @param {LoginAttemptUpdateArgs} args - Arguments to update one LoginAttempt.
     * @example
     * // Update one LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends LoginAttemptUpdateArgs>(args: SelectSubset<T, LoginAttemptUpdateArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more LoginAttempts.
     * @param {LoginAttemptDeleteManyArgs} args - Arguments to filter LoginAttempts to delete.
     * @example
     * // Delete a few LoginAttempts
     * const { count } = await prisma.loginAttempt.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends LoginAttemptDeleteManyArgs>(args?: SelectSubset<T, LoginAttemptDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LoginAttempts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LoginAttempts
     * const loginAttempt = await prisma.loginAttempt.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends LoginAttemptUpdateManyArgs>(args: SelectSubset<T, LoginAttemptUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one LoginAttempt.
     * @param {LoginAttemptUpsertArgs} args - Arguments to update or create a LoginAttempt.
     * @example
     * // Update or create a LoginAttempt
     * const loginAttempt = await prisma.loginAttempt.upsert({
     *   create: {
     *     // ... data to create a LoginAttempt
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LoginAttempt we want to update
     *   }
     * })
     */
    upsert<T extends LoginAttemptUpsertArgs>(args: SelectSubset<T, LoginAttemptUpsertArgs<ExtArgs>>): Prisma__LoginAttemptClient<$Result.GetResult<Prisma.$LoginAttemptPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of LoginAttempts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptCountArgs} args - Arguments to filter LoginAttempts to count.
     * @example
     * // Count the number of LoginAttempts
     * const count = await prisma.loginAttempt.count({
     *   where: {
     *     // ... the filter for the LoginAttempts we want to count
     *   }
     * })
    **/
    count<T extends LoginAttemptCountArgs>(
      args?: Subset<T, LoginAttemptCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], LoginAttemptCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a LoginAttempt.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends LoginAttemptAggregateArgs>(args: Subset<T, LoginAttemptAggregateArgs>): Prisma.PrismaPromise<GetLoginAttemptAggregateType<T>>

    /**
     * Group by LoginAttempt.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LoginAttemptGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends LoginAttemptGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: LoginAttemptGroupByArgs['orderBy'] }
        : { orderBy?: LoginAttemptGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, LoginAttemptGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLoginAttemptGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the LoginAttempt model
   */
  readonly fields: LoginAttemptFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LoginAttempt.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LoginAttemptClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the LoginAttempt model
   */
  interface LoginAttemptFieldRefs {
    readonly id: FieldRef<"LoginAttempt", 'Int'>
    readonly userId: FieldRef<"LoginAttempt", 'Int'>
    readonly failedAt: FieldRef<"LoginAttempt", 'DateTime'>
    readonly trusted: FieldRef<"LoginAttempt", 'Boolean'>
    readonly ipAddress: FieldRef<"LoginAttempt", 'String'>
    readonly userAgent: FieldRef<"LoginAttempt", 'String'>
    readonly createdAt: FieldRef<"LoginAttempt", 'DateTime'>
    readonly updatedAt: FieldRef<"LoginAttempt", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * LoginAttempt findUnique
   */
  export type LoginAttemptFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter, which LoginAttempt to fetch.
     */
    where: LoginAttemptWhereUniqueInput
  }

  /**
   * LoginAttempt findUniqueOrThrow
   */
  export type LoginAttemptFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter, which LoginAttempt to fetch.
     */
    where: LoginAttemptWhereUniqueInput
  }

  /**
   * LoginAttempt findFirst
   */
  export type LoginAttemptFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter, which LoginAttempt to fetch.
     */
    where?: LoginAttemptWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LoginAttempts to fetch.
     */
    orderBy?: LoginAttemptOrderByWithRelationInput | LoginAttemptOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LoginAttempts.
     */
    cursor?: LoginAttemptWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LoginAttempts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LoginAttempts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LoginAttempts.
     */
    distinct?: LoginAttemptScalarFieldEnum | LoginAttemptScalarFieldEnum[]
  }

  /**
   * LoginAttempt findFirstOrThrow
   */
  export type LoginAttemptFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter, which LoginAttempt to fetch.
     */
    where?: LoginAttemptWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LoginAttempts to fetch.
     */
    orderBy?: LoginAttemptOrderByWithRelationInput | LoginAttemptOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LoginAttempts.
     */
    cursor?: LoginAttemptWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LoginAttempts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LoginAttempts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LoginAttempts.
     */
    distinct?: LoginAttemptScalarFieldEnum | LoginAttemptScalarFieldEnum[]
  }

  /**
   * LoginAttempt findMany
   */
  export type LoginAttemptFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter, which LoginAttempts to fetch.
     */
    where?: LoginAttemptWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LoginAttempts to fetch.
     */
    orderBy?: LoginAttemptOrderByWithRelationInput | LoginAttemptOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing LoginAttempts.
     */
    cursor?: LoginAttemptWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LoginAttempts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LoginAttempts.
     */
    skip?: number
    distinct?: LoginAttemptScalarFieldEnum | LoginAttemptScalarFieldEnum[]
  }

  /**
   * LoginAttempt create
   */
  export type LoginAttemptCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * The data needed to create a LoginAttempt.
     */
    data: XOR<LoginAttemptCreateInput, LoginAttemptUncheckedCreateInput>
  }

  /**
   * LoginAttempt createMany
   */
  export type LoginAttemptCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many LoginAttempts.
     */
    data: LoginAttemptCreateManyInput | LoginAttemptCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LoginAttempt update
   */
  export type LoginAttemptUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * The data needed to update a LoginAttempt.
     */
    data: XOR<LoginAttemptUpdateInput, LoginAttemptUncheckedUpdateInput>
    /**
     * Choose, which LoginAttempt to update.
     */
    where: LoginAttemptWhereUniqueInput
  }

  /**
   * LoginAttempt updateMany
   */
  export type LoginAttemptUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update LoginAttempts.
     */
    data: XOR<LoginAttemptUpdateManyMutationInput, LoginAttemptUncheckedUpdateManyInput>
    /**
     * Filter which LoginAttempts to update
     */
    where?: LoginAttemptWhereInput
    /**
     * Limit how many LoginAttempts to update.
     */
    limit?: number
  }

  /**
   * LoginAttempt upsert
   */
  export type LoginAttemptUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * The filter to search for the LoginAttempt to update in case it exists.
     */
    where: LoginAttemptWhereUniqueInput
    /**
     * In case the LoginAttempt found by the `where` argument doesn't exist, create a new LoginAttempt with this data.
     */
    create: XOR<LoginAttemptCreateInput, LoginAttemptUncheckedCreateInput>
    /**
     * In case the LoginAttempt was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LoginAttemptUpdateInput, LoginAttemptUncheckedUpdateInput>
  }

  /**
   * LoginAttempt delete
   */
  export type LoginAttemptDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
    /**
     * Filter which LoginAttempt to delete.
     */
    where: LoginAttemptWhereUniqueInput
  }

  /**
   * LoginAttempt deleteMany
   */
  export type LoginAttemptDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LoginAttempts to delete
     */
    where?: LoginAttemptWhereInput
    /**
     * Limit how many LoginAttempts to delete.
     */
    limit?: number
  }

  /**
   * LoginAttempt without action
   */
  export type LoginAttemptDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LoginAttempt
     */
    select?: LoginAttemptSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LoginAttempt
     */
    omit?: LoginAttemptOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LoginAttemptInclude<ExtArgs> | null
  }


  /**
   * Model GeneratedImage
   */

  export type AggregateGeneratedImage = {
    _count: GeneratedImageCountAggregateOutputType | null
    _avg: GeneratedImageAvgAggregateOutputType | null
    _sum: GeneratedImageSumAggregateOutputType | null
    _min: GeneratedImageMinAggregateOutputType | null
    _max: GeneratedImageMaxAggregateOutputType | null
  }

  export type GeneratedImageAvgAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type GeneratedImageSumAggregateOutputType = {
    id: number | null
    userId: number | null
  }

  export type GeneratedImageMinAggregateOutputType = {
    id: number | null
    userId: number | null
    prompt: string | null
    translatedPrompt: string | null
    enhancedPrompt: string | null
    imageUrl: string | null
    model: string | null
    size: string | null
    ratio: string | null
    editData: string | null
    editedImageUrl: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type GeneratedImageMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    prompt: string | null
    translatedPrompt: string | null
    enhancedPrompt: string | null
    imageUrl: string | null
    model: string | null
    size: string | null
    ratio: string | null
    editData: string | null
    editedImageUrl: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type GeneratedImageCountAggregateOutputType = {
    id: number
    userId: number
    prompt: number
    translatedPrompt: number
    enhancedPrompt: number
    imageUrl: number
    model: number
    size: number
    ratio: number
    editData: number
    editedImageUrl: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type GeneratedImageAvgAggregateInputType = {
    id?: true
    userId?: true
  }

  export type GeneratedImageSumAggregateInputType = {
    id?: true
    userId?: true
  }

  export type GeneratedImageMinAggregateInputType = {
    id?: true
    userId?: true
    prompt?: true
    translatedPrompt?: true
    enhancedPrompt?: true
    imageUrl?: true
    model?: true
    size?: true
    ratio?: true
    editData?: true
    editedImageUrl?: true
    createdAt?: true
    updatedAt?: true
  }

  export type GeneratedImageMaxAggregateInputType = {
    id?: true
    userId?: true
    prompt?: true
    translatedPrompt?: true
    enhancedPrompt?: true
    imageUrl?: true
    model?: true
    size?: true
    ratio?: true
    editData?: true
    editedImageUrl?: true
    createdAt?: true
    updatedAt?: true
  }

  export type GeneratedImageCountAggregateInputType = {
    id?: true
    userId?: true
    prompt?: true
    translatedPrompt?: true
    enhancedPrompt?: true
    imageUrl?: true
    model?: true
    size?: true
    ratio?: true
    editData?: true
    editedImageUrl?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type GeneratedImageAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GeneratedImage to aggregate.
     */
    where?: GeneratedImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GeneratedImages to fetch.
     */
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: GeneratedImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GeneratedImages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GeneratedImages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned GeneratedImages
    **/
    _count?: true | GeneratedImageCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: GeneratedImageAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: GeneratedImageSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: GeneratedImageMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: GeneratedImageMaxAggregateInputType
  }

  export type GetGeneratedImageAggregateType<T extends GeneratedImageAggregateArgs> = {
        [P in keyof T & keyof AggregateGeneratedImage]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateGeneratedImage[P]>
      : GetScalarType<T[P], AggregateGeneratedImage[P]>
  }




  export type GeneratedImageGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GeneratedImageWhereInput
    orderBy?: GeneratedImageOrderByWithAggregationInput | GeneratedImageOrderByWithAggregationInput[]
    by: GeneratedImageScalarFieldEnum[] | GeneratedImageScalarFieldEnum
    having?: GeneratedImageScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: GeneratedImageCountAggregateInputType | true
    _avg?: GeneratedImageAvgAggregateInputType
    _sum?: GeneratedImageSumAggregateInputType
    _min?: GeneratedImageMinAggregateInputType
    _max?: GeneratedImageMaxAggregateInputType
  }

  export type GeneratedImageGroupByOutputType = {
    id: number
    userId: number
    prompt: string
    translatedPrompt: string | null
    enhancedPrompt: string | null
    imageUrl: string
    model: string
    size: string
    ratio: string
    editData: string | null
    editedImageUrl: string | null
    createdAt: Date
    updatedAt: Date
    _count: GeneratedImageCountAggregateOutputType | null
    _avg: GeneratedImageAvgAggregateOutputType | null
    _sum: GeneratedImageSumAggregateOutputType | null
    _min: GeneratedImageMinAggregateOutputType | null
    _max: GeneratedImageMaxAggregateOutputType | null
  }

  type GetGeneratedImageGroupByPayload<T extends GeneratedImageGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<GeneratedImageGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof GeneratedImageGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], GeneratedImageGroupByOutputType[P]>
            : GetScalarType<T[P], GeneratedImageGroupByOutputType[P]>
        }
      >
    >


  export type GeneratedImageSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    prompt?: boolean
    translatedPrompt?: boolean
    enhancedPrompt?: boolean
    imageUrl?: boolean
    model?: boolean
    size?: boolean
    ratio?: boolean
    editData?: boolean
    editedImageUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    likes?: boolean | GeneratedImage$likesArgs<ExtArgs>
    comments?: boolean | GeneratedImage$commentsArgs<ExtArgs>
    categories?: boolean | GeneratedImage$categoriesArgs<ExtArgs>
    notifications?: boolean | GeneratedImage$notificationsArgs<ExtArgs>
    imageJob?: boolean | GeneratedImage$imageJobArgs<ExtArgs>
    _count?: boolean | GeneratedImageCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["generatedImage"]>



  export type GeneratedImageSelectScalar = {
    id?: boolean
    userId?: boolean
    prompt?: boolean
    translatedPrompt?: boolean
    enhancedPrompt?: boolean
    imageUrl?: boolean
    model?: boolean
    size?: boolean
    ratio?: boolean
    editData?: boolean
    editedImageUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type GeneratedImageOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "prompt" | "translatedPrompt" | "enhancedPrompt" | "imageUrl" | "model" | "size" | "ratio" | "editData" | "editedImageUrl" | "createdAt" | "updatedAt", ExtArgs["result"]["generatedImage"]>
  export type GeneratedImageInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    likes?: boolean | GeneratedImage$likesArgs<ExtArgs>
    comments?: boolean | GeneratedImage$commentsArgs<ExtArgs>
    categories?: boolean | GeneratedImage$categoriesArgs<ExtArgs>
    notifications?: boolean | GeneratedImage$notificationsArgs<ExtArgs>
    imageJob?: boolean | GeneratedImage$imageJobArgs<ExtArgs>
    _count?: boolean | GeneratedImageCountOutputTypeDefaultArgs<ExtArgs>
  }

  export type $GeneratedImagePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "GeneratedImage"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      likes: Prisma.$ImageLikePayload<ExtArgs>[]
      comments: Prisma.$ImageCommentPayload<ExtArgs>[]
      categories: Prisma.$CategoryPayload<ExtArgs>[]
      notifications: Prisma.$NotificationPayload<ExtArgs>[]
      imageJob: Prisma.$ImageJobPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      prompt: string
      translatedPrompt: string | null
      enhancedPrompt: string | null
      imageUrl: string
      model: string
      size: string
      ratio: string
      editData: string | null
      editedImageUrl: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["generatedImage"]>
    composites: {}
  }

  type GeneratedImageGetPayload<S extends boolean | null | undefined | GeneratedImageDefaultArgs> = $Result.GetResult<Prisma.$GeneratedImagePayload, S>

  type GeneratedImageCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<GeneratedImageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: GeneratedImageCountAggregateInputType | true
    }

  export interface GeneratedImageDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['GeneratedImage'], meta: { name: 'GeneratedImage' } }
    /**
     * Find zero or one GeneratedImage that matches the filter.
     * @param {GeneratedImageFindUniqueArgs} args - Arguments to find a GeneratedImage
     * @example
     * // Get one GeneratedImage
     * const generatedImage = await prisma.generatedImage.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends GeneratedImageFindUniqueArgs>(args: SelectSubset<T, GeneratedImageFindUniqueArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one GeneratedImage that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {GeneratedImageFindUniqueOrThrowArgs} args - Arguments to find a GeneratedImage
     * @example
     * // Get one GeneratedImage
     * const generatedImage = await prisma.generatedImage.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends GeneratedImageFindUniqueOrThrowArgs>(args: SelectSubset<T, GeneratedImageFindUniqueOrThrowArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GeneratedImage that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageFindFirstArgs} args - Arguments to find a GeneratedImage
     * @example
     * // Get one GeneratedImage
     * const generatedImage = await prisma.generatedImage.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends GeneratedImageFindFirstArgs>(args?: SelectSubset<T, GeneratedImageFindFirstArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GeneratedImage that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageFindFirstOrThrowArgs} args - Arguments to find a GeneratedImage
     * @example
     * // Get one GeneratedImage
     * const generatedImage = await prisma.generatedImage.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends GeneratedImageFindFirstOrThrowArgs>(args?: SelectSubset<T, GeneratedImageFindFirstOrThrowArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more GeneratedImages that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all GeneratedImages
     * const generatedImages = await prisma.generatedImage.findMany()
     * 
     * // Get first 10 GeneratedImages
     * const generatedImages = await prisma.generatedImage.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const generatedImageWithIdOnly = await prisma.generatedImage.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends GeneratedImageFindManyArgs>(args?: SelectSubset<T, GeneratedImageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a GeneratedImage.
     * @param {GeneratedImageCreateArgs} args - Arguments to create a GeneratedImage.
     * @example
     * // Create one GeneratedImage
     * const GeneratedImage = await prisma.generatedImage.create({
     *   data: {
     *     // ... data to create a GeneratedImage
     *   }
     * })
     * 
     */
    create<T extends GeneratedImageCreateArgs>(args: SelectSubset<T, GeneratedImageCreateArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many GeneratedImages.
     * @param {GeneratedImageCreateManyArgs} args - Arguments to create many GeneratedImages.
     * @example
     * // Create many GeneratedImages
     * const generatedImage = await prisma.generatedImage.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends GeneratedImageCreateManyArgs>(args?: SelectSubset<T, GeneratedImageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a GeneratedImage.
     * @param {GeneratedImageDeleteArgs} args - Arguments to delete one GeneratedImage.
     * @example
     * // Delete one GeneratedImage
     * const GeneratedImage = await prisma.generatedImage.delete({
     *   where: {
     *     // ... filter to delete one GeneratedImage
     *   }
     * })
     * 
     */
    delete<T extends GeneratedImageDeleteArgs>(args: SelectSubset<T, GeneratedImageDeleteArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one GeneratedImage.
     * @param {GeneratedImageUpdateArgs} args - Arguments to update one GeneratedImage.
     * @example
     * // Update one GeneratedImage
     * const generatedImage = await prisma.generatedImage.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends GeneratedImageUpdateArgs>(args: SelectSubset<T, GeneratedImageUpdateArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more GeneratedImages.
     * @param {GeneratedImageDeleteManyArgs} args - Arguments to filter GeneratedImages to delete.
     * @example
     * // Delete a few GeneratedImages
     * const { count } = await prisma.generatedImage.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends GeneratedImageDeleteManyArgs>(args?: SelectSubset<T, GeneratedImageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GeneratedImages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many GeneratedImages
     * const generatedImage = await prisma.generatedImage.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends GeneratedImageUpdateManyArgs>(args: SelectSubset<T, GeneratedImageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one GeneratedImage.
     * @param {GeneratedImageUpsertArgs} args - Arguments to update or create a GeneratedImage.
     * @example
     * // Update or create a GeneratedImage
     * const generatedImage = await prisma.generatedImage.upsert({
     *   create: {
     *     // ... data to create a GeneratedImage
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the GeneratedImage we want to update
     *   }
     * })
     */
    upsert<T extends GeneratedImageUpsertArgs>(args: SelectSubset<T, GeneratedImageUpsertArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of GeneratedImages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageCountArgs} args - Arguments to filter GeneratedImages to count.
     * @example
     * // Count the number of GeneratedImages
     * const count = await prisma.generatedImage.count({
     *   where: {
     *     // ... the filter for the GeneratedImages we want to count
     *   }
     * })
    **/
    count<T extends GeneratedImageCountArgs>(
      args?: Subset<T, GeneratedImageCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], GeneratedImageCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a GeneratedImage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends GeneratedImageAggregateArgs>(args: Subset<T, GeneratedImageAggregateArgs>): Prisma.PrismaPromise<GetGeneratedImageAggregateType<T>>

    /**
     * Group by GeneratedImage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GeneratedImageGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends GeneratedImageGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: GeneratedImageGroupByArgs['orderBy'] }
        : { orderBy?: GeneratedImageGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, GeneratedImageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGeneratedImageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the GeneratedImage model
   */
  readonly fields: GeneratedImageFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for GeneratedImage.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__GeneratedImageClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    likes<T extends GeneratedImage$likesArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImage$likesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    comments<T extends GeneratedImage$commentsArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImage$commentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    categories<T extends GeneratedImage$categoriesArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImage$categoriesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    notifications<T extends GeneratedImage$notificationsArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImage$notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    imageJob<T extends GeneratedImage$imageJobArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImage$imageJobArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the GeneratedImage model
   */
  interface GeneratedImageFieldRefs {
    readonly id: FieldRef<"GeneratedImage", 'Int'>
    readonly userId: FieldRef<"GeneratedImage", 'Int'>
    readonly prompt: FieldRef<"GeneratedImage", 'String'>
    readonly translatedPrompt: FieldRef<"GeneratedImage", 'String'>
    readonly enhancedPrompt: FieldRef<"GeneratedImage", 'String'>
    readonly imageUrl: FieldRef<"GeneratedImage", 'String'>
    readonly model: FieldRef<"GeneratedImage", 'String'>
    readonly size: FieldRef<"GeneratedImage", 'String'>
    readonly ratio: FieldRef<"GeneratedImage", 'String'>
    readonly editData: FieldRef<"GeneratedImage", 'String'>
    readonly editedImageUrl: FieldRef<"GeneratedImage", 'String'>
    readonly createdAt: FieldRef<"GeneratedImage", 'DateTime'>
    readonly updatedAt: FieldRef<"GeneratedImage", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * GeneratedImage findUnique
   */
  export type GeneratedImageFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter, which GeneratedImage to fetch.
     */
    where: GeneratedImageWhereUniqueInput
  }

  /**
   * GeneratedImage findUniqueOrThrow
   */
  export type GeneratedImageFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter, which GeneratedImage to fetch.
     */
    where: GeneratedImageWhereUniqueInput
  }

  /**
   * GeneratedImage findFirst
   */
  export type GeneratedImageFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter, which GeneratedImage to fetch.
     */
    where?: GeneratedImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GeneratedImages to fetch.
     */
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GeneratedImages.
     */
    cursor?: GeneratedImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GeneratedImages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GeneratedImages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GeneratedImages.
     */
    distinct?: GeneratedImageScalarFieldEnum | GeneratedImageScalarFieldEnum[]
  }

  /**
   * GeneratedImage findFirstOrThrow
   */
  export type GeneratedImageFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter, which GeneratedImage to fetch.
     */
    where?: GeneratedImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GeneratedImages to fetch.
     */
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GeneratedImages.
     */
    cursor?: GeneratedImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GeneratedImages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GeneratedImages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GeneratedImages.
     */
    distinct?: GeneratedImageScalarFieldEnum | GeneratedImageScalarFieldEnum[]
  }

  /**
   * GeneratedImage findMany
   */
  export type GeneratedImageFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter, which GeneratedImages to fetch.
     */
    where?: GeneratedImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GeneratedImages to fetch.
     */
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing GeneratedImages.
     */
    cursor?: GeneratedImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GeneratedImages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GeneratedImages.
     */
    skip?: number
    distinct?: GeneratedImageScalarFieldEnum | GeneratedImageScalarFieldEnum[]
  }

  /**
   * GeneratedImage create
   */
  export type GeneratedImageCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * The data needed to create a GeneratedImage.
     */
    data: XOR<GeneratedImageCreateInput, GeneratedImageUncheckedCreateInput>
  }

  /**
   * GeneratedImage createMany
   */
  export type GeneratedImageCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many GeneratedImages.
     */
    data: GeneratedImageCreateManyInput | GeneratedImageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GeneratedImage update
   */
  export type GeneratedImageUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * The data needed to update a GeneratedImage.
     */
    data: XOR<GeneratedImageUpdateInput, GeneratedImageUncheckedUpdateInput>
    /**
     * Choose, which GeneratedImage to update.
     */
    where: GeneratedImageWhereUniqueInput
  }

  /**
   * GeneratedImage updateMany
   */
  export type GeneratedImageUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update GeneratedImages.
     */
    data: XOR<GeneratedImageUpdateManyMutationInput, GeneratedImageUncheckedUpdateManyInput>
    /**
     * Filter which GeneratedImages to update
     */
    where?: GeneratedImageWhereInput
    /**
     * Limit how many GeneratedImages to update.
     */
    limit?: number
  }

  /**
   * GeneratedImage upsert
   */
  export type GeneratedImageUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * The filter to search for the GeneratedImage to update in case it exists.
     */
    where: GeneratedImageWhereUniqueInput
    /**
     * In case the GeneratedImage found by the `where` argument doesn't exist, create a new GeneratedImage with this data.
     */
    create: XOR<GeneratedImageCreateInput, GeneratedImageUncheckedCreateInput>
    /**
     * In case the GeneratedImage was found with the provided `where` argument, update it with this data.
     */
    update: XOR<GeneratedImageUpdateInput, GeneratedImageUncheckedUpdateInput>
  }

  /**
   * GeneratedImage delete
   */
  export type GeneratedImageDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    /**
     * Filter which GeneratedImage to delete.
     */
    where: GeneratedImageWhereUniqueInput
  }

  /**
   * GeneratedImage deleteMany
   */
  export type GeneratedImageDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GeneratedImages to delete
     */
    where?: GeneratedImageWhereInput
    /**
     * Limit how many GeneratedImages to delete.
     */
    limit?: number
  }

  /**
   * GeneratedImage.likes
   */
  export type GeneratedImage$likesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    where?: ImageLikeWhereInput
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    cursor?: ImageLikeWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageLikeScalarFieldEnum | ImageLikeScalarFieldEnum[]
  }

  /**
   * GeneratedImage.comments
   */
  export type GeneratedImage$commentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    where?: ImageCommentWhereInput
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    cursor?: ImageCommentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * GeneratedImage.categories
   */
  export type GeneratedImage$categoriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    where?: CategoryWhereInput
    orderBy?: CategoryOrderByWithRelationInput | CategoryOrderByWithRelationInput[]
    cursor?: CategoryWhereUniqueInput
    take?: number
    skip?: number
    distinct?: CategoryScalarFieldEnum | CategoryScalarFieldEnum[]
  }

  /**
   * GeneratedImage.notifications
   */
  export type GeneratedImage$notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * GeneratedImage.imageJob
   */
  export type GeneratedImage$imageJobArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    where?: ImageJobWhereInput
  }

  /**
   * GeneratedImage without action
   */
  export type GeneratedImageDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
  }


  /**
   * Model ImageJob
   */

  export type AggregateImageJob = {
    _count: ImageJobCountAggregateOutputType | null
    _avg: ImageJobAvgAggregateOutputType | null
    _sum: ImageJobSumAggregateOutputType | null
    _min: ImageJobMinAggregateOutputType | null
    _max: ImageJobMaxAggregateOutputType | null
  }

  export type ImageJobAvgAggregateOutputType = {
    id: number | null
    userId: number | null
    creditCost: number | null
    attempts: number | null
    imageId: number | null
  }

  export type ImageJobSumAggregateOutputType = {
    id: number | null
    userId: number | null
    creditCost: number | null
    attempts: number | null
    imageId: number | null
  }

  export type ImageJobMinAggregateOutputType = {
    id: number | null
    userId: number | null
    kind: $Enums.ImageJobKind | null
    model: string | null
    prompt: string | null
    enhancePrompt: boolean | null
    enhancedPrompt: string | null
    ratio: string | null
    creditCost: number | null
    status: $Enums.ImageJobStatus | null
    attempts: number | null
    externalId: string | null
    progress: string | null
    error: string | null
    notifyOnFinish: boolean | null
    imageId: number | null
    startedAt: Date | null
    finishedAt: Date | null
    expiresAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageJobMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    kind: $Enums.ImageJobKind | null
    model: string | null
    prompt: string | null
    enhancePrompt: boolean | null
    enhancedPrompt: string | null
    ratio: string | null
    creditCost: number | null
    status: $Enums.ImageJobStatus | null
    attempts: number | null
    externalId: string | null
    progress: string | null
    error: string | null
    notifyOnFinish: boolean | null
    imageId: number | null
    startedAt: Date | null
    finishedAt: Date | null
    expiresAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageJobCountAggregateOutputType = {
    id: number
    userId: number
    kind: number
    inputs: number
    model: number
    prompt: number
    enhancePrompt: number
    enhancedPrompt: number
    ratio: number
    categorySlugs: number
    creditCost: number
    status: number
    attempts: number
    externalId: number
    progress: number
    error: number
    notifyOnFinish: number
    imageId: number
    startedAt: number
    finishedAt: number
    expiresAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ImageJobAvgAggregateInputType = {
    id?: true
    userId?: true
    creditCost?: true
    attempts?: true
    imageId?: true
  }

  export type ImageJobSumAggregateInputType = {
    id?: true
    userId?: true
    creditCost?: true
    attempts?: true
    imageId?: true
  }

  export type ImageJobMinAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    model?: true
    prompt?: true
    enhancePrompt?: true
    enhancedPrompt?: true
    ratio?: true
    creditCost?: true
    status?: true
    attempts?: true
    externalId?: true
    progress?: true
    error?: true
    notifyOnFinish?: true
    imageId?: true
    startedAt?: true
    finishedAt?: true
    expiresAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageJobMaxAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    model?: true
    prompt?: true
    enhancePrompt?: true
    enhancedPrompt?: true
    ratio?: true
    creditCost?: true
    status?: true
    attempts?: true
    externalId?: true
    progress?: true
    error?: true
    notifyOnFinish?: true
    imageId?: true
    startedAt?: true
    finishedAt?: true
    expiresAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageJobCountAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    inputs?: true
    model?: true
    prompt?: true
    enhancePrompt?: true
    enhancedPrompt?: true
    ratio?: true
    categorySlugs?: true
    creditCost?: true
    status?: true
    attempts?: true
    externalId?: true
    progress?: true
    error?: true
    notifyOnFinish?: true
    imageId?: true
    startedAt?: true
    finishedAt?: true
    expiresAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ImageJobAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageJob to aggregate.
     */
    where?: ImageJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageJobs to fetch.
     */
    orderBy?: ImageJobOrderByWithRelationInput | ImageJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ImageJobs
    **/
    _count?: true | ImageJobCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ImageJobAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ImageJobSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageJobMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageJobMaxAggregateInputType
  }

  export type GetImageJobAggregateType<T extends ImageJobAggregateArgs> = {
        [P in keyof T & keyof AggregateImageJob]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImageJob[P]>
      : GetScalarType<T[P], AggregateImageJob[P]>
  }




  export type ImageJobGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageJobWhereInput
    orderBy?: ImageJobOrderByWithAggregationInput | ImageJobOrderByWithAggregationInput[]
    by: ImageJobScalarFieldEnum[] | ImageJobScalarFieldEnum
    having?: ImageJobScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageJobCountAggregateInputType | true
    _avg?: ImageJobAvgAggregateInputType
    _sum?: ImageJobSumAggregateInputType
    _min?: ImageJobMinAggregateInputType
    _max?: ImageJobMaxAggregateInputType
  }

  export type ImageJobGroupByOutputType = {
    id: number
    userId: number
    kind: $Enums.ImageJobKind
    inputs: JsonValue | null
    model: string
    prompt: string
    enhancePrompt: boolean
    enhancedPrompt: string | null
    ratio: string
    categorySlugs: JsonValue | null
    creditCost: number
    status: $Enums.ImageJobStatus
    attempts: number
    externalId: string | null
    progress: string | null
    error: string | null
    notifyOnFinish: boolean
    imageId: number | null
    startedAt: Date | null
    finishedAt: Date | null
    expiresAt: Date
    createdAt: Date
    updatedAt: Date
    _count: ImageJobCountAggregateOutputType | null
    _avg: ImageJobAvgAggregateOutputType | null
    _sum: ImageJobSumAggregateOutputType | null
    _min: ImageJobMinAggregateOutputType | null
    _max: ImageJobMaxAggregateOutputType | null
  }

  type GetImageJobGroupByPayload<T extends ImageJobGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageJobGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageJobGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageJobGroupByOutputType[P]>
            : GetScalarType<T[P], ImageJobGroupByOutputType[P]>
        }
      >
    >


  export type ImageJobSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    kind?: boolean
    inputs?: boolean
    model?: boolean
    prompt?: boolean
    enhancePrompt?: boolean
    enhancedPrompt?: boolean
    ratio?: boolean
    categorySlugs?: boolean
    creditCost?: boolean
    status?: boolean
    attempts?: boolean
    externalId?: boolean
    progress?: boolean
    error?: boolean
    notifyOnFinish?: boolean
    imageId?: boolean
    startedAt?: boolean
    finishedAt?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | ImageJob$imageArgs<ExtArgs>
  }, ExtArgs["result"]["imageJob"]>



  export type ImageJobSelectScalar = {
    id?: boolean
    userId?: boolean
    kind?: boolean
    inputs?: boolean
    model?: boolean
    prompt?: boolean
    enhancePrompt?: boolean
    enhancedPrompt?: boolean
    ratio?: boolean
    categorySlugs?: boolean
    creditCost?: boolean
    status?: boolean
    attempts?: boolean
    externalId?: boolean
    progress?: boolean
    error?: boolean
    notifyOnFinish?: boolean
    imageId?: boolean
    startedAt?: boolean
    finishedAt?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ImageJobOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "kind" | "inputs" | "model" | "prompt" | "enhancePrompt" | "enhancedPrompt" | "ratio" | "categorySlugs" | "creditCost" | "status" | "attempts" | "externalId" | "progress" | "error" | "notifyOnFinish" | "imageId" | "startedAt" | "finishedAt" | "expiresAt" | "createdAt" | "updatedAt", ExtArgs["result"]["imageJob"]>
  export type ImageJobInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | ImageJob$imageArgs<ExtArgs>
  }

  export type $ImageJobPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ImageJob"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      image: Prisma.$GeneratedImagePayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      kind: $Enums.ImageJobKind
      inputs: Prisma.JsonValue | null
      model: string
      prompt: string
      enhancePrompt: boolean
      enhancedPrompt: string | null
      ratio: string
      categorySlugs: Prisma.JsonValue | null
      creditCost: number
      status: $Enums.ImageJobStatus
      attempts: number
      externalId: string | null
      progress: string | null
      error: string | null
      notifyOnFinish: boolean
      imageId: number | null
      startedAt: Date | null
      finishedAt: Date | null
      expiresAt: Date
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["imageJob"]>
    composites: {}
  }

  type ImageJobGetPayload<S extends boolean | null | undefined | ImageJobDefaultArgs> = $Result.GetResult<Prisma.$ImageJobPayload, S>

  type ImageJobCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageJobFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageJobCountAggregateInputType | true
    }

  export interface ImageJobDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ImageJob'], meta: { name: 'ImageJob' } }
    /**
     * Find zero or one ImageJob that matches the filter.
     * @param {ImageJobFindUniqueArgs} args - Arguments to find a ImageJob
     * @example
     * // Get one ImageJob
     * const imageJob = await prisma.imageJob.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageJobFindUniqueArgs>(args: SelectSubset<T, ImageJobFindUniqueArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ImageJob that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageJobFindUniqueOrThrowArgs} args - Arguments to find a ImageJob
     * @example
     * // Get one ImageJob
     * const imageJob = await prisma.imageJob.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageJobFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageJobFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageJob that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobFindFirstArgs} args - Arguments to find a ImageJob
     * @example
     * // Get one ImageJob
     * const imageJob = await prisma.imageJob.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageJobFindFirstArgs>(args?: SelectSubset<T, ImageJobFindFirstArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageJob that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobFindFirstOrThrowArgs} args - Arguments to find a ImageJob
     * @example
     * // Get one ImageJob
     * const imageJob = await prisma.imageJob.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageJobFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageJobFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ImageJobs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ImageJobs
     * const imageJobs = await prisma.imageJob.findMany()
     * 
     * // Get first 10 ImageJobs
     * const imageJobs = await prisma.imageJob.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageJobWithIdOnly = await prisma.imageJob.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageJobFindManyArgs>(args?: SelectSubset<T, ImageJobFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ImageJob.
     * @param {ImageJobCreateArgs} args - Arguments to create a ImageJob.
     * @example
     * // Create one ImageJob
     * const ImageJob = await prisma.imageJob.create({
     *   data: {
     *     // ... data to create a ImageJob
     *   }
     * })
     * 
     */
    create<T extends ImageJobCreateArgs>(args: SelectSubset<T, ImageJobCreateArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ImageJobs.
     * @param {ImageJobCreateManyArgs} args - Arguments to create many ImageJobs.
     * @example
     * // Create many ImageJobs
     * const imageJob = await prisma.imageJob.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageJobCreateManyArgs>(args?: SelectSubset<T, ImageJobCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a ImageJob.
     * @param {ImageJobDeleteArgs} args - Arguments to delete one ImageJob.
     * @example
     * // Delete one ImageJob
     * const ImageJob = await prisma.imageJob.delete({
     *   where: {
     *     // ... filter to delete one ImageJob
     *   }
     * })
     * 
     */
    delete<T extends ImageJobDeleteArgs>(args: SelectSubset<T, ImageJobDeleteArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ImageJob.
     * @param {ImageJobUpdateArgs} args - Arguments to update one ImageJob.
     * @example
     * // Update one ImageJob
     * const imageJob = await prisma.imageJob.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageJobUpdateArgs>(args: SelectSubset<T, ImageJobUpdateArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ImageJobs.
     * @param {ImageJobDeleteManyArgs} args - Arguments to filter ImageJobs to delete.
     * @example
     * // Delete a few ImageJobs
     * const { count } = await prisma.imageJob.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageJobDeleteManyArgs>(args?: SelectSubset<T, ImageJobDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageJobs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ImageJobs
     * const imageJob = await prisma.imageJob.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageJobUpdateManyArgs>(args: SelectSubset<T, ImageJobUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ImageJob.
     * @param {ImageJobUpsertArgs} args - Arguments to update or create a ImageJob.
     * @example
     * // Update or create a ImageJob
     * const imageJob = await prisma.imageJob.upsert({
     *   create: {
     *     // ... data to create a ImageJob
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ImageJob we want to update
     *   }
     * })
     */
    upsert<T extends ImageJobUpsertArgs>(args: SelectSubset<T, ImageJobUpsertArgs<ExtArgs>>): Prisma__ImageJobClient<$Result.GetResult<Prisma.$ImageJobPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ImageJobs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobCountArgs} args - Arguments to filter ImageJobs to count.
     * @example
     * // Count the number of ImageJobs
     * const count = await prisma.imageJob.count({
     *   where: {
     *     // ... the filter for the ImageJobs we want to count
     *   }
     * })
    **/
    count<T extends ImageJobCountArgs>(
      args?: Subset<T, ImageJobCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageJobCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ImageJob.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageJobAggregateArgs>(args: Subset<T, ImageJobAggregateArgs>): Prisma.PrismaPromise<GetImageJobAggregateType<T>>

    /**
     * Group by ImageJob.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageJobGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageJobGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageJobGroupByArgs['orderBy'] }
        : { orderBy?: ImageJobGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageJobGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageJobGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ImageJob model
   */
  readonly fields: ImageJobFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ImageJob.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageJobClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    image<T extends ImageJob$imageArgs<ExtArgs> = {}>(args?: Subset<T, ImageJob$imageArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ImageJob model
   */
  interface ImageJobFieldRefs {
    readonly id: FieldRef<"ImageJob", 'Int'>
    readonly userId: FieldRef<"ImageJob", 'Int'>
    readonly kind: FieldRef<"ImageJob", 'ImageJobKind'>
    readonly inputs: FieldRef<"ImageJob", 'Json'>
    readonly model: FieldRef<"ImageJob", 'String'>
    readonly prompt: FieldRef<"ImageJob", 'String'>
    readonly enhancePrompt: FieldRef<"ImageJob", 'Boolean'>
    readonly enhancedPrompt: FieldRef<"ImageJob", 'String'>
    readonly ratio: FieldRef<"ImageJob", 'String'>
    readonly categorySlugs: FieldRef<"ImageJob", 'Json'>
    readonly creditCost: FieldRef<"ImageJob", 'Int'>
    readonly status: FieldRef<"ImageJob", 'ImageJobStatus'>
    readonly attempts: FieldRef<"ImageJob", 'Int'>
    readonly externalId: FieldRef<"ImageJob", 'String'>
    readonly progress: FieldRef<"ImageJob", 'String'>
    readonly error: FieldRef<"ImageJob", 'String'>
    readonly notifyOnFinish: FieldRef<"ImageJob", 'Boolean'>
    readonly imageId: FieldRef<"ImageJob", 'Int'>
    readonly startedAt: FieldRef<"ImageJob", 'DateTime'>
    readonly finishedAt: FieldRef<"ImageJob", 'DateTime'>
    readonly expiresAt: FieldRef<"ImageJob", 'DateTime'>
    readonly createdAt: FieldRef<"ImageJob", 'DateTime'>
    readonly updatedAt: FieldRef<"ImageJob", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ImageJob findUnique
   */
  export type ImageJobFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter, which ImageJob to fetch.
     */
    where: ImageJobWhereUniqueInput
  }

  /**
   * ImageJob findUniqueOrThrow
   */
  export type ImageJobFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter, which ImageJob to fetch.
     */
    where: ImageJobWhereUniqueInput
  }

  /**
   * ImageJob findFirst
   */
  export type ImageJobFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter, which ImageJob to fetch.
     */
    where?: ImageJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageJobs to fetch.
     */
    orderBy?: ImageJobOrderByWithRelationInput | ImageJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageJobs.
     */
    cursor?: ImageJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageJobs.
     */
    distinct?: ImageJobScalarFieldEnum | ImageJobScalarFieldEnum[]
  }

  /**
   * ImageJob findFirstOrThrow
   */
  export type ImageJobFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter, which ImageJob to fetch.
     */
    where?: ImageJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageJobs to fetch.
     */
    orderBy?: ImageJobOrderByWithRelationInput | ImageJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageJobs.
     */
    cursor?: ImageJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageJobs.
     */
    distinct?: ImageJobScalarFieldEnum | ImageJobScalarFieldEnum[]
  }

  /**
   * ImageJob findMany
   */
  export type ImageJobFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter, which ImageJobs to fetch.
     */
    where?: ImageJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageJobs to fetch.
     */
    orderBy?: ImageJobOrderByWithRelationInput | ImageJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ImageJobs.
     */
    cursor?: ImageJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageJobs.
     */
    skip?: number
    distinct?: ImageJobScalarFieldEnum | ImageJobScalarFieldEnum[]
  }

  /**
   * ImageJob create
   */
  export type ImageJobCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * The data needed to create a ImageJob.
     */
    data: XOR<ImageJobCreateInput, ImageJobUncheckedCreateInput>
  }

  /**
   * ImageJob createMany
   */
  export type ImageJobCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ImageJobs.
     */
    data: ImageJobCreateManyInput | ImageJobCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageJob update
   */
  export type ImageJobUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * The data needed to update a ImageJob.
     */
    data: XOR<ImageJobUpdateInput, ImageJobUncheckedUpdateInput>
    /**
     * Choose, which ImageJob to update.
     */
    where: ImageJobWhereUniqueInput
  }

  /**
   * ImageJob updateMany
   */
  export type ImageJobUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ImageJobs.
     */
    data: XOR<ImageJobUpdateManyMutationInput, ImageJobUncheckedUpdateManyInput>
    /**
     * Filter which ImageJobs to update
     */
    where?: ImageJobWhereInput
    /**
     * Limit how many ImageJobs to update.
     */
    limit?: number
  }

  /**
   * ImageJob upsert
   */
  export type ImageJobUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * The filter to search for the ImageJob to update in case it exists.
     */
    where: ImageJobWhereUniqueInput
    /**
     * In case the ImageJob found by the `where` argument doesn't exist, create a new ImageJob with this data.
     */
    create: XOR<ImageJobCreateInput, ImageJobUncheckedCreateInput>
    /**
     * In case the ImageJob was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageJobUpdateInput, ImageJobUncheckedUpdateInput>
  }

  /**
   * ImageJob delete
   */
  export type ImageJobDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
    /**
     * Filter which ImageJob to delete.
     */
    where: ImageJobWhereUniqueInput
  }

  /**
   * ImageJob deleteMany
   */
  export type ImageJobDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageJobs to delete
     */
    where?: ImageJobWhereInput
    /**
     * Limit how many ImageJobs to delete.
     */
    limit?: number
  }

  /**
   * ImageJob.image
   */
  export type ImageJob$imageArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    where?: GeneratedImageWhereInput
  }

  /**
   * ImageJob without action
   */
  export type ImageJobDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageJob
     */
    select?: ImageJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageJob
     */
    omit?: ImageJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageJobInclude<ExtArgs> | null
  }


  /**
   * Model ImageLike
   */

  export type AggregateImageLike = {
    _count: ImageLikeCountAggregateOutputType | null
    _avg: ImageLikeAvgAggregateOutputType | null
    _sum: ImageLikeSumAggregateOutputType | null
    _min: ImageLikeMinAggregateOutputType | null
    _max: ImageLikeMaxAggregateOutputType | null
  }

  export type ImageLikeAvgAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
  }

  export type ImageLikeSumAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
  }

  export type ImageLikeMinAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    createdAt: Date | null
  }

  export type ImageLikeMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    createdAt: Date | null
  }

  export type ImageLikeCountAggregateOutputType = {
    id: number
    userId: number
    imageId: number
    createdAt: number
    _all: number
  }


  export type ImageLikeAvgAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
  }

  export type ImageLikeSumAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
  }

  export type ImageLikeMinAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    createdAt?: true
  }

  export type ImageLikeMaxAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    createdAt?: true
  }

  export type ImageLikeCountAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    createdAt?: true
    _all?: true
  }

  export type ImageLikeAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageLike to aggregate.
     */
    where?: ImageLikeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageLikes to fetch.
     */
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageLikeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageLikes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageLikes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ImageLikes
    **/
    _count?: true | ImageLikeCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ImageLikeAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ImageLikeSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageLikeMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageLikeMaxAggregateInputType
  }

  export type GetImageLikeAggregateType<T extends ImageLikeAggregateArgs> = {
        [P in keyof T & keyof AggregateImageLike]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImageLike[P]>
      : GetScalarType<T[P], AggregateImageLike[P]>
  }




  export type ImageLikeGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageLikeWhereInput
    orderBy?: ImageLikeOrderByWithAggregationInput | ImageLikeOrderByWithAggregationInput[]
    by: ImageLikeScalarFieldEnum[] | ImageLikeScalarFieldEnum
    having?: ImageLikeScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageLikeCountAggregateInputType | true
    _avg?: ImageLikeAvgAggregateInputType
    _sum?: ImageLikeSumAggregateInputType
    _min?: ImageLikeMinAggregateInputType
    _max?: ImageLikeMaxAggregateInputType
  }

  export type ImageLikeGroupByOutputType = {
    id: number
    userId: number
    imageId: number
    createdAt: Date
    _count: ImageLikeCountAggregateOutputType | null
    _avg: ImageLikeAvgAggregateOutputType | null
    _sum: ImageLikeSumAggregateOutputType | null
    _min: ImageLikeMinAggregateOutputType | null
    _max: ImageLikeMaxAggregateOutputType | null
  }

  type GetImageLikeGroupByPayload<T extends ImageLikeGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageLikeGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageLikeGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageLikeGroupByOutputType[P]>
            : GetScalarType<T[P], ImageLikeGroupByOutputType[P]>
        }
      >
    >


  export type ImageLikeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    imageId?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | GeneratedImageDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["imageLike"]>



  export type ImageLikeSelectScalar = {
    id?: boolean
    userId?: boolean
    imageId?: boolean
    createdAt?: boolean
  }

  export type ImageLikeOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "imageId" | "createdAt", ExtArgs["result"]["imageLike"]>
  export type ImageLikeInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | GeneratedImageDefaultArgs<ExtArgs>
  }

  export type $ImageLikePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ImageLike"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      image: Prisma.$GeneratedImagePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      imageId: number
      createdAt: Date
    }, ExtArgs["result"]["imageLike"]>
    composites: {}
  }

  type ImageLikeGetPayload<S extends boolean | null | undefined | ImageLikeDefaultArgs> = $Result.GetResult<Prisma.$ImageLikePayload, S>

  type ImageLikeCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageLikeFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageLikeCountAggregateInputType | true
    }

  export interface ImageLikeDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ImageLike'], meta: { name: 'ImageLike' } }
    /**
     * Find zero or one ImageLike that matches the filter.
     * @param {ImageLikeFindUniqueArgs} args - Arguments to find a ImageLike
     * @example
     * // Get one ImageLike
     * const imageLike = await prisma.imageLike.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageLikeFindUniqueArgs>(args: SelectSubset<T, ImageLikeFindUniqueArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ImageLike that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageLikeFindUniqueOrThrowArgs} args - Arguments to find a ImageLike
     * @example
     * // Get one ImageLike
     * const imageLike = await prisma.imageLike.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageLikeFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageLikeFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageLike that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeFindFirstArgs} args - Arguments to find a ImageLike
     * @example
     * // Get one ImageLike
     * const imageLike = await prisma.imageLike.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageLikeFindFirstArgs>(args?: SelectSubset<T, ImageLikeFindFirstArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageLike that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeFindFirstOrThrowArgs} args - Arguments to find a ImageLike
     * @example
     * // Get one ImageLike
     * const imageLike = await prisma.imageLike.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageLikeFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageLikeFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ImageLikes that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ImageLikes
     * const imageLikes = await prisma.imageLike.findMany()
     * 
     * // Get first 10 ImageLikes
     * const imageLikes = await prisma.imageLike.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageLikeWithIdOnly = await prisma.imageLike.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageLikeFindManyArgs>(args?: SelectSubset<T, ImageLikeFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ImageLike.
     * @param {ImageLikeCreateArgs} args - Arguments to create a ImageLike.
     * @example
     * // Create one ImageLike
     * const ImageLike = await prisma.imageLike.create({
     *   data: {
     *     // ... data to create a ImageLike
     *   }
     * })
     * 
     */
    create<T extends ImageLikeCreateArgs>(args: SelectSubset<T, ImageLikeCreateArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ImageLikes.
     * @param {ImageLikeCreateManyArgs} args - Arguments to create many ImageLikes.
     * @example
     * // Create many ImageLikes
     * const imageLike = await prisma.imageLike.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageLikeCreateManyArgs>(args?: SelectSubset<T, ImageLikeCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a ImageLike.
     * @param {ImageLikeDeleteArgs} args - Arguments to delete one ImageLike.
     * @example
     * // Delete one ImageLike
     * const ImageLike = await prisma.imageLike.delete({
     *   where: {
     *     // ... filter to delete one ImageLike
     *   }
     * })
     * 
     */
    delete<T extends ImageLikeDeleteArgs>(args: SelectSubset<T, ImageLikeDeleteArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ImageLike.
     * @param {ImageLikeUpdateArgs} args - Arguments to update one ImageLike.
     * @example
     * // Update one ImageLike
     * const imageLike = await prisma.imageLike.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageLikeUpdateArgs>(args: SelectSubset<T, ImageLikeUpdateArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ImageLikes.
     * @param {ImageLikeDeleteManyArgs} args - Arguments to filter ImageLikes to delete.
     * @example
     * // Delete a few ImageLikes
     * const { count } = await prisma.imageLike.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageLikeDeleteManyArgs>(args?: SelectSubset<T, ImageLikeDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageLikes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ImageLikes
     * const imageLike = await prisma.imageLike.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageLikeUpdateManyArgs>(args: SelectSubset<T, ImageLikeUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ImageLike.
     * @param {ImageLikeUpsertArgs} args - Arguments to update or create a ImageLike.
     * @example
     * // Update or create a ImageLike
     * const imageLike = await prisma.imageLike.upsert({
     *   create: {
     *     // ... data to create a ImageLike
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ImageLike we want to update
     *   }
     * })
     */
    upsert<T extends ImageLikeUpsertArgs>(args: SelectSubset<T, ImageLikeUpsertArgs<ExtArgs>>): Prisma__ImageLikeClient<$Result.GetResult<Prisma.$ImageLikePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ImageLikes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeCountArgs} args - Arguments to filter ImageLikes to count.
     * @example
     * // Count the number of ImageLikes
     * const count = await prisma.imageLike.count({
     *   where: {
     *     // ... the filter for the ImageLikes we want to count
     *   }
     * })
    **/
    count<T extends ImageLikeCountArgs>(
      args?: Subset<T, ImageLikeCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageLikeCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ImageLike.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageLikeAggregateArgs>(args: Subset<T, ImageLikeAggregateArgs>): Prisma.PrismaPromise<GetImageLikeAggregateType<T>>

    /**
     * Group by ImageLike.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageLikeGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageLikeGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageLikeGroupByArgs['orderBy'] }
        : { orderBy?: ImageLikeGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageLikeGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageLikeGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ImageLike model
   */
  readonly fields: ImageLikeFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ImageLike.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageLikeClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    image<T extends GeneratedImageDefaultArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImageDefaultArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ImageLike model
   */
  interface ImageLikeFieldRefs {
    readonly id: FieldRef<"ImageLike", 'Int'>
    readonly userId: FieldRef<"ImageLike", 'Int'>
    readonly imageId: FieldRef<"ImageLike", 'Int'>
    readonly createdAt: FieldRef<"ImageLike", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ImageLike findUnique
   */
  export type ImageLikeFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter, which ImageLike to fetch.
     */
    where: ImageLikeWhereUniqueInput
  }

  /**
   * ImageLike findUniqueOrThrow
   */
  export type ImageLikeFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter, which ImageLike to fetch.
     */
    where: ImageLikeWhereUniqueInput
  }

  /**
   * ImageLike findFirst
   */
  export type ImageLikeFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter, which ImageLike to fetch.
     */
    where?: ImageLikeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageLikes to fetch.
     */
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageLikes.
     */
    cursor?: ImageLikeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageLikes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageLikes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageLikes.
     */
    distinct?: ImageLikeScalarFieldEnum | ImageLikeScalarFieldEnum[]
  }

  /**
   * ImageLike findFirstOrThrow
   */
  export type ImageLikeFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter, which ImageLike to fetch.
     */
    where?: ImageLikeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageLikes to fetch.
     */
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageLikes.
     */
    cursor?: ImageLikeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageLikes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageLikes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageLikes.
     */
    distinct?: ImageLikeScalarFieldEnum | ImageLikeScalarFieldEnum[]
  }

  /**
   * ImageLike findMany
   */
  export type ImageLikeFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter, which ImageLikes to fetch.
     */
    where?: ImageLikeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageLikes to fetch.
     */
    orderBy?: ImageLikeOrderByWithRelationInput | ImageLikeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ImageLikes.
     */
    cursor?: ImageLikeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageLikes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageLikes.
     */
    skip?: number
    distinct?: ImageLikeScalarFieldEnum | ImageLikeScalarFieldEnum[]
  }

  /**
   * ImageLike create
   */
  export type ImageLikeCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * The data needed to create a ImageLike.
     */
    data: XOR<ImageLikeCreateInput, ImageLikeUncheckedCreateInput>
  }

  /**
   * ImageLike createMany
   */
  export type ImageLikeCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ImageLikes.
     */
    data: ImageLikeCreateManyInput | ImageLikeCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageLike update
   */
  export type ImageLikeUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * The data needed to update a ImageLike.
     */
    data: XOR<ImageLikeUpdateInput, ImageLikeUncheckedUpdateInput>
    /**
     * Choose, which ImageLike to update.
     */
    where: ImageLikeWhereUniqueInput
  }

  /**
   * ImageLike updateMany
   */
  export type ImageLikeUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ImageLikes.
     */
    data: XOR<ImageLikeUpdateManyMutationInput, ImageLikeUncheckedUpdateManyInput>
    /**
     * Filter which ImageLikes to update
     */
    where?: ImageLikeWhereInput
    /**
     * Limit how many ImageLikes to update.
     */
    limit?: number
  }

  /**
   * ImageLike upsert
   */
  export type ImageLikeUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * The filter to search for the ImageLike to update in case it exists.
     */
    where: ImageLikeWhereUniqueInput
    /**
     * In case the ImageLike found by the `where` argument doesn't exist, create a new ImageLike with this data.
     */
    create: XOR<ImageLikeCreateInput, ImageLikeUncheckedCreateInput>
    /**
     * In case the ImageLike was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageLikeUpdateInput, ImageLikeUncheckedUpdateInput>
  }

  /**
   * ImageLike delete
   */
  export type ImageLikeDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
    /**
     * Filter which ImageLike to delete.
     */
    where: ImageLikeWhereUniqueInput
  }

  /**
   * ImageLike deleteMany
   */
  export type ImageLikeDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageLikes to delete
     */
    where?: ImageLikeWhereInput
    /**
     * Limit how many ImageLikes to delete.
     */
    limit?: number
  }

  /**
   * ImageLike without action
   */
  export type ImageLikeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageLike
     */
    select?: ImageLikeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageLike
     */
    omit?: ImageLikeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageLikeInclude<ExtArgs> | null
  }


  /**
   * Model ImageComment
   */

  export type AggregateImageComment = {
    _count: ImageCommentCountAggregateOutputType | null
    _avg: ImageCommentAvgAggregateOutputType | null
    _sum: ImageCommentSumAggregateOutputType | null
    _min: ImageCommentMinAggregateOutputType | null
    _max: ImageCommentMaxAggregateOutputType | null
  }

  export type ImageCommentAvgAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    parentId: number | null
  }

  export type ImageCommentSumAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    parentId: number | null
  }

  export type ImageCommentMinAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    content: string | null
    parentId: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageCommentMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    imageId: number | null
    content: string | null
    parentId: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageCommentCountAggregateOutputType = {
    id: number
    userId: number
    imageId: number
    content: number
    parentId: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ImageCommentAvgAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    parentId?: true
  }

  export type ImageCommentSumAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    parentId?: true
  }

  export type ImageCommentMinAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    content?: true
    parentId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageCommentMaxAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    content?: true
    parentId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageCommentCountAggregateInputType = {
    id?: true
    userId?: true
    imageId?: true
    content?: true
    parentId?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ImageCommentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageComment to aggregate.
     */
    where?: ImageCommentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageComments to fetch.
     */
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageCommentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageComments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageComments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ImageComments
    **/
    _count?: true | ImageCommentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ImageCommentAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ImageCommentSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageCommentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageCommentMaxAggregateInputType
  }

  export type GetImageCommentAggregateType<T extends ImageCommentAggregateArgs> = {
        [P in keyof T & keyof AggregateImageComment]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImageComment[P]>
      : GetScalarType<T[P], AggregateImageComment[P]>
  }




  export type ImageCommentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageCommentWhereInput
    orderBy?: ImageCommentOrderByWithAggregationInput | ImageCommentOrderByWithAggregationInput[]
    by: ImageCommentScalarFieldEnum[] | ImageCommentScalarFieldEnum
    having?: ImageCommentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageCommentCountAggregateInputType | true
    _avg?: ImageCommentAvgAggregateInputType
    _sum?: ImageCommentSumAggregateInputType
    _min?: ImageCommentMinAggregateInputType
    _max?: ImageCommentMaxAggregateInputType
  }

  export type ImageCommentGroupByOutputType = {
    id: number
    userId: number
    imageId: number
    content: string
    parentId: number | null
    createdAt: Date
    updatedAt: Date
    _count: ImageCommentCountAggregateOutputType | null
    _avg: ImageCommentAvgAggregateOutputType | null
    _sum: ImageCommentSumAggregateOutputType | null
    _min: ImageCommentMinAggregateOutputType | null
    _max: ImageCommentMaxAggregateOutputType | null
  }

  type GetImageCommentGroupByPayload<T extends ImageCommentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageCommentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageCommentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageCommentGroupByOutputType[P]>
            : GetScalarType<T[P], ImageCommentGroupByOutputType[P]>
        }
      >
    >


  export type ImageCommentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    imageId?: boolean
    content?: boolean
    parentId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | GeneratedImageDefaultArgs<ExtArgs>
    parent?: boolean | ImageComment$parentArgs<ExtArgs>
    replies?: boolean | ImageComment$repliesArgs<ExtArgs>
    notifications?: boolean | ImageComment$notificationsArgs<ExtArgs>
    _count?: boolean | ImageCommentCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["imageComment"]>



  export type ImageCommentSelectScalar = {
    id?: boolean
    userId?: boolean
    imageId?: boolean
    content?: boolean
    parentId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ImageCommentOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "imageId" | "content" | "parentId" | "createdAt" | "updatedAt", ExtArgs["result"]["imageComment"]>
  export type ImageCommentInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    image?: boolean | GeneratedImageDefaultArgs<ExtArgs>
    parent?: boolean | ImageComment$parentArgs<ExtArgs>
    replies?: boolean | ImageComment$repliesArgs<ExtArgs>
    notifications?: boolean | ImageComment$notificationsArgs<ExtArgs>
    _count?: boolean | ImageCommentCountOutputTypeDefaultArgs<ExtArgs>
  }

  export type $ImageCommentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ImageComment"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      image: Prisma.$GeneratedImagePayload<ExtArgs>
      parent: Prisma.$ImageCommentPayload<ExtArgs> | null
      replies: Prisma.$ImageCommentPayload<ExtArgs>[]
      notifications: Prisma.$NotificationPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      imageId: number
      content: string
      parentId: number | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["imageComment"]>
    composites: {}
  }

  type ImageCommentGetPayload<S extends boolean | null | undefined | ImageCommentDefaultArgs> = $Result.GetResult<Prisma.$ImageCommentPayload, S>

  type ImageCommentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageCommentFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageCommentCountAggregateInputType | true
    }

  export interface ImageCommentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ImageComment'], meta: { name: 'ImageComment' } }
    /**
     * Find zero or one ImageComment that matches the filter.
     * @param {ImageCommentFindUniqueArgs} args - Arguments to find a ImageComment
     * @example
     * // Get one ImageComment
     * const imageComment = await prisma.imageComment.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageCommentFindUniqueArgs>(args: SelectSubset<T, ImageCommentFindUniqueArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ImageComment that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageCommentFindUniqueOrThrowArgs} args - Arguments to find a ImageComment
     * @example
     * // Get one ImageComment
     * const imageComment = await prisma.imageComment.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageCommentFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageCommentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageComment that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentFindFirstArgs} args - Arguments to find a ImageComment
     * @example
     * // Get one ImageComment
     * const imageComment = await prisma.imageComment.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageCommentFindFirstArgs>(args?: SelectSubset<T, ImageCommentFindFirstArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageComment that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentFindFirstOrThrowArgs} args - Arguments to find a ImageComment
     * @example
     * // Get one ImageComment
     * const imageComment = await prisma.imageComment.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageCommentFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageCommentFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ImageComments that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ImageComments
     * const imageComments = await prisma.imageComment.findMany()
     * 
     * // Get first 10 ImageComments
     * const imageComments = await prisma.imageComment.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageCommentWithIdOnly = await prisma.imageComment.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageCommentFindManyArgs>(args?: SelectSubset<T, ImageCommentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ImageComment.
     * @param {ImageCommentCreateArgs} args - Arguments to create a ImageComment.
     * @example
     * // Create one ImageComment
     * const ImageComment = await prisma.imageComment.create({
     *   data: {
     *     // ... data to create a ImageComment
     *   }
     * })
     * 
     */
    create<T extends ImageCommentCreateArgs>(args: SelectSubset<T, ImageCommentCreateArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ImageComments.
     * @param {ImageCommentCreateManyArgs} args - Arguments to create many ImageComments.
     * @example
     * // Create many ImageComments
     * const imageComment = await prisma.imageComment.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageCommentCreateManyArgs>(args?: SelectSubset<T, ImageCommentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a ImageComment.
     * @param {ImageCommentDeleteArgs} args - Arguments to delete one ImageComment.
     * @example
     * // Delete one ImageComment
     * const ImageComment = await prisma.imageComment.delete({
     *   where: {
     *     // ... filter to delete one ImageComment
     *   }
     * })
     * 
     */
    delete<T extends ImageCommentDeleteArgs>(args: SelectSubset<T, ImageCommentDeleteArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ImageComment.
     * @param {ImageCommentUpdateArgs} args - Arguments to update one ImageComment.
     * @example
     * // Update one ImageComment
     * const imageComment = await prisma.imageComment.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageCommentUpdateArgs>(args: SelectSubset<T, ImageCommentUpdateArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ImageComments.
     * @param {ImageCommentDeleteManyArgs} args - Arguments to filter ImageComments to delete.
     * @example
     * // Delete a few ImageComments
     * const { count } = await prisma.imageComment.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageCommentDeleteManyArgs>(args?: SelectSubset<T, ImageCommentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageComments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ImageComments
     * const imageComment = await prisma.imageComment.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageCommentUpdateManyArgs>(args: SelectSubset<T, ImageCommentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ImageComment.
     * @param {ImageCommentUpsertArgs} args - Arguments to update or create a ImageComment.
     * @example
     * // Update or create a ImageComment
     * const imageComment = await prisma.imageComment.upsert({
     *   create: {
     *     // ... data to create a ImageComment
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ImageComment we want to update
     *   }
     * })
     */
    upsert<T extends ImageCommentUpsertArgs>(args: SelectSubset<T, ImageCommentUpsertArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ImageComments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentCountArgs} args - Arguments to filter ImageComments to count.
     * @example
     * // Count the number of ImageComments
     * const count = await prisma.imageComment.count({
     *   where: {
     *     // ... the filter for the ImageComments we want to count
     *   }
     * })
    **/
    count<T extends ImageCommentCountArgs>(
      args?: Subset<T, ImageCommentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageCommentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ImageComment.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageCommentAggregateArgs>(args: Subset<T, ImageCommentAggregateArgs>): Prisma.PrismaPromise<GetImageCommentAggregateType<T>>

    /**
     * Group by ImageComment.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCommentGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageCommentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageCommentGroupByArgs['orderBy'] }
        : { orderBy?: ImageCommentGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageCommentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageCommentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ImageComment model
   */
  readonly fields: ImageCommentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ImageComment.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageCommentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    image<T extends GeneratedImageDefaultArgs<ExtArgs> = {}>(args?: Subset<T, GeneratedImageDefaultArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    parent<T extends ImageComment$parentArgs<ExtArgs> = {}>(args?: Subset<T, ImageComment$parentArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    replies<T extends ImageComment$repliesArgs<ExtArgs> = {}>(args?: Subset<T, ImageComment$repliesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    notifications<T extends ImageComment$notificationsArgs<ExtArgs> = {}>(args?: Subset<T, ImageComment$notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ImageComment model
   */
  interface ImageCommentFieldRefs {
    readonly id: FieldRef<"ImageComment", 'Int'>
    readonly userId: FieldRef<"ImageComment", 'Int'>
    readonly imageId: FieldRef<"ImageComment", 'Int'>
    readonly content: FieldRef<"ImageComment", 'String'>
    readonly parentId: FieldRef<"ImageComment", 'Int'>
    readonly createdAt: FieldRef<"ImageComment", 'DateTime'>
    readonly updatedAt: FieldRef<"ImageComment", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ImageComment findUnique
   */
  export type ImageCommentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter, which ImageComment to fetch.
     */
    where: ImageCommentWhereUniqueInput
  }

  /**
   * ImageComment findUniqueOrThrow
   */
  export type ImageCommentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter, which ImageComment to fetch.
     */
    where: ImageCommentWhereUniqueInput
  }

  /**
   * ImageComment findFirst
   */
  export type ImageCommentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter, which ImageComment to fetch.
     */
    where?: ImageCommentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageComments to fetch.
     */
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageComments.
     */
    cursor?: ImageCommentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageComments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageComments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageComments.
     */
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * ImageComment findFirstOrThrow
   */
  export type ImageCommentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter, which ImageComment to fetch.
     */
    where?: ImageCommentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageComments to fetch.
     */
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageComments.
     */
    cursor?: ImageCommentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageComments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageComments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageComments.
     */
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * ImageComment findMany
   */
  export type ImageCommentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter, which ImageComments to fetch.
     */
    where?: ImageCommentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageComments to fetch.
     */
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ImageComments.
     */
    cursor?: ImageCommentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageComments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageComments.
     */
    skip?: number
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * ImageComment create
   */
  export type ImageCommentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * The data needed to create a ImageComment.
     */
    data: XOR<ImageCommentCreateInput, ImageCommentUncheckedCreateInput>
  }

  /**
   * ImageComment createMany
   */
  export type ImageCommentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ImageComments.
     */
    data: ImageCommentCreateManyInput | ImageCommentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageComment update
   */
  export type ImageCommentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * The data needed to update a ImageComment.
     */
    data: XOR<ImageCommentUpdateInput, ImageCommentUncheckedUpdateInput>
    /**
     * Choose, which ImageComment to update.
     */
    where: ImageCommentWhereUniqueInput
  }

  /**
   * ImageComment updateMany
   */
  export type ImageCommentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ImageComments.
     */
    data: XOR<ImageCommentUpdateManyMutationInput, ImageCommentUncheckedUpdateManyInput>
    /**
     * Filter which ImageComments to update
     */
    where?: ImageCommentWhereInput
    /**
     * Limit how many ImageComments to update.
     */
    limit?: number
  }

  /**
   * ImageComment upsert
   */
  export type ImageCommentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * The filter to search for the ImageComment to update in case it exists.
     */
    where: ImageCommentWhereUniqueInput
    /**
     * In case the ImageComment found by the `where` argument doesn't exist, create a new ImageComment with this data.
     */
    create: XOR<ImageCommentCreateInput, ImageCommentUncheckedCreateInput>
    /**
     * In case the ImageComment was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageCommentUpdateInput, ImageCommentUncheckedUpdateInput>
  }

  /**
   * ImageComment delete
   */
  export type ImageCommentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    /**
     * Filter which ImageComment to delete.
     */
    where: ImageCommentWhereUniqueInput
  }

  /**
   * ImageComment deleteMany
   */
  export type ImageCommentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageComments to delete
     */
    where?: ImageCommentWhereInput
    /**
     * Limit how many ImageComments to delete.
     */
    limit?: number
  }

  /**
   * ImageComment.parent
   */
  export type ImageComment$parentArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    where?: ImageCommentWhereInput
  }

  /**
   * ImageComment.replies
   */
  export type ImageComment$repliesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    where?: ImageCommentWhereInput
    orderBy?: ImageCommentOrderByWithRelationInput | ImageCommentOrderByWithRelationInput[]
    cursor?: ImageCommentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageCommentScalarFieldEnum | ImageCommentScalarFieldEnum[]
  }

  /**
   * ImageComment.notifications
   */
  export type ImageComment$notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * ImageComment without action
   */
  export type ImageCommentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
  }


  /**
   * Model CreditSettings
   */

  export type AggregateCreditSettings = {
    _count: CreditSettingsCountAggregateOutputType | null
    _avg: CreditSettingsAvgAggregateOutputType | null
    _sum: CreditSettingsSumAggregateOutputType | null
    _min: CreditSettingsMinAggregateOutputType | null
    _max: CreditSettingsMaxAggregateOutputType | null
  }

  export type CreditSettingsAvgAggregateOutputType = {
    id: number | null
    dallE3: number | null
    stableDiffusionXl: number | null
    googleImagen: number | null
    nanoBanana: number | null
    zImage: number | null
    qwenImage21: number | null
    cloudDailyLimit: number | null
  }

  export type CreditSettingsSumAggregateOutputType = {
    id: number | null
    dallE3: number | null
    stableDiffusionXl: number | null
    googleImagen: number | null
    nanoBanana: number | null
    zImage: number | null
    qwenImage21: number | null
    cloudDailyLimit: number | null
  }

  export type CreditSettingsMinAggregateOutputType = {
    id: number | null
    dallE3: number | null
    stableDiffusionXl: number | null
    googleImagen: number | null
    nanoBanana: number | null
    zImage: number | null
    qwenImage21: number | null
    dallE3Enabled: boolean | null
    stableDiffusionXlEnabled: boolean | null
    googleImagenEnabled: boolean | null
    nanoBananaEnabled: boolean | null
    zImageEnabled: boolean | null
    qwenImage21Enabled: boolean | null
    cloudDailyLimit: number | null
    updatedAt: Date | null
  }

  export type CreditSettingsMaxAggregateOutputType = {
    id: number | null
    dallE3: number | null
    stableDiffusionXl: number | null
    googleImagen: number | null
    nanoBanana: number | null
    zImage: number | null
    qwenImage21: number | null
    dallE3Enabled: boolean | null
    stableDiffusionXlEnabled: boolean | null
    googleImagenEnabled: boolean | null
    nanoBananaEnabled: boolean | null
    zImageEnabled: boolean | null
    qwenImage21Enabled: boolean | null
    cloudDailyLimit: number | null
    updatedAt: Date | null
  }

  export type CreditSettingsCountAggregateOutputType = {
    id: number
    dallE3: number
    stableDiffusionXl: number
    googleImagen: number
    nanoBanana: number
    zImage: number
    qwenImage21: number
    dallE3Enabled: number
    stableDiffusionXlEnabled: number
    googleImagenEnabled: number
    nanoBananaEnabled: number
    zImageEnabled: number
    qwenImage21Enabled: number
    cloudDailyLimit: number
    updatedAt: number
    _all: number
  }


  export type CreditSettingsAvgAggregateInputType = {
    id?: true
    dallE3?: true
    stableDiffusionXl?: true
    googleImagen?: true
    nanoBanana?: true
    zImage?: true
    qwenImage21?: true
    cloudDailyLimit?: true
  }

  export type CreditSettingsSumAggregateInputType = {
    id?: true
    dallE3?: true
    stableDiffusionXl?: true
    googleImagen?: true
    nanoBanana?: true
    zImage?: true
    qwenImage21?: true
    cloudDailyLimit?: true
  }

  export type CreditSettingsMinAggregateInputType = {
    id?: true
    dallE3?: true
    stableDiffusionXl?: true
    googleImagen?: true
    nanoBanana?: true
    zImage?: true
    qwenImage21?: true
    dallE3Enabled?: true
    stableDiffusionXlEnabled?: true
    googleImagenEnabled?: true
    nanoBananaEnabled?: true
    zImageEnabled?: true
    qwenImage21Enabled?: true
    cloudDailyLimit?: true
    updatedAt?: true
  }

  export type CreditSettingsMaxAggregateInputType = {
    id?: true
    dallE3?: true
    stableDiffusionXl?: true
    googleImagen?: true
    nanoBanana?: true
    zImage?: true
    qwenImage21?: true
    dallE3Enabled?: true
    stableDiffusionXlEnabled?: true
    googleImagenEnabled?: true
    nanoBananaEnabled?: true
    zImageEnabled?: true
    qwenImage21Enabled?: true
    cloudDailyLimit?: true
    updatedAt?: true
  }

  export type CreditSettingsCountAggregateInputType = {
    id?: true
    dallE3?: true
    stableDiffusionXl?: true
    googleImagen?: true
    nanoBanana?: true
    zImage?: true
    qwenImage21?: true
    dallE3Enabled?: true
    stableDiffusionXlEnabled?: true
    googleImagenEnabled?: true
    nanoBananaEnabled?: true
    zImageEnabled?: true
    qwenImage21Enabled?: true
    cloudDailyLimit?: true
    updatedAt?: true
    _all?: true
  }

  export type CreditSettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreditSettings to aggregate.
     */
    where?: CreditSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreditSettings to fetch.
     */
    orderBy?: CreditSettingsOrderByWithRelationInput | CreditSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreditSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreditSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreditSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreditSettings
    **/
    _count?: true | CreditSettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: CreditSettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: CreditSettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreditSettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreditSettingsMaxAggregateInputType
  }

  export type GetCreditSettingsAggregateType<T extends CreditSettingsAggregateArgs> = {
        [P in keyof T & keyof AggregateCreditSettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreditSettings[P]>
      : GetScalarType<T[P], AggregateCreditSettings[P]>
  }




  export type CreditSettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreditSettingsWhereInput
    orderBy?: CreditSettingsOrderByWithAggregationInput | CreditSettingsOrderByWithAggregationInput[]
    by: CreditSettingsScalarFieldEnum[] | CreditSettingsScalarFieldEnum
    having?: CreditSettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreditSettingsCountAggregateInputType | true
    _avg?: CreditSettingsAvgAggregateInputType
    _sum?: CreditSettingsSumAggregateInputType
    _min?: CreditSettingsMinAggregateInputType
    _max?: CreditSettingsMaxAggregateInputType
  }

  export type CreditSettingsGroupByOutputType = {
    id: number
    dallE3: number
    stableDiffusionXl: number
    googleImagen: number
    nanoBanana: number
    zImage: number
    qwenImage21: number
    dallE3Enabled: boolean
    stableDiffusionXlEnabled: boolean
    googleImagenEnabled: boolean
    nanoBananaEnabled: boolean
    zImageEnabled: boolean
    qwenImage21Enabled: boolean
    cloudDailyLimit: number | null
    updatedAt: Date
    _count: CreditSettingsCountAggregateOutputType | null
    _avg: CreditSettingsAvgAggregateOutputType | null
    _sum: CreditSettingsSumAggregateOutputType | null
    _min: CreditSettingsMinAggregateOutputType | null
    _max: CreditSettingsMaxAggregateOutputType | null
  }

  type GetCreditSettingsGroupByPayload<T extends CreditSettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreditSettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreditSettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreditSettingsGroupByOutputType[P]>
            : GetScalarType<T[P], CreditSettingsGroupByOutputType[P]>
        }
      >
    >


  export type CreditSettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    dallE3?: boolean
    stableDiffusionXl?: boolean
    googleImagen?: boolean
    nanoBanana?: boolean
    zImage?: boolean
    qwenImage21?: boolean
    dallE3Enabled?: boolean
    stableDiffusionXlEnabled?: boolean
    googleImagenEnabled?: boolean
    nanoBananaEnabled?: boolean
    zImageEnabled?: boolean
    qwenImage21Enabled?: boolean
    cloudDailyLimit?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["creditSettings"]>



  export type CreditSettingsSelectScalar = {
    id?: boolean
    dallE3?: boolean
    stableDiffusionXl?: boolean
    googleImagen?: boolean
    nanoBanana?: boolean
    zImage?: boolean
    qwenImage21?: boolean
    dallE3Enabled?: boolean
    stableDiffusionXlEnabled?: boolean
    googleImagenEnabled?: boolean
    nanoBananaEnabled?: boolean
    zImageEnabled?: boolean
    qwenImage21Enabled?: boolean
    cloudDailyLimit?: boolean
    updatedAt?: boolean
  }

  export type CreditSettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "dallE3" | "stableDiffusionXl" | "googleImagen" | "nanoBanana" | "zImage" | "qwenImage21" | "dallE3Enabled" | "stableDiffusionXlEnabled" | "googleImagenEnabled" | "nanoBananaEnabled" | "zImageEnabled" | "qwenImage21Enabled" | "cloudDailyLimit" | "updatedAt", ExtArgs["result"]["creditSettings"]>

  export type $CreditSettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreditSettings"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: number
      dallE3: number
      stableDiffusionXl: number
      googleImagen: number
      nanoBanana: number
      zImage: number
      qwenImage21: number
      dallE3Enabled: boolean
      stableDiffusionXlEnabled: boolean
      googleImagenEnabled: boolean
      nanoBananaEnabled: boolean
      zImageEnabled: boolean
      qwenImage21Enabled: boolean
      cloudDailyLimit: number | null
      updatedAt: Date
    }, ExtArgs["result"]["creditSettings"]>
    composites: {}
  }

  type CreditSettingsGetPayload<S extends boolean | null | undefined | CreditSettingsDefaultArgs> = $Result.GetResult<Prisma.$CreditSettingsPayload, S>

  type CreditSettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreditSettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreditSettingsCountAggregateInputType | true
    }

  export interface CreditSettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreditSettings'], meta: { name: 'CreditSettings' } }
    /**
     * Find zero or one CreditSettings that matches the filter.
     * @param {CreditSettingsFindUniqueArgs} args - Arguments to find a CreditSettings
     * @example
     * // Get one CreditSettings
     * const creditSettings = await prisma.creditSettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreditSettingsFindUniqueArgs>(args: SelectSubset<T, CreditSettingsFindUniqueArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreditSettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreditSettingsFindUniqueOrThrowArgs} args - Arguments to find a CreditSettings
     * @example
     * // Get one CreditSettings
     * const creditSettings = await prisma.creditSettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreditSettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, CreditSettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreditSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsFindFirstArgs} args - Arguments to find a CreditSettings
     * @example
     * // Get one CreditSettings
     * const creditSettings = await prisma.creditSettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreditSettingsFindFirstArgs>(args?: SelectSubset<T, CreditSettingsFindFirstArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreditSettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsFindFirstOrThrowArgs} args - Arguments to find a CreditSettings
     * @example
     * // Get one CreditSettings
     * const creditSettings = await prisma.creditSettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreditSettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, CreditSettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreditSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreditSettings
     * const creditSettings = await prisma.creditSettings.findMany()
     * 
     * // Get first 10 CreditSettings
     * const creditSettings = await prisma.creditSettings.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const creditSettingsWithIdOnly = await prisma.creditSettings.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CreditSettingsFindManyArgs>(args?: SelectSubset<T, CreditSettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreditSettings.
     * @param {CreditSettingsCreateArgs} args - Arguments to create a CreditSettings.
     * @example
     * // Create one CreditSettings
     * const CreditSettings = await prisma.creditSettings.create({
     *   data: {
     *     // ... data to create a CreditSettings
     *   }
     * })
     * 
     */
    create<T extends CreditSettingsCreateArgs>(args: SelectSubset<T, CreditSettingsCreateArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreditSettings.
     * @param {CreditSettingsCreateManyArgs} args - Arguments to create many CreditSettings.
     * @example
     * // Create many CreditSettings
     * const creditSettings = await prisma.creditSettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreditSettingsCreateManyArgs>(args?: SelectSubset<T, CreditSettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a CreditSettings.
     * @param {CreditSettingsDeleteArgs} args - Arguments to delete one CreditSettings.
     * @example
     * // Delete one CreditSettings
     * const CreditSettings = await prisma.creditSettings.delete({
     *   where: {
     *     // ... filter to delete one CreditSettings
     *   }
     * })
     * 
     */
    delete<T extends CreditSettingsDeleteArgs>(args: SelectSubset<T, CreditSettingsDeleteArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreditSettings.
     * @param {CreditSettingsUpdateArgs} args - Arguments to update one CreditSettings.
     * @example
     * // Update one CreditSettings
     * const creditSettings = await prisma.creditSettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreditSettingsUpdateArgs>(args: SelectSubset<T, CreditSettingsUpdateArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreditSettings.
     * @param {CreditSettingsDeleteManyArgs} args - Arguments to filter CreditSettings to delete.
     * @example
     * // Delete a few CreditSettings
     * const { count } = await prisma.creditSettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreditSettingsDeleteManyArgs>(args?: SelectSubset<T, CreditSettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreditSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreditSettings
     * const creditSettings = await prisma.creditSettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreditSettingsUpdateManyArgs>(args: SelectSubset<T, CreditSettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one CreditSettings.
     * @param {CreditSettingsUpsertArgs} args - Arguments to update or create a CreditSettings.
     * @example
     * // Update or create a CreditSettings
     * const creditSettings = await prisma.creditSettings.upsert({
     *   create: {
     *     // ... data to create a CreditSettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreditSettings we want to update
     *   }
     * })
     */
    upsert<T extends CreditSettingsUpsertArgs>(args: SelectSubset<T, CreditSettingsUpsertArgs<ExtArgs>>): Prisma__CreditSettingsClient<$Result.GetResult<Prisma.$CreditSettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreditSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsCountArgs} args - Arguments to filter CreditSettings to count.
     * @example
     * // Count the number of CreditSettings
     * const count = await prisma.creditSettings.count({
     *   where: {
     *     // ... the filter for the CreditSettings we want to count
     *   }
     * })
    **/
    count<T extends CreditSettingsCountArgs>(
      args?: Subset<T, CreditSettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreditSettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreditSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CreditSettingsAggregateArgs>(args: Subset<T, CreditSettingsAggregateArgs>): Prisma.PrismaPromise<GetCreditSettingsAggregateType<T>>

    /**
     * Group by CreditSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreditSettingsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CreditSettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreditSettingsGroupByArgs['orderBy'] }
        : { orderBy?: CreditSettingsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CreditSettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreditSettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreditSettings model
   */
  readonly fields: CreditSettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreditSettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreditSettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the CreditSettings model
   */
  interface CreditSettingsFieldRefs {
    readonly id: FieldRef<"CreditSettings", 'Int'>
    readonly dallE3: FieldRef<"CreditSettings", 'Int'>
    readonly stableDiffusionXl: FieldRef<"CreditSettings", 'Int'>
    readonly googleImagen: FieldRef<"CreditSettings", 'Int'>
    readonly nanoBanana: FieldRef<"CreditSettings", 'Int'>
    readonly zImage: FieldRef<"CreditSettings", 'Int'>
    readonly qwenImage21: FieldRef<"CreditSettings", 'Int'>
    readonly dallE3Enabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly stableDiffusionXlEnabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly googleImagenEnabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly nanoBananaEnabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly zImageEnabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly qwenImage21Enabled: FieldRef<"CreditSettings", 'Boolean'>
    readonly cloudDailyLimit: FieldRef<"CreditSettings", 'Int'>
    readonly updatedAt: FieldRef<"CreditSettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreditSettings findUnique
   */
  export type CreditSettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter, which CreditSettings to fetch.
     */
    where: CreditSettingsWhereUniqueInput
  }

  /**
   * CreditSettings findUniqueOrThrow
   */
  export type CreditSettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter, which CreditSettings to fetch.
     */
    where: CreditSettingsWhereUniqueInput
  }

  /**
   * CreditSettings findFirst
   */
  export type CreditSettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter, which CreditSettings to fetch.
     */
    where?: CreditSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreditSettings to fetch.
     */
    orderBy?: CreditSettingsOrderByWithRelationInput | CreditSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreditSettings.
     */
    cursor?: CreditSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreditSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreditSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreditSettings.
     */
    distinct?: CreditSettingsScalarFieldEnum | CreditSettingsScalarFieldEnum[]
  }

  /**
   * CreditSettings findFirstOrThrow
   */
  export type CreditSettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter, which CreditSettings to fetch.
     */
    where?: CreditSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreditSettings to fetch.
     */
    orderBy?: CreditSettingsOrderByWithRelationInput | CreditSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreditSettings.
     */
    cursor?: CreditSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreditSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreditSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreditSettings.
     */
    distinct?: CreditSettingsScalarFieldEnum | CreditSettingsScalarFieldEnum[]
  }

  /**
   * CreditSettings findMany
   */
  export type CreditSettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter, which CreditSettings to fetch.
     */
    where?: CreditSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreditSettings to fetch.
     */
    orderBy?: CreditSettingsOrderByWithRelationInput | CreditSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreditSettings.
     */
    cursor?: CreditSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreditSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreditSettings.
     */
    skip?: number
    distinct?: CreditSettingsScalarFieldEnum | CreditSettingsScalarFieldEnum[]
  }

  /**
   * CreditSettings create
   */
  export type CreditSettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * The data needed to create a CreditSettings.
     */
    data: XOR<CreditSettingsCreateInput, CreditSettingsUncheckedCreateInput>
  }

  /**
   * CreditSettings createMany
   */
  export type CreditSettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreditSettings.
     */
    data: CreditSettingsCreateManyInput | CreditSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreditSettings update
   */
  export type CreditSettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * The data needed to update a CreditSettings.
     */
    data: XOR<CreditSettingsUpdateInput, CreditSettingsUncheckedUpdateInput>
    /**
     * Choose, which CreditSettings to update.
     */
    where: CreditSettingsWhereUniqueInput
  }

  /**
   * CreditSettings updateMany
   */
  export type CreditSettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreditSettings.
     */
    data: XOR<CreditSettingsUpdateManyMutationInput, CreditSettingsUncheckedUpdateManyInput>
    /**
     * Filter which CreditSettings to update
     */
    where?: CreditSettingsWhereInput
    /**
     * Limit how many CreditSettings to update.
     */
    limit?: number
  }

  /**
   * CreditSettings upsert
   */
  export type CreditSettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * The filter to search for the CreditSettings to update in case it exists.
     */
    where: CreditSettingsWhereUniqueInput
    /**
     * In case the CreditSettings found by the `where` argument doesn't exist, create a new CreditSettings with this data.
     */
    create: XOR<CreditSettingsCreateInput, CreditSettingsUncheckedCreateInput>
    /**
     * In case the CreditSettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreditSettingsUpdateInput, CreditSettingsUncheckedUpdateInput>
  }

  /**
   * CreditSettings delete
   */
  export type CreditSettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
    /**
     * Filter which CreditSettings to delete.
     */
    where: CreditSettingsWhereUniqueInput
  }

  /**
   * CreditSettings deleteMany
   */
  export type CreditSettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreditSettings to delete
     */
    where?: CreditSettingsWhereInput
    /**
     * Limit how many CreditSettings to delete.
     */
    limit?: number
  }

  /**
   * CreditSettings without action
   */
  export type CreditSettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreditSettings
     */
    select?: CreditSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreditSettings
     */
    omit?: CreditSettingsOmit<ExtArgs> | null
  }


  /**
   * Model LlmSettings
   */

  export type AggregateLlmSettings = {
    _count: LlmSettingsCountAggregateOutputType | null
    _avg: LlmSettingsAvgAggregateOutputType | null
    _sum: LlmSettingsSumAggregateOutputType | null
    _min: LlmSettingsMinAggregateOutputType | null
    _max: LlmSettingsMaxAggregateOutputType | null
  }

  export type LlmSettingsAvgAggregateOutputType = {
    id: number | null
  }

  export type LlmSettingsSumAggregateOutputType = {
    id: number | null
  }

  export type LlmSettingsMinAggregateOutputType = {
    id: number | null
    provider: string | null
    geminiModel: string | null
    ollamaModel: string | null
    translateEnabled: boolean | null
    categoryEnabled: boolean | null
    sexualContentFilterEnabled: boolean | null
    updatedAt: Date | null
  }

  export type LlmSettingsMaxAggregateOutputType = {
    id: number | null
    provider: string | null
    geminiModel: string | null
    ollamaModel: string | null
    translateEnabled: boolean | null
    categoryEnabled: boolean | null
    sexualContentFilterEnabled: boolean | null
    updatedAt: Date | null
  }

  export type LlmSettingsCountAggregateOutputType = {
    id: number
    provider: number
    geminiModel: number
    ollamaModel: number
    translateEnabled: number
    categoryEnabled: number
    sexualContentFilterEnabled: number
    updatedAt: number
    _all: number
  }


  export type LlmSettingsAvgAggregateInputType = {
    id?: true
  }

  export type LlmSettingsSumAggregateInputType = {
    id?: true
  }

  export type LlmSettingsMinAggregateInputType = {
    id?: true
    provider?: true
    geminiModel?: true
    ollamaModel?: true
    translateEnabled?: true
    categoryEnabled?: true
    sexualContentFilterEnabled?: true
    updatedAt?: true
  }

  export type LlmSettingsMaxAggregateInputType = {
    id?: true
    provider?: true
    geminiModel?: true
    ollamaModel?: true
    translateEnabled?: true
    categoryEnabled?: true
    sexualContentFilterEnabled?: true
    updatedAt?: true
  }

  export type LlmSettingsCountAggregateInputType = {
    id?: true
    provider?: true
    geminiModel?: true
    ollamaModel?: true
    translateEnabled?: true
    categoryEnabled?: true
    sexualContentFilterEnabled?: true
    updatedAt?: true
    _all?: true
  }

  export type LlmSettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LlmSettings to aggregate.
     */
    where?: LlmSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LlmSettings to fetch.
     */
    orderBy?: LlmSettingsOrderByWithRelationInput | LlmSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: LlmSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LlmSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LlmSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned LlmSettings
    **/
    _count?: true | LlmSettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: LlmSettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: LlmSettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: LlmSettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: LlmSettingsMaxAggregateInputType
  }

  export type GetLlmSettingsAggregateType<T extends LlmSettingsAggregateArgs> = {
        [P in keyof T & keyof AggregateLlmSettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLlmSettings[P]>
      : GetScalarType<T[P], AggregateLlmSettings[P]>
  }




  export type LlmSettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LlmSettingsWhereInput
    orderBy?: LlmSettingsOrderByWithAggregationInput | LlmSettingsOrderByWithAggregationInput[]
    by: LlmSettingsScalarFieldEnum[] | LlmSettingsScalarFieldEnum
    having?: LlmSettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: LlmSettingsCountAggregateInputType | true
    _avg?: LlmSettingsAvgAggregateInputType
    _sum?: LlmSettingsSumAggregateInputType
    _min?: LlmSettingsMinAggregateInputType
    _max?: LlmSettingsMaxAggregateInputType
  }

  export type LlmSettingsGroupByOutputType = {
    id: number
    provider: string
    geminiModel: string
    ollamaModel: string
    translateEnabled: boolean
    categoryEnabled: boolean
    sexualContentFilterEnabled: boolean
    updatedAt: Date
    _count: LlmSettingsCountAggregateOutputType | null
    _avg: LlmSettingsAvgAggregateOutputType | null
    _sum: LlmSettingsSumAggregateOutputType | null
    _min: LlmSettingsMinAggregateOutputType | null
    _max: LlmSettingsMaxAggregateOutputType | null
  }

  type GetLlmSettingsGroupByPayload<T extends LlmSettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LlmSettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof LlmSettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], LlmSettingsGroupByOutputType[P]>
            : GetScalarType<T[P], LlmSettingsGroupByOutputType[P]>
        }
      >
    >


  export type LlmSettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    provider?: boolean
    geminiModel?: boolean
    ollamaModel?: boolean
    translateEnabled?: boolean
    categoryEnabled?: boolean
    sexualContentFilterEnabled?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["llmSettings"]>



  export type LlmSettingsSelectScalar = {
    id?: boolean
    provider?: boolean
    geminiModel?: boolean
    ollamaModel?: boolean
    translateEnabled?: boolean
    categoryEnabled?: boolean
    sexualContentFilterEnabled?: boolean
    updatedAt?: boolean
  }

  export type LlmSettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "provider" | "geminiModel" | "ollamaModel" | "translateEnabled" | "categoryEnabled" | "sexualContentFilterEnabled" | "updatedAt", ExtArgs["result"]["llmSettings"]>

  export type $LlmSettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "LlmSettings"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: number
      provider: string
      geminiModel: string
      ollamaModel: string
      translateEnabled: boolean
      categoryEnabled: boolean
      sexualContentFilterEnabled: boolean
      updatedAt: Date
    }, ExtArgs["result"]["llmSettings"]>
    composites: {}
  }

  type LlmSettingsGetPayload<S extends boolean | null | undefined | LlmSettingsDefaultArgs> = $Result.GetResult<Prisma.$LlmSettingsPayload, S>

  type LlmSettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LlmSettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: LlmSettingsCountAggregateInputType | true
    }

  export interface LlmSettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['LlmSettings'], meta: { name: 'LlmSettings' } }
    /**
     * Find zero or one LlmSettings that matches the filter.
     * @param {LlmSettingsFindUniqueArgs} args - Arguments to find a LlmSettings
     * @example
     * // Get one LlmSettings
     * const llmSettings = await prisma.llmSettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LlmSettingsFindUniqueArgs>(args: SelectSubset<T, LlmSettingsFindUniqueArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one LlmSettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LlmSettingsFindUniqueOrThrowArgs} args - Arguments to find a LlmSettings
     * @example
     * // Get one LlmSettings
     * const llmSettings = await prisma.llmSettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LlmSettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, LlmSettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LlmSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsFindFirstArgs} args - Arguments to find a LlmSettings
     * @example
     * // Get one LlmSettings
     * const llmSettings = await prisma.llmSettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LlmSettingsFindFirstArgs>(args?: SelectSubset<T, LlmSettingsFindFirstArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LlmSettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsFindFirstOrThrowArgs} args - Arguments to find a LlmSettings
     * @example
     * // Get one LlmSettings
     * const llmSettings = await prisma.llmSettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LlmSettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, LlmSettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more LlmSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LlmSettings
     * const llmSettings = await prisma.llmSettings.findMany()
     * 
     * // Get first 10 LlmSettings
     * const llmSettings = await prisma.llmSettings.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const llmSettingsWithIdOnly = await prisma.llmSettings.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends LlmSettingsFindManyArgs>(args?: SelectSubset<T, LlmSettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a LlmSettings.
     * @param {LlmSettingsCreateArgs} args - Arguments to create a LlmSettings.
     * @example
     * // Create one LlmSettings
     * const LlmSettings = await prisma.llmSettings.create({
     *   data: {
     *     // ... data to create a LlmSettings
     *   }
     * })
     * 
     */
    create<T extends LlmSettingsCreateArgs>(args: SelectSubset<T, LlmSettingsCreateArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many LlmSettings.
     * @param {LlmSettingsCreateManyArgs} args - Arguments to create many LlmSettings.
     * @example
     * // Create many LlmSettings
     * const llmSettings = await prisma.llmSettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends LlmSettingsCreateManyArgs>(args?: SelectSubset<T, LlmSettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a LlmSettings.
     * @param {LlmSettingsDeleteArgs} args - Arguments to delete one LlmSettings.
     * @example
     * // Delete one LlmSettings
     * const LlmSettings = await prisma.llmSettings.delete({
     *   where: {
     *     // ... filter to delete one LlmSettings
     *   }
     * })
     * 
     */
    delete<T extends LlmSettingsDeleteArgs>(args: SelectSubset<T, LlmSettingsDeleteArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one LlmSettings.
     * @param {LlmSettingsUpdateArgs} args - Arguments to update one LlmSettings.
     * @example
     * // Update one LlmSettings
     * const llmSettings = await prisma.llmSettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends LlmSettingsUpdateArgs>(args: SelectSubset<T, LlmSettingsUpdateArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more LlmSettings.
     * @param {LlmSettingsDeleteManyArgs} args - Arguments to filter LlmSettings to delete.
     * @example
     * // Delete a few LlmSettings
     * const { count } = await prisma.llmSettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends LlmSettingsDeleteManyArgs>(args?: SelectSubset<T, LlmSettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LlmSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LlmSettings
     * const llmSettings = await prisma.llmSettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends LlmSettingsUpdateManyArgs>(args: SelectSubset<T, LlmSettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one LlmSettings.
     * @param {LlmSettingsUpsertArgs} args - Arguments to update or create a LlmSettings.
     * @example
     * // Update or create a LlmSettings
     * const llmSettings = await prisma.llmSettings.upsert({
     *   create: {
     *     // ... data to create a LlmSettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LlmSettings we want to update
     *   }
     * })
     */
    upsert<T extends LlmSettingsUpsertArgs>(args: SelectSubset<T, LlmSettingsUpsertArgs<ExtArgs>>): Prisma__LlmSettingsClient<$Result.GetResult<Prisma.$LlmSettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of LlmSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsCountArgs} args - Arguments to filter LlmSettings to count.
     * @example
     * // Count the number of LlmSettings
     * const count = await prisma.llmSettings.count({
     *   where: {
     *     // ... the filter for the LlmSettings we want to count
     *   }
     * })
    **/
    count<T extends LlmSettingsCountArgs>(
      args?: Subset<T, LlmSettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], LlmSettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a LlmSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends LlmSettingsAggregateArgs>(args: Subset<T, LlmSettingsAggregateArgs>): Prisma.PrismaPromise<GetLlmSettingsAggregateType<T>>

    /**
     * Group by LlmSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LlmSettingsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends LlmSettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: LlmSettingsGroupByArgs['orderBy'] }
        : { orderBy?: LlmSettingsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, LlmSettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLlmSettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the LlmSettings model
   */
  readonly fields: LlmSettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LlmSettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LlmSettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the LlmSettings model
   */
  interface LlmSettingsFieldRefs {
    readonly id: FieldRef<"LlmSettings", 'Int'>
    readonly provider: FieldRef<"LlmSettings", 'String'>
    readonly geminiModel: FieldRef<"LlmSettings", 'String'>
    readonly ollamaModel: FieldRef<"LlmSettings", 'String'>
    readonly translateEnabled: FieldRef<"LlmSettings", 'Boolean'>
    readonly categoryEnabled: FieldRef<"LlmSettings", 'Boolean'>
    readonly sexualContentFilterEnabled: FieldRef<"LlmSettings", 'Boolean'>
    readonly updatedAt: FieldRef<"LlmSettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * LlmSettings findUnique
   */
  export type LlmSettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter, which LlmSettings to fetch.
     */
    where: LlmSettingsWhereUniqueInput
  }

  /**
   * LlmSettings findUniqueOrThrow
   */
  export type LlmSettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter, which LlmSettings to fetch.
     */
    where: LlmSettingsWhereUniqueInput
  }

  /**
   * LlmSettings findFirst
   */
  export type LlmSettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter, which LlmSettings to fetch.
     */
    where?: LlmSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LlmSettings to fetch.
     */
    orderBy?: LlmSettingsOrderByWithRelationInput | LlmSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LlmSettings.
     */
    cursor?: LlmSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LlmSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LlmSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LlmSettings.
     */
    distinct?: LlmSettingsScalarFieldEnum | LlmSettingsScalarFieldEnum[]
  }

  /**
   * LlmSettings findFirstOrThrow
   */
  export type LlmSettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter, which LlmSettings to fetch.
     */
    where?: LlmSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LlmSettings to fetch.
     */
    orderBy?: LlmSettingsOrderByWithRelationInput | LlmSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LlmSettings.
     */
    cursor?: LlmSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LlmSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LlmSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LlmSettings.
     */
    distinct?: LlmSettingsScalarFieldEnum | LlmSettingsScalarFieldEnum[]
  }

  /**
   * LlmSettings findMany
   */
  export type LlmSettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter, which LlmSettings to fetch.
     */
    where?: LlmSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LlmSettings to fetch.
     */
    orderBy?: LlmSettingsOrderByWithRelationInput | LlmSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing LlmSettings.
     */
    cursor?: LlmSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LlmSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LlmSettings.
     */
    skip?: number
    distinct?: LlmSettingsScalarFieldEnum | LlmSettingsScalarFieldEnum[]
  }

  /**
   * LlmSettings create
   */
  export type LlmSettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * The data needed to create a LlmSettings.
     */
    data: XOR<LlmSettingsCreateInput, LlmSettingsUncheckedCreateInput>
  }

  /**
   * LlmSettings createMany
   */
  export type LlmSettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many LlmSettings.
     */
    data: LlmSettingsCreateManyInput | LlmSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LlmSettings update
   */
  export type LlmSettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * The data needed to update a LlmSettings.
     */
    data: XOR<LlmSettingsUpdateInput, LlmSettingsUncheckedUpdateInput>
    /**
     * Choose, which LlmSettings to update.
     */
    where: LlmSettingsWhereUniqueInput
  }

  /**
   * LlmSettings updateMany
   */
  export type LlmSettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update LlmSettings.
     */
    data: XOR<LlmSettingsUpdateManyMutationInput, LlmSettingsUncheckedUpdateManyInput>
    /**
     * Filter which LlmSettings to update
     */
    where?: LlmSettingsWhereInput
    /**
     * Limit how many LlmSettings to update.
     */
    limit?: number
  }

  /**
   * LlmSettings upsert
   */
  export type LlmSettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * The filter to search for the LlmSettings to update in case it exists.
     */
    where: LlmSettingsWhereUniqueInput
    /**
     * In case the LlmSettings found by the `where` argument doesn't exist, create a new LlmSettings with this data.
     */
    create: XOR<LlmSettingsCreateInput, LlmSettingsUncheckedCreateInput>
    /**
     * In case the LlmSettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LlmSettingsUpdateInput, LlmSettingsUncheckedUpdateInput>
  }

  /**
   * LlmSettings delete
   */
  export type LlmSettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
    /**
     * Filter which LlmSettings to delete.
     */
    where: LlmSettingsWhereUniqueInput
  }

  /**
   * LlmSettings deleteMany
   */
  export type LlmSettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LlmSettings to delete
     */
    where?: LlmSettingsWhereInput
    /**
     * Limit how many LlmSettings to delete.
     */
    limit?: number
  }

  /**
   * LlmSettings without action
   */
  export type LlmSettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LlmSettings
     */
    select?: LlmSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LlmSettings
     */
    omit?: LlmSettingsOmit<ExtArgs> | null
  }


  /**
   * Model Category
   */

  export type AggregateCategory = {
    _count: CategoryCountAggregateOutputType | null
    _avg: CategoryAvgAggregateOutputType | null
    _sum: CategorySumAggregateOutputType | null
    _min: CategoryMinAggregateOutputType | null
    _max: CategoryMaxAggregateOutputType | null
  }

  export type CategoryAvgAggregateOutputType = {
    id: number | null
  }

  export type CategorySumAggregateOutputType = {
    id: number | null
  }

  export type CategoryMinAggregateOutputType = {
    id: number | null
    name: string | null
    slug: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type CategoryMaxAggregateOutputType = {
    id: number | null
    name: string | null
    slug: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type CategoryCountAggregateOutputType = {
    id: number
    name: number
    slug: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type CategoryAvgAggregateInputType = {
    id?: true
  }

  export type CategorySumAggregateInputType = {
    id?: true
  }

  export type CategoryMinAggregateInputType = {
    id?: true
    name?: true
    slug?: true
    createdAt?: true
    updatedAt?: true
  }

  export type CategoryMaxAggregateInputType = {
    id?: true
    name?: true
    slug?: true
    createdAt?: true
    updatedAt?: true
  }

  export type CategoryCountAggregateInputType = {
    id?: true
    name?: true
    slug?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type CategoryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Category to aggregate.
     */
    where?: CategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Categories to fetch.
     */
    orderBy?: CategoryOrderByWithRelationInput | CategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Categories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Categories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Categories
    **/
    _count?: true | CategoryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: CategoryAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: CategorySumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CategoryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CategoryMaxAggregateInputType
  }

  export type GetCategoryAggregateType<T extends CategoryAggregateArgs> = {
        [P in keyof T & keyof AggregateCategory]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCategory[P]>
      : GetScalarType<T[P], AggregateCategory[P]>
  }




  export type CategoryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CategoryWhereInput
    orderBy?: CategoryOrderByWithAggregationInput | CategoryOrderByWithAggregationInput[]
    by: CategoryScalarFieldEnum[] | CategoryScalarFieldEnum
    having?: CategoryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CategoryCountAggregateInputType | true
    _avg?: CategoryAvgAggregateInputType
    _sum?: CategorySumAggregateInputType
    _min?: CategoryMinAggregateInputType
    _max?: CategoryMaxAggregateInputType
  }

  export type CategoryGroupByOutputType = {
    id: number
    name: string
    slug: string
    createdAt: Date
    updatedAt: Date
    _count: CategoryCountAggregateOutputType | null
    _avg: CategoryAvgAggregateOutputType | null
    _sum: CategorySumAggregateOutputType | null
    _min: CategoryMinAggregateOutputType | null
    _max: CategoryMaxAggregateOutputType | null
  }

  type GetCategoryGroupByPayload<T extends CategoryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CategoryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CategoryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CategoryGroupByOutputType[P]>
            : GetScalarType<T[P], CategoryGroupByOutputType[P]>
        }
      >
    >


  export type CategorySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    slug?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    images?: boolean | Category$imagesArgs<ExtArgs>
    _count?: boolean | CategoryCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["category"]>



  export type CategorySelectScalar = {
    id?: boolean
    name?: boolean
    slug?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type CategoryOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "name" | "slug" | "createdAt" | "updatedAt", ExtArgs["result"]["category"]>
  export type CategoryInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | Category$imagesArgs<ExtArgs>
    _count?: boolean | CategoryCountOutputTypeDefaultArgs<ExtArgs>
  }

  export type $CategoryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Category"
    objects: {
      images: Prisma.$GeneratedImagePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      name: string
      slug: string
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["category"]>
    composites: {}
  }

  type CategoryGetPayload<S extends boolean | null | undefined | CategoryDefaultArgs> = $Result.GetResult<Prisma.$CategoryPayload, S>

  type CategoryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CategoryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CategoryCountAggregateInputType | true
    }

  export interface CategoryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Category'], meta: { name: 'Category' } }
    /**
     * Find zero or one Category that matches the filter.
     * @param {CategoryFindUniqueArgs} args - Arguments to find a Category
     * @example
     * // Get one Category
     * const category = await prisma.category.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CategoryFindUniqueArgs>(args: SelectSubset<T, CategoryFindUniqueArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Category that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CategoryFindUniqueOrThrowArgs} args - Arguments to find a Category
     * @example
     * // Get one Category
     * const category = await prisma.category.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CategoryFindUniqueOrThrowArgs>(args: SelectSubset<T, CategoryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Category that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryFindFirstArgs} args - Arguments to find a Category
     * @example
     * // Get one Category
     * const category = await prisma.category.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CategoryFindFirstArgs>(args?: SelectSubset<T, CategoryFindFirstArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Category that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryFindFirstOrThrowArgs} args - Arguments to find a Category
     * @example
     * // Get one Category
     * const category = await prisma.category.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CategoryFindFirstOrThrowArgs>(args?: SelectSubset<T, CategoryFindFirstOrThrowArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Categories that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Categories
     * const categories = await prisma.category.findMany()
     * 
     * // Get first 10 Categories
     * const categories = await prisma.category.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const categoryWithIdOnly = await prisma.category.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CategoryFindManyArgs>(args?: SelectSubset<T, CategoryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Category.
     * @param {CategoryCreateArgs} args - Arguments to create a Category.
     * @example
     * // Create one Category
     * const Category = await prisma.category.create({
     *   data: {
     *     // ... data to create a Category
     *   }
     * })
     * 
     */
    create<T extends CategoryCreateArgs>(args: SelectSubset<T, CategoryCreateArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Categories.
     * @param {CategoryCreateManyArgs} args - Arguments to create many Categories.
     * @example
     * // Create many Categories
     * const category = await prisma.category.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CategoryCreateManyArgs>(args?: SelectSubset<T, CategoryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a Category.
     * @param {CategoryDeleteArgs} args - Arguments to delete one Category.
     * @example
     * // Delete one Category
     * const Category = await prisma.category.delete({
     *   where: {
     *     // ... filter to delete one Category
     *   }
     * })
     * 
     */
    delete<T extends CategoryDeleteArgs>(args: SelectSubset<T, CategoryDeleteArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Category.
     * @param {CategoryUpdateArgs} args - Arguments to update one Category.
     * @example
     * // Update one Category
     * const category = await prisma.category.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CategoryUpdateArgs>(args: SelectSubset<T, CategoryUpdateArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Categories.
     * @param {CategoryDeleteManyArgs} args - Arguments to filter Categories to delete.
     * @example
     * // Delete a few Categories
     * const { count } = await prisma.category.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CategoryDeleteManyArgs>(args?: SelectSubset<T, CategoryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Categories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Categories
     * const category = await prisma.category.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CategoryUpdateManyArgs>(args: SelectSubset<T, CategoryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Category.
     * @param {CategoryUpsertArgs} args - Arguments to update or create a Category.
     * @example
     * // Update or create a Category
     * const category = await prisma.category.upsert({
     *   create: {
     *     // ... data to create a Category
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Category we want to update
     *   }
     * })
     */
    upsert<T extends CategoryUpsertArgs>(args: SelectSubset<T, CategoryUpsertArgs<ExtArgs>>): Prisma__CategoryClient<$Result.GetResult<Prisma.$CategoryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Categories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryCountArgs} args - Arguments to filter Categories to count.
     * @example
     * // Count the number of Categories
     * const count = await prisma.category.count({
     *   where: {
     *     // ... the filter for the Categories we want to count
     *   }
     * })
    **/
    count<T extends CategoryCountArgs>(
      args?: Subset<T, CategoryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CategoryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Category.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CategoryAggregateArgs>(args: Subset<T, CategoryAggregateArgs>): Prisma.PrismaPromise<GetCategoryAggregateType<T>>

    /**
     * Group by Category.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CategoryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CategoryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CategoryGroupByArgs['orderBy'] }
        : { orderBy?: CategoryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CategoryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCategoryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Category model
   */
  readonly fields: CategoryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Category.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CategoryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    images<T extends Category$imagesArgs<ExtArgs> = {}>(args?: Subset<T, Category$imagesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Category model
   */
  interface CategoryFieldRefs {
    readonly id: FieldRef<"Category", 'Int'>
    readonly name: FieldRef<"Category", 'String'>
    readonly slug: FieldRef<"Category", 'String'>
    readonly createdAt: FieldRef<"Category", 'DateTime'>
    readonly updatedAt: FieldRef<"Category", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Category findUnique
   */
  export type CategoryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter, which Category to fetch.
     */
    where: CategoryWhereUniqueInput
  }

  /**
   * Category findUniqueOrThrow
   */
  export type CategoryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter, which Category to fetch.
     */
    where: CategoryWhereUniqueInput
  }

  /**
   * Category findFirst
   */
  export type CategoryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter, which Category to fetch.
     */
    where?: CategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Categories to fetch.
     */
    orderBy?: CategoryOrderByWithRelationInput | CategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Categories.
     */
    cursor?: CategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Categories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Categories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Categories.
     */
    distinct?: CategoryScalarFieldEnum | CategoryScalarFieldEnum[]
  }

  /**
   * Category findFirstOrThrow
   */
  export type CategoryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter, which Category to fetch.
     */
    where?: CategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Categories to fetch.
     */
    orderBy?: CategoryOrderByWithRelationInput | CategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Categories.
     */
    cursor?: CategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Categories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Categories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Categories.
     */
    distinct?: CategoryScalarFieldEnum | CategoryScalarFieldEnum[]
  }

  /**
   * Category findMany
   */
  export type CategoryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter, which Categories to fetch.
     */
    where?: CategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Categories to fetch.
     */
    orderBy?: CategoryOrderByWithRelationInput | CategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Categories.
     */
    cursor?: CategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Categories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Categories.
     */
    skip?: number
    distinct?: CategoryScalarFieldEnum | CategoryScalarFieldEnum[]
  }

  /**
   * Category create
   */
  export type CategoryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * The data needed to create a Category.
     */
    data: XOR<CategoryCreateInput, CategoryUncheckedCreateInput>
  }

  /**
   * Category createMany
   */
  export type CategoryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Categories.
     */
    data: CategoryCreateManyInput | CategoryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Category update
   */
  export type CategoryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * The data needed to update a Category.
     */
    data: XOR<CategoryUpdateInput, CategoryUncheckedUpdateInput>
    /**
     * Choose, which Category to update.
     */
    where: CategoryWhereUniqueInput
  }

  /**
   * Category updateMany
   */
  export type CategoryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Categories.
     */
    data: XOR<CategoryUpdateManyMutationInput, CategoryUncheckedUpdateManyInput>
    /**
     * Filter which Categories to update
     */
    where?: CategoryWhereInput
    /**
     * Limit how many Categories to update.
     */
    limit?: number
  }

  /**
   * Category upsert
   */
  export type CategoryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * The filter to search for the Category to update in case it exists.
     */
    where: CategoryWhereUniqueInput
    /**
     * In case the Category found by the `where` argument doesn't exist, create a new Category with this data.
     */
    create: XOR<CategoryCreateInput, CategoryUncheckedCreateInput>
    /**
     * In case the Category was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CategoryUpdateInput, CategoryUncheckedUpdateInput>
  }

  /**
   * Category delete
   */
  export type CategoryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
    /**
     * Filter which Category to delete.
     */
    where: CategoryWhereUniqueInput
  }

  /**
   * Category deleteMany
   */
  export type CategoryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Categories to delete
     */
    where?: CategoryWhereInput
    /**
     * Limit how many Categories to delete.
     */
    limit?: number
  }

  /**
   * Category.images
   */
  export type Category$imagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    where?: GeneratedImageWhereInput
    orderBy?: GeneratedImageOrderByWithRelationInput | GeneratedImageOrderByWithRelationInput[]
    cursor?: GeneratedImageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: GeneratedImageScalarFieldEnum | GeneratedImageScalarFieldEnum[]
  }

  /**
   * Category without action
   */
  export type CategoryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Category
     */
    select?: CategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Category
     */
    omit?: CategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CategoryInclude<ExtArgs> | null
  }


  /**
   * Model Notification
   */

  export type AggregateNotification = {
    _count: NotificationCountAggregateOutputType | null
    _avg: NotificationAvgAggregateOutputType | null
    _sum: NotificationSumAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  export type NotificationAvgAggregateOutputType = {
    id: number | null
    userId: number | null
    actorId: number | null
    imageId: number | null
    commentId: number | null
  }

  export type NotificationSumAggregateOutputType = {
    id: number | null
    userId: number | null
    actorId: number | null
    imageId: number | null
    commentId: number | null
  }

  export type NotificationMinAggregateOutputType = {
    id: number | null
    userId: number | null
    actorId: number | null
    type: $Enums.NotificationType | null
    message: string | null
    isRead: boolean | null
    imageId: number | null
    commentId: number | null
    createdAt: Date | null
  }

  export type NotificationMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    actorId: number | null
    type: $Enums.NotificationType | null
    message: string | null
    isRead: boolean | null
    imageId: number | null
    commentId: number | null
    createdAt: Date | null
  }

  export type NotificationCountAggregateOutputType = {
    id: number
    userId: number
    actorId: number
    type: number
    message: number
    isRead: number
    imageId: number
    commentId: number
    createdAt: number
    _all: number
  }


  export type NotificationAvgAggregateInputType = {
    id?: true
    userId?: true
    actorId?: true
    imageId?: true
    commentId?: true
  }

  export type NotificationSumAggregateInputType = {
    id?: true
    userId?: true
    actorId?: true
    imageId?: true
    commentId?: true
  }

  export type NotificationMinAggregateInputType = {
    id?: true
    userId?: true
    actorId?: true
    type?: true
    message?: true
    isRead?: true
    imageId?: true
    commentId?: true
    createdAt?: true
  }

  export type NotificationMaxAggregateInputType = {
    id?: true
    userId?: true
    actorId?: true
    type?: true
    message?: true
    isRead?: true
    imageId?: true
    commentId?: true
    createdAt?: true
  }

  export type NotificationCountAggregateInputType = {
    id?: true
    userId?: true
    actorId?: true
    type?: true
    message?: true
    isRead?: true
    imageId?: true
    commentId?: true
    createdAt?: true
    _all?: true
  }

  export type NotificationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notification to aggregate.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Notifications
    **/
    _count?: true | NotificationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: NotificationAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: NotificationSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: NotificationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: NotificationMaxAggregateInputType
  }

  export type GetNotificationAggregateType<T extends NotificationAggregateArgs> = {
        [P in keyof T & keyof AggregateNotification]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateNotification[P]>
      : GetScalarType<T[P], AggregateNotification[P]>
  }




  export type NotificationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithAggregationInput | NotificationOrderByWithAggregationInput[]
    by: NotificationScalarFieldEnum[] | NotificationScalarFieldEnum
    having?: NotificationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: NotificationCountAggregateInputType | true
    _avg?: NotificationAvgAggregateInputType
    _sum?: NotificationSumAggregateInputType
    _min?: NotificationMinAggregateInputType
    _max?: NotificationMaxAggregateInputType
  }

  export type NotificationGroupByOutputType = {
    id: number
    userId: number
    actorId: number | null
    type: $Enums.NotificationType
    message: string | null
    isRead: boolean
    imageId: number | null
    commentId: number | null
    createdAt: Date
    _count: NotificationCountAggregateOutputType | null
    _avg: NotificationAvgAggregateOutputType | null
    _sum: NotificationSumAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  type GetNotificationGroupByPayload<T extends NotificationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<NotificationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof NotificationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], NotificationGroupByOutputType[P]>
            : GetScalarType<T[P], NotificationGroupByOutputType[P]>
        }
      >
    >


  export type NotificationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    actorId?: boolean
    type?: boolean
    message?: boolean
    isRead?: boolean
    imageId?: boolean
    commentId?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    actor?: boolean | Notification$actorArgs<ExtArgs>
    image?: boolean | Notification$imageArgs<ExtArgs>
    comment?: boolean | Notification$commentArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>



  export type NotificationSelectScalar = {
    id?: boolean
    userId?: boolean
    actorId?: boolean
    type?: boolean
    message?: boolean
    isRead?: boolean
    imageId?: boolean
    commentId?: boolean
    createdAt?: boolean
  }

  export type NotificationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "actorId" | "type" | "message" | "isRead" | "imageId" | "commentId" | "createdAt", ExtArgs["result"]["notification"]>
  export type NotificationInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    actor?: boolean | Notification$actorArgs<ExtArgs>
    image?: boolean | Notification$imageArgs<ExtArgs>
    comment?: boolean | Notification$commentArgs<ExtArgs>
  }

  export type $NotificationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Notification"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      actor: Prisma.$UserPayload<ExtArgs> | null
      image: Prisma.$GeneratedImagePayload<ExtArgs> | null
      comment: Prisma.$ImageCommentPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      actorId: number | null
      type: $Enums.NotificationType
      message: string | null
      isRead: boolean
      imageId: number | null
      commentId: number | null
      createdAt: Date
    }, ExtArgs["result"]["notification"]>
    composites: {}
  }

  type NotificationGetPayload<S extends boolean | null | undefined | NotificationDefaultArgs> = $Result.GetResult<Prisma.$NotificationPayload, S>

  type NotificationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<NotificationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: NotificationCountAggregateInputType | true
    }

  export interface NotificationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Notification'], meta: { name: 'Notification' } }
    /**
     * Find zero or one Notification that matches the filter.
     * @param {NotificationFindUniqueArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends NotificationFindUniqueArgs>(args: SelectSubset<T, NotificationFindUniqueArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Notification that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {NotificationFindUniqueOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends NotificationFindUniqueOrThrowArgs>(args: SelectSubset<T, NotificationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends NotificationFindFirstArgs>(args?: SelectSubset<T, NotificationFindFirstArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends NotificationFindFirstOrThrowArgs>(args?: SelectSubset<T, NotificationFindFirstOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Notifications that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Notifications
     * const notifications = await prisma.notification.findMany()
     * 
     * // Get first 10 Notifications
     * const notifications = await prisma.notification.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const notificationWithIdOnly = await prisma.notification.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends NotificationFindManyArgs>(args?: SelectSubset<T, NotificationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Notification.
     * @param {NotificationCreateArgs} args - Arguments to create a Notification.
     * @example
     * // Create one Notification
     * const Notification = await prisma.notification.create({
     *   data: {
     *     // ... data to create a Notification
     *   }
     * })
     * 
     */
    create<T extends NotificationCreateArgs>(args: SelectSubset<T, NotificationCreateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Notifications.
     * @param {NotificationCreateManyArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends NotificationCreateManyArgs>(args?: SelectSubset<T, NotificationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a Notification.
     * @param {NotificationDeleteArgs} args - Arguments to delete one Notification.
     * @example
     * // Delete one Notification
     * const Notification = await prisma.notification.delete({
     *   where: {
     *     // ... filter to delete one Notification
     *   }
     * })
     * 
     */
    delete<T extends NotificationDeleteArgs>(args: SelectSubset<T, NotificationDeleteArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Notification.
     * @param {NotificationUpdateArgs} args - Arguments to update one Notification.
     * @example
     * // Update one Notification
     * const notification = await prisma.notification.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends NotificationUpdateArgs>(args: SelectSubset<T, NotificationUpdateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Notifications.
     * @param {NotificationDeleteManyArgs} args - Arguments to filter Notifications to delete.
     * @example
     * // Delete a few Notifications
     * const { count } = await prisma.notification.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends NotificationDeleteManyArgs>(args?: SelectSubset<T, NotificationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends NotificationUpdateManyArgs>(args: SelectSubset<T, NotificationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Notification.
     * @param {NotificationUpsertArgs} args - Arguments to update or create a Notification.
     * @example
     * // Update or create a Notification
     * const notification = await prisma.notification.upsert({
     *   create: {
     *     // ... data to create a Notification
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Notification we want to update
     *   }
     * })
     */
    upsert<T extends NotificationUpsertArgs>(args: SelectSubset<T, NotificationUpsertArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationCountArgs} args - Arguments to filter Notifications to count.
     * @example
     * // Count the number of Notifications
     * const count = await prisma.notification.count({
     *   where: {
     *     // ... the filter for the Notifications we want to count
     *   }
     * })
    **/
    count<T extends NotificationCountArgs>(
      args?: Subset<T, NotificationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], NotificationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends NotificationAggregateArgs>(args: Subset<T, NotificationAggregateArgs>): Prisma.PrismaPromise<GetNotificationAggregateType<T>>

    /**
     * Group by Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends NotificationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: NotificationGroupByArgs['orderBy'] }
        : { orderBy?: NotificationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, NotificationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetNotificationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Notification model
   */
  readonly fields: NotificationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Notification.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__NotificationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    actor<T extends Notification$actorArgs<ExtArgs> = {}>(args?: Subset<T, Notification$actorArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    image<T extends Notification$imageArgs<ExtArgs> = {}>(args?: Subset<T, Notification$imageArgs<ExtArgs>>): Prisma__GeneratedImageClient<$Result.GetResult<Prisma.$GeneratedImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    comment<T extends Notification$commentArgs<ExtArgs> = {}>(args?: Subset<T, Notification$commentArgs<ExtArgs>>): Prisma__ImageCommentClient<$Result.GetResult<Prisma.$ImageCommentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Notification model
   */
  interface NotificationFieldRefs {
    readonly id: FieldRef<"Notification", 'Int'>
    readonly userId: FieldRef<"Notification", 'Int'>
    readonly actorId: FieldRef<"Notification", 'Int'>
    readonly type: FieldRef<"Notification", 'NotificationType'>
    readonly message: FieldRef<"Notification", 'String'>
    readonly isRead: FieldRef<"Notification", 'Boolean'>
    readonly imageId: FieldRef<"Notification", 'Int'>
    readonly commentId: FieldRef<"Notification", 'Int'>
    readonly createdAt: FieldRef<"Notification", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Notification findUnique
   */
  export type NotificationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findUniqueOrThrow
   */
  export type NotificationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findFirst
   */
  export type NotificationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findFirstOrThrow
   */
  export type NotificationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findMany
   */
  export type NotificationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notifications to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification create
   */
  export type NotificationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to create a Notification.
     */
    data: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
  }

  /**
   * Notification createMany
   */
  export type NotificationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Notification update
   */
  export type NotificationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to update a Notification.
     */
    data: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
    /**
     * Choose, which Notification to update.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification updateMany
   */
  export type NotificationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to update.
     */
    limit?: number
  }

  /**
   * Notification upsert
   */
  export type NotificationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The filter to search for the Notification to update in case it exists.
     */
    where: NotificationWhereUniqueInput
    /**
     * In case the Notification found by the `where` argument doesn't exist, create a new Notification with this data.
     */
    create: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
    /**
     * In case the Notification was found with the provided `where` argument, update it with this data.
     */
    update: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
  }

  /**
   * Notification delete
   */
  export type NotificationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter which Notification to delete.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification deleteMany
   */
  export type NotificationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notifications to delete
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to delete.
     */
    limit?: number
  }

  /**
   * Notification.actor
   */
  export type Notification$actorArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * Notification.image
   */
  export type Notification$imageArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GeneratedImage
     */
    select?: GeneratedImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GeneratedImage
     */
    omit?: GeneratedImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GeneratedImageInclude<ExtArgs> | null
    where?: GeneratedImageWhereInput
  }

  /**
   * Notification.comment
   */
  export type Notification$commentArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageComment
     */
    select?: ImageCommentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageComment
     */
    omit?: ImageCommentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageCommentInclude<ExtArgs> | null
    where?: ImageCommentWhereInput
  }

  /**
   * Notification without action
   */
  export type NotificationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
  }


  /**
   * Model AttendanceSettings
   */

  export type AggregateAttendanceSettings = {
    _count: AttendanceSettingsCountAggregateOutputType | null
    _avg: AttendanceSettingsAvgAggregateOutputType | null
    _sum: AttendanceSettingsSumAggregateOutputType | null
    _min: AttendanceSettingsMinAggregateOutputType | null
    _max: AttendanceSettingsMaxAggregateOutputType | null
  }

  export type AttendanceSettingsAvgAggregateOutputType = {
    id: number | null
    rewardPerDay: number | null
    weeklyBonus: number | null
  }

  export type AttendanceSettingsSumAggregateOutputType = {
    id: number | null
    rewardPerDay: number | null
    weeklyBonus: number | null
  }

  export type AttendanceSettingsMinAggregateOutputType = {
    id: number | null
    enabled: boolean | null
    rewardPerDay: number | null
    weeklyBonus: number | null
    updatedAt: Date | null
  }

  export type AttendanceSettingsMaxAggregateOutputType = {
    id: number | null
    enabled: boolean | null
    rewardPerDay: number | null
    weeklyBonus: number | null
    updatedAt: Date | null
  }

  export type AttendanceSettingsCountAggregateOutputType = {
    id: number
    enabled: number
    rewardPerDay: number
    weeklyBonus: number
    updatedAt: number
    _all: number
  }


  export type AttendanceSettingsAvgAggregateInputType = {
    id?: true
    rewardPerDay?: true
    weeklyBonus?: true
  }

  export type AttendanceSettingsSumAggregateInputType = {
    id?: true
    rewardPerDay?: true
    weeklyBonus?: true
  }

  export type AttendanceSettingsMinAggregateInputType = {
    id?: true
    enabled?: true
    rewardPerDay?: true
    weeklyBonus?: true
    updatedAt?: true
  }

  export type AttendanceSettingsMaxAggregateInputType = {
    id?: true
    enabled?: true
    rewardPerDay?: true
    weeklyBonus?: true
    updatedAt?: true
  }

  export type AttendanceSettingsCountAggregateInputType = {
    id?: true
    enabled?: true
    rewardPerDay?: true
    weeklyBonus?: true
    updatedAt?: true
    _all?: true
  }

  export type AttendanceSettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AttendanceSettings to aggregate.
     */
    where?: AttendanceSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceSettings to fetch.
     */
    orderBy?: AttendanceSettingsOrderByWithRelationInput | AttendanceSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AttendanceSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AttendanceSettings
    **/
    _count?: true | AttendanceSettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: AttendanceSettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: AttendanceSettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AttendanceSettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AttendanceSettingsMaxAggregateInputType
  }

  export type GetAttendanceSettingsAggregateType<T extends AttendanceSettingsAggregateArgs> = {
        [P in keyof T & keyof AggregateAttendanceSettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAttendanceSettings[P]>
      : GetScalarType<T[P], AggregateAttendanceSettings[P]>
  }




  export type AttendanceSettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AttendanceSettingsWhereInput
    orderBy?: AttendanceSettingsOrderByWithAggregationInput | AttendanceSettingsOrderByWithAggregationInput[]
    by: AttendanceSettingsScalarFieldEnum[] | AttendanceSettingsScalarFieldEnum
    having?: AttendanceSettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AttendanceSettingsCountAggregateInputType | true
    _avg?: AttendanceSettingsAvgAggregateInputType
    _sum?: AttendanceSettingsSumAggregateInputType
    _min?: AttendanceSettingsMinAggregateInputType
    _max?: AttendanceSettingsMaxAggregateInputType
  }

  export type AttendanceSettingsGroupByOutputType = {
    id: number
    enabled: boolean
    rewardPerDay: number
    weeklyBonus: number
    updatedAt: Date
    _count: AttendanceSettingsCountAggregateOutputType | null
    _avg: AttendanceSettingsAvgAggregateOutputType | null
    _sum: AttendanceSettingsSumAggregateOutputType | null
    _min: AttendanceSettingsMinAggregateOutputType | null
    _max: AttendanceSettingsMaxAggregateOutputType | null
  }

  type GetAttendanceSettingsGroupByPayload<T extends AttendanceSettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AttendanceSettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AttendanceSettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AttendanceSettingsGroupByOutputType[P]>
            : GetScalarType<T[P], AttendanceSettingsGroupByOutputType[P]>
        }
      >
    >


  export type AttendanceSettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    enabled?: boolean
    rewardPerDay?: boolean
    weeklyBonus?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["attendanceSettings"]>



  export type AttendanceSettingsSelectScalar = {
    id?: boolean
    enabled?: boolean
    rewardPerDay?: boolean
    weeklyBonus?: boolean
    updatedAt?: boolean
  }

  export type AttendanceSettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "enabled" | "rewardPerDay" | "weeklyBonus" | "updatedAt", ExtArgs["result"]["attendanceSettings"]>

  export type $AttendanceSettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AttendanceSettings"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: number
      enabled: boolean
      rewardPerDay: number
      weeklyBonus: number
      updatedAt: Date
    }, ExtArgs["result"]["attendanceSettings"]>
    composites: {}
  }

  type AttendanceSettingsGetPayload<S extends boolean | null | undefined | AttendanceSettingsDefaultArgs> = $Result.GetResult<Prisma.$AttendanceSettingsPayload, S>

  type AttendanceSettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AttendanceSettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AttendanceSettingsCountAggregateInputType | true
    }

  export interface AttendanceSettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AttendanceSettings'], meta: { name: 'AttendanceSettings' } }
    /**
     * Find zero or one AttendanceSettings that matches the filter.
     * @param {AttendanceSettingsFindUniqueArgs} args - Arguments to find a AttendanceSettings
     * @example
     * // Get one AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AttendanceSettingsFindUniqueArgs>(args: SelectSubset<T, AttendanceSettingsFindUniqueArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AttendanceSettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AttendanceSettingsFindUniqueOrThrowArgs} args - Arguments to find a AttendanceSettings
     * @example
     * // Get one AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AttendanceSettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, AttendanceSettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AttendanceSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsFindFirstArgs} args - Arguments to find a AttendanceSettings
     * @example
     * // Get one AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AttendanceSettingsFindFirstArgs>(args?: SelectSubset<T, AttendanceSettingsFindFirstArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AttendanceSettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsFindFirstOrThrowArgs} args - Arguments to find a AttendanceSettings
     * @example
     * // Get one AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AttendanceSettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, AttendanceSettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AttendanceSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findMany()
     * 
     * // Get first 10 AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const attendanceSettingsWithIdOnly = await prisma.attendanceSettings.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AttendanceSettingsFindManyArgs>(args?: SelectSubset<T, AttendanceSettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AttendanceSettings.
     * @param {AttendanceSettingsCreateArgs} args - Arguments to create a AttendanceSettings.
     * @example
     * // Create one AttendanceSettings
     * const AttendanceSettings = await prisma.attendanceSettings.create({
     *   data: {
     *     // ... data to create a AttendanceSettings
     *   }
     * })
     * 
     */
    create<T extends AttendanceSettingsCreateArgs>(args: SelectSubset<T, AttendanceSettingsCreateArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AttendanceSettings.
     * @param {AttendanceSettingsCreateManyArgs} args - Arguments to create many AttendanceSettings.
     * @example
     * // Create many AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AttendanceSettingsCreateManyArgs>(args?: SelectSubset<T, AttendanceSettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a AttendanceSettings.
     * @param {AttendanceSettingsDeleteArgs} args - Arguments to delete one AttendanceSettings.
     * @example
     * // Delete one AttendanceSettings
     * const AttendanceSettings = await prisma.attendanceSettings.delete({
     *   where: {
     *     // ... filter to delete one AttendanceSettings
     *   }
     * })
     * 
     */
    delete<T extends AttendanceSettingsDeleteArgs>(args: SelectSubset<T, AttendanceSettingsDeleteArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AttendanceSettings.
     * @param {AttendanceSettingsUpdateArgs} args - Arguments to update one AttendanceSettings.
     * @example
     * // Update one AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AttendanceSettingsUpdateArgs>(args: SelectSubset<T, AttendanceSettingsUpdateArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AttendanceSettings.
     * @param {AttendanceSettingsDeleteManyArgs} args - Arguments to filter AttendanceSettings to delete.
     * @example
     * // Delete a few AttendanceSettings
     * const { count } = await prisma.attendanceSettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AttendanceSettingsDeleteManyArgs>(args?: SelectSubset<T, AttendanceSettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AttendanceSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AttendanceSettingsUpdateManyArgs>(args: SelectSubset<T, AttendanceSettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one AttendanceSettings.
     * @param {AttendanceSettingsUpsertArgs} args - Arguments to update or create a AttendanceSettings.
     * @example
     * // Update or create a AttendanceSettings
     * const attendanceSettings = await prisma.attendanceSettings.upsert({
     *   create: {
     *     // ... data to create a AttendanceSettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AttendanceSettings we want to update
     *   }
     * })
     */
    upsert<T extends AttendanceSettingsUpsertArgs>(args: SelectSubset<T, AttendanceSettingsUpsertArgs<ExtArgs>>): Prisma__AttendanceSettingsClient<$Result.GetResult<Prisma.$AttendanceSettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AttendanceSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsCountArgs} args - Arguments to filter AttendanceSettings to count.
     * @example
     * // Count the number of AttendanceSettings
     * const count = await prisma.attendanceSettings.count({
     *   where: {
     *     // ... the filter for the AttendanceSettings we want to count
     *   }
     * })
    **/
    count<T extends AttendanceSettingsCountArgs>(
      args?: Subset<T, AttendanceSettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AttendanceSettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AttendanceSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AttendanceSettingsAggregateArgs>(args: Subset<T, AttendanceSettingsAggregateArgs>): Prisma.PrismaPromise<GetAttendanceSettingsAggregateType<T>>

    /**
     * Group by AttendanceSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceSettingsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AttendanceSettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AttendanceSettingsGroupByArgs['orderBy'] }
        : { orderBy?: AttendanceSettingsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AttendanceSettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAttendanceSettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AttendanceSettings model
   */
  readonly fields: AttendanceSettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AttendanceSettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AttendanceSettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the AttendanceSettings model
   */
  interface AttendanceSettingsFieldRefs {
    readonly id: FieldRef<"AttendanceSettings", 'Int'>
    readonly enabled: FieldRef<"AttendanceSettings", 'Boolean'>
    readonly rewardPerDay: FieldRef<"AttendanceSettings", 'Int'>
    readonly weeklyBonus: FieldRef<"AttendanceSettings", 'Int'>
    readonly updatedAt: FieldRef<"AttendanceSettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * AttendanceSettings findUnique
   */
  export type AttendanceSettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter, which AttendanceSettings to fetch.
     */
    where: AttendanceSettingsWhereUniqueInput
  }

  /**
   * AttendanceSettings findUniqueOrThrow
   */
  export type AttendanceSettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter, which AttendanceSettings to fetch.
     */
    where: AttendanceSettingsWhereUniqueInput
  }

  /**
   * AttendanceSettings findFirst
   */
  export type AttendanceSettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter, which AttendanceSettings to fetch.
     */
    where?: AttendanceSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceSettings to fetch.
     */
    orderBy?: AttendanceSettingsOrderByWithRelationInput | AttendanceSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AttendanceSettings.
     */
    cursor?: AttendanceSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AttendanceSettings.
     */
    distinct?: AttendanceSettingsScalarFieldEnum | AttendanceSettingsScalarFieldEnum[]
  }

  /**
   * AttendanceSettings findFirstOrThrow
   */
  export type AttendanceSettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter, which AttendanceSettings to fetch.
     */
    where?: AttendanceSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceSettings to fetch.
     */
    orderBy?: AttendanceSettingsOrderByWithRelationInput | AttendanceSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AttendanceSettings.
     */
    cursor?: AttendanceSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AttendanceSettings.
     */
    distinct?: AttendanceSettingsScalarFieldEnum | AttendanceSettingsScalarFieldEnum[]
  }

  /**
   * AttendanceSettings findMany
   */
  export type AttendanceSettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter, which AttendanceSettings to fetch.
     */
    where?: AttendanceSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceSettings to fetch.
     */
    orderBy?: AttendanceSettingsOrderByWithRelationInput | AttendanceSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AttendanceSettings.
     */
    cursor?: AttendanceSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceSettings.
     */
    skip?: number
    distinct?: AttendanceSettingsScalarFieldEnum | AttendanceSettingsScalarFieldEnum[]
  }

  /**
   * AttendanceSettings create
   */
  export type AttendanceSettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * The data needed to create a AttendanceSettings.
     */
    data: XOR<AttendanceSettingsCreateInput, AttendanceSettingsUncheckedCreateInput>
  }

  /**
   * AttendanceSettings createMany
   */
  export type AttendanceSettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AttendanceSettings.
     */
    data: AttendanceSettingsCreateManyInput | AttendanceSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AttendanceSettings update
   */
  export type AttendanceSettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * The data needed to update a AttendanceSettings.
     */
    data: XOR<AttendanceSettingsUpdateInput, AttendanceSettingsUncheckedUpdateInput>
    /**
     * Choose, which AttendanceSettings to update.
     */
    where: AttendanceSettingsWhereUniqueInput
  }

  /**
   * AttendanceSettings updateMany
   */
  export type AttendanceSettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AttendanceSettings.
     */
    data: XOR<AttendanceSettingsUpdateManyMutationInput, AttendanceSettingsUncheckedUpdateManyInput>
    /**
     * Filter which AttendanceSettings to update
     */
    where?: AttendanceSettingsWhereInput
    /**
     * Limit how many AttendanceSettings to update.
     */
    limit?: number
  }

  /**
   * AttendanceSettings upsert
   */
  export type AttendanceSettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * The filter to search for the AttendanceSettings to update in case it exists.
     */
    where: AttendanceSettingsWhereUniqueInput
    /**
     * In case the AttendanceSettings found by the `where` argument doesn't exist, create a new AttendanceSettings with this data.
     */
    create: XOR<AttendanceSettingsCreateInput, AttendanceSettingsUncheckedCreateInput>
    /**
     * In case the AttendanceSettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AttendanceSettingsUpdateInput, AttendanceSettingsUncheckedUpdateInput>
  }

  /**
   * AttendanceSettings delete
   */
  export type AttendanceSettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
    /**
     * Filter which AttendanceSettings to delete.
     */
    where: AttendanceSettingsWhereUniqueInput
  }

  /**
   * AttendanceSettings deleteMany
   */
  export type AttendanceSettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AttendanceSettings to delete
     */
    where?: AttendanceSettingsWhereInput
    /**
     * Limit how many AttendanceSettings to delete.
     */
    limit?: number
  }

  /**
   * AttendanceSettings without action
   */
  export type AttendanceSettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceSettings
     */
    select?: AttendanceSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceSettings
     */
    omit?: AttendanceSettingsOmit<ExtArgs> | null
  }


  /**
   * Model AttendanceCheckIn
   */

  export type AggregateAttendanceCheckIn = {
    _count: AttendanceCheckInCountAggregateOutputType | null
    _avg: AttendanceCheckInAvgAggregateOutputType | null
    _sum: AttendanceCheckInSumAggregateOutputType | null
    _min: AttendanceCheckInMinAggregateOutputType | null
    _max: AttendanceCheckInMaxAggregateOutputType | null
  }

  export type AttendanceCheckInAvgAggregateOutputType = {
    id: number | null
    userId: number | null
    reward: number | null
  }

  export type AttendanceCheckInSumAggregateOutputType = {
    id: number | null
    userId: number | null
    reward: number | null
  }

  export type AttendanceCheckInMinAggregateOutputType = {
    id: number | null
    userId: number | null
    dateKey: string | null
    reward: number | null
    createdAt: Date | null
  }

  export type AttendanceCheckInMaxAggregateOutputType = {
    id: number | null
    userId: number | null
    dateKey: string | null
    reward: number | null
    createdAt: Date | null
  }

  export type AttendanceCheckInCountAggregateOutputType = {
    id: number
    userId: number
    dateKey: number
    reward: number
    createdAt: number
    _all: number
  }


  export type AttendanceCheckInAvgAggregateInputType = {
    id?: true
    userId?: true
    reward?: true
  }

  export type AttendanceCheckInSumAggregateInputType = {
    id?: true
    userId?: true
    reward?: true
  }

  export type AttendanceCheckInMinAggregateInputType = {
    id?: true
    userId?: true
    dateKey?: true
    reward?: true
    createdAt?: true
  }

  export type AttendanceCheckInMaxAggregateInputType = {
    id?: true
    userId?: true
    dateKey?: true
    reward?: true
    createdAt?: true
  }

  export type AttendanceCheckInCountAggregateInputType = {
    id?: true
    userId?: true
    dateKey?: true
    reward?: true
    createdAt?: true
    _all?: true
  }

  export type AttendanceCheckInAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AttendanceCheckIn to aggregate.
     */
    where?: AttendanceCheckInWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceCheckIns to fetch.
     */
    orderBy?: AttendanceCheckInOrderByWithRelationInput | AttendanceCheckInOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AttendanceCheckInWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceCheckIns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceCheckIns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AttendanceCheckIns
    **/
    _count?: true | AttendanceCheckInCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: AttendanceCheckInAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: AttendanceCheckInSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AttendanceCheckInMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AttendanceCheckInMaxAggregateInputType
  }

  export type GetAttendanceCheckInAggregateType<T extends AttendanceCheckInAggregateArgs> = {
        [P in keyof T & keyof AggregateAttendanceCheckIn]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAttendanceCheckIn[P]>
      : GetScalarType<T[P], AggregateAttendanceCheckIn[P]>
  }




  export type AttendanceCheckInGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AttendanceCheckInWhereInput
    orderBy?: AttendanceCheckInOrderByWithAggregationInput | AttendanceCheckInOrderByWithAggregationInput[]
    by: AttendanceCheckInScalarFieldEnum[] | AttendanceCheckInScalarFieldEnum
    having?: AttendanceCheckInScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AttendanceCheckInCountAggregateInputType | true
    _avg?: AttendanceCheckInAvgAggregateInputType
    _sum?: AttendanceCheckInSumAggregateInputType
    _min?: AttendanceCheckInMinAggregateInputType
    _max?: AttendanceCheckInMaxAggregateInputType
  }

  export type AttendanceCheckInGroupByOutputType = {
    id: number
    userId: number
    dateKey: string
    reward: number
    createdAt: Date
    _count: AttendanceCheckInCountAggregateOutputType | null
    _avg: AttendanceCheckInAvgAggregateOutputType | null
    _sum: AttendanceCheckInSumAggregateOutputType | null
    _min: AttendanceCheckInMinAggregateOutputType | null
    _max: AttendanceCheckInMaxAggregateOutputType | null
  }

  type GetAttendanceCheckInGroupByPayload<T extends AttendanceCheckInGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AttendanceCheckInGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AttendanceCheckInGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AttendanceCheckInGroupByOutputType[P]>
            : GetScalarType<T[P], AttendanceCheckInGroupByOutputType[P]>
        }
      >
    >


  export type AttendanceCheckInSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    dateKey?: boolean
    reward?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["attendanceCheckIn"]>



  export type AttendanceCheckInSelectScalar = {
    id?: boolean
    userId?: boolean
    dateKey?: boolean
    reward?: boolean
    createdAt?: boolean
  }

  export type AttendanceCheckInOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "dateKey" | "reward" | "createdAt", ExtArgs["result"]["attendanceCheckIn"]>
  export type AttendanceCheckInInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $AttendanceCheckInPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AttendanceCheckIn"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      userId: number
      dateKey: string
      reward: number
      createdAt: Date
    }, ExtArgs["result"]["attendanceCheckIn"]>
    composites: {}
  }

  type AttendanceCheckInGetPayload<S extends boolean | null | undefined | AttendanceCheckInDefaultArgs> = $Result.GetResult<Prisma.$AttendanceCheckInPayload, S>

  type AttendanceCheckInCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AttendanceCheckInFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AttendanceCheckInCountAggregateInputType | true
    }

  export interface AttendanceCheckInDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AttendanceCheckIn'], meta: { name: 'AttendanceCheckIn' } }
    /**
     * Find zero or one AttendanceCheckIn that matches the filter.
     * @param {AttendanceCheckInFindUniqueArgs} args - Arguments to find a AttendanceCheckIn
     * @example
     * // Get one AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AttendanceCheckInFindUniqueArgs>(args: SelectSubset<T, AttendanceCheckInFindUniqueArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AttendanceCheckIn that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AttendanceCheckInFindUniqueOrThrowArgs} args - Arguments to find a AttendanceCheckIn
     * @example
     * // Get one AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AttendanceCheckInFindUniqueOrThrowArgs>(args: SelectSubset<T, AttendanceCheckInFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AttendanceCheckIn that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInFindFirstArgs} args - Arguments to find a AttendanceCheckIn
     * @example
     * // Get one AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AttendanceCheckInFindFirstArgs>(args?: SelectSubset<T, AttendanceCheckInFindFirstArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AttendanceCheckIn that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInFindFirstOrThrowArgs} args - Arguments to find a AttendanceCheckIn
     * @example
     * // Get one AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AttendanceCheckInFindFirstOrThrowArgs>(args?: SelectSubset<T, AttendanceCheckInFindFirstOrThrowArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AttendanceCheckIns that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AttendanceCheckIns
     * const attendanceCheckIns = await prisma.attendanceCheckIn.findMany()
     * 
     * // Get first 10 AttendanceCheckIns
     * const attendanceCheckIns = await prisma.attendanceCheckIn.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const attendanceCheckInWithIdOnly = await prisma.attendanceCheckIn.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AttendanceCheckInFindManyArgs>(args?: SelectSubset<T, AttendanceCheckInFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AttendanceCheckIn.
     * @param {AttendanceCheckInCreateArgs} args - Arguments to create a AttendanceCheckIn.
     * @example
     * // Create one AttendanceCheckIn
     * const AttendanceCheckIn = await prisma.attendanceCheckIn.create({
     *   data: {
     *     // ... data to create a AttendanceCheckIn
     *   }
     * })
     * 
     */
    create<T extends AttendanceCheckInCreateArgs>(args: SelectSubset<T, AttendanceCheckInCreateArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AttendanceCheckIns.
     * @param {AttendanceCheckInCreateManyArgs} args - Arguments to create many AttendanceCheckIns.
     * @example
     * // Create many AttendanceCheckIns
     * const attendanceCheckIn = await prisma.attendanceCheckIn.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AttendanceCheckInCreateManyArgs>(args?: SelectSubset<T, AttendanceCheckInCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Delete a AttendanceCheckIn.
     * @param {AttendanceCheckInDeleteArgs} args - Arguments to delete one AttendanceCheckIn.
     * @example
     * // Delete one AttendanceCheckIn
     * const AttendanceCheckIn = await prisma.attendanceCheckIn.delete({
     *   where: {
     *     // ... filter to delete one AttendanceCheckIn
     *   }
     * })
     * 
     */
    delete<T extends AttendanceCheckInDeleteArgs>(args: SelectSubset<T, AttendanceCheckInDeleteArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AttendanceCheckIn.
     * @param {AttendanceCheckInUpdateArgs} args - Arguments to update one AttendanceCheckIn.
     * @example
     * // Update one AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AttendanceCheckInUpdateArgs>(args: SelectSubset<T, AttendanceCheckInUpdateArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AttendanceCheckIns.
     * @param {AttendanceCheckInDeleteManyArgs} args - Arguments to filter AttendanceCheckIns to delete.
     * @example
     * // Delete a few AttendanceCheckIns
     * const { count } = await prisma.attendanceCheckIn.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AttendanceCheckInDeleteManyArgs>(args?: SelectSubset<T, AttendanceCheckInDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AttendanceCheckIns.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AttendanceCheckIns
     * const attendanceCheckIn = await prisma.attendanceCheckIn.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AttendanceCheckInUpdateManyArgs>(args: SelectSubset<T, AttendanceCheckInUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one AttendanceCheckIn.
     * @param {AttendanceCheckInUpsertArgs} args - Arguments to update or create a AttendanceCheckIn.
     * @example
     * // Update or create a AttendanceCheckIn
     * const attendanceCheckIn = await prisma.attendanceCheckIn.upsert({
     *   create: {
     *     // ... data to create a AttendanceCheckIn
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AttendanceCheckIn we want to update
     *   }
     * })
     */
    upsert<T extends AttendanceCheckInUpsertArgs>(args: SelectSubset<T, AttendanceCheckInUpsertArgs<ExtArgs>>): Prisma__AttendanceCheckInClient<$Result.GetResult<Prisma.$AttendanceCheckInPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AttendanceCheckIns.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInCountArgs} args - Arguments to filter AttendanceCheckIns to count.
     * @example
     * // Count the number of AttendanceCheckIns
     * const count = await prisma.attendanceCheckIn.count({
     *   where: {
     *     // ... the filter for the AttendanceCheckIns we want to count
     *   }
     * })
    **/
    count<T extends AttendanceCheckInCountArgs>(
      args?: Subset<T, AttendanceCheckInCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AttendanceCheckInCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AttendanceCheckIn.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AttendanceCheckInAggregateArgs>(args: Subset<T, AttendanceCheckInAggregateArgs>): Prisma.PrismaPromise<GetAttendanceCheckInAggregateType<T>>

    /**
     * Group by AttendanceCheckIn.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCheckInGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AttendanceCheckInGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AttendanceCheckInGroupByArgs['orderBy'] }
        : { orderBy?: AttendanceCheckInGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AttendanceCheckInGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAttendanceCheckInGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AttendanceCheckIn model
   */
  readonly fields: AttendanceCheckInFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AttendanceCheckIn.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AttendanceCheckInClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the AttendanceCheckIn model
   */
  interface AttendanceCheckInFieldRefs {
    readonly id: FieldRef<"AttendanceCheckIn", 'Int'>
    readonly userId: FieldRef<"AttendanceCheckIn", 'Int'>
    readonly dateKey: FieldRef<"AttendanceCheckIn", 'String'>
    readonly reward: FieldRef<"AttendanceCheckIn", 'Int'>
    readonly createdAt: FieldRef<"AttendanceCheckIn", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * AttendanceCheckIn findUnique
   */
  export type AttendanceCheckInFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter, which AttendanceCheckIn to fetch.
     */
    where: AttendanceCheckInWhereUniqueInput
  }

  /**
   * AttendanceCheckIn findUniqueOrThrow
   */
  export type AttendanceCheckInFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter, which AttendanceCheckIn to fetch.
     */
    where: AttendanceCheckInWhereUniqueInput
  }

  /**
   * AttendanceCheckIn findFirst
   */
  export type AttendanceCheckInFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter, which AttendanceCheckIn to fetch.
     */
    where?: AttendanceCheckInWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceCheckIns to fetch.
     */
    orderBy?: AttendanceCheckInOrderByWithRelationInput | AttendanceCheckInOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AttendanceCheckIns.
     */
    cursor?: AttendanceCheckInWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceCheckIns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceCheckIns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AttendanceCheckIns.
     */
    distinct?: AttendanceCheckInScalarFieldEnum | AttendanceCheckInScalarFieldEnum[]
  }

  /**
   * AttendanceCheckIn findFirstOrThrow
   */
  export type AttendanceCheckInFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter, which AttendanceCheckIn to fetch.
     */
    where?: AttendanceCheckInWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceCheckIns to fetch.
     */
    orderBy?: AttendanceCheckInOrderByWithRelationInput | AttendanceCheckInOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AttendanceCheckIns.
     */
    cursor?: AttendanceCheckInWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceCheckIns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceCheckIns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AttendanceCheckIns.
     */
    distinct?: AttendanceCheckInScalarFieldEnum | AttendanceCheckInScalarFieldEnum[]
  }

  /**
   * AttendanceCheckIn findMany
   */
  export type AttendanceCheckInFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter, which AttendanceCheckIns to fetch.
     */
    where?: AttendanceCheckInWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AttendanceCheckIns to fetch.
     */
    orderBy?: AttendanceCheckInOrderByWithRelationInput | AttendanceCheckInOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AttendanceCheckIns.
     */
    cursor?: AttendanceCheckInWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AttendanceCheckIns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AttendanceCheckIns.
     */
    skip?: number
    distinct?: AttendanceCheckInScalarFieldEnum | AttendanceCheckInScalarFieldEnum[]
  }

  /**
   * AttendanceCheckIn create
   */
  export type AttendanceCheckInCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * The data needed to create a AttendanceCheckIn.
     */
    data: XOR<AttendanceCheckInCreateInput, AttendanceCheckInUncheckedCreateInput>
  }

  /**
   * AttendanceCheckIn createMany
   */
  export type AttendanceCheckInCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AttendanceCheckIns.
     */
    data: AttendanceCheckInCreateManyInput | AttendanceCheckInCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AttendanceCheckIn update
   */
  export type AttendanceCheckInUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * The data needed to update a AttendanceCheckIn.
     */
    data: XOR<AttendanceCheckInUpdateInput, AttendanceCheckInUncheckedUpdateInput>
    /**
     * Choose, which AttendanceCheckIn to update.
     */
    where: AttendanceCheckInWhereUniqueInput
  }

  /**
   * AttendanceCheckIn updateMany
   */
  export type AttendanceCheckInUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AttendanceCheckIns.
     */
    data: XOR<AttendanceCheckInUpdateManyMutationInput, AttendanceCheckInUncheckedUpdateManyInput>
    /**
     * Filter which AttendanceCheckIns to update
     */
    where?: AttendanceCheckInWhereInput
    /**
     * Limit how many AttendanceCheckIns to update.
     */
    limit?: number
  }

  /**
   * AttendanceCheckIn upsert
   */
  export type AttendanceCheckInUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * The filter to search for the AttendanceCheckIn to update in case it exists.
     */
    where: AttendanceCheckInWhereUniqueInput
    /**
     * In case the AttendanceCheckIn found by the `where` argument doesn't exist, create a new AttendanceCheckIn with this data.
     */
    create: XOR<AttendanceCheckInCreateInput, AttendanceCheckInUncheckedCreateInput>
    /**
     * In case the AttendanceCheckIn was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AttendanceCheckInUpdateInput, AttendanceCheckInUncheckedUpdateInput>
  }

  /**
   * AttendanceCheckIn delete
   */
  export type AttendanceCheckInDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
    /**
     * Filter which AttendanceCheckIn to delete.
     */
    where: AttendanceCheckInWhereUniqueInput
  }

  /**
   * AttendanceCheckIn deleteMany
   */
  export type AttendanceCheckInDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AttendanceCheckIns to delete
     */
    where?: AttendanceCheckInWhereInput
    /**
     * Limit how many AttendanceCheckIns to delete.
     */
    limit?: number
  }

  /**
   * AttendanceCheckIn without action
   */
  export type AttendanceCheckInDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AttendanceCheckIn
     */
    select?: AttendanceCheckInSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AttendanceCheckIn
     */
    omit?: AttendanceCheckInOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AttendanceCheckInInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const UserScalarFieldEnum: {
    id: 'id',
    email: 'email',
    password: 'password',
    nickname: 'nickname',
    credits: 'credits',
    role: 'role',
    provider: 'provider',
    emailVerified: 'emailVerified',
    emailVerifiedAt: 'emailVerifiedAt',
    kakaoId: 'kakaoId',
    fcmToken: 'fcmToken',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    profileImageUrl: 'profileImageUrl',
    deletedAt: 'deletedAt'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const EmailVerificationTokenScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    tokenHash: 'tokenHash',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt'
  };

  export type EmailVerificationTokenScalarFieldEnum = (typeof EmailVerificationTokenScalarFieldEnum)[keyof typeof EmailVerificationTokenScalarFieldEnum]


  export const RefreshTokenScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    tokenHash: 'tokenHash',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt'
  };

  export type RefreshTokenScalarFieldEnum = (typeof RefreshTokenScalarFieldEnum)[keyof typeof RefreshTokenScalarFieldEnum]


  export const LoginAttemptScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    failedAt: 'failedAt',
    trusted: 'trusted',
    ipAddress: 'ipAddress',
    userAgent: 'userAgent',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type LoginAttemptScalarFieldEnum = (typeof LoginAttemptScalarFieldEnum)[keyof typeof LoginAttemptScalarFieldEnum]


  export const GeneratedImageScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    prompt: 'prompt',
    translatedPrompt: 'translatedPrompt',
    enhancedPrompt: 'enhancedPrompt',
    imageUrl: 'imageUrl',
    model: 'model',
    size: 'size',
    ratio: 'ratio',
    editData: 'editData',
    editedImageUrl: 'editedImageUrl',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type GeneratedImageScalarFieldEnum = (typeof GeneratedImageScalarFieldEnum)[keyof typeof GeneratedImageScalarFieldEnum]


  export const ImageJobScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    kind: 'kind',
    inputs: 'inputs',
    model: 'model',
    prompt: 'prompt',
    enhancePrompt: 'enhancePrompt',
    enhancedPrompt: 'enhancedPrompt',
    ratio: 'ratio',
    categorySlugs: 'categorySlugs',
    creditCost: 'creditCost',
    status: 'status',
    attempts: 'attempts',
    externalId: 'externalId',
    progress: 'progress',
    error: 'error',
    notifyOnFinish: 'notifyOnFinish',
    imageId: 'imageId',
    startedAt: 'startedAt',
    finishedAt: 'finishedAt',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ImageJobScalarFieldEnum = (typeof ImageJobScalarFieldEnum)[keyof typeof ImageJobScalarFieldEnum]


  export const ImageLikeScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    imageId: 'imageId',
    createdAt: 'createdAt'
  };

  export type ImageLikeScalarFieldEnum = (typeof ImageLikeScalarFieldEnum)[keyof typeof ImageLikeScalarFieldEnum]


  export const ImageCommentScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    imageId: 'imageId',
    content: 'content',
    parentId: 'parentId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ImageCommentScalarFieldEnum = (typeof ImageCommentScalarFieldEnum)[keyof typeof ImageCommentScalarFieldEnum]


  export const CreditSettingsScalarFieldEnum: {
    id: 'id',
    dallE3: 'dallE3',
    stableDiffusionXl: 'stableDiffusionXl',
    googleImagen: 'googleImagen',
    nanoBanana: 'nanoBanana',
    zImage: 'zImage',
    qwenImage21: 'qwenImage21',
    dallE3Enabled: 'dallE3Enabled',
    stableDiffusionXlEnabled: 'stableDiffusionXlEnabled',
    googleImagenEnabled: 'googleImagenEnabled',
    nanoBananaEnabled: 'nanoBananaEnabled',
    zImageEnabled: 'zImageEnabled',
    qwenImage21Enabled: 'qwenImage21Enabled',
    cloudDailyLimit: 'cloudDailyLimit',
    updatedAt: 'updatedAt'
  };

  export type CreditSettingsScalarFieldEnum = (typeof CreditSettingsScalarFieldEnum)[keyof typeof CreditSettingsScalarFieldEnum]


  export const LlmSettingsScalarFieldEnum: {
    id: 'id',
    provider: 'provider',
    geminiModel: 'geminiModel',
    ollamaModel: 'ollamaModel',
    translateEnabled: 'translateEnabled',
    categoryEnabled: 'categoryEnabled',
    sexualContentFilterEnabled: 'sexualContentFilterEnabled',
    updatedAt: 'updatedAt'
  };

  export type LlmSettingsScalarFieldEnum = (typeof LlmSettingsScalarFieldEnum)[keyof typeof LlmSettingsScalarFieldEnum]


  export const CategoryScalarFieldEnum: {
    id: 'id',
    name: 'name',
    slug: 'slug',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type CategoryScalarFieldEnum = (typeof CategoryScalarFieldEnum)[keyof typeof CategoryScalarFieldEnum]


  export const NotificationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    actorId: 'actorId',
    type: 'type',
    message: 'message',
    isRead: 'isRead',
    imageId: 'imageId',
    commentId: 'commentId',
    createdAt: 'createdAt'
  };

  export type NotificationScalarFieldEnum = (typeof NotificationScalarFieldEnum)[keyof typeof NotificationScalarFieldEnum]


  export const AttendanceSettingsScalarFieldEnum: {
    id: 'id',
    enabled: 'enabled',
    rewardPerDay: 'rewardPerDay',
    weeklyBonus: 'weeklyBonus',
    updatedAt: 'updatedAt'
  };

  export type AttendanceSettingsScalarFieldEnum = (typeof AttendanceSettingsScalarFieldEnum)[keyof typeof AttendanceSettingsScalarFieldEnum]


  export const AttendanceCheckInScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    dateKey: 'dateKey',
    reward: 'reward',
    createdAt: 'createdAt'
  };

  export type AttendanceCheckInScalarFieldEnum = (typeof AttendanceCheckInScalarFieldEnum)[keyof typeof AttendanceCheckInScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull
  };

  export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const UserOrderByRelevanceFieldEnum: {
    email: 'email',
    password: 'password',
    nickname: 'nickname',
    kakaoId: 'kakaoId',
    fcmToken: 'fcmToken',
    profileImageUrl: 'profileImageUrl'
  };

  export type UserOrderByRelevanceFieldEnum = (typeof UserOrderByRelevanceFieldEnum)[keyof typeof UserOrderByRelevanceFieldEnum]


  export const EmailVerificationTokenOrderByRelevanceFieldEnum: {
    tokenHash: 'tokenHash'
  };

  export type EmailVerificationTokenOrderByRelevanceFieldEnum = (typeof EmailVerificationTokenOrderByRelevanceFieldEnum)[keyof typeof EmailVerificationTokenOrderByRelevanceFieldEnum]


  export const RefreshTokenOrderByRelevanceFieldEnum: {
    tokenHash: 'tokenHash'
  };

  export type RefreshTokenOrderByRelevanceFieldEnum = (typeof RefreshTokenOrderByRelevanceFieldEnum)[keyof typeof RefreshTokenOrderByRelevanceFieldEnum]


  export const LoginAttemptOrderByRelevanceFieldEnum: {
    ipAddress: 'ipAddress',
    userAgent: 'userAgent'
  };

  export type LoginAttemptOrderByRelevanceFieldEnum = (typeof LoginAttemptOrderByRelevanceFieldEnum)[keyof typeof LoginAttemptOrderByRelevanceFieldEnum]


  export const GeneratedImageOrderByRelevanceFieldEnum: {
    prompt: 'prompt',
    translatedPrompt: 'translatedPrompt',
    enhancedPrompt: 'enhancedPrompt',
    imageUrl: 'imageUrl',
    model: 'model',
    size: 'size',
    ratio: 'ratio',
    editData: 'editData',
    editedImageUrl: 'editedImageUrl'
  };

  export type GeneratedImageOrderByRelevanceFieldEnum = (typeof GeneratedImageOrderByRelevanceFieldEnum)[keyof typeof GeneratedImageOrderByRelevanceFieldEnum]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const ImageJobOrderByRelevanceFieldEnum: {
    model: 'model',
    prompt: 'prompt',
    enhancedPrompt: 'enhancedPrompt',
    ratio: 'ratio',
    externalId: 'externalId',
    progress: 'progress',
    error: 'error'
  };

  export type ImageJobOrderByRelevanceFieldEnum = (typeof ImageJobOrderByRelevanceFieldEnum)[keyof typeof ImageJobOrderByRelevanceFieldEnum]


  export const ImageCommentOrderByRelevanceFieldEnum: {
    content: 'content'
  };

  export type ImageCommentOrderByRelevanceFieldEnum = (typeof ImageCommentOrderByRelevanceFieldEnum)[keyof typeof ImageCommentOrderByRelevanceFieldEnum]


  export const LlmSettingsOrderByRelevanceFieldEnum: {
    provider: 'provider',
    geminiModel: 'geminiModel',
    ollamaModel: 'ollamaModel'
  };

  export type LlmSettingsOrderByRelevanceFieldEnum = (typeof LlmSettingsOrderByRelevanceFieldEnum)[keyof typeof LlmSettingsOrderByRelevanceFieldEnum]


  export const CategoryOrderByRelevanceFieldEnum: {
    name: 'name',
    slug: 'slug'
  };

  export type CategoryOrderByRelevanceFieldEnum = (typeof CategoryOrderByRelevanceFieldEnum)[keyof typeof CategoryOrderByRelevanceFieldEnum]


  export const NotificationOrderByRelevanceFieldEnum: {
    message: 'message'
  };

  export type NotificationOrderByRelevanceFieldEnum = (typeof NotificationOrderByRelevanceFieldEnum)[keyof typeof NotificationOrderByRelevanceFieldEnum]


  export const AttendanceCheckInOrderByRelevanceFieldEnum: {
    dateKey: 'dateKey'
  };

  export type AttendanceCheckInOrderByRelevanceFieldEnum = (typeof AttendanceCheckInOrderByRelevanceFieldEnum)[keyof typeof AttendanceCheckInOrderByRelevanceFieldEnum]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'UserRole'
   */
  export type EnumUserRoleFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'UserRole'>
    


  /**
   * Reference to a field of type 'AuthProvider'
   */
  export type EnumAuthProviderFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'AuthProvider'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'ImageJobKind'
   */
  export type EnumImageJobKindFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ImageJobKind'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    


  /**
   * Reference to a field of type 'ImageJobStatus'
   */
  export type EnumImageJobStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ImageJobStatus'>
    


  /**
   * Reference to a field of type 'NotificationType'
   */
  export type EnumNotificationTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'NotificationType'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    
  /**
   * Deep Input Types
   */


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: IntFilter<"User"> | number
    email?: StringFilter<"User"> | string
    password?: StringNullableFilter<"User"> | string | null
    nickname?: StringFilter<"User"> | string
    credits?: IntFilter<"User"> | number
    role?: EnumUserRoleFilter<"User"> | $Enums.UserRole
    provider?: EnumAuthProviderFilter<"User"> | $Enums.AuthProvider
    emailVerified?: BoolFilter<"User"> | boolean
    emailVerifiedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    kakaoId?: StringNullableFilter<"User"> | string | null
    fcmToken?: StringNullableFilter<"User"> | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    profileImageUrl?: StringNullableFilter<"User"> | string | null
    deletedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    loginAttempts?: LoginAttemptListRelationFilter
    emailVerificationTokens?: EmailVerificationTokenListRelationFilter
    refreshTokens?: RefreshTokenListRelationFilter
    generatedImages?: GeneratedImageListRelationFilter
    imageLikes?: ImageLikeListRelationFilter
    imageComments?: ImageCommentListRelationFilter
    imageJobs?: ImageJobListRelationFilter
    notifications?: NotificationListRelationFilter
    triggeredNotifications?: NotificationListRelationFilter
    attendanceCheckIns?: AttendanceCheckInListRelationFilter
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrderInput | SortOrder
    nickname?: SortOrder
    credits?: SortOrder
    role?: SortOrder
    provider?: SortOrder
    emailVerified?: SortOrder
    emailVerifiedAt?: SortOrderInput | SortOrder
    kakaoId?: SortOrderInput | SortOrder
    fcmToken?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    profileImageUrl?: SortOrderInput | SortOrder
    deletedAt?: SortOrderInput | SortOrder
    loginAttempts?: LoginAttemptOrderByRelationAggregateInput
    emailVerificationTokens?: EmailVerificationTokenOrderByRelationAggregateInput
    refreshTokens?: RefreshTokenOrderByRelationAggregateInput
    generatedImages?: GeneratedImageOrderByRelationAggregateInput
    imageLikes?: ImageLikeOrderByRelationAggregateInput
    imageComments?: ImageCommentOrderByRelationAggregateInput
    imageJobs?: ImageJobOrderByRelationAggregateInput
    notifications?: NotificationOrderByRelationAggregateInput
    triggeredNotifications?: NotificationOrderByRelationAggregateInput
    attendanceCheckIns?: AttendanceCheckInOrderByRelationAggregateInput
    _relevance?: UserOrderByRelevanceInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    email?: string
    nickname?: string
    kakaoId?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    password?: StringNullableFilter<"User"> | string | null
    credits?: IntFilter<"User"> | number
    role?: EnumUserRoleFilter<"User"> | $Enums.UserRole
    provider?: EnumAuthProviderFilter<"User"> | $Enums.AuthProvider
    emailVerified?: BoolFilter<"User"> | boolean
    emailVerifiedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    fcmToken?: StringNullableFilter<"User"> | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    profileImageUrl?: StringNullableFilter<"User"> | string | null
    deletedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    loginAttempts?: LoginAttemptListRelationFilter
    emailVerificationTokens?: EmailVerificationTokenListRelationFilter
    refreshTokens?: RefreshTokenListRelationFilter
    generatedImages?: GeneratedImageListRelationFilter
    imageLikes?: ImageLikeListRelationFilter
    imageComments?: ImageCommentListRelationFilter
    imageJobs?: ImageJobListRelationFilter
    notifications?: NotificationListRelationFilter
    triggeredNotifications?: NotificationListRelationFilter
    attendanceCheckIns?: AttendanceCheckInListRelationFilter
  }, "id" | "email" | "nickname" | "kakaoId">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrderInput | SortOrder
    nickname?: SortOrder
    credits?: SortOrder
    role?: SortOrder
    provider?: SortOrder
    emailVerified?: SortOrder
    emailVerifiedAt?: SortOrderInput | SortOrder
    kakaoId?: SortOrderInput | SortOrder
    fcmToken?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    profileImageUrl?: SortOrderInput | SortOrder
    deletedAt?: SortOrderInput | SortOrder
    _count?: UserCountOrderByAggregateInput
    _avg?: UserAvgOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
    _sum?: UserSumOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"User"> | number
    email?: StringWithAggregatesFilter<"User"> | string
    password?: StringNullableWithAggregatesFilter<"User"> | string | null
    nickname?: StringWithAggregatesFilter<"User"> | string
    credits?: IntWithAggregatesFilter<"User"> | number
    role?: EnumUserRoleWithAggregatesFilter<"User"> | $Enums.UserRole
    provider?: EnumAuthProviderWithAggregatesFilter<"User"> | $Enums.AuthProvider
    emailVerified?: BoolWithAggregatesFilter<"User"> | boolean
    emailVerifiedAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    kakaoId?: StringNullableWithAggregatesFilter<"User"> | string | null
    fcmToken?: StringNullableWithAggregatesFilter<"User"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    profileImageUrl?: StringNullableWithAggregatesFilter<"User"> | string | null
    deletedAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
  }

  export type EmailVerificationTokenWhereInput = {
    AND?: EmailVerificationTokenWhereInput | EmailVerificationTokenWhereInput[]
    OR?: EmailVerificationTokenWhereInput[]
    NOT?: EmailVerificationTokenWhereInput | EmailVerificationTokenWhereInput[]
    id?: IntFilter<"EmailVerificationToken"> | number
    userId?: IntFilter<"EmailVerificationToken"> | number
    tokenHash?: StringFilter<"EmailVerificationToken"> | string
    expiresAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
    createdAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type EmailVerificationTokenOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    _relevance?: EmailVerificationTokenOrderByRelevanceInput
  }

  export type EmailVerificationTokenWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    tokenHash?: string
    AND?: EmailVerificationTokenWhereInput | EmailVerificationTokenWhereInput[]
    OR?: EmailVerificationTokenWhereInput[]
    NOT?: EmailVerificationTokenWhereInput | EmailVerificationTokenWhereInput[]
    userId?: IntFilter<"EmailVerificationToken"> | number
    expiresAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
    createdAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "tokenHash">

  export type EmailVerificationTokenOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    _count?: EmailVerificationTokenCountOrderByAggregateInput
    _avg?: EmailVerificationTokenAvgOrderByAggregateInput
    _max?: EmailVerificationTokenMaxOrderByAggregateInput
    _min?: EmailVerificationTokenMinOrderByAggregateInput
    _sum?: EmailVerificationTokenSumOrderByAggregateInput
  }

  export type EmailVerificationTokenScalarWhereWithAggregatesInput = {
    AND?: EmailVerificationTokenScalarWhereWithAggregatesInput | EmailVerificationTokenScalarWhereWithAggregatesInput[]
    OR?: EmailVerificationTokenScalarWhereWithAggregatesInput[]
    NOT?: EmailVerificationTokenScalarWhereWithAggregatesInput | EmailVerificationTokenScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"EmailVerificationToken"> | number
    userId?: IntWithAggregatesFilter<"EmailVerificationToken"> | number
    tokenHash?: StringWithAggregatesFilter<"EmailVerificationToken"> | string
    expiresAt?: DateTimeWithAggregatesFilter<"EmailVerificationToken"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"EmailVerificationToken"> | Date | string
  }

  export type RefreshTokenWhereInput = {
    AND?: RefreshTokenWhereInput | RefreshTokenWhereInput[]
    OR?: RefreshTokenWhereInput[]
    NOT?: RefreshTokenWhereInput | RefreshTokenWhereInput[]
    id?: IntFilter<"RefreshToken"> | number
    userId?: IntFilter<"RefreshToken"> | number
    tokenHash?: StringFilter<"RefreshToken"> | string
    expiresAt?: DateTimeFilter<"RefreshToken"> | Date | string
    createdAt?: DateTimeFilter<"RefreshToken"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type RefreshTokenOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    _relevance?: RefreshTokenOrderByRelevanceInput
  }

  export type RefreshTokenWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    tokenHash?: string
    AND?: RefreshTokenWhereInput | RefreshTokenWhereInput[]
    OR?: RefreshTokenWhereInput[]
    NOT?: RefreshTokenWhereInput | RefreshTokenWhereInput[]
    userId?: IntFilter<"RefreshToken"> | number
    expiresAt?: DateTimeFilter<"RefreshToken"> | Date | string
    createdAt?: DateTimeFilter<"RefreshToken"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "tokenHash">

  export type RefreshTokenOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    _count?: RefreshTokenCountOrderByAggregateInput
    _avg?: RefreshTokenAvgOrderByAggregateInput
    _max?: RefreshTokenMaxOrderByAggregateInput
    _min?: RefreshTokenMinOrderByAggregateInput
    _sum?: RefreshTokenSumOrderByAggregateInput
  }

  export type RefreshTokenScalarWhereWithAggregatesInput = {
    AND?: RefreshTokenScalarWhereWithAggregatesInput | RefreshTokenScalarWhereWithAggregatesInput[]
    OR?: RefreshTokenScalarWhereWithAggregatesInput[]
    NOT?: RefreshTokenScalarWhereWithAggregatesInput | RefreshTokenScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"RefreshToken"> | number
    userId?: IntWithAggregatesFilter<"RefreshToken"> | number
    tokenHash?: StringWithAggregatesFilter<"RefreshToken"> | string
    expiresAt?: DateTimeWithAggregatesFilter<"RefreshToken"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"RefreshToken"> | Date | string
  }

  export type LoginAttemptWhereInput = {
    AND?: LoginAttemptWhereInput | LoginAttemptWhereInput[]
    OR?: LoginAttemptWhereInput[]
    NOT?: LoginAttemptWhereInput | LoginAttemptWhereInput[]
    id?: IntFilter<"LoginAttempt"> | number
    userId?: IntFilter<"LoginAttempt"> | number
    failedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    trusted?: BoolFilter<"LoginAttempt"> | boolean
    ipAddress?: StringNullableFilter<"LoginAttempt"> | string | null
    userAgent?: StringNullableFilter<"LoginAttempt"> | string | null
    createdAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    updatedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type LoginAttemptOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    failedAt?: SortOrder
    trusted?: SortOrder
    ipAddress?: SortOrderInput | SortOrder
    userAgent?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    _relevance?: LoginAttemptOrderByRelevanceInput
  }

  export type LoginAttemptWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: LoginAttemptWhereInput | LoginAttemptWhereInput[]
    OR?: LoginAttemptWhereInput[]
    NOT?: LoginAttemptWhereInput | LoginAttemptWhereInput[]
    userId?: IntFilter<"LoginAttempt"> | number
    failedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    trusted?: BoolFilter<"LoginAttempt"> | boolean
    ipAddress?: StringNullableFilter<"LoginAttempt"> | string | null
    userAgent?: StringNullableFilter<"LoginAttempt"> | string | null
    createdAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    updatedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type LoginAttemptOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    failedAt?: SortOrder
    trusted?: SortOrder
    ipAddress?: SortOrderInput | SortOrder
    userAgent?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: LoginAttemptCountOrderByAggregateInput
    _avg?: LoginAttemptAvgOrderByAggregateInput
    _max?: LoginAttemptMaxOrderByAggregateInput
    _min?: LoginAttemptMinOrderByAggregateInput
    _sum?: LoginAttemptSumOrderByAggregateInput
  }

  export type LoginAttemptScalarWhereWithAggregatesInput = {
    AND?: LoginAttemptScalarWhereWithAggregatesInput | LoginAttemptScalarWhereWithAggregatesInput[]
    OR?: LoginAttemptScalarWhereWithAggregatesInput[]
    NOT?: LoginAttemptScalarWhereWithAggregatesInput | LoginAttemptScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"LoginAttempt"> | number
    userId?: IntWithAggregatesFilter<"LoginAttempt"> | number
    failedAt?: DateTimeWithAggregatesFilter<"LoginAttempt"> | Date | string
    trusted?: BoolWithAggregatesFilter<"LoginAttempt"> | boolean
    ipAddress?: StringNullableWithAggregatesFilter<"LoginAttempt"> | string | null
    userAgent?: StringNullableWithAggregatesFilter<"LoginAttempt"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"LoginAttempt"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"LoginAttempt"> | Date | string
  }

  export type GeneratedImageWhereInput = {
    AND?: GeneratedImageWhereInput | GeneratedImageWhereInput[]
    OR?: GeneratedImageWhereInput[]
    NOT?: GeneratedImageWhereInput | GeneratedImageWhereInput[]
    id?: IntFilter<"GeneratedImage"> | number
    userId?: IntFilter<"GeneratedImage"> | number
    prompt?: StringFilter<"GeneratedImage"> | string
    translatedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    enhancedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    imageUrl?: StringFilter<"GeneratedImage"> | string
    model?: StringFilter<"GeneratedImage"> | string
    size?: StringFilter<"GeneratedImage"> | string
    ratio?: StringFilter<"GeneratedImage"> | string
    editData?: StringNullableFilter<"GeneratedImage"> | string | null
    editedImageUrl?: StringNullableFilter<"GeneratedImage"> | string | null
    createdAt?: DateTimeFilter<"GeneratedImage"> | Date | string
    updatedAt?: DateTimeFilter<"GeneratedImage"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    likes?: ImageLikeListRelationFilter
    comments?: ImageCommentListRelationFilter
    categories?: CategoryListRelationFilter
    notifications?: NotificationListRelationFilter
    imageJob?: XOR<ImageJobNullableScalarRelationFilter, ImageJobWhereInput> | null
  }

  export type GeneratedImageOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    prompt?: SortOrder
    translatedPrompt?: SortOrderInput | SortOrder
    enhancedPrompt?: SortOrderInput | SortOrder
    imageUrl?: SortOrder
    model?: SortOrder
    size?: SortOrder
    ratio?: SortOrder
    editData?: SortOrderInput | SortOrder
    editedImageUrl?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    likes?: ImageLikeOrderByRelationAggregateInput
    comments?: ImageCommentOrderByRelationAggregateInput
    categories?: CategoryOrderByRelationAggregateInput
    notifications?: NotificationOrderByRelationAggregateInput
    imageJob?: ImageJobOrderByWithRelationInput
    _relevance?: GeneratedImageOrderByRelevanceInput
  }

  export type GeneratedImageWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: GeneratedImageWhereInput | GeneratedImageWhereInput[]
    OR?: GeneratedImageWhereInput[]
    NOT?: GeneratedImageWhereInput | GeneratedImageWhereInput[]
    userId?: IntFilter<"GeneratedImage"> | number
    prompt?: StringFilter<"GeneratedImage"> | string
    translatedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    enhancedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    imageUrl?: StringFilter<"GeneratedImage"> | string
    model?: StringFilter<"GeneratedImage"> | string
    size?: StringFilter<"GeneratedImage"> | string
    ratio?: StringFilter<"GeneratedImage"> | string
    editData?: StringNullableFilter<"GeneratedImage"> | string | null
    editedImageUrl?: StringNullableFilter<"GeneratedImage"> | string | null
    createdAt?: DateTimeFilter<"GeneratedImage"> | Date | string
    updatedAt?: DateTimeFilter<"GeneratedImage"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    likes?: ImageLikeListRelationFilter
    comments?: ImageCommentListRelationFilter
    categories?: CategoryListRelationFilter
    notifications?: NotificationListRelationFilter
    imageJob?: XOR<ImageJobNullableScalarRelationFilter, ImageJobWhereInput> | null
  }, "id">

  export type GeneratedImageOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    prompt?: SortOrder
    translatedPrompt?: SortOrderInput | SortOrder
    enhancedPrompt?: SortOrderInput | SortOrder
    imageUrl?: SortOrder
    model?: SortOrder
    size?: SortOrder
    ratio?: SortOrder
    editData?: SortOrderInput | SortOrder
    editedImageUrl?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: GeneratedImageCountOrderByAggregateInput
    _avg?: GeneratedImageAvgOrderByAggregateInput
    _max?: GeneratedImageMaxOrderByAggregateInput
    _min?: GeneratedImageMinOrderByAggregateInput
    _sum?: GeneratedImageSumOrderByAggregateInput
  }

  export type GeneratedImageScalarWhereWithAggregatesInput = {
    AND?: GeneratedImageScalarWhereWithAggregatesInput | GeneratedImageScalarWhereWithAggregatesInput[]
    OR?: GeneratedImageScalarWhereWithAggregatesInput[]
    NOT?: GeneratedImageScalarWhereWithAggregatesInput | GeneratedImageScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"GeneratedImage"> | number
    userId?: IntWithAggregatesFilter<"GeneratedImage"> | number
    prompt?: StringWithAggregatesFilter<"GeneratedImage"> | string
    translatedPrompt?: StringNullableWithAggregatesFilter<"GeneratedImage"> | string | null
    enhancedPrompt?: StringNullableWithAggregatesFilter<"GeneratedImage"> | string | null
    imageUrl?: StringWithAggregatesFilter<"GeneratedImage"> | string
    model?: StringWithAggregatesFilter<"GeneratedImage"> | string
    size?: StringWithAggregatesFilter<"GeneratedImage"> | string
    ratio?: StringWithAggregatesFilter<"GeneratedImage"> | string
    editData?: StringNullableWithAggregatesFilter<"GeneratedImage"> | string | null
    editedImageUrl?: StringNullableWithAggregatesFilter<"GeneratedImage"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"GeneratedImage"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"GeneratedImage"> | Date | string
  }

  export type ImageJobWhereInput = {
    AND?: ImageJobWhereInput | ImageJobWhereInput[]
    OR?: ImageJobWhereInput[]
    NOT?: ImageJobWhereInput | ImageJobWhereInput[]
    id?: IntFilter<"ImageJob"> | number
    userId?: IntFilter<"ImageJob"> | number
    kind?: EnumImageJobKindFilter<"ImageJob"> | $Enums.ImageJobKind
    inputs?: JsonNullableFilter<"ImageJob">
    model?: StringFilter<"ImageJob"> | string
    prompt?: StringFilter<"ImageJob"> | string
    enhancePrompt?: BoolFilter<"ImageJob"> | boolean
    enhancedPrompt?: StringNullableFilter<"ImageJob"> | string | null
    ratio?: StringFilter<"ImageJob"> | string
    categorySlugs?: JsonNullableFilter<"ImageJob">
    creditCost?: IntFilter<"ImageJob"> | number
    status?: EnumImageJobStatusFilter<"ImageJob"> | $Enums.ImageJobStatus
    attempts?: IntFilter<"ImageJob"> | number
    externalId?: StringNullableFilter<"ImageJob"> | string | null
    progress?: StringNullableFilter<"ImageJob"> | string | null
    error?: StringNullableFilter<"ImageJob"> | string | null
    notifyOnFinish?: BoolFilter<"ImageJob"> | boolean
    imageId?: IntNullableFilter<"ImageJob"> | number | null
    startedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    finishedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    expiresAt?: DateTimeFilter<"ImageJob"> | Date | string
    createdAt?: DateTimeFilter<"ImageJob"> | Date | string
    updatedAt?: DateTimeFilter<"ImageJob"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageNullableScalarRelationFilter, GeneratedImageWhereInput> | null
  }

  export type ImageJobOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    inputs?: SortOrderInput | SortOrder
    model?: SortOrder
    prompt?: SortOrder
    enhancePrompt?: SortOrder
    enhancedPrompt?: SortOrderInput | SortOrder
    ratio?: SortOrder
    categorySlugs?: SortOrderInput | SortOrder
    creditCost?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    externalId?: SortOrderInput | SortOrder
    progress?: SortOrderInput | SortOrder
    error?: SortOrderInput | SortOrder
    notifyOnFinish?: SortOrder
    imageId?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    finishedAt?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    image?: GeneratedImageOrderByWithRelationInput
    _relevance?: ImageJobOrderByRelevanceInput
  }

  export type ImageJobWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    imageId?: number
    AND?: ImageJobWhereInput | ImageJobWhereInput[]
    OR?: ImageJobWhereInput[]
    NOT?: ImageJobWhereInput | ImageJobWhereInput[]
    userId?: IntFilter<"ImageJob"> | number
    kind?: EnumImageJobKindFilter<"ImageJob"> | $Enums.ImageJobKind
    inputs?: JsonNullableFilter<"ImageJob">
    model?: StringFilter<"ImageJob"> | string
    prompt?: StringFilter<"ImageJob"> | string
    enhancePrompt?: BoolFilter<"ImageJob"> | boolean
    enhancedPrompt?: StringNullableFilter<"ImageJob"> | string | null
    ratio?: StringFilter<"ImageJob"> | string
    categorySlugs?: JsonNullableFilter<"ImageJob">
    creditCost?: IntFilter<"ImageJob"> | number
    status?: EnumImageJobStatusFilter<"ImageJob"> | $Enums.ImageJobStatus
    attempts?: IntFilter<"ImageJob"> | number
    externalId?: StringNullableFilter<"ImageJob"> | string | null
    progress?: StringNullableFilter<"ImageJob"> | string | null
    error?: StringNullableFilter<"ImageJob"> | string | null
    notifyOnFinish?: BoolFilter<"ImageJob"> | boolean
    startedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    finishedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    expiresAt?: DateTimeFilter<"ImageJob"> | Date | string
    createdAt?: DateTimeFilter<"ImageJob"> | Date | string
    updatedAt?: DateTimeFilter<"ImageJob"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageNullableScalarRelationFilter, GeneratedImageWhereInput> | null
  }, "id" | "imageId">

  export type ImageJobOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    inputs?: SortOrderInput | SortOrder
    model?: SortOrder
    prompt?: SortOrder
    enhancePrompt?: SortOrder
    enhancedPrompt?: SortOrderInput | SortOrder
    ratio?: SortOrder
    categorySlugs?: SortOrderInput | SortOrder
    creditCost?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    externalId?: SortOrderInput | SortOrder
    progress?: SortOrderInput | SortOrder
    error?: SortOrderInput | SortOrder
    notifyOnFinish?: SortOrder
    imageId?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    finishedAt?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ImageJobCountOrderByAggregateInput
    _avg?: ImageJobAvgOrderByAggregateInput
    _max?: ImageJobMaxOrderByAggregateInput
    _min?: ImageJobMinOrderByAggregateInput
    _sum?: ImageJobSumOrderByAggregateInput
  }

  export type ImageJobScalarWhereWithAggregatesInput = {
    AND?: ImageJobScalarWhereWithAggregatesInput | ImageJobScalarWhereWithAggregatesInput[]
    OR?: ImageJobScalarWhereWithAggregatesInput[]
    NOT?: ImageJobScalarWhereWithAggregatesInput | ImageJobScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"ImageJob"> | number
    userId?: IntWithAggregatesFilter<"ImageJob"> | number
    kind?: EnumImageJobKindWithAggregatesFilter<"ImageJob"> | $Enums.ImageJobKind
    inputs?: JsonNullableWithAggregatesFilter<"ImageJob">
    model?: StringWithAggregatesFilter<"ImageJob"> | string
    prompt?: StringWithAggregatesFilter<"ImageJob"> | string
    enhancePrompt?: BoolWithAggregatesFilter<"ImageJob"> | boolean
    enhancedPrompt?: StringNullableWithAggregatesFilter<"ImageJob"> | string | null
    ratio?: StringWithAggregatesFilter<"ImageJob"> | string
    categorySlugs?: JsonNullableWithAggregatesFilter<"ImageJob">
    creditCost?: IntWithAggregatesFilter<"ImageJob"> | number
    status?: EnumImageJobStatusWithAggregatesFilter<"ImageJob"> | $Enums.ImageJobStatus
    attempts?: IntWithAggregatesFilter<"ImageJob"> | number
    externalId?: StringNullableWithAggregatesFilter<"ImageJob"> | string | null
    progress?: StringNullableWithAggregatesFilter<"ImageJob"> | string | null
    error?: StringNullableWithAggregatesFilter<"ImageJob"> | string | null
    notifyOnFinish?: BoolWithAggregatesFilter<"ImageJob"> | boolean
    imageId?: IntNullableWithAggregatesFilter<"ImageJob"> | number | null
    startedAt?: DateTimeNullableWithAggregatesFilter<"ImageJob"> | Date | string | null
    finishedAt?: DateTimeNullableWithAggregatesFilter<"ImageJob"> | Date | string | null
    expiresAt?: DateTimeWithAggregatesFilter<"ImageJob"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"ImageJob"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ImageJob"> | Date | string
  }

  export type ImageLikeWhereInput = {
    AND?: ImageLikeWhereInput | ImageLikeWhereInput[]
    OR?: ImageLikeWhereInput[]
    NOT?: ImageLikeWhereInput | ImageLikeWhereInput[]
    id?: IntFilter<"ImageLike"> | number
    userId?: IntFilter<"ImageLike"> | number
    imageId?: IntFilter<"ImageLike"> | number
    createdAt?: DateTimeFilter<"ImageLike"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageScalarRelationFilter, GeneratedImageWhereInput>
  }

  export type ImageLikeOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    image?: GeneratedImageOrderByWithRelationInput
  }

  export type ImageLikeWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    userId_imageId?: ImageLikeUserIdImageIdCompoundUniqueInput
    AND?: ImageLikeWhereInput | ImageLikeWhereInput[]
    OR?: ImageLikeWhereInput[]
    NOT?: ImageLikeWhereInput | ImageLikeWhereInput[]
    userId?: IntFilter<"ImageLike"> | number
    imageId?: IntFilter<"ImageLike"> | number
    createdAt?: DateTimeFilter<"ImageLike"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageScalarRelationFilter, GeneratedImageWhereInput>
  }, "id" | "userId_imageId">

  export type ImageLikeOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    createdAt?: SortOrder
    _count?: ImageLikeCountOrderByAggregateInput
    _avg?: ImageLikeAvgOrderByAggregateInput
    _max?: ImageLikeMaxOrderByAggregateInput
    _min?: ImageLikeMinOrderByAggregateInput
    _sum?: ImageLikeSumOrderByAggregateInput
  }

  export type ImageLikeScalarWhereWithAggregatesInput = {
    AND?: ImageLikeScalarWhereWithAggregatesInput | ImageLikeScalarWhereWithAggregatesInput[]
    OR?: ImageLikeScalarWhereWithAggregatesInput[]
    NOT?: ImageLikeScalarWhereWithAggregatesInput | ImageLikeScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"ImageLike"> | number
    userId?: IntWithAggregatesFilter<"ImageLike"> | number
    imageId?: IntWithAggregatesFilter<"ImageLike"> | number
    createdAt?: DateTimeWithAggregatesFilter<"ImageLike"> | Date | string
  }

  export type ImageCommentWhereInput = {
    AND?: ImageCommentWhereInput | ImageCommentWhereInput[]
    OR?: ImageCommentWhereInput[]
    NOT?: ImageCommentWhereInput | ImageCommentWhereInput[]
    id?: IntFilter<"ImageComment"> | number
    userId?: IntFilter<"ImageComment"> | number
    imageId?: IntFilter<"ImageComment"> | number
    content?: StringFilter<"ImageComment"> | string
    parentId?: IntNullableFilter<"ImageComment"> | number | null
    createdAt?: DateTimeFilter<"ImageComment"> | Date | string
    updatedAt?: DateTimeFilter<"ImageComment"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageScalarRelationFilter, GeneratedImageWhereInput>
    parent?: XOR<ImageCommentNullableScalarRelationFilter, ImageCommentWhereInput> | null
    replies?: ImageCommentListRelationFilter
    notifications?: NotificationListRelationFilter
  }

  export type ImageCommentOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    content?: SortOrder
    parentId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    image?: GeneratedImageOrderByWithRelationInput
    parent?: ImageCommentOrderByWithRelationInput
    replies?: ImageCommentOrderByRelationAggregateInput
    notifications?: NotificationOrderByRelationAggregateInput
    _relevance?: ImageCommentOrderByRelevanceInput
  }

  export type ImageCommentWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: ImageCommentWhereInput | ImageCommentWhereInput[]
    OR?: ImageCommentWhereInput[]
    NOT?: ImageCommentWhereInput | ImageCommentWhereInput[]
    userId?: IntFilter<"ImageComment"> | number
    imageId?: IntFilter<"ImageComment"> | number
    content?: StringFilter<"ImageComment"> | string
    parentId?: IntNullableFilter<"ImageComment"> | number | null
    createdAt?: DateTimeFilter<"ImageComment"> | Date | string
    updatedAt?: DateTimeFilter<"ImageComment"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    image?: XOR<GeneratedImageScalarRelationFilter, GeneratedImageWhereInput>
    parent?: XOR<ImageCommentNullableScalarRelationFilter, ImageCommentWhereInput> | null
    replies?: ImageCommentListRelationFilter
    notifications?: NotificationListRelationFilter
  }, "id">

  export type ImageCommentOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    content?: SortOrder
    parentId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ImageCommentCountOrderByAggregateInput
    _avg?: ImageCommentAvgOrderByAggregateInput
    _max?: ImageCommentMaxOrderByAggregateInput
    _min?: ImageCommentMinOrderByAggregateInput
    _sum?: ImageCommentSumOrderByAggregateInput
  }

  export type ImageCommentScalarWhereWithAggregatesInput = {
    AND?: ImageCommentScalarWhereWithAggregatesInput | ImageCommentScalarWhereWithAggregatesInput[]
    OR?: ImageCommentScalarWhereWithAggregatesInput[]
    NOT?: ImageCommentScalarWhereWithAggregatesInput | ImageCommentScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"ImageComment"> | number
    userId?: IntWithAggregatesFilter<"ImageComment"> | number
    imageId?: IntWithAggregatesFilter<"ImageComment"> | number
    content?: StringWithAggregatesFilter<"ImageComment"> | string
    parentId?: IntNullableWithAggregatesFilter<"ImageComment"> | number | null
    createdAt?: DateTimeWithAggregatesFilter<"ImageComment"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ImageComment"> | Date | string
  }

  export type CreditSettingsWhereInput = {
    AND?: CreditSettingsWhereInput | CreditSettingsWhereInput[]
    OR?: CreditSettingsWhereInput[]
    NOT?: CreditSettingsWhereInput | CreditSettingsWhereInput[]
    id?: IntFilter<"CreditSettings"> | number
    dallE3?: IntFilter<"CreditSettings"> | number
    stableDiffusionXl?: IntFilter<"CreditSettings"> | number
    googleImagen?: IntFilter<"CreditSettings"> | number
    nanoBanana?: IntFilter<"CreditSettings"> | number
    zImage?: IntFilter<"CreditSettings"> | number
    qwenImage21?: IntFilter<"CreditSettings"> | number
    dallE3Enabled?: BoolFilter<"CreditSettings"> | boolean
    stableDiffusionXlEnabled?: BoolFilter<"CreditSettings"> | boolean
    googleImagenEnabled?: BoolFilter<"CreditSettings"> | boolean
    nanoBananaEnabled?: BoolFilter<"CreditSettings"> | boolean
    zImageEnabled?: BoolFilter<"CreditSettings"> | boolean
    qwenImage21Enabled?: BoolFilter<"CreditSettings"> | boolean
    cloudDailyLimit?: IntNullableFilter<"CreditSettings"> | number | null
    updatedAt?: DateTimeFilter<"CreditSettings"> | Date | string
  }

  export type CreditSettingsOrderByWithRelationInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    dallE3Enabled?: SortOrder
    stableDiffusionXlEnabled?: SortOrder
    googleImagenEnabled?: SortOrder
    nanoBananaEnabled?: SortOrder
    zImageEnabled?: SortOrder
    qwenImage21Enabled?: SortOrder
    cloudDailyLimit?: SortOrderInput | SortOrder
    updatedAt?: SortOrder
  }

  export type CreditSettingsWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: CreditSettingsWhereInput | CreditSettingsWhereInput[]
    OR?: CreditSettingsWhereInput[]
    NOT?: CreditSettingsWhereInput | CreditSettingsWhereInput[]
    dallE3?: IntFilter<"CreditSettings"> | number
    stableDiffusionXl?: IntFilter<"CreditSettings"> | number
    googleImagen?: IntFilter<"CreditSettings"> | number
    nanoBanana?: IntFilter<"CreditSettings"> | number
    zImage?: IntFilter<"CreditSettings"> | number
    qwenImage21?: IntFilter<"CreditSettings"> | number
    dallE3Enabled?: BoolFilter<"CreditSettings"> | boolean
    stableDiffusionXlEnabled?: BoolFilter<"CreditSettings"> | boolean
    googleImagenEnabled?: BoolFilter<"CreditSettings"> | boolean
    nanoBananaEnabled?: BoolFilter<"CreditSettings"> | boolean
    zImageEnabled?: BoolFilter<"CreditSettings"> | boolean
    qwenImage21Enabled?: BoolFilter<"CreditSettings"> | boolean
    cloudDailyLimit?: IntNullableFilter<"CreditSettings"> | number | null
    updatedAt?: DateTimeFilter<"CreditSettings"> | Date | string
  }, "id">

  export type CreditSettingsOrderByWithAggregationInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    dallE3Enabled?: SortOrder
    stableDiffusionXlEnabled?: SortOrder
    googleImagenEnabled?: SortOrder
    nanoBananaEnabled?: SortOrder
    zImageEnabled?: SortOrder
    qwenImage21Enabled?: SortOrder
    cloudDailyLimit?: SortOrderInput | SortOrder
    updatedAt?: SortOrder
    _count?: CreditSettingsCountOrderByAggregateInput
    _avg?: CreditSettingsAvgOrderByAggregateInput
    _max?: CreditSettingsMaxOrderByAggregateInput
    _min?: CreditSettingsMinOrderByAggregateInput
    _sum?: CreditSettingsSumOrderByAggregateInput
  }

  export type CreditSettingsScalarWhereWithAggregatesInput = {
    AND?: CreditSettingsScalarWhereWithAggregatesInput | CreditSettingsScalarWhereWithAggregatesInput[]
    OR?: CreditSettingsScalarWhereWithAggregatesInput[]
    NOT?: CreditSettingsScalarWhereWithAggregatesInput | CreditSettingsScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"CreditSettings"> | number
    dallE3?: IntWithAggregatesFilter<"CreditSettings"> | number
    stableDiffusionXl?: IntWithAggregatesFilter<"CreditSettings"> | number
    googleImagen?: IntWithAggregatesFilter<"CreditSettings"> | number
    nanoBanana?: IntWithAggregatesFilter<"CreditSettings"> | number
    zImage?: IntWithAggregatesFilter<"CreditSettings"> | number
    qwenImage21?: IntWithAggregatesFilter<"CreditSettings"> | number
    dallE3Enabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    stableDiffusionXlEnabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    googleImagenEnabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    nanoBananaEnabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    zImageEnabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    qwenImage21Enabled?: BoolWithAggregatesFilter<"CreditSettings"> | boolean
    cloudDailyLimit?: IntNullableWithAggregatesFilter<"CreditSettings"> | number | null
    updatedAt?: DateTimeWithAggregatesFilter<"CreditSettings"> | Date | string
  }

  export type LlmSettingsWhereInput = {
    AND?: LlmSettingsWhereInput | LlmSettingsWhereInput[]
    OR?: LlmSettingsWhereInput[]
    NOT?: LlmSettingsWhereInput | LlmSettingsWhereInput[]
    id?: IntFilter<"LlmSettings"> | number
    provider?: StringFilter<"LlmSettings"> | string
    geminiModel?: StringFilter<"LlmSettings"> | string
    ollamaModel?: StringFilter<"LlmSettings"> | string
    translateEnabled?: BoolFilter<"LlmSettings"> | boolean
    categoryEnabled?: BoolFilter<"LlmSettings"> | boolean
    sexualContentFilterEnabled?: BoolFilter<"LlmSettings"> | boolean
    updatedAt?: DateTimeFilter<"LlmSettings"> | Date | string
  }

  export type LlmSettingsOrderByWithRelationInput = {
    id?: SortOrder
    provider?: SortOrder
    geminiModel?: SortOrder
    ollamaModel?: SortOrder
    translateEnabled?: SortOrder
    categoryEnabled?: SortOrder
    sexualContentFilterEnabled?: SortOrder
    updatedAt?: SortOrder
    _relevance?: LlmSettingsOrderByRelevanceInput
  }

  export type LlmSettingsWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: LlmSettingsWhereInput | LlmSettingsWhereInput[]
    OR?: LlmSettingsWhereInput[]
    NOT?: LlmSettingsWhereInput | LlmSettingsWhereInput[]
    provider?: StringFilter<"LlmSettings"> | string
    geminiModel?: StringFilter<"LlmSettings"> | string
    ollamaModel?: StringFilter<"LlmSettings"> | string
    translateEnabled?: BoolFilter<"LlmSettings"> | boolean
    categoryEnabled?: BoolFilter<"LlmSettings"> | boolean
    sexualContentFilterEnabled?: BoolFilter<"LlmSettings"> | boolean
    updatedAt?: DateTimeFilter<"LlmSettings"> | Date | string
  }, "id">

  export type LlmSettingsOrderByWithAggregationInput = {
    id?: SortOrder
    provider?: SortOrder
    geminiModel?: SortOrder
    ollamaModel?: SortOrder
    translateEnabled?: SortOrder
    categoryEnabled?: SortOrder
    sexualContentFilterEnabled?: SortOrder
    updatedAt?: SortOrder
    _count?: LlmSettingsCountOrderByAggregateInput
    _avg?: LlmSettingsAvgOrderByAggregateInput
    _max?: LlmSettingsMaxOrderByAggregateInput
    _min?: LlmSettingsMinOrderByAggregateInput
    _sum?: LlmSettingsSumOrderByAggregateInput
  }

  export type LlmSettingsScalarWhereWithAggregatesInput = {
    AND?: LlmSettingsScalarWhereWithAggregatesInput | LlmSettingsScalarWhereWithAggregatesInput[]
    OR?: LlmSettingsScalarWhereWithAggregatesInput[]
    NOT?: LlmSettingsScalarWhereWithAggregatesInput | LlmSettingsScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"LlmSettings"> | number
    provider?: StringWithAggregatesFilter<"LlmSettings"> | string
    geminiModel?: StringWithAggregatesFilter<"LlmSettings"> | string
    ollamaModel?: StringWithAggregatesFilter<"LlmSettings"> | string
    translateEnabled?: BoolWithAggregatesFilter<"LlmSettings"> | boolean
    categoryEnabled?: BoolWithAggregatesFilter<"LlmSettings"> | boolean
    sexualContentFilterEnabled?: BoolWithAggregatesFilter<"LlmSettings"> | boolean
    updatedAt?: DateTimeWithAggregatesFilter<"LlmSettings"> | Date | string
  }

  export type CategoryWhereInput = {
    AND?: CategoryWhereInput | CategoryWhereInput[]
    OR?: CategoryWhereInput[]
    NOT?: CategoryWhereInput | CategoryWhereInput[]
    id?: IntFilter<"Category"> | number
    name?: StringFilter<"Category"> | string
    slug?: StringFilter<"Category"> | string
    createdAt?: DateTimeFilter<"Category"> | Date | string
    updatedAt?: DateTimeFilter<"Category"> | Date | string
    images?: GeneratedImageListRelationFilter
  }

  export type CategoryOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    slug?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    images?: GeneratedImageOrderByRelationAggregateInput
    _relevance?: CategoryOrderByRelevanceInput
  }

  export type CategoryWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    name?: string
    slug?: string
    AND?: CategoryWhereInput | CategoryWhereInput[]
    OR?: CategoryWhereInput[]
    NOT?: CategoryWhereInput | CategoryWhereInput[]
    createdAt?: DateTimeFilter<"Category"> | Date | string
    updatedAt?: DateTimeFilter<"Category"> | Date | string
    images?: GeneratedImageListRelationFilter
  }, "id" | "name" | "slug">

  export type CategoryOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    slug?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: CategoryCountOrderByAggregateInput
    _avg?: CategoryAvgOrderByAggregateInput
    _max?: CategoryMaxOrderByAggregateInput
    _min?: CategoryMinOrderByAggregateInput
    _sum?: CategorySumOrderByAggregateInput
  }

  export type CategoryScalarWhereWithAggregatesInput = {
    AND?: CategoryScalarWhereWithAggregatesInput | CategoryScalarWhereWithAggregatesInput[]
    OR?: CategoryScalarWhereWithAggregatesInput[]
    NOT?: CategoryScalarWhereWithAggregatesInput | CategoryScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"Category"> | number
    name?: StringWithAggregatesFilter<"Category"> | string
    slug?: StringWithAggregatesFilter<"Category"> | string
    createdAt?: DateTimeWithAggregatesFilter<"Category"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Category"> | Date | string
  }

  export type NotificationWhereInput = {
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    id?: IntFilter<"Notification"> | number
    userId?: IntFilter<"Notification"> | number
    actorId?: IntNullableFilter<"Notification"> | number | null
    type?: EnumNotificationTypeFilter<"Notification"> | $Enums.NotificationType
    message?: StringNullableFilter<"Notification"> | string | null
    isRead?: BoolFilter<"Notification"> | boolean
    imageId?: IntNullableFilter<"Notification"> | number | null
    commentId?: IntNullableFilter<"Notification"> | number | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    actor?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    image?: XOR<GeneratedImageNullableScalarRelationFilter, GeneratedImageWhereInput> | null
    comment?: XOR<ImageCommentNullableScalarRelationFilter, ImageCommentWhereInput> | null
  }

  export type NotificationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrderInput | SortOrder
    type?: SortOrder
    message?: SortOrderInput | SortOrder
    isRead?: SortOrder
    imageId?: SortOrderInput | SortOrder
    commentId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    actor?: UserOrderByWithRelationInput
    image?: GeneratedImageOrderByWithRelationInput
    comment?: ImageCommentOrderByWithRelationInput
    _relevance?: NotificationOrderByRelevanceInput
  }

  export type NotificationWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    userId?: IntFilter<"Notification"> | number
    actorId?: IntNullableFilter<"Notification"> | number | null
    type?: EnumNotificationTypeFilter<"Notification"> | $Enums.NotificationType
    message?: StringNullableFilter<"Notification"> | string | null
    isRead?: BoolFilter<"Notification"> | boolean
    imageId?: IntNullableFilter<"Notification"> | number | null
    commentId?: IntNullableFilter<"Notification"> | number | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    actor?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    image?: XOR<GeneratedImageNullableScalarRelationFilter, GeneratedImageWhereInput> | null
    comment?: XOR<ImageCommentNullableScalarRelationFilter, ImageCommentWhereInput> | null
  }, "id">

  export type NotificationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrderInput | SortOrder
    type?: SortOrder
    message?: SortOrderInput | SortOrder
    isRead?: SortOrder
    imageId?: SortOrderInput | SortOrder
    commentId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: NotificationCountOrderByAggregateInput
    _avg?: NotificationAvgOrderByAggregateInput
    _max?: NotificationMaxOrderByAggregateInput
    _min?: NotificationMinOrderByAggregateInput
    _sum?: NotificationSumOrderByAggregateInput
  }

  export type NotificationScalarWhereWithAggregatesInput = {
    AND?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    OR?: NotificationScalarWhereWithAggregatesInput[]
    NOT?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"Notification"> | number
    userId?: IntWithAggregatesFilter<"Notification"> | number
    actorId?: IntNullableWithAggregatesFilter<"Notification"> | number | null
    type?: EnumNotificationTypeWithAggregatesFilter<"Notification"> | $Enums.NotificationType
    message?: StringNullableWithAggregatesFilter<"Notification"> | string | null
    isRead?: BoolWithAggregatesFilter<"Notification"> | boolean
    imageId?: IntNullableWithAggregatesFilter<"Notification"> | number | null
    commentId?: IntNullableWithAggregatesFilter<"Notification"> | number | null
    createdAt?: DateTimeWithAggregatesFilter<"Notification"> | Date | string
  }

  export type AttendanceSettingsWhereInput = {
    AND?: AttendanceSettingsWhereInput | AttendanceSettingsWhereInput[]
    OR?: AttendanceSettingsWhereInput[]
    NOT?: AttendanceSettingsWhereInput | AttendanceSettingsWhereInput[]
    id?: IntFilter<"AttendanceSettings"> | number
    enabled?: BoolFilter<"AttendanceSettings"> | boolean
    rewardPerDay?: IntFilter<"AttendanceSettings"> | number
    weeklyBonus?: IntFilter<"AttendanceSettings"> | number
    updatedAt?: DateTimeFilter<"AttendanceSettings"> | Date | string
  }

  export type AttendanceSettingsOrderByWithRelationInput = {
    id?: SortOrder
    enabled?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceSettingsWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: AttendanceSettingsWhereInput | AttendanceSettingsWhereInput[]
    OR?: AttendanceSettingsWhereInput[]
    NOT?: AttendanceSettingsWhereInput | AttendanceSettingsWhereInput[]
    enabled?: BoolFilter<"AttendanceSettings"> | boolean
    rewardPerDay?: IntFilter<"AttendanceSettings"> | number
    weeklyBonus?: IntFilter<"AttendanceSettings"> | number
    updatedAt?: DateTimeFilter<"AttendanceSettings"> | Date | string
  }, "id">

  export type AttendanceSettingsOrderByWithAggregationInput = {
    id?: SortOrder
    enabled?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
    updatedAt?: SortOrder
    _count?: AttendanceSettingsCountOrderByAggregateInput
    _avg?: AttendanceSettingsAvgOrderByAggregateInput
    _max?: AttendanceSettingsMaxOrderByAggregateInput
    _min?: AttendanceSettingsMinOrderByAggregateInput
    _sum?: AttendanceSettingsSumOrderByAggregateInput
  }

  export type AttendanceSettingsScalarWhereWithAggregatesInput = {
    AND?: AttendanceSettingsScalarWhereWithAggregatesInput | AttendanceSettingsScalarWhereWithAggregatesInput[]
    OR?: AttendanceSettingsScalarWhereWithAggregatesInput[]
    NOT?: AttendanceSettingsScalarWhereWithAggregatesInput | AttendanceSettingsScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"AttendanceSettings"> | number
    enabled?: BoolWithAggregatesFilter<"AttendanceSettings"> | boolean
    rewardPerDay?: IntWithAggregatesFilter<"AttendanceSettings"> | number
    weeklyBonus?: IntWithAggregatesFilter<"AttendanceSettings"> | number
    updatedAt?: DateTimeWithAggregatesFilter<"AttendanceSettings"> | Date | string
  }

  export type AttendanceCheckInWhereInput = {
    AND?: AttendanceCheckInWhereInput | AttendanceCheckInWhereInput[]
    OR?: AttendanceCheckInWhereInput[]
    NOT?: AttendanceCheckInWhereInput | AttendanceCheckInWhereInput[]
    id?: IntFilter<"AttendanceCheckIn"> | number
    userId?: IntFilter<"AttendanceCheckIn"> | number
    dateKey?: StringFilter<"AttendanceCheckIn"> | string
    reward?: IntFilter<"AttendanceCheckIn"> | number
    createdAt?: DateTimeFilter<"AttendanceCheckIn"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type AttendanceCheckInOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    dateKey?: SortOrder
    reward?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    _relevance?: AttendanceCheckInOrderByRelevanceInput
  }

  export type AttendanceCheckInWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    userId_dateKey?: AttendanceCheckInUserIdDateKeyCompoundUniqueInput
    AND?: AttendanceCheckInWhereInput | AttendanceCheckInWhereInput[]
    OR?: AttendanceCheckInWhereInput[]
    NOT?: AttendanceCheckInWhereInput | AttendanceCheckInWhereInput[]
    userId?: IntFilter<"AttendanceCheckIn"> | number
    dateKey?: StringFilter<"AttendanceCheckIn"> | string
    reward?: IntFilter<"AttendanceCheckIn"> | number
    createdAt?: DateTimeFilter<"AttendanceCheckIn"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "userId_dateKey">

  export type AttendanceCheckInOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    dateKey?: SortOrder
    reward?: SortOrder
    createdAt?: SortOrder
    _count?: AttendanceCheckInCountOrderByAggregateInput
    _avg?: AttendanceCheckInAvgOrderByAggregateInput
    _max?: AttendanceCheckInMaxOrderByAggregateInput
    _min?: AttendanceCheckInMinOrderByAggregateInput
    _sum?: AttendanceCheckInSumOrderByAggregateInput
  }

  export type AttendanceCheckInScalarWhereWithAggregatesInput = {
    AND?: AttendanceCheckInScalarWhereWithAggregatesInput | AttendanceCheckInScalarWhereWithAggregatesInput[]
    OR?: AttendanceCheckInScalarWhereWithAggregatesInput[]
    NOT?: AttendanceCheckInScalarWhereWithAggregatesInput | AttendanceCheckInScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"AttendanceCheckIn"> | number
    userId?: IntWithAggregatesFilter<"AttendanceCheckIn"> | number
    dateKey?: StringWithAggregatesFilter<"AttendanceCheckIn"> | string
    reward?: IntWithAggregatesFilter<"AttendanceCheckIn"> | number
    createdAt?: DateTimeWithAggregatesFilter<"AttendanceCheckIn"> | Date | string
  }

  export type UserCreateInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserUpdateInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateManyInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
  }

  export type UserUpdateManyMutationInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type UserUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type EmailVerificationTokenCreateInput = {
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutEmailVerificationTokensInput
  }

  export type EmailVerificationTokenUncheckedCreateInput = {
    id?: number
    userId: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type EmailVerificationTokenUpdateInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutEmailVerificationTokensNestedInput
  }

  export type EmailVerificationTokenUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailVerificationTokenCreateManyInput = {
    id?: number
    userId: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type EmailVerificationTokenUpdateManyMutationInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailVerificationTokenUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenCreateInput = {
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutRefreshTokensInput
  }

  export type RefreshTokenUncheckedCreateInput = {
    id?: number
    userId: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type RefreshTokenUpdateInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutRefreshTokensNestedInput
  }

  export type RefreshTokenUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenCreateManyInput = {
    id?: number
    userId: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type RefreshTokenUpdateManyMutationInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LoginAttemptCreateInput = {
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutLoginAttemptsInput
  }

  export type LoginAttemptUncheckedCreateInput = {
    id?: number
    userId: number
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type LoginAttemptUpdateInput = {
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutLoginAttemptsNestedInput
  }

  export type LoginAttemptUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LoginAttemptCreateManyInput = {
    id?: number
    userId: number
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type LoginAttemptUpdateManyMutationInput = {
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LoginAttemptUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GeneratedImageCreateInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUpdateInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageCreateManyInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type GeneratedImageUpdateManyMutationInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GeneratedImageUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageJobCreateInput = {
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageJobsInput
    image?: GeneratedImageCreateNestedOneWithoutImageJobInput
  }

  export type ImageJobUncheckedCreateInput = {
    id?: number
    userId: number
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    imageId?: number | null
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageJobUpdateInput = {
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageJobsNestedInput
    image?: GeneratedImageUpdateOneWithoutImageJobNestedInput
  }

  export type ImageJobUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageJobCreateManyInput = {
    id?: number
    userId: number
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    imageId?: number | null
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageJobUpdateManyMutationInput = {
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageJobUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeCreateInput = {
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutImageLikesInput
    image: GeneratedImageCreateNestedOneWithoutLikesInput
  }

  export type ImageLikeUncheckedCreateInput = {
    id?: number
    userId: number
    imageId: number
    createdAt?: Date | string
  }

  export type ImageLikeUpdateInput = {
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageLikesNestedInput
    image?: GeneratedImageUpdateOneRequiredWithoutLikesNestedInput
  }

  export type ImageLikeUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeCreateManyInput = {
    id?: number
    userId: number
    imageId: number
    createdAt?: Date | string
  }

  export type ImageLikeUpdateManyMutationInput = {
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCommentCreateInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageCommentsInput
    image: GeneratedImageCreateNestedOneWithoutCommentsInput
    parent?: ImageCommentCreateNestedOneWithoutRepliesInput
    replies?: ImageCommentCreateNestedManyWithoutParentInput
    notifications?: NotificationCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUncheckedCreateInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
    replies?: ImageCommentUncheckedCreateNestedManyWithoutParentInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUpdateInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageCommentsNestedInput
    image?: GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput
    parent?: ImageCommentUpdateOneWithoutRepliesNestedInput
    replies?: ImageCommentUpdateManyWithoutParentNestedInput
    notifications?: NotificationUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    replies?: ImageCommentUncheckedUpdateManyWithoutParentNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentCreateManyInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageCommentUpdateManyMutationInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCommentUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreditSettingsCreateInput = {
    id?: number
    dallE3?: number
    stableDiffusionXl?: number
    googleImagen?: number
    nanoBanana?: number
    zImage?: number
    qwenImage21?: number
    dallE3Enabled?: boolean
    stableDiffusionXlEnabled?: boolean
    googleImagenEnabled?: boolean
    nanoBananaEnabled?: boolean
    zImageEnabled?: boolean
    qwenImage21Enabled?: boolean
    cloudDailyLimit?: number | null
    updatedAt?: Date | string
  }

  export type CreditSettingsUncheckedCreateInput = {
    id?: number
    dallE3?: number
    stableDiffusionXl?: number
    googleImagen?: number
    nanoBanana?: number
    zImage?: number
    qwenImage21?: number
    dallE3Enabled?: boolean
    stableDiffusionXlEnabled?: boolean
    googleImagenEnabled?: boolean
    nanoBananaEnabled?: boolean
    zImageEnabled?: boolean
    qwenImage21Enabled?: boolean
    cloudDailyLimit?: number | null
    updatedAt?: Date | string
  }

  export type CreditSettingsUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    dallE3?: IntFieldUpdateOperationsInput | number
    stableDiffusionXl?: IntFieldUpdateOperationsInput | number
    googleImagen?: IntFieldUpdateOperationsInput | number
    nanoBanana?: IntFieldUpdateOperationsInput | number
    zImage?: IntFieldUpdateOperationsInput | number
    qwenImage21?: IntFieldUpdateOperationsInput | number
    dallE3Enabled?: BoolFieldUpdateOperationsInput | boolean
    stableDiffusionXlEnabled?: BoolFieldUpdateOperationsInput | boolean
    googleImagenEnabled?: BoolFieldUpdateOperationsInput | boolean
    nanoBananaEnabled?: BoolFieldUpdateOperationsInput | boolean
    zImageEnabled?: BoolFieldUpdateOperationsInput | boolean
    qwenImage21Enabled?: BoolFieldUpdateOperationsInput | boolean
    cloudDailyLimit?: NullableIntFieldUpdateOperationsInput | number | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreditSettingsUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    dallE3?: IntFieldUpdateOperationsInput | number
    stableDiffusionXl?: IntFieldUpdateOperationsInput | number
    googleImagen?: IntFieldUpdateOperationsInput | number
    nanoBanana?: IntFieldUpdateOperationsInput | number
    zImage?: IntFieldUpdateOperationsInput | number
    qwenImage21?: IntFieldUpdateOperationsInput | number
    dallE3Enabled?: BoolFieldUpdateOperationsInput | boolean
    stableDiffusionXlEnabled?: BoolFieldUpdateOperationsInput | boolean
    googleImagenEnabled?: BoolFieldUpdateOperationsInput | boolean
    nanoBananaEnabled?: BoolFieldUpdateOperationsInput | boolean
    zImageEnabled?: BoolFieldUpdateOperationsInput | boolean
    qwenImage21Enabled?: BoolFieldUpdateOperationsInput | boolean
    cloudDailyLimit?: NullableIntFieldUpdateOperationsInput | number | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreditSettingsCreateManyInput = {
    id?: number
    dallE3?: number
    stableDiffusionXl?: number
    googleImagen?: number
    nanoBanana?: number
    zImage?: number
    qwenImage21?: number
    dallE3Enabled?: boolean
    stableDiffusionXlEnabled?: boolean
    googleImagenEnabled?: boolean
    nanoBananaEnabled?: boolean
    zImageEnabled?: boolean
    qwenImage21Enabled?: boolean
    cloudDailyLimit?: number | null
    updatedAt?: Date | string
  }

  export type CreditSettingsUpdateManyMutationInput = {
    id?: IntFieldUpdateOperationsInput | number
    dallE3?: IntFieldUpdateOperationsInput | number
    stableDiffusionXl?: IntFieldUpdateOperationsInput | number
    googleImagen?: IntFieldUpdateOperationsInput | number
    nanoBanana?: IntFieldUpdateOperationsInput | number
    zImage?: IntFieldUpdateOperationsInput | number
    qwenImage21?: IntFieldUpdateOperationsInput | number
    dallE3Enabled?: BoolFieldUpdateOperationsInput | boolean
    stableDiffusionXlEnabled?: BoolFieldUpdateOperationsInput | boolean
    googleImagenEnabled?: BoolFieldUpdateOperationsInput | boolean
    nanoBananaEnabled?: BoolFieldUpdateOperationsInput | boolean
    zImageEnabled?: BoolFieldUpdateOperationsInput | boolean
    qwenImage21Enabled?: BoolFieldUpdateOperationsInput | boolean
    cloudDailyLimit?: NullableIntFieldUpdateOperationsInput | number | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreditSettingsUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    dallE3?: IntFieldUpdateOperationsInput | number
    stableDiffusionXl?: IntFieldUpdateOperationsInput | number
    googleImagen?: IntFieldUpdateOperationsInput | number
    nanoBanana?: IntFieldUpdateOperationsInput | number
    zImage?: IntFieldUpdateOperationsInput | number
    qwenImage21?: IntFieldUpdateOperationsInput | number
    dallE3Enabled?: BoolFieldUpdateOperationsInput | boolean
    stableDiffusionXlEnabled?: BoolFieldUpdateOperationsInput | boolean
    googleImagenEnabled?: BoolFieldUpdateOperationsInput | boolean
    nanoBananaEnabled?: BoolFieldUpdateOperationsInput | boolean
    zImageEnabled?: BoolFieldUpdateOperationsInput | boolean
    qwenImage21Enabled?: BoolFieldUpdateOperationsInput | boolean
    cloudDailyLimit?: NullableIntFieldUpdateOperationsInput | number | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LlmSettingsCreateInput = {
    id?: number
    provider?: string
    geminiModel?: string
    ollamaModel?: string
    translateEnabled?: boolean
    categoryEnabled?: boolean
    sexualContentFilterEnabled?: boolean
    updatedAt?: Date | string
  }

  export type LlmSettingsUncheckedCreateInput = {
    id?: number
    provider?: string
    geminiModel?: string
    ollamaModel?: string
    translateEnabled?: boolean
    categoryEnabled?: boolean
    sexualContentFilterEnabled?: boolean
    updatedAt?: Date | string
  }

  export type LlmSettingsUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    provider?: StringFieldUpdateOperationsInput | string
    geminiModel?: StringFieldUpdateOperationsInput | string
    ollamaModel?: StringFieldUpdateOperationsInput | string
    translateEnabled?: BoolFieldUpdateOperationsInput | boolean
    categoryEnabled?: BoolFieldUpdateOperationsInput | boolean
    sexualContentFilterEnabled?: BoolFieldUpdateOperationsInput | boolean
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LlmSettingsUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    provider?: StringFieldUpdateOperationsInput | string
    geminiModel?: StringFieldUpdateOperationsInput | string
    ollamaModel?: StringFieldUpdateOperationsInput | string
    translateEnabled?: BoolFieldUpdateOperationsInput | boolean
    categoryEnabled?: BoolFieldUpdateOperationsInput | boolean
    sexualContentFilterEnabled?: BoolFieldUpdateOperationsInput | boolean
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LlmSettingsCreateManyInput = {
    id?: number
    provider?: string
    geminiModel?: string
    ollamaModel?: string
    translateEnabled?: boolean
    categoryEnabled?: boolean
    sexualContentFilterEnabled?: boolean
    updatedAt?: Date | string
  }

  export type LlmSettingsUpdateManyMutationInput = {
    id?: IntFieldUpdateOperationsInput | number
    provider?: StringFieldUpdateOperationsInput | string
    geminiModel?: StringFieldUpdateOperationsInput | string
    ollamaModel?: StringFieldUpdateOperationsInput | string
    translateEnabled?: BoolFieldUpdateOperationsInput | boolean
    categoryEnabled?: BoolFieldUpdateOperationsInput | boolean
    sexualContentFilterEnabled?: BoolFieldUpdateOperationsInput | boolean
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LlmSettingsUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    provider?: StringFieldUpdateOperationsInput | string
    geminiModel?: StringFieldUpdateOperationsInput | string
    ollamaModel?: StringFieldUpdateOperationsInput | string
    translateEnabled?: BoolFieldUpdateOperationsInput | boolean
    categoryEnabled?: BoolFieldUpdateOperationsInput | boolean
    sexualContentFilterEnabled?: BoolFieldUpdateOperationsInput | boolean
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CategoryCreateInput = {
    name: string
    slug: string
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: GeneratedImageCreateNestedManyWithoutCategoriesInput
  }

  export type CategoryUncheckedCreateInput = {
    id?: number
    name: string
    slug: string
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: GeneratedImageUncheckedCreateNestedManyWithoutCategoriesInput
  }

  export type CategoryUpdateInput = {
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: GeneratedImageUpdateManyWithoutCategoriesNestedInput
  }

  export type CategoryUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: GeneratedImageUncheckedUpdateManyWithoutCategoriesNestedInput
  }

  export type CategoryCreateManyInput = {
    id?: number
    name: string
    slug: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type CategoryUpdateManyMutationInput = {
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CategoryUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationCreateInput = {
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutNotificationsInput
    actor?: UserCreateNestedOneWithoutTriggeredNotificationsInput
    image?: GeneratedImageCreateNestedOneWithoutNotificationsInput
    comment?: ImageCommentCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationUpdateInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput
    actor?: UserUpdateOneWithoutTriggeredNotificationsNestedInput
    image?: GeneratedImageUpdateOneWithoutNotificationsNestedInput
    comment?: ImageCommentUpdateOneWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationCreateManyInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationUpdateManyMutationInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceSettingsCreateInput = {
    id?: number
    enabled?: boolean
    rewardPerDay?: number
    weeklyBonus?: number
    updatedAt?: Date | string
  }

  export type AttendanceSettingsUncheckedCreateInput = {
    id?: number
    enabled?: boolean
    rewardPerDay?: number
    weeklyBonus?: number
    updatedAt?: Date | string
  }

  export type AttendanceSettingsUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    enabled?: BoolFieldUpdateOperationsInput | boolean
    rewardPerDay?: IntFieldUpdateOperationsInput | number
    weeklyBonus?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceSettingsUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    enabled?: BoolFieldUpdateOperationsInput | boolean
    rewardPerDay?: IntFieldUpdateOperationsInput | number
    weeklyBonus?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceSettingsCreateManyInput = {
    id?: number
    enabled?: boolean
    rewardPerDay?: number
    weeklyBonus?: number
    updatedAt?: Date | string
  }

  export type AttendanceSettingsUpdateManyMutationInput = {
    id?: IntFieldUpdateOperationsInput | number
    enabled?: BoolFieldUpdateOperationsInput | boolean
    rewardPerDay?: IntFieldUpdateOperationsInput | number
    weeklyBonus?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceSettingsUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    enabled?: BoolFieldUpdateOperationsInput | boolean
    rewardPerDay?: IntFieldUpdateOperationsInput | number
    weeklyBonus?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInCreateInput = {
    dateKey: string
    reward: number
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutAttendanceCheckInsInput
  }

  export type AttendanceCheckInUncheckedCreateInput = {
    id?: number
    userId: number
    dateKey: string
    reward: number
    createdAt?: Date | string
  }

  export type AttendanceCheckInUpdateInput = {
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutAttendanceCheckInsNestedInput
  }

  export type AttendanceCheckInUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInCreateManyInput = {
    id?: number
    userId: number
    dateKey: string
    reward: number
    createdAt?: Date | string
  }

  export type AttendanceCheckInUpdateManyMutationInput = {
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type EnumUserRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.UserRole | EnumUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.UserRole[]
    notIn?: $Enums.UserRole[]
    not?: NestedEnumUserRoleFilter<$PrismaModel> | $Enums.UserRole
  }

  export type EnumAuthProviderFilter<$PrismaModel = never> = {
    equals?: $Enums.AuthProvider | EnumAuthProviderFieldRefInput<$PrismaModel>
    in?: $Enums.AuthProvider[]
    notIn?: $Enums.AuthProvider[]
    not?: NestedEnumAuthProviderFilter<$PrismaModel> | $Enums.AuthProvider
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type LoginAttemptListRelationFilter = {
    every?: LoginAttemptWhereInput
    some?: LoginAttemptWhereInput
    none?: LoginAttemptWhereInput
  }

  export type EmailVerificationTokenListRelationFilter = {
    every?: EmailVerificationTokenWhereInput
    some?: EmailVerificationTokenWhereInput
    none?: EmailVerificationTokenWhereInput
  }

  export type RefreshTokenListRelationFilter = {
    every?: RefreshTokenWhereInput
    some?: RefreshTokenWhereInput
    none?: RefreshTokenWhereInput
  }

  export type GeneratedImageListRelationFilter = {
    every?: GeneratedImageWhereInput
    some?: GeneratedImageWhereInput
    none?: GeneratedImageWhereInput
  }

  export type ImageLikeListRelationFilter = {
    every?: ImageLikeWhereInput
    some?: ImageLikeWhereInput
    none?: ImageLikeWhereInput
  }

  export type ImageCommentListRelationFilter = {
    every?: ImageCommentWhereInput
    some?: ImageCommentWhereInput
    none?: ImageCommentWhereInput
  }

  export type ImageJobListRelationFilter = {
    every?: ImageJobWhereInput
    some?: ImageJobWhereInput
    none?: ImageJobWhereInput
  }

  export type NotificationListRelationFilter = {
    every?: NotificationWhereInput
    some?: NotificationWhereInput
    none?: NotificationWhereInput
  }

  export type AttendanceCheckInListRelationFilter = {
    every?: AttendanceCheckInWhereInput
    some?: AttendanceCheckInWhereInput
    none?: AttendanceCheckInWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type LoginAttemptOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type EmailVerificationTokenOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type RefreshTokenOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type GeneratedImageOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ImageLikeOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ImageCommentOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ImageJobOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type NotificationOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type AttendanceCheckInOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserOrderByRelevanceInput = {
    fields: UserOrderByRelevanceFieldEnum | UserOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    nickname?: SortOrder
    credits?: SortOrder
    role?: SortOrder
    provider?: SortOrder
    emailVerified?: SortOrder
    emailVerifiedAt?: SortOrder
    kakaoId?: SortOrder
    fcmToken?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    profileImageUrl?: SortOrder
    deletedAt?: SortOrder
  }

  export type UserAvgOrderByAggregateInput = {
    id?: SortOrder
    credits?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    nickname?: SortOrder
    credits?: SortOrder
    role?: SortOrder
    provider?: SortOrder
    emailVerified?: SortOrder
    emailVerifiedAt?: SortOrder
    kakaoId?: SortOrder
    fcmToken?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    profileImageUrl?: SortOrder
    deletedAt?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    nickname?: SortOrder
    credits?: SortOrder
    role?: SortOrder
    provider?: SortOrder
    emailVerified?: SortOrder
    emailVerifiedAt?: SortOrder
    kakaoId?: SortOrder
    fcmToken?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    profileImageUrl?: SortOrder
    deletedAt?: SortOrder
  }

  export type UserSumOrderByAggregateInput = {
    id?: SortOrder
    credits?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type EnumUserRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.UserRole | EnumUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.UserRole[]
    notIn?: $Enums.UserRole[]
    not?: NestedEnumUserRoleWithAggregatesFilter<$PrismaModel> | $Enums.UserRole
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumUserRoleFilter<$PrismaModel>
    _max?: NestedEnumUserRoleFilter<$PrismaModel>
  }

  export type EnumAuthProviderWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AuthProvider | EnumAuthProviderFieldRefInput<$PrismaModel>
    in?: $Enums.AuthProvider[]
    notIn?: $Enums.AuthProvider[]
    not?: NestedEnumAuthProviderWithAggregatesFilter<$PrismaModel> | $Enums.AuthProvider
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAuthProviderFilter<$PrismaModel>
    _max?: NestedEnumAuthProviderFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type UserScalarRelationFilter = {
    is?: UserWhereInput
    isNot?: UserWhereInput
  }

  export type EmailVerificationTokenOrderByRelevanceInput = {
    fields: EmailVerificationTokenOrderByRelevanceFieldEnum | EmailVerificationTokenOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type EmailVerificationTokenCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailVerificationTokenAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type EmailVerificationTokenMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailVerificationTokenMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailVerificationTokenSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type RefreshTokenOrderByRelevanceInput = {
    fields: RefreshTokenOrderByRelevanceFieldEnum | RefreshTokenOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type RefreshTokenCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type RefreshTokenAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type RefreshTokenMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type RefreshTokenMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type RefreshTokenSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type LoginAttemptOrderByRelevanceInput = {
    fields: LoginAttemptOrderByRelevanceFieldEnum | LoginAttemptOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type LoginAttemptCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    failedAt?: SortOrder
    trusted?: SortOrder
    ipAddress?: SortOrder
    userAgent?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type LoginAttemptAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type LoginAttemptMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    failedAt?: SortOrder
    trusted?: SortOrder
    ipAddress?: SortOrder
    userAgent?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type LoginAttemptMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    failedAt?: SortOrder
    trusted?: SortOrder
    ipAddress?: SortOrder
    userAgent?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type LoginAttemptSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type CategoryListRelationFilter = {
    every?: CategoryWhereInput
    some?: CategoryWhereInput
    none?: CategoryWhereInput
  }

  export type ImageJobNullableScalarRelationFilter = {
    is?: ImageJobWhereInput | null
    isNot?: ImageJobWhereInput | null
  }

  export type CategoryOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type GeneratedImageOrderByRelevanceInput = {
    fields: GeneratedImageOrderByRelevanceFieldEnum | GeneratedImageOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type GeneratedImageCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    prompt?: SortOrder
    translatedPrompt?: SortOrder
    enhancedPrompt?: SortOrder
    imageUrl?: SortOrder
    model?: SortOrder
    size?: SortOrder
    ratio?: SortOrder
    editData?: SortOrder
    editedImageUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GeneratedImageAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type GeneratedImageMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    prompt?: SortOrder
    translatedPrompt?: SortOrder
    enhancedPrompt?: SortOrder
    imageUrl?: SortOrder
    model?: SortOrder
    size?: SortOrder
    ratio?: SortOrder
    editData?: SortOrder
    editedImageUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GeneratedImageMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    prompt?: SortOrder
    translatedPrompt?: SortOrder
    enhancedPrompt?: SortOrder
    imageUrl?: SortOrder
    model?: SortOrder
    size?: SortOrder
    ratio?: SortOrder
    editData?: SortOrder
    editedImageUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GeneratedImageSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
  }

  export type EnumImageJobKindFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobKind | EnumImageJobKindFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobKind[]
    notIn?: $Enums.ImageJobKind[]
    not?: NestedEnumImageJobKindFilter<$PrismaModel> | $Enums.ImageJobKind
  }
  export type JsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue
    lte?: InputJsonValue
    gt?: InputJsonValue
    gte?: InputJsonValue
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type EnumImageJobStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobStatus | EnumImageJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobStatus[]
    notIn?: $Enums.ImageJobStatus[]
    not?: NestedEnumImageJobStatusFilter<$PrismaModel> | $Enums.ImageJobStatus
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type GeneratedImageNullableScalarRelationFilter = {
    is?: GeneratedImageWhereInput | null
    isNot?: GeneratedImageWhereInput | null
  }

  export type ImageJobOrderByRelevanceInput = {
    fields: ImageJobOrderByRelevanceFieldEnum | ImageJobOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type ImageJobCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    inputs?: SortOrder
    model?: SortOrder
    prompt?: SortOrder
    enhancePrompt?: SortOrder
    enhancedPrompt?: SortOrder
    ratio?: SortOrder
    categorySlugs?: SortOrder
    creditCost?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    externalId?: SortOrder
    progress?: SortOrder
    error?: SortOrder
    notifyOnFinish?: SortOrder
    imageId?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageJobAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    creditCost?: SortOrder
    attempts?: SortOrder
    imageId?: SortOrder
  }

  export type ImageJobMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    model?: SortOrder
    prompt?: SortOrder
    enhancePrompt?: SortOrder
    enhancedPrompt?: SortOrder
    ratio?: SortOrder
    creditCost?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    externalId?: SortOrder
    progress?: SortOrder
    error?: SortOrder
    notifyOnFinish?: SortOrder
    imageId?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageJobMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    model?: SortOrder
    prompt?: SortOrder
    enhancePrompt?: SortOrder
    enhancedPrompt?: SortOrder
    ratio?: SortOrder
    creditCost?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    externalId?: SortOrder
    progress?: SortOrder
    error?: SortOrder
    notifyOnFinish?: SortOrder
    imageId?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageJobSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    creditCost?: SortOrder
    attempts?: SortOrder
    imageId?: SortOrder
  }

  export type EnumImageJobKindWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobKind | EnumImageJobKindFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobKind[]
    notIn?: $Enums.ImageJobKind[]
    not?: NestedEnumImageJobKindWithAggregatesFilter<$PrismaModel> | $Enums.ImageJobKind
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageJobKindFilter<$PrismaModel>
    _max?: NestedEnumImageJobKindFilter<$PrismaModel>
  }
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue
    lte?: InputJsonValue
    gt?: InputJsonValue
    gte?: InputJsonValue
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedJsonNullableFilter<$PrismaModel>
    _max?: NestedJsonNullableFilter<$PrismaModel>
  }

  export type EnumImageJobStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobStatus | EnumImageJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobStatus[]
    notIn?: $Enums.ImageJobStatus[]
    not?: NestedEnumImageJobStatusWithAggregatesFilter<$PrismaModel> | $Enums.ImageJobStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageJobStatusFilter<$PrismaModel>
    _max?: NestedEnumImageJobStatusFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type GeneratedImageScalarRelationFilter = {
    is?: GeneratedImageWhereInput
    isNot?: GeneratedImageWhereInput
  }

  export type ImageLikeUserIdImageIdCompoundUniqueInput = {
    userId: number
    imageId: number
  }

  export type ImageLikeCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageLikeAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
  }

  export type ImageLikeMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageLikeMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageLikeSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
  }

  export type ImageCommentNullableScalarRelationFilter = {
    is?: ImageCommentWhereInput | null
    isNot?: ImageCommentWhereInput | null
  }

  export type ImageCommentOrderByRelevanceInput = {
    fields: ImageCommentOrderByRelevanceFieldEnum | ImageCommentOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type ImageCommentCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    content?: SortOrder
    parentId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageCommentAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    parentId?: SortOrder
  }

  export type ImageCommentMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    content?: SortOrder
    parentId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageCommentMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    content?: SortOrder
    parentId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageCommentSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    imageId?: SortOrder
    parentId?: SortOrder
  }

  export type CreditSettingsCountOrderByAggregateInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    dallE3Enabled?: SortOrder
    stableDiffusionXlEnabled?: SortOrder
    googleImagenEnabled?: SortOrder
    nanoBananaEnabled?: SortOrder
    zImageEnabled?: SortOrder
    qwenImage21Enabled?: SortOrder
    cloudDailyLimit?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreditSettingsAvgOrderByAggregateInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    cloudDailyLimit?: SortOrder
  }

  export type CreditSettingsMaxOrderByAggregateInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    dallE3Enabled?: SortOrder
    stableDiffusionXlEnabled?: SortOrder
    googleImagenEnabled?: SortOrder
    nanoBananaEnabled?: SortOrder
    zImageEnabled?: SortOrder
    qwenImage21Enabled?: SortOrder
    cloudDailyLimit?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreditSettingsMinOrderByAggregateInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    dallE3Enabled?: SortOrder
    stableDiffusionXlEnabled?: SortOrder
    googleImagenEnabled?: SortOrder
    nanoBananaEnabled?: SortOrder
    zImageEnabled?: SortOrder
    qwenImage21Enabled?: SortOrder
    cloudDailyLimit?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreditSettingsSumOrderByAggregateInput = {
    id?: SortOrder
    dallE3?: SortOrder
    stableDiffusionXl?: SortOrder
    googleImagen?: SortOrder
    nanoBanana?: SortOrder
    zImage?: SortOrder
    qwenImage21?: SortOrder
    cloudDailyLimit?: SortOrder
  }

  export type LlmSettingsOrderByRelevanceInput = {
    fields: LlmSettingsOrderByRelevanceFieldEnum | LlmSettingsOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type LlmSettingsCountOrderByAggregateInput = {
    id?: SortOrder
    provider?: SortOrder
    geminiModel?: SortOrder
    ollamaModel?: SortOrder
    translateEnabled?: SortOrder
    categoryEnabled?: SortOrder
    sexualContentFilterEnabled?: SortOrder
    updatedAt?: SortOrder
  }

  export type LlmSettingsAvgOrderByAggregateInput = {
    id?: SortOrder
  }

  export type LlmSettingsMaxOrderByAggregateInput = {
    id?: SortOrder
    provider?: SortOrder
    geminiModel?: SortOrder
    ollamaModel?: SortOrder
    translateEnabled?: SortOrder
    categoryEnabled?: SortOrder
    sexualContentFilterEnabled?: SortOrder
    updatedAt?: SortOrder
  }

  export type LlmSettingsMinOrderByAggregateInput = {
    id?: SortOrder
    provider?: SortOrder
    geminiModel?: SortOrder
    ollamaModel?: SortOrder
    translateEnabled?: SortOrder
    categoryEnabled?: SortOrder
    sexualContentFilterEnabled?: SortOrder
    updatedAt?: SortOrder
  }

  export type LlmSettingsSumOrderByAggregateInput = {
    id?: SortOrder
  }

  export type CategoryOrderByRelevanceInput = {
    fields: CategoryOrderByRelevanceFieldEnum | CategoryOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type CategoryCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    slug?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type CategoryAvgOrderByAggregateInput = {
    id?: SortOrder
  }

  export type CategoryMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    slug?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type CategoryMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    slug?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type CategorySumOrderByAggregateInput = {
    id?: SortOrder
  }

  export type EnumNotificationTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.NotificationType | EnumNotificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotificationType[]
    notIn?: $Enums.NotificationType[]
    not?: NestedEnumNotificationTypeFilter<$PrismaModel> | $Enums.NotificationType
  }

  export type UserNullableScalarRelationFilter = {
    is?: UserWhereInput | null
    isNot?: UserWhereInput | null
  }

  export type NotificationOrderByRelevanceInput = {
    fields: NotificationOrderByRelevanceFieldEnum | NotificationOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type NotificationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrder
    type?: SortOrder
    message?: SortOrder
    isRead?: SortOrder
    imageId?: SortOrder
    commentId?: SortOrder
    createdAt?: SortOrder
  }

  export type NotificationAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrder
    imageId?: SortOrder
    commentId?: SortOrder
  }

  export type NotificationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrder
    type?: SortOrder
    message?: SortOrder
    isRead?: SortOrder
    imageId?: SortOrder
    commentId?: SortOrder
    createdAt?: SortOrder
  }

  export type NotificationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrder
    type?: SortOrder
    message?: SortOrder
    isRead?: SortOrder
    imageId?: SortOrder
    commentId?: SortOrder
    createdAt?: SortOrder
  }

  export type NotificationSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    actorId?: SortOrder
    imageId?: SortOrder
    commentId?: SortOrder
  }

  export type EnumNotificationTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.NotificationType | EnumNotificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotificationType[]
    notIn?: $Enums.NotificationType[]
    not?: NestedEnumNotificationTypeWithAggregatesFilter<$PrismaModel> | $Enums.NotificationType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumNotificationTypeFilter<$PrismaModel>
    _max?: NestedEnumNotificationTypeFilter<$PrismaModel>
  }

  export type AttendanceSettingsCountOrderByAggregateInput = {
    id?: SortOrder
    enabled?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceSettingsAvgOrderByAggregateInput = {
    id?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
  }

  export type AttendanceSettingsMaxOrderByAggregateInput = {
    id?: SortOrder
    enabled?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceSettingsMinOrderByAggregateInput = {
    id?: SortOrder
    enabled?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceSettingsSumOrderByAggregateInput = {
    id?: SortOrder
    rewardPerDay?: SortOrder
    weeklyBonus?: SortOrder
  }

  export type AttendanceCheckInOrderByRelevanceInput = {
    fields: AttendanceCheckInOrderByRelevanceFieldEnum | AttendanceCheckInOrderByRelevanceFieldEnum[]
    sort: SortOrder
    search: string
  }

  export type AttendanceCheckInUserIdDateKeyCompoundUniqueInput = {
    userId: number
    dateKey: string
  }

  export type AttendanceCheckInCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    dateKey?: SortOrder
    reward?: SortOrder
    createdAt?: SortOrder
  }

  export type AttendanceCheckInAvgOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    reward?: SortOrder
  }

  export type AttendanceCheckInMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    dateKey?: SortOrder
    reward?: SortOrder
    createdAt?: SortOrder
  }

  export type AttendanceCheckInMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    dateKey?: SortOrder
    reward?: SortOrder
    createdAt?: SortOrder
  }

  export type AttendanceCheckInSumOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    reward?: SortOrder
  }

  export type LoginAttemptCreateNestedManyWithoutUserInput = {
    create?: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput> | LoginAttemptCreateWithoutUserInput[] | LoginAttemptUncheckedCreateWithoutUserInput[]
    connectOrCreate?: LoginAttemptCreateOrConnectWithoutUserInput | LoginAttemptCreateOrConnectWithoutUserInput[]
    createMany?: LoginAttemptCreateManyUserInputEnvelope
    connect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
  }

  export type EmailVerificationTokenCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput> | EmailVerificationTokenCreateWithoutUserInput[] | EmailVerificationTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailVerificationTokenCreateOrConnectWithoutUserInput | EmailVerificationTokenCreateOrConnectWithoutUserInput[]
    createMany?: EmailVerificationTokenCreateManyUserInputEnvelope
    connect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
  }

  export type RefreshTokenCreateNestedManyWithoutUserInput = {
    create?: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput> | RefreshTokenCreateWithoutUserInput[] | RefreshTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: RefreshTokenCreateOrConnectWithoutUserInput | RefreshTokenCreateOrConnectWithoutUserInput[]
    createMany?: RefreshTokenCreateManyUserInputEnvelope
    connect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
  }

  export type GeneratedImageCreateNestedManyWithoutUserInput = {
    create?: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput> | GeneratedImageCreateWithoutUserInput[] | GeneratedImageUncheckedCreateWithoutUserInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutUserInput | GeneratedImageCreateOrConnectWithoutUserInput[]
    createMany?: GeneratedImageCreateManyUserInputEnvelope
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
  }

  export type ImageLikeCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput> | ImageLikeCreateWithoutUserInput[] | ImageLikeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutUserInput | ImageLikeCreateOrConnectWithoutUserInput[]
    createMany?: ImageLikeCreateManyUserInputEnvelope
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
  }

  export type ImageCommentCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput> | ImageCommentCreateWithoutUserInput[] | ImageCommentUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutUserInput | ImageCommentCreateOrConnectWithoutUserInput[]
    createMany?: ImageCommentCreateManyUserInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type ImageJobCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput> | ImageJobCreateWithoutUserInput[] | ImageJobUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageJobCreateOrConnectWithoutUserInput | ImageJobCreateOrConnectWithoutUserInput[]
    createMany?: ImageJobCreateManyUserInputEnvelope
    connect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutUserInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutActorInput = {
    create?: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput> | NotificationCreateWithoutActorInput[] | NotificationUncheckedCreateWithoutActorInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutActorInput | NotificationCreateOrConnectWithoutActorInput[]
    createMany?: NotificationCreateManyActorInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type AttendanceCheckInCreateNestedManyWithoutUserInput = {
    create?: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput> | AttendanceCheckInCreateWithoutUserInput[] | AttendanceCheckInUncheckedCreateWithoutUserInput[]
    connectOrCreate?: AttendanceCheckInCreateOrConnectWithoutUserInput | AttendanceCheckInCreateOrConnectWithoutUserInput[]
    createMany?: AttendanceCheckInCreateManyUserInputEnvelope
    connect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
  }

  export type LoginAttemptUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput> | LoginAttemptCreateWithoutUserInput[] | LoginAttemptUncheckedCreateWithoutUserInput[]
    connectOrCreate?: LoginAttemptCreateOrConnectWithoutUserInput | LoginAttemptCreateOrConnectWithoutUserInput[]
    createMany?: LoginAttemptCreateManyUserInputEnvelope
    connect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
  }

  export type EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput> | EmailVerificationTokenCreateWithoutUserInput[] | EmailVerificationTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailVerificationTokenCreateOrConnectWithoutUserInput | EmailVerificationTokenCreateOrConnectWithoutUserInput[]
    createMany?: EmailVerificationTokenCreateManyUserInputEnvelope
    connect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
  }

  export type RefreshTokenUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput> | RefreshTokenCreateWithoutUserInput[] | RefreshTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: RefreshTokenCreateOrConnectWithoutUserInput | RefreshTokenCreateOrConnectWithoutUserInput[]
    createMany?: RefreshTokenCreateManyUserInputEnvelope
    connect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
  }

  export type GeneratedImageUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput> | GeneratedImageCreateWithoutUserInput[] | GeneratedImageUncheckedCreateWithoutUserInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutUserInput | GeneratedImageCreateOrConnectWithoutUserInput[]
    createMany?: GeneratedImageCreateManyUserInputEnvelope
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
  }

  export type ImageLikeUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput> | ImageLikeCreateWithoutUserInput[] | ImageLikeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutUserInput | ImageLikeCreateOrConnectWithoutUserInput[]
    createMany?: ImageLikeCreateManyUserInputEnvelope
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
  }

  export type ImageCommentUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput> | ImageCommentCreateWithoutUserInput[] | ImageCommentUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutUserInput | ImageCommentCreateOrConnectWithoutUserInput[]
    createMany?: ImageCommentCreateManyUserInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type ImageJobUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput> | ImageJobCreateWithoutUserInput[] | ImageJobUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageJobCreateOrConnectWithoutUserInput | ImageJobCreateOrConnectWithoutUserInput[]
    createMany?: ImageJobCreateManyUserInputEnvelope
    connect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutActorInput = {
    create?: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput> | NotificationCreateWithoutActorInput[] | NotificationUncheckedCreateWithoutActorInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutActorInput | NotificationCreateOrConnectWithoutActorInput[]
    createMany?: NotificationCreateManyActorInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput> | AttendanceCheckInCreateWithoutUserInput[] | AttendanceCheckInUncheckedCreateWithoutUserInput[]
    connectOrCreate?: AttendanceCheckInCreateOrConnectWithoutUserInput | AttendanceCheckInCreateOrConnectWithoutUserInput[]
    createMany?: AttendanceCheckInCreateManyUserInputEnvelope
    connect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type EnumUserRoleFieldUpdateOperationsInput = {
    set?: $Enums.UserRole
  }

  export type EnumAuthProviderFieldUpdateOperationsInput = {
    set?: $Enums.AuthProvider
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type LoginAttemptUpdateManyWithoutUserNestedInput = {
    create?: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput> | LoginAttemptCreateWithoutUserInput[] | LoginAttemptUncheckedCreateWithoutUserInput[]
    connectOrCreate?: LoginAttemptCreateOrConnectWithoutUserInput | LoginAttemptCreateOrConnectWithoutUserInput[]
    upsert?: LoginAttemptUpsertWithWhereUniqueWithoutUserInput | LoginAttemptUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: LoginAttemptCreateManyUserInputEnvelope
    set?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    disconnect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    delete?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    connect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    update?: LoginAttemptUpdateWithWhereUniqueWithoutUserInput | LoginAttemptUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: LoginAttemptUpdateManyWithWhereWithoutUserInput | LoginAttemptUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: LoginAttemptScalarWhereInput | LoginAttemptScalarWhereInput[]
  }

  export type EmailVerificationTokenUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput> | EmailVerificationTokenCreateWithoutUserInput[] | EmailVerificationTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailVerificationTokenCreateOrConnectWithoutUserInput | EmailVerificationTokenCreateOrConnectWithoutUserInput[]
    upsert?: EmailVerificationTokenUpsertWithWhereUniqueWithoutUserInput | EmailVerificationTokenUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailVerificationTokenCreateManyUserInputEnvelope
    set?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    disconnect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    delete?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    connect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    update?: EmailVerificationTokenUpdateWithWhereUniqueWithoutUserInput | EmailVerificationTokenUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailVerificationTokenUpdateManyWithWhereWithoutUserInput | EmailVerificationTokenUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailVerificationTokenScalarWhereInput | EmailVerificationTokenScalarWhereInput[]
  }

  export type RefreshTokenUpdateManyWithoutUserNestedInput = {
    create?: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput> | RefreshTokenCreateWithoutUserInput[] | RefreshTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: RefreshTokenCreateOrConnectWithoutUserInput | RefreshTokenCreateOrConnectWithoutUserInput[]
    upsert?: RefreshTokenUpsertWithWhereUniqueWithoutUserInput | RefreshTokenUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: RefreshTokenCreateManyUserInputEnvelope
    set?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    disconnect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    delete?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    connect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    update?: RefreshTokenUpdateWithWhereUniqueWithoutUserInput | RefreshTokenUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: RefreshTokenUpdateManyWithWhereWithoutUserInput | RefreshTokenUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: RefreshTokenScalarWhereInput | RefreshTokenScalarWhereInput[]
  }

  export type GeneratedImageUpdateManyWithoutUserNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput> | GeneratedImageCreateWithoutUserInput[] | GeneratedImageUncheckedCreateWithoutUserInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutUserInput | GeneratedImageCreateOrConnectWithoutUserInput[]
    upsert?: GeneratedImageUpsertWithWhereUniqueWithoutUserInput | GeneratedImageUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: GeneratedImageCreateManyUserInputEnvelope
    set?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    disconnect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    delete?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    update?: GeneratedImageUpdateWithWhereUniqueWithoutUserInput | GeneratedImageUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: GeneratedImageUpdateManyWithWhereWithoutUserInput | GeneratedImageUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
  }

  export type ImageLikeUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput> | ImageLikeCreateWithoutUserInput[] | ImageLikeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutUserInput | ImageLikeCreateOrConnectWithoutUserInput[]
    upsert?: ImageLikeUpsertWithWhereUniqueWithoutUserInput | ImageLikeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageLikeCreateManyUserInputEnvelope
    set?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    disconnect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    delete?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    update?: ImageLikeUpdateWithWhereUniqueWithoutUserInput | ImageLikeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageLikeUpdateManyWithWhereWithoutUserInput | ImageLikeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
  }

  export type ImageCommentUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput> | ImageCommentCreateWithoutUserInput[] | ImageCommentUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutUserInput | ImageCommentCreateOrConnectWithoutUserInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutUserInput | ImageCommentUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageCommentCreateManyUserInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutUserInput | ImageCommentUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutUserInput | ImageCommentUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type ImageJobUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput> | ImageJobCreateWithoutUserInput[] | ImageJobUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageJobCreateOrConnectWithoutUserInput | ImageJobCreateOrConnectWithoutUserInput[]
    upsert?: ImageJobUpsertWithWhereUniqueWithoutUserInput | ImageJobUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageJobCreateManyUserInputEnvelope
    set?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    disconnect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    delete?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    connect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    update?: ImageJobUpdateWithWhereUniqueWithoutUserInput | ImageJobUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageJobUpdateManyWithWhereWithoutUserInput | ImageJobUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageJobScalarWhereInput | ImageJobScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutUserNestedInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutUserInput | NotificationUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutUserInput | NotificationUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutUserInput | NotificationUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutActorNestedInput = {
    create?: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput> | NotificationCreateWithoutActorInput[] | NotificationUncheckedCreateWithoutActorInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutActorInput | NotificationCreateOrConnectWithoutActorInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutActorInput | NotificationUpsertWithWhereUniqueWithoutActorInput[]
    createMany?: NotificationCreateManyActorInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutActorInput | NotificationUpdateWithWhereUniqueWithoutActorInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutActorInput | NotificationUpdateManyWithWhereWithoutActorInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type AttendanceCheckInUpdateManyWithoutUserNestedInput = {
    create?: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput> | AttendanceCheckInCreateWithoutUserInput[] | AttendanceCheckInUncheckedCreateWithoutUserInput[]
    connectOrCreate?: AttendanceCheckInCreateOrConnectWithoutUserInput | AttendanceCheckInCreateOrConnectWithoutUserInput[]
    upsert?: AttendanceCheckInUpsertWithWhereUniqueWithoutUserInput | AttendanceCheckInUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: AttendanceCheckInCreateManyUserInputEnvelope
    set?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    disconnect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    delete?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    connect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    update?: AttendanceCheckInUpdateWithWhereUniqueWithoutUserInput | AttendanceCheckInUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: AttendanceCheckInUpdateManyWithWhereWithoutUserInput | AttendanceCheckInUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: AttendanceCheckInScalarWhereInput | AttendanceCheckInScalarWhereInput[]
  }

  export type LoginAttemptUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput> | LoginAttemptCreateWithoutUserInput[] | LoginAttemptUncheckedCreateWithoutUserInput[]
    connectOrCreate?: LoginAttemptCreateOrConnectWithoutUserInput | LoginAttemptCreateOrConnectWithoutUserInput[]
    upsert?: LoginAttemptUpsertWithWhereUniqueWithoutUserInput | LoginAttemptUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: LoginAttemptCreateManyUserInputEnvelope
    set?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    disconnect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    delete?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    connect?: LoginAttemptWhereUniqueInput | LoginAttemptWhereUniqueInput[]
    update?: LoginAttemptUpdateWithWhereUniqueWithoutUserInput | LoginAttemptUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: LoginAttemptUpdateManyWithWhereWithoutUserInput | LoginAttemptUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: LoginAttemptScalarWhereInput | LoginAttemptScalarWhereInput[]
  }

  export type EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput> | EmailVerificationTokenCreateWithoutUserInput[] | EmailVerificationTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailVerificationTokenCreateOrConnectWithoutUserInput | EmailVerificationTokenCreateOrConnectWithoutUserInput[]
    upsert?: EmailVerificationTokenUpsertWithWhereUniqueWithoutUserInput | EmailVerificationTokenUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailVerificationTokenCreateManyUserInputEnvelope
    set?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    disconnect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    delete?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    connect?: EmailVerificationTokenWhereUniqueInput | EmailVerificationTokenWhereUniqueInput[]
    update?: EmailVerificationTokenUpdateWithWhereUniqueWithoutUserInput | EmailVerificationTokenUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailVerificationTokenUpdateManyWithWhereWithoutUserInput | EmailVerificationTokenUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailVerificationTokenScalarWhereInput | EmailVerificationTokenScalarWhereInput[]
  }

  export type RefreshTokenUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput> | RefreshTokenCreateWithoutUserInput[] | RefreshTokenUncheckedCreateWithoutUserInput[]
    connectOrCreate?: RefreshTokenCreateOrConnectWithoutUserInput | RefreshTokenCreateOrConnectWithoutUserInput[]
    upsert?: RefreshTokenUpsertWithWhereUniqueWithoutUserInput | RefreshTokenUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: RefreshTokenCreateManyUserInputEnvelope
    set?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    disconnect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    delete?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    connect?: RefreshTokenWhereUniqueInput | RefreshTokenWhereUniqueInput[]
    update?: RefreshTokenUpdateWithWhereUniqueWithoutUserInput | RefreshTokenUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: RefreshTokenUpdateManyWithWhereWithoutUserInput | RefreshTokenUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: RefreshTokenScalarWhereInput | RefreshTokenScalarWhereInput[]
  }

  export type GeneratedImageUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput> | GeneratedImageCreateWithoutUserInput[] | GeneratedImageUncheckedCreateWithoutUserInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutUserInput | GeneratedImageCreateOrConnectWithoutUserInput[]
    upsert?: GeneratedImageUpsertWithWhereUniqueWithoutUserInput | GeneratedImageUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: GeneratedImageCreateManyUserInputEnvelope
    set?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    disconnect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    delete?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    update?: GeneratedImageUpdateWithWhereUniqueWithoutUserInput | GeneratedImageUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: GeneratedImageUpdateManyWithWhereWithoutUserInput | GeneratedImageUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
  }

  export type ImageLikeUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput> | ImageLikeCreateWithoutUserInput[] | ImageLikeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutUserInput | ImageLikeCreateOrConnectWithoutUserInput[]
    upsert?: ImageLikeUpsertWithWhereUniqueWithoutUserInput | ImageLikeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageLikeCreateManyUserInputEnvelope
    set?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    disconnect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    delete?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    update?: ImageLikeUpdateWithWhereUniqueWithoutUserInput | ImageLikeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageLikeUpdateManyWithWhereWithoutUserInput | ImageLikeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
  }

  export type ImageCommentUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput> | ImageCommentCreateWithoutUserInput[] | ImageCommentUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutUserInput | ImageCommentCreateOrConnectWithoutUserInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutUserInput | ImageCommentUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageCommentCreateManyUserInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutUserInput | ImageCommentUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutUserInput | ImageCommentUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type ImageJobUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput> | ImageJobCreateWithoutUserInput[] | ImageJobUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ImageJobCreateOrConnectWithoutUserInput | ImageJobCreateOrConnectWithoutUserInput[]
    upsert?: ImageJobUpsertWithWhereUniqueWithoutUserInput | ImageJobUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ImageJobCreateManyUserInputEnvelope
    set?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    disconnect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    delete?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    connect?: ImageJobWhereUniqueInput | ImageJobWhereUniqueInput[]
    update?: ImageJobUpdateWithWhereUniqueWithoutUserInput | ImageJobUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ImageJobUpdateManyWithWhereWithoutUserInput | ImageJobUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ImageJobScalarWhereInput | ImageJobScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutUserInput | NotificationUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutUserInput | NotificationUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutUserInput | NotificationUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutActorNestedInput = {
    create?: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput> | NotificationCreateWithoutActorInput[] | NotificationUncheckedCreateWithoutActorInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutActorInput | NotificationCreateOrConnectWithoutActorInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutActorInput | NotificationUpsertWithWhereUniqueWithoutActorInput[]
    createMany?: NotificationCreateManyActorInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutActorInput | NotificationUpdateWithWhereUniqueWithoutActorInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutActorInput | NotificationUpdateManyWithWhereWithoutActorInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput> | AttendanceCheckInCreateWithoutUserInput[] | AttendanceCheckInUncheckedCreateWithoutUserInput[]
    connectOrCreate?: AttendanceCheckInCreateOrConnectWithoutUserInput | AttendanceCheckInCreateOrConnectWithoutUserInput[]
    upsert?: AttendanceCheckInUpsertWithWhereUniqueWithoutUserInput | AttendanceCheckInUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: AttendanceCheckInCreateManyUserInputEnvelope
    set?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    disconnect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    delete?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    connect?: AttendanceCheckInWhereUniqueInput | AttendanceCheckInWhereUniqueInput[]
    update?: AttendanceCheckInUpdateWithWhereUniqueWithoutUserInput | AttendanceCheckInUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: AttendanceCheckInUpdateManyWithWhereWithoutUserInput | AttendanceCheckInUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: AttendanceCheckInScalarWhereInput | AttendanceCheckInScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutEmailVerificationTokensInput = {
    create?: XOR<UserCreateWithoutEmailVerificationTokensInput, UserUncheckedCreateWithoutEmailVerificationTokensInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailVerificationTokensInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutEmailVerificationTokensNestedInput = {
    create?: XOR<UserCreateWithoutEmailVerificationTokensInput, UserUncheckedCreateWithoutEmailVerificationTokensInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailVerificationTokensInput
    upsert?: UserUpsertWithoutEmailVerificationTokensInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutEmailVerificationTokensInput, UserUpdateWithoutEmailVerificationTokensInput>, UserUncheckedUpdateWithoutEmailVerificationTokensInput>
  }

  export type UserCreateNestedOneWithoutRefreshTokensInput = {
    create?: XOR<UserCreateWithoutRefreshTokensInput, UserUncheckedCreateWithoutRefreshTokensInput>
    connectOrCreate?: UserCreateOrConnectWithoutRefreshTokensInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutRefreshTokensNestedInput = {
    create?: XOR<UserCreateWithoutRefreshTokensInput, UserUncheckedCreateWithoutRefreshTokensInput>
    connectOrCreate?: UserCreateOrConnectWithoutRefreshTokensInput
    upsert?: UserUpsertWithoutRefreshTokensInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutRefreshTokensInput, UserUpdateWithoutRefreshTokensInput>, UserUncheckedUpdateWithoutRefreshTokensInput>
  }

  export type UserCreateNestedOneWithoutLoginAttemptsInput = {
    create?: XOR<UserCreateWithoutLoginAttemptsInput, UserUncheckedCreateWithoutLoginAttemptsInput>
    connectOrCreate?: UserCreateOrConnectWithoutLoginAttemptsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutLoginAttemptsNestedInput = {
    create?: XOR<UserCreateWithoutLoginAttemptsInput, UserUncheckedCreateWithoutLoginAttemptsInput>
    connectOrCreate?: UserCreateOrConnectWithoutLoginAttemptsInput
    upsert?: UserUpsertWithoutLoginAttemptsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutLoginAttemptsInput, UserUpdateWithoutLoginAttemptsInput>, UserUncheckedUpdateWithoutLoginAttemptsInput>
  }

  export type UserCreateNestedOneWithoutGeneratedImagesInput = {
    create?: XOR<UserCreateWithoutGeneratedImagesInput, UserUncheckedCreateWithoutGeneratedImagesInput>
    connectOrCreate?: UserCreateOrConnectWithoutGeneratedImagesInput
    connect?: UserWhereUniqueInput
  }

  export type ImageLikeCreateNestedManyWithoutImageInput = {
    create?: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput> | ImageLikeCreateWithoutImageInput[] | ImageLikeUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutImageInput | ImageLikeCreateOrConnectWithoutImageInput[]
    createMany?: ImageLikeCreateManyImageInputEnvelope
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
  }

  export type ImageCommentCreateNestedManyWithoutImageInput = {
    create?: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput> | ImageCommentCreateWithoutImageInput[] | ImageCommentUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutImageInput | ImageCommentCreateOrConnectWithoutImageInput[]
    createMany?: ImageCommentCreateManyImageInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type CategoryCreateNestedManyWithoutImagesInput = {
    create?: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput> | CategoryCreateWithoutImagesInput[] | CategoryUncheckedCreateWithoutImagesInput[]
    connectOrCreate?: CategoryCreateOrConnectWithoutImagesInput | CategoryCreateOrConnectWithoutImagesInput[]
    connect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutImageInput = {
    create?: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput> | NotificationCreateWithoutImageInput[] | NotificationUncheckedCreateWithoutImageInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutImageInput | NotificationCreateOrConnectWithoutImageInput[]
    createMany?: NotificationCreateManyImageInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type ImageJobCreateNestedOneWithoutImageInput = {
    create?: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
    connectOrCreate?: ImageJobCreateOrConnectWithoutImageInput
    connect?: ImageJobWhereUniqueInput
  }

  export type ImageLikeUncheckedCreateNestedManyWithoutImageInput = {
    create?: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput> | ImageLikeCreateWithoutImageInput[] | ImageLikeUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutImageInput | ImageLikeCreateOrConnectWithoutImageInput[]
    createMany?: ImageLikeCreateManyImageInputEnvelope
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
  }

  export type ImageCommentUncheckedCreateNestedManyWithoutImageInput = {
    create?: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput> | ImageCommentCreateWithoutImageInput[] | ImageCommentUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutImageInput | ImageCommentCreateOrConnectWithoutImageInput[]
    createMany?: ImageCommentCreateManyImageInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type CategoryUncheckedCreateNestedManyWithoutImagesInput = {
    create?: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput> | CategoryCreateWithoutImagesInput[] | CategoryUncheckedCreateWithoutImagesInput[]
    connectOrCreate?: CategoryCreateOrConnectWithoutImagesInput | CategoryCreateOrConnectWithoutImagesInput[]
    connect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutImageInput = {
    create?: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput> | NotificationCreateWithoutImageInput[] | NotificationUncheckedCreateWithoutImageInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutImageInput | NotificationCreateOrConnectWithoutImageInput[]
    createMany?: NotificationCreateManyImageInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type ImageJobUncheckedCreateNestedOneWithoutImageInput = {
    create?: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
    connectOrCreate?: ImageJobCreateOrConnectWithoutImageInput
    connect?: ImageJobWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutGeneratedImagesNestedInput = {
    create?: XOR<UserCreateWithoutGeneratedImagesInput, UserUncheckedCreateWithoutGeneratedImagesInput>
    connectOrCreate?: UserCreateOrConnectWithoutGeneratedImagesInput
    upsert?: UserUpsertWithoutGeneratedImagesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutGeneratedImagesInput, UserUpdateWithoutGeneratedImagesInput>, UserUncheckedUpdateWithoutGeneratedImagesInput>
  }

  export type ImageLikeUpdateManyWithoutImageNestedInput = {
    create?: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput> | ImageLikeCreateWithoutImageInput[] | ImageLikeUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutImageInput | ImageLikeCreateOrConnectWithoutImageInput[]
    upsert?: ImageLikeUpsertWithWhereUniqueWithoutImageInput | ImageLikeUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: ImageLikeCreateManyImageInputEnvelope
    set?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    disconnect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    delete?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    update?: ImageLikeUpdateWithWhereUniqueWithoutImageInput | ImageLikeUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: ImageLikeUpdateManyWithWhereWithoutImageInput | ImageLikeUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
  }

  export type ImageCommentUpdateManyWithoutImageNestedInput = {
    create?: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput> | ImageCommentCreateWithoutImageInput[] | ImageCommentUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutImageInput | ImageCommentCreateOrConnectWithoutImageInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutImageInput | ImageCommentUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: ImageCommentCreateManyImageInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutImageInput | ImageCommentUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutImageInput | ImageCommentUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type CategoryUpdateManyWithoutImagesNestedInput = {
    create?: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput> | CategoryCreateWithoutImagesInput[] | CategoryUncheckedCreateWithoutImagesInput[]
    connectOrCreate?: CategoryCreateOrConnectWithoutImagesInput | CategoryCreateOrConnectWithoutImagesInput[]
    upsert?: CategoryUpsertWithWhereUniqueWithoutImagesInput | CategoryUpsertWithWhereUniqueWithoutImagesInput[]
    set?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    disconnect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    delete?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    connect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    update?: CategoryUpdateWithWhereUniqueWithoutImagesInput | CategoryUpdateWithWhereUniqueWithoutImagesInput[]
    updateMany?: CategoryUpdateManyWithWhereWithoutImagesInput | CategoryUpdateManyWithWhereWithoutImagesInput[]
    deleteMany?: CategoryScalarWhereInput | CategoryScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutImageNestedInput = {
    create?: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput> | NotificationCreateWithoutImageInput[] | NotificationUncheckedCreateWithoutImageInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutImageInput | NotificationCreateOrConnectWithoutImageInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutImageInput | NotificationUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: NotificationCreateManyImageInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutImageInput | NotificationUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutImageInput | NotificationUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type ImageJobUpdateOneWithoutImageNestedInput = {
    create?: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
    connectOrCreate?: ImageJobCreateOrConnectWithoutImageInput
    upsert?: ImageJobUpsertWithoutImageInput
    disconnect?: ImageJobWhereInput | boolean
    delete?: ImageJobWhereInput | boolean
    connect?: ImageJobWhereUniqueInput
    update?: XOR<XOR<ImageJobUpdateToOneWithWhereWithoutImageInput, ImageJobUpdateWithoutImageInput>, ImageJobUncheckedUpdateWithoutImageInput>
  }

  export type ImageLikeUncheckedUpdateManyWithoutImageNestedInput = {
    create?: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput> | ImageLikeCreateWithoutImageInput[] | ImageLikeUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageLikeCreateOrConnectWithoutImageInput | ImageLikeCreateOrConnectWithoutImageInput[]
    upsert?: ImageLikeUpsertWithWhereUniqueWithoutImageInput | ImageLikeUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: ImageLikeCreateManyImageInputEnvelope
    set?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    disconnect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    delete?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    connect?: ImageLikeWhereUniqueInput | ImageLikeWhereUniqueInput[]
    update?: ImageLikeUpdateWithWhereUniqueWithoutImageInput | ImageLikeUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: ImageLikeUpdateManyWithWhereWithoutImageInput | ImageLikeUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
  }

  export type ImageCommentUncheckedUpdateManyWithoutImageNestedInput = {
    create?: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput> | ImageCommentCreateWithoutImageInput[] | ImageCommentUncheckedCreateWithoutImageInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutImageInput | ImageCommentCreateOrConnectWithoutImageInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutImageInput | ImageCommentUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: ImageCommentCreateManyImageInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutImageInput | ImageCommentUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutImageInput | ImageCommentUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type CategoryUncheckedUpdateManyWithoutImagesNestedInput = {
    create?: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput> | CategoryCreateWithoutImagesInput[] | CategoryUncheckedCreateWithoutImagesInput[]
    connectOrCreate?: CategoryCreateOrConnectWithoutImagesInput | CategoryCreateOrConnectWithoutImagesInput[]
    upsert?: CategoryUpsertWithWhereUniqueWithoutImagesInput | CategoryUpsertWithWhereUniqueWithoutImagesInput[]
    set?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    disconnect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    delete?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    connect?: CategoryWhereUniqueInput | CategoryWhereUniqueInput[]
    update?: CategoryUpdateWithWhereUniqueWithoutImagesInput | CategoryUpdateWithWhereUniqueWithoutImagesInput[]
    updateMany?: CategoryUpdateManyWithWhereWithoutImagesInput | CategoryUpdateManyWithWhereWithoutImagesInput[]
    deleteMany?: CategoryScalarWhereInput | CategoryScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutImageNestedInput = {
    create?: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput> | NotificationCreateWithoutImageInput[] | NotificationUncheckedCreateWithoutImageInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutImageInput | NotificationCreateOrConnectWithoutImageInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutImageInput | NotificationUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: NotificationCreateManyImageInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutImageInput | NotificationUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutImageInput | NotificationUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type ImageJobUncheckedUpdateOneWithoutImageNestedInput = {
    create?: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
    connectOrCreate?: ImageJobCreateOrConnectWithoutImageInput
    upsert?: ImageJobUpsertWithoutImageInput
    disconnect?: ImageJobWhereInput | boolean
    delete?: ImageJobWhereInput | boolean
    connect?: ImageJobWhereUniqueInput
    update?: XOR<XOR<ImageJobUpdateToOneWithWhereWithoutImageInput, ImageJobUpdateWithoutImageInput>, ImageJobUncheckedUpdateWithoutImageInput>
  }

  export type UserCreateNestedOneWithoutImageJobsInput = {
    create?: XOR<UserCreateWithoutImageJobsInput, UserUncheckedCreateWithoutImageJobsInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageJobsInput
    connect?: UserWhereUniqueInput
  }

  export type GeneratedImageCreateNestedOneWithoutImageJobInput = {
    create?: XOR<GeneratedImageCreateWithoutImageJobInput, GeneratedImageUncheckedCreateWithoutImageJobInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutImageJobInput
    connect?: GeneratedImageWhereUniqueInput
  }

  export type EnumImageJobKindFieldUpdateOperationsInput = {
    set?: $Enums.ImageJobKind
  }

  export type EnumImageJobStatusFieldUpdateOperationsInput = {
    set?: $Enums.ImageJobStatus
  }

  export type UserUpdateOneRequiredWithoutImageJobsNestedInput = {
    create?: XOR<UserCreateWithoutImageJobsInput, UserUncheckedCreateWithoutImageJobsInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageJobsInput
    upsert?: UserUpsertWithoutImageJobsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutImageJobsInput, UserUpdateWithoutImageJobsInput>, UserUncheckedUpdateWithoutImageJobsInput>
  }

  export type GeneratedImageUpdateOneWithoutImageJobNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutImageJobInput, GeneratedImageUncheckedCreateWithoutImageJobInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutImageJobInput
    upsert?: GeneratedImageUpsertWithoutImageJobInput
    disconnect?: GeneratedImageWhereInput | boolean
    delete?: GeneratedImageWhereInput | boolean
    connect?: GeneratedImageWhereUniqueInput
    update?: XOR<XOR<GeneratedImageUpdateToOneWithWhereWithoutImageJobInput, GeneratedImageUpdateWithoutImageJobInput>, GeneratedImageUncheckedUpdateWithoutImageJobInput>
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type UserCreateNestedOneWithoutImageLikesInput = {
    create?: XOR<UserCreateWithoutImageLikesInput, UserUncheckedCreateWithoutImageLikesInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageLikesInput
    connect?: UserWhereUniqueInput
  }

  export type GeneratedImageCreateNestedOneWithoutLikesInput = {
    create?: XOR<GeneratedImageCreateWithoutLikesInput, GeneratedImageUncheckedCreateWithoutLikesInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutLikesInput
    connect?: GeneratedImageWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutImageLikesNestedInput = {
    create?: XOR<UserCreateWithoutImageLikesInput, UserUncheckedCreateWithoutImageLikesInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageLikesInput
    upsert?: UserUpsertWithoutImageLikesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutImageLikesInput, UserUpdateWithoutImageLikesInput>, UserUncheckedUpdateWithoutImageLikesInput>
  }

  export type GeneratedImageUpdateOneRequiredWithoutLikesNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutLikesInput, GeneratedImageUncheckedCreateWithoutLikesInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutLikesInput
    upsert?: GeneratedImageUpsertWithoutLikesInput
    connect?: GeneratedImageWhereUniqueInput
    update?: XOR<XOR<GeneratedImageUpdateToOneWithWhereWithoutLikesInput, GeneratedImageUpdateWithoutLikesInput>, GeneratedImageUncheckedUpdateWithoutLikesInput>
  }

  export type UserCreateNestedOneWithoutImageCommentsInput = {
    create?: XOR<UserCreateWithoutImageCommentsInput, UserUncheckedCreateWithoutImageCommentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageCommentsInput
    connect?: UserWhereUniqueInput
  }

  export type GeneratedImageCreateNestedOneWithoutCommentsInput = {
    create?: XOR<GeneratedImageCreateWithoutCommentsInput, GeneratedImageUncheckedCreateWithoutCommentsInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCommentsInput
    connect?: GeneratedImageWhereUniqueInput
  }

  export type ImageCommentCreateNestedOneWithoutRepliesInput = {
    create?: XOR<ImageCommentCreateWithoutRepliesInput, ImageCommentUncheckedCreateWithoutRepliesInput>
    connectOrCreate?: ImageCommentCreateOrConnectWithoutRepliesInput
    connect?: ImageCommentWhereUniqueInput
  }

  export type ImageCommentCreateNestedManyWithoutParentInput = {
    create?: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput> | ImageCommentCreateWithoutParentInput[] | ImageCommentUncheckedCreateWithoutParentInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutParentInput | ImageCommentCreateOrConnectWithoutParentInput[]
    createMany?: ImageCommentCreateManyParentInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutCommentInput = {
    create?: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput> | NotificationCreateWithoutCommentInput[] | NotificationUncheckedCreateWithoutCommentInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutCommentInput | NotificationCreateOrConnectWithoutCommentInput[]
    createMany?: NotificationCreateManyCommentInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type ImageCommentUncheckedCreateNestedManyWithoutParentInput = {
    create?: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput> | ImageCommentCreateWithoutParentInput[] | ImageCommentUncheckedCreateWithoutParentInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutParentInput | ImageCommentCreateOrConnectWithoutParentInput[]
    createMany?: ImageCommentCreateManyParentInputEnvelope
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutCommentInput = {
    create?: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput> | NotificationCreateWithoutCommentInput[] | NotificationUncheckedCreateWithoutCommentInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutCommentInput | NotificationCreateOrConnectWithoutCommentInput[]
    createMany?: NotificationCreateManyCommentInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type UserUpdateOneRequiredWithoutImageCommentsNestedInput = {
    create?: XOR<UserCreateWithoutImageCommentsInput, UserUncheckedCreateWithoutImageCommentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutImageCommentsInput
    upsert?: UserUpsertWithoutImageCommentsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutImageCommentsInput, UserUpdateWithoutImageCommentsInput>, UserUncheckedUpdateWithoutImageCommentsInput>
  }

  export type GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutCommentsInput, GeneratedImageUncheckedCreateWithoutCommentsInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCommentsInput
    upsert?: GeneratedImageUpsertWithoutCommentsInput
    connect?: GeneratedImageWhereUniqueInput
    update?: XOR<XOR<GeneratedImageUpdateToOneWithWhereWithoutCommentsInput, GeneratedImageUpdateWithoutCommentsInput>, GeneratedImageUncheckedUpdateWithoutCommentsInput>
  }

  export type ImageCommentUpdateOneWithoutRepliesNestedInput = {
    create?: XOR<ImageCommentCreateWithoutRepliesInput, ImageCommentUncheckedCreateWithoutRepliesInput>
    connectOrCreate?: ImageCommentCreateOrConnectWithoutRepliesInput
    upsert?: ImageCommentUpsertWithoutRepliesInput
    disconnect?: ImageCommentWhereInput | boolean
    delete?: ImageCommentWhereInput | boolean
    connect?: ImageCommentWhereUniqueInput
    update?: XOR<XOR<ImageCommentUpdateToOneWithWhereWithoutRepliesInput, ImageCommentUpdateWithoutRepliesInput>, ImageCommentUncheckedUpdateWithoutRepliesInput>
  }

  export type ImageCommentUpdateManyWithoutParentNestedInput = {
    create?: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput> | ImageCommentCreateWithoutParentInput[] | ImageCommentUncheckedCreateWithoutParentInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutParentInput | ImageCommentCreateOrConnectWithoutParentInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutParentInput | ImageCommentUpsertWithWhereUniqueWithoutParentInput[]
    createMany?: ImageCommentCreateManyParentInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutParentInput | ImageCommentUpdateWithWhereUniqueWithoutParentInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutParentInput | ImageCommentUpdateManyWithWhereWithoutParentInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutCommentNestedInput = {
    create?: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput> | NotificationCreateWithoutCommentInput[] | NotificationUncheckedCreateWithoutCommentInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutCommentInput | NotificationCreateOrConnectWithoutCommentInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutCommentInput | NotificationUpsertWithWhereUniqueWithoutCommentInput[]
    createMany?: NotificationCreateManyCommentInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutCommentInput | NotificationUpdateWithWhereUniqueWithoutCommentInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutCommentInput | NotificationUpdateManyWithWhereWithoutCommentInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type ImageCommentUncheckedUpdateManyWithoutParentNestedInput = {
    create?: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput> | ImageCommentCreateWithoutParentInput[] | ImageCommentUncheckedCreateWithoutParentInput[]
    connectOrCreate?: ImageCommentCreateOrConnectWithoutParentInput | ImageCommentCreateOrConnectWithoutParentInput[]
    upsert?: ImageCommentUpsertWithWhereUniqueWithoutParentInput | ImageCommentUpsertWithWhereUniqueWithoutParentInput[]
    createMany?: ImageCommentCreateManyParentInputEnvelope
    set?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    disconnect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    delete?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    connect?: ImageCommentWhereUniqueInput | ImageCommentWhereUniqueInput[]
    update?: ImageCommentUpdateWithWhereUniqueWithoutParentInput | ImageCommentUpdateWithWhereUniqueWithoutParentInput[]
    updateMany?: ImageCommentUpdateManyWithWhereWithoutParentInput | ImageCommentUpdateManyWithWhereWithoutParentInput[]
    deleteMany?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutCommentNestedInput = {
    create?: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput> | NotificationCreateWithoutCommentInput[] | NotificationUncheckedCreateWithoutCommentInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutCommentInput | NotificationCreateOrConnectWithoutCommentInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutCommentInput | NotificationUpsertWithWhereUniqueWithoutCommentInput[]
    createMany?: NotificationCreateManyCommentInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutCommentInput | NotificationUpdateWithWhereUniqueWithoutCommentInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutCommentInput | NotificationUpdateManyWithWhereWithoutCommentInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type GeneratedImageCreateNestedManyWithoutCategoriesInput = {
    create?: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput> | GeneratedImageCreateWithoutCategoriesInput[] | GeneratedImageUncheckedCreateWithoutCategoriesInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCategoriesInput | GeneratedImageCreateOrConnectWithoutCategoriesInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
  }

  export type GeneratedImageUncheckedCreateNestedManyWithoutCategoriesInput = {
    create?: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput> | GeneratedImageCreateWithoutCategoriesInput[] | GeneratedImageUncheckedCreateWithoutCategoriesInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCategoriesInput | GeneratedImageCreateOrConnectWithoutCategoriesInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
  }

  export type GeneratedImageUpdateManyWithoutCategoriesNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput> | GeneratedImageCreateWithoutCategoriesInput[] | GeneratedImageUncheckedCreateWithoutCategoriesInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCategoriesInput | GeneratedImageCreateOrConnectWithoutCategoriesInput[]
    upsert?: GeneratedImageUpsertWithWhereUniqueWithoutCategoriesInput | GeneratedImageUpsertWithWhereUniqueWithoutCategoriesInput[]
    set?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    disconnect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    delete?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    update?: GeneratedImageUpdateWithWhereUniqueWithoutCategoriesInput | GeneratedImageUpdateWithWhereUniqueWithoutCategoriesInput[]
    updateMany?: GeneratedImageUpdateManyWithWhereWithoutCategoriesInput | GeneratedImageUpdateManyWithWhereWithoutCategoriesInput[]
    deleteMany?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
  }

  export type GeneratedImageUncheckedUpdateManyWithoutCategoriesNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput> | GeneratedImageCreateWithoutCategoriesInput[] | GeneratedImageUncheckedCreateWithoutCategoriesInput[]
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutCategoriesInput | GeneratedImageCreateOrConnectWithoutCategoriesInput[]
    upsert?: GeneratedImageUpsertWithWhereUniqueWithoutCategoriesInput | GeneratedImageUpsertWithWhereUniqueWithoutCategoriesInput[]
    set?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    disconnect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    delete?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    connect?: GeneratedImageWhereUniqueInput | GeneratedImageWhereUniqueInput[]
    update?: GeneratedImageUpdateWithWhereUniqueWithoutCategoriesInput | GeneratedImageUpdateWithWhereUniqueWithoutCategoriesInput[]
    updateMany?: GeneratedImageUpdateManyWithWhereWithoutCategoriesInput | GeneratedImageUpdateManyWithWhereWithoutCategoriesInput[]
    deleteMany?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutTriggeredNotificationsInput = {
    create?: XOR<UserCreateWithoutTriggeredNotificationsInput, UserUncheckedCreateWithoutTriggeredNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutTriggeredNotificationsInput
    connect?: UserWhereUniqueInput
  }

  export type GeneratedImageCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<GeneratedImageCreateWithoutNotificationsInput, GeneratedImageUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutNotificationsInput
    connect?: GeneratedImageWhereUniqueInput
  }

  export type ImageCommentCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<ImageCommentCreateWithoutNotificationsInput, ImageCommentUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: ImageCommentCreateOrConnectWithoutNotificationsInput
    connect?: ImageCommentWhereUniqueInput
  }

  export type EnumNotificationTypeFieldUpdateOperationsInput = {
    set?: $Enums.NotificationType
  }

  export type UserUpdateOneRequiredWithoutNotificationsNestedInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    upsert?: UserUpsertWithoutNotificationsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutNotificationsInput, UserUpdateWithoutNotificationsInput>, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserUpdateOneWithoutTriggeredNotificationsNestedInput = {
    create?: XOR<UserCreateWithoutTriggeredNotificationsInput, UserUncheckedCreateWithoutTriggeredNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutTriggeredNotificationsInput
    upsert?: UserUpsertWithoutTriggeredNotificationsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutTriggeredNotificationsInput, UserUpdateWithoutTriggeredNotificationsInput>, UserUncheckedUpdateWithoutTriggeredNotificationsInput>
  }

  export type GeneratedImageUpdateOneWithoutNotificationsNestedInput = {
    create?: XOR<GeneratedImageCreateWithoutNotificationsInput, GeneratedImageUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: GeneratedImageCreateOrConnectWithoutNotificationsInput
    upsert?: GeneratedImageUpsertWithoutNotificationsInput
    disconnect?: GeneratedImageWhereInput | boolean
    delete?: GeneratedImageWhereInput | boolean
    connect?: GeneratedImageWhereUniqueInput
    update?: XOR<XOR<GeneratedImageUpdateToOneWithWhereWithoutNotificationsInput, GeneratedImageUpdateWithoutNotificationsInput>, GeneratedImageUncheckedUpdateWithoutNotificationsInput>
  }

  export type ImageCommentUpdateOneWithoutNotificationsNestedInput = {
    create?: XOR<ImageCommentCreateWithoutNotificationsInput, ImageCommentUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: ImageCommentCreateOrConnectWithoutNotificationsInput
    upsert?: ImageCommentUpsertWithoutNotificationsInput
    disconnect?: ImageCommentWhereInput | boolean
    delete?: ImageCommentWhereInput | boolean
    connect?: ImageCommentWhereUniqueInput
    update?: XOR<XOR<ImageCommentUpdateToOneWithWhereWithoutNotificationsInput, ImageCommentUpdateWithoutNotificationsInput>, ImageCommentUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserCreateNestedOneWithoutAttendanceCheckInsInput = {
    create?: XOR<UserCreateWithoutAttendanceCheckInsInput, UserUncheckedCreateWithoutAttendanceCheckInsInput>
    connectOrCreate?: UserCreateOrConnectWithoutAttendanceCheckInsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutAttendanceCheckInsNestedInput = {
    create?: XOR<UserCreateWithoutAttendanceCheckInsInput, UserUncheckedCreateWithoutAttendanceCheckInsInput>
    connectOrCreate?: UserCreateOrConnectWithoutAttendanceCheckInsInput
    upsert?: UserUpsertWithoutAttendanceCheckInsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutAttendanceCheckInsInput, UserUpdateWithoutAttendanceCheckInsInput>, UserUncheckedUpdateWithoutAttendanceCheckInsInput>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedEnumUserRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.UserRole | EnumUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.UserRole[]
    notIn?: $Enums.UserRole[]
    not?: NestedEnumUserRoleFilter<$PrismaModel> | $Enums.UserRole
  }

  export type NestedEnumAuthProviderFilter<$PrismaModel = never> = {
    equals?: $Enums.AuthProvider | EnumAuthProviderFieldRefInput<$PrismaModel>
    in?: $Enums.AuthProvider[]
    notIn?: $Enums.AuthProvider[]
    not?: NestedEnumAuthProviderFilter<$PrismaModel> | $Enums.AuthProvider
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    search?: string
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumUserRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.UserRole | EnumUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.UserRole[]
    notIn?: $Enums.UserRole[]
    not?: NestedEnumUserRoleWithAggregatesFilter<$PrismaModel> | $Enums.UserRole
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumUserRoleFilter<$PrismaModel>
    _max?: NestedEnumUserRoleFilter<$PrismaModel>
  }

  export type NestedEnumAuthProviderWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AuthProvider | EnumAuthProviderFieldRefInput<$PrismaModel>
    in?: $Enums.AuthProvider[]
    notIn?: $Enums.AuthProvider[]
    not?: NestedEnumAuthProviderWithAggregatesFilter<$PrismaModel> | $Enums.AuthProvider
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAuthProviderFilter<$PrismaModel>
    _max?: NestedEnumAuthProviderFilter<$PrismaModel>
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedEnumImageJobKindFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobKind | EnumImageJobKindFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobKind[]
    notIn?: $Enums.ImageJobKind[]
    not?: NestedEnumImageJobKindFilter<$PrismaModel> | $Enums.ImageJobKind
  }

  export type NestedEnumImageJobStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobStatus | EnumImageJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobStatus[]
    notIn?: $Enums.ImageJobStatus[]
    not?: NestedEnumImageJobStatusFilter<$PrismaModel> | $Enums.ImageJobStatus
  }

  export type NestedEnumImageJobKindWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobKind | EnumImageJobKindFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobKind[]
    notIn?: $Enums.ImageJobKind[]
    not?: NestedEnumImageJobKindWithAggregatesFilter<$PrismaModel> | $Enums.ImageJobKind
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageJobKindFilter<$PrismaModel>
    _max?: NestedEnumImageJobKindFilter<$PrismaModel>
  }
  export type NestedJsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue
    lte?: InputJsonValue
    gt?: InputJsonValue
    gte?: InputJsonValue
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedEnumImageJobStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageJobStatus | EnumImageJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageJobStatus[]
    notIn?: $Enums.ImageJobStatus[]
    not?: NestedEnumImageJobStatusWithAggregatesFilter<$PrismaModel> | $Enums.ImageJobStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageJobStatusFilter<$PrismaModel>
    _max?: NestedEnumImageJobStatusFilter<$PrismaModel>
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumNotificationTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.NotificationType | EnumNotificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotificationType[]
    notIn?: $Enums.NotificationType[]
    not?: NestedEnumNotificationTypeFilter<$PrismaModel> | $Enums.NotificationType
  }

  export type NestedEnumNotificationTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.NotificationType | EnumNotificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotificationType[]
    notIn?: $Enums.NotificationType[]
    not?: NestedEnumNotificationTypeWithAggregatesFilter<$PrismaModel> | $Enums.NotificationType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumNotificationTypeFilter<$PrismaModel>
    _max?: NestedEnumNotificationTypeFilter<$PrismaModel>
  }

  export type LoginAttemptCreateWithoutUserInput = {
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type LoginAttemptUncheckedCreateWithoutUserInput = {
    id?: number
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type LoginAttemptCreateOrConnectWithoutUserInput = {
    where: LoginAttemptWhereUniqueInput
    create: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput>
  }

  export type LoginAttemptCreateManyUserInputEnvelope = {
    data: LoginAttemptCreateManyUserInput | LoginAttemptCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type EmailVerificationTokenCreateWithoutUserInput = {
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type EmailVerificationTokenUncheckedCreateWithoutUserInput = {
    id?: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type EmailVerificationTokenCreateOrConnectWithoutUserInput = {
    where: EmailVerificationTokenWhereUniqueInput
    create: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput>
  }

  export type EmailVerificationTokenCreateManyUserInputEnvelope = {
    data: EmailVerificationTokenCreateManyUserInput | EmailVerificationTokenCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type RefreshTokenCreateWithoutUserInput = {
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type RefreshTokenUncheckedCreateWithoutUserInput = {
    id?: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type RefreshTokenCreateOrConnectWithoutUserInput = {
    where: RefreshTokenWhereUniqueInput
    create: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput>
  }

  export type RefreshTokenCreateManyUserInputEnvelope = {
    data: RefreshTokenCreateManyUserInput | RefreshTokenCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type GeneratedImageCreateWithoutUserInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutUserInput = {
    id?: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutUserInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput>
  }

  export type GeneratedImageCreateManyUserInputEnvelope = {
    data: GeneratedImageCreateManyUserInput | GeneratedImageCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ImageLikeCreateWithoutUserInput = {
    createdAt?: Date | string
    image: GeneratedImageCreateNestedOneWithoutLikesInput
  }

  export type ImageLikeUncheckedCreateWithoutUserInput = {
    id?: number
    imageId: number
    createdAt?: Date | string
  }

  export type ImageLikeCreateOrConnectWithoutUserInput = {
    where: ImageLikeWhereUniqueInput
    create: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput>
  }

  export type ImageLikeCreateManyUserInputEnvelope = {
    data: ImageLikeCreateManyUserInput | ImageLikeCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ImageCommentCreateWithoutUserInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    image: GeneratedImageCreateNestedOneWithoutCommentsInput
    parent?: ImageCommentCreateNestedOneWithoutRepliesInput
    replies?: ImageCommentCreateNestedManyWithoutParentInput
    notifications?: NotificationCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUncheckedCreateWithoutUserInput = {
    id?: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
    replies?: ImageCommentUncheckedCreateNestedManyWithoutParentInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentCreateOrConnectWithoutUserInput = {
    where: ImageCommentWhereUniqueInput
    create: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput>
  }

  export type ImageCommentCreateManyUserInputEnvelope = {
    data: ImageCommentCreateManyUserInput | ImageCommentCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ImageJobCreateWithoutUserInput = {
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
    image?: GeneratedImageCreateNestedOneWithoutImageJobInput
  }

  export type ImageJobUncheckedCreateWithoutUserInput = {
    id?: number
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    imageId?: number | null
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageJobCreateOrConnectWithoutUserInput = {
    where: ImageJobWhereUniqueInput
    create: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput>
  }

  export type ImageJobCreateManyUserInputEnvelope = {
    data: ImageJobCreateManyUserInput | ImageJobCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutUserInput = {
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    createdAt?: Date | string
    actor?: UserCreateNestedOneWithoutTriggeredNotificationsInput
    image?: GeneratedImageCreateNestedOneWithoutNotificationsInput
    comment?: ImageCommentCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateWithoutUserInput = {
    id?: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationCreateOrConnectWithoutUserInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
  }

  export type NotificationCreateManyUserInputEnvelope = {
    data: NotificationCreateManyUserInput | NotificationCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutActorInput = {
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutNotificationsInput
    image?: GeneratedImageCreateNestedOneWithoutNotificationsInput
    comment?: ImageCommentCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateWithoutActorInput = {
    id?: number
    userId: number
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationCreateOrConnectWithoutActorInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput>
  }

  export type NotificationCreateManyActorInputEnvelope = {
    data: NotificationCreateManyActorInput | NotificationCreateManyActorInput[]
    skipDuplicates?: boolean
  }

  export type AttendanceCheckInCreateWithoutUserInput = {
    dateKey: string
    reward: number
    createdAt?: Date | string
  }

  export type AttendanceCheckInUncheckedCreateWithoutUserInput = {
    id?: number
    dateKey: string
    reward: number
    createdAt?: Date | string
  }

  export type AttendanceCheckInCreateOrConnectWithoutUserInput = {
    where: AttendanceCheckInWhereUniqueInput
    create: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput>
  }

  export type AttendanceCheckInCreateManyUserInputEnvelope = {
    data: AttendanceCheckInCreateManyUserInput | AttendanceCheckInCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type LoginAttemptUpsertWithWhereUniqueWithoutUserInput = {
    where: LoginAttemptWhereUniqueInput
    update: XOR<LoginAttemptUpdateWithoutUserInput, LoginAttemptUncheckedUpdateWithoutUserInput>
    create: XOR<LoginAttemptCreateWithoutUserInput, LoginAttemptUncheckedCreateWithoutUserInput>
  }

  export type LoginAttemptUpdateWithWhereUniqueWithoutUserInput = {
    where: LoginAttemptWhereUniqueInput
    data: XOR<LoginAttemptUpdateWithoutUserInput, LoginAttemptUncheckedUpdateWithoutUserInput>
  }

  export type LoginAttemptUpdateManyWithWhereWithoutUserInput = {
    where: LoginAttemptScalarWhereInput
    data: XOR<LoginAttemptUpdateManyMutationInput, LoginAttemptUncheckedUpdateManyWithoutUserInput>
  }

  export type LoginAttemptScalarWhereInput = {
    AND?: LoginAttemptScalarWhereInput | LoginAttemptScalarWhereInput[]
    OR?: LoginAttemptScalarWhereInput[]
    NOT?: LoginAttemptScalarWhereInput | LoginAttemptScalarWhereInput[]
    id?: IntFilter<"LoginAttempt"> | number
    userId?: IntFilter<"LoginAttempt"> | number
    failedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    trusted?: BoolFilter<"LoginAttempt"> | boolean
    ipAddress?: StringNullableFilter<"LoginAttempt"> | string | null
    userAgent?: StringNullableFilter<"LoginAttempt"> | string | null
    createdAt?: DateTimeFilter<"LoginAttempt"> | Date | string
    updatedAt?: DateTimeFilter<"LoginAttempt"> | Date | string
  }

  export type EmailVerificationTokenUpsertWithWhereUniqueWithoutUserInput = {
    where: EmailVerificationTokenWhereUniqueInput
    update: XOR<EmailVerificationTokenUpdateWithoutUserInput, EmailVerificationTokenUncheckedUpdateWithoutUserInput>
    create: XOR<EmailVerificationTokenCreateWithoutUserInput, EmailVerificationTokenUncheckedCreateWithoutUserInput>
  }

  export type EmailVerificationTokenUpdateWithWhereUniqueWithoutUserInput = {
    where: EmailVerificationTokenWhereUniqueInput
    data: XOR<EmailVerificationTokenUpdateWithoutUserInput, EmailVerificationTokenUncheckedUpdateWithoutUserInput>
  }

  export type EmailVerificationTokenUpdateManyWithWhereWithoutUserInput = {
    where: EmailVerificationTokenScalarWhereInput
    data: XOR<EmailVerificationTokenUpdateManyMutationInput, EmailVerificationTokenUncheckedUpdateManyWithoutUserInput>
  }

  export type EmailVerificationTokenScalarWhereInput = {
    AND?: EmailVerificationTokenScalarWhereInput | EmailVerificationTokenScalarWhereInput[]
    OR?: EmailVerificationTokenScalarWhereInput[]
    NOT?: EmailVerificationTokenScalarWhereInput | EmailVerificationTokenScalarWhereInput[]
    id?: IntFilter<"EmailVerificationToken"> | number
    userId?: IntFilter<"EmailVerificationToken"> | number
    tokenHash?: StringFilter<"EmailVerificationToken"> | string
    expiresAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
    createdAt?: DateTimeFilter<"EmailVerificationToken"> | Date | string
  }

  export type RefreshTokenUpsertWithWhereUniqueWithoutUserInput = {
    where: RefreshTokenWhereUniqueInput
    update: XOR<RefreshTokenUpdateWithoutUserInput, RefreshTokenUncheckedUpdateWithoutUserInput>
    create: XOR<RefreshTokenCreateWithoutUserInput, RefreshTokenUncheckedCreateWithoutUserInput>
  }

  export type RefreshTokenUpdateWithWhereUniqueWithoutUserInput = {
    where: RefreshTokenWhereUniqueInput
    data: XOR<RefreshTokenUpdateWithoutUserInput, RefreshTokenUncheckedUpdateWithoutUserInput>
  }

  export type RefreshTokenUpdateManyWithWhereWithoutUserInput = {
    where: RefreshTokenScalarWhereInput
    data: XOR<RefreshTokenUpdateManyMutationInput, RefreshTokenUncheckedUpdateManyWithoutUserInput>
  }

  export type RefreshTokenScalarWhereInput = {
    AND?: RefreshTokenScalarWhereInput | RefreshTokenScalarWhereInput[]
    OR?: RefreshTokenScalarWhereInput[]
    NOT?: RefreshTokenScalarWhereInput | RefreshTokenScalarWhereInput[]
    id?: IntFilter<"RefreshToken"> | number
    userId?: IntFilter<"RefreshToken"> | number
    tokenHash?: StringFilter<"RefreshToken"> | string
    expiresAt?: DateTimeFilter<"RefreshToken"> | Date | string
    createdAt?: DateTimeFilter<"RefreshToken"> | Date | string
  }

  export type GeneratedImageUpsertWithWhereUniqueWithoutUserInput = {
    where: GeneratedImageWhereUniqueInput
    update: XOR<GeneratedImageUpdateWithoutUserInput, GeneratedImageUncheckedUpdateWithoutUserInput>
    create: XOR<GeneratedImageCreateWithoutUserInput, GeneratedImageUncheckedCreateWithoutUserInput>
  }

  export type GeneratedImageUpdateWithWhereUniqueWithoutUserInput = {
    where: GeneratedImageWhereUniqueInput
    data: XOR<GeneratedImageUpdateWithoutUserInput, GeneratedImageUncheckedUpdateWithoutUserInput>
  }

  export type GeneratedImageUpdateManyWithWhereWithoutUserInput = {
    where: GeneratedImageScalarWhereInput
    data: XOR<GeneratedImageUpdateManyMutationInput, GeneratedImageUncheckedUpdateManyWithoutUserInput>
  }

  export type GeneratedImageScalarWhereInput = {
    AND?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
    OR?: GeneratedImageScalarWhereInput[]
    NOT?: GeneratedImageScalarWhereInput | GeneratedImageScalarWhereInput[]
    id?: IntFilter<"GeneratedImage"> | number
    userId?: IntFilter<"GeneratedImage"> | number
    prompt?: StringFilter<"GeneratedImage"> | string
    translatedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    enhancedPrompt?: StringNullableFilter<"GeneratedImage"> | string | null
    imageUrl?: StringFilter<"GeneratedImage"> | string
    model?: StringFilter<"GeneratedImage"> | string
    size?: StringFilter<"GeneratedImage"> | string
    ratio?: StringFilter<"GeneratedImage"> | string
    editData?: StringNullableFilter<"GeneratedImage"> | string | null
    editedImageUrl?: StringNullableFilter<"GeneratedImage"> | string | null
    createdAt?: DateTimeFilter<"GeneratedImage"> | Date | string
    updatedAt?: DateTimeFilter<"GeneratedImage"> | Date | string
  }

  export type ImageLikeUpsertWithWhereUniqueWithoutUserInput = {
    where: ImageLikeWhereUniqueInput
    update: XOR<ImageLikeUpdateWithoutUserInput, ImageLikeUncheckedUpdateWithoutUserInput>
    create: XOR<ImageLikeCreateWithoutUserInput, ImageLikeUncheckedCreateWithoutUserInput>
  }

  export type ImageLikeUpdateWithWhereUniqueWithoutUserInput = {
    where: ImageLikeWhereUniqueInput
    data: XOR<ImageLikeUpdateWithoutUserInput, ImageLikeUncheckedUpdateWithoutUserInput>
  }

  export type ImageLikeUpdateManyWithWhereWithoutUserInput = {
    where: ImageLikeScalarWhereInput
    data: XOR<ImageLikeUpdateManyMutationInput, ImageLikeUncheckedUpdateManyWithoutUserInput>
  }

  export type ImageLikeScalarWhereInput = {
    AND?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
    OR?: ImageLikeScalarWhereInput[]
    NOT?: ImageLikeScalarWhereInput | ImageLikeScalarWhereInput[]
    id?: IntFilter<"ImageLike"> | number
    userId?: IntFilter<"ImageLike"> | number
    imageId?: IntFilter<"ImageLike"> | number
    createdAt?: DateTimeFilter<"ImageLike"> | Date | string
  }

  export type ImageCommentUpsertWithWhereUniqueWithoutUserInput = {
    where: ImageCommentWhereUniqueInput
    update: XOR<ImageCommentUpdateWithoutUserInput, ImageCommentUncheckedUpdateWithoutUserInput>
    create: XOR<ImageCommentCreateWithoutUserInput, ImageCommentUncheckedCreateWithoutUserInput>
  }

  export type ImageCommentUpdateWithWhereUniqueWithoutUserInput = {
    where: ImageCommentWhereUniqueInput
    data: XOR<ImageCommentUpdateWithoutUserInput, ImageCommentUncheckedUpdateWithoutUserInput>
  }

  export type ImageCommentUpdateManyWithWhereWithoutUserInput = {
    where: ImageCommentScalarWhereInput
    data: XOR<ImageCommentUpdateManyMutationInput, ImageCommentUncheckedUpdateManyWithoutUserInput>
  }

  export type ImageCommentScalarWhereInput = {
    AND?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
    OR?: ImageCommentScalarWhereInput[]
    NOT?: ImageCommentScalarWhereInput | ImageCommentScalarWhereInput[]
    id?: IntFilter<"ImageComment"> | number
    userId?: IntFilter<"ImageComment"> | number
    imageId?: IntFilter<"ImageComment"> | number
    content?: StringFilter<"ImageComment"> | string
    parentId?: IntNullableFilter<"ImageComment"> | number | null
    createdAt?: DateTimeFilter<"ImageComment"> | Date | string
    updatedAt?: DateTimeFilter<"ImageComment"> | Date | string
  }

  export type ImageJobUpsertWithWhereUniqueWithoutUserInput = {
    where: ImageJobWhereUniqueInput
    update: XOR<ImageJobUpdateWithoutUserInput, ImageJobUncheckedUpdateWithoutUserInput>
    create: XOR<ImageJobCreateWithoutUserInput, ImageJobUncheckedCreateWithoutUserInput>
  }

  export type ImageJobUpdateWithWhereUniqueWithoutUserInput = {
    where: ImageJobWhereUniqueInput
    data: XOR<ImageJobUpdateWithoutUserInput, ImageJobUncheckedUpdateWithoutUserInput>
  }

  export type ImageJobUpdateManyWithWhereWithoutUserInput = {
    where: ImageJobScalarWhereInput
    data: XOR<ImageJobUpdateManyMutationInput, ImageJobUncheckedUpdateManyWithoutUserInput>
  }

  export type ImageJobScalarWhereInput = {
    AND?: ImageJobScalarWhereInput | ImageJobScalarWhereInput[]
    OR?: ImageJobScalarWhereInput[]
    NOT?: ImageJobScalarWhereInput | ImageJobScalarWhereInput[]
    id?: IntFilter<"ImageJob"> | number
    userId?: IntFilter<"ImageJob"> | number
    kind?: EnumImageJobKindFilter<"ImageJob"> | $Enums.ImageJobKind
    inputs?: JsonNullableFilter<"ImageJob">
    model?: StringFilter<"ImageJob"> | string
    prompt?: StringFilter<"ImageJob"> | string
    enhancePrompt?: BoolFilter<"ImageJob"> | boolean
    enhancedPrompt?: StringNullableFilter<"ImageJob"> | string | null
    ratio?: StringFilter<"ImageJob"> | string
    categorySlugs?: JsonNullableFilter<"ImageJob">
    creditCost?: IntFilter<"ImageJob"> | number
    status?: EnumImageJobStatusFilter<"ImageJob"> | $Enums.ImageJobStatus
    attempts?: IntFilter<"ImageJob"> | number
    externalId?: StringNullableFilter<"ImageJob"> | string | null
    progress?: StringNullableFilter<"ImageJob"> | string | null
    error?: StringNullableFilter<"ImageJob"> | string | null
    notifyOnFinish?: BoolFilter<"ImageJob"> | boolean
    imageId?: IntNullableFilter<"ImageJob"> | number | null
    startedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    finishedAt?: DateTimeNullableFilter<"ImageJob"> | Date | string | null
    expiresAt?: DateTimeFilter<"ImageJob"> | Date | string
    createdAt?: DateTimeFilter<"ImageJob"> | Date | string
    updatedAt?: DateTimeFilter<"ImageJob"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>
  }

  export type NotificationUpdateManyWithWhereWithoutUserInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutUserInput>
  }

  export type NotificationScalarWhereInput = {
    AND?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    OR?: NotificationScalarWhereInput[]
    NOT?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    id?: IntFilter<"Notification"> | number
    userId?: IntFilter<"Notification"> | number
    actorId?: IntNullableFilter<"Notification"> | number | null
    type?: EnumNotificationTypeFilter<"Notification"> | $Enums.NotificationType
    message?: StringNullableFilter<"Notification"> | string | null
    isRead?: BoolFilter<"Notification"> | boolean
    imageId?: IntNullableFilter<"Notification"> | number | null
    commentId?: IntNullableFilter<"Notification"> | number | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutActorInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutActorInput, NotificationUncheckedUpdateWithoutActorInput>
    create: XOR<NotificationCreateWithoutActorInput, NotificationUncheckedCreateWithoutActorInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutActorInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutActorInput, NotificationUncheckedUpdateWithoutActorInput>
  }

  export type NotificationUpdateManyWithWhereWithoutActorInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutActorInput>
  }

  export type AttendanceCheckInUpsertWithWhereUniqueWithoutUserInput = {
    where: AttendanceCheckInWhereUniqueInput
    update: XOR<AttendanceCheckInUpdateWithoutUserInput, AttendanceCheckInUncheckedUpdateWithoutUserInput>
    create: XOR<AttendanceCheckInCreateWithoutUserInput, AttendanceCheckInUncheckedCreateWithoutUserInput>
  }

  export type AttendanceCheckInUpdateWithWhereUniqueWithoutUserInput = {
    where: AttendanceCheckInWhereUniqueInput
    data: XOR<AttendanceCheckInUpdateWithoutUserInput, AttendanceCheckInUncheckedUpdateWithoutUserInput>
  }

  export type AttendanceCheckInUpdateManyWithWhereWithoutUserInput = {
    where: AttendanceCheckInScalarWhereInput
    data: XOR<AttendanceCheckInUpdateManyMutationInput, AttendanceCheckInUncheckedUpdateManyWithoutUserInput>
  }

  export type AttendanceCheckInScalarWhereInput = {
    AND?: AttendanceCheckInScalarWhereInput | AttendanceCheckInScalarWhereInput[]
    OR?: AttendanceCheckInScalarWhereInput[]
    NOT?: AttendanceCheckInScalarWhereInput | AttendanceCheckInScalarWhereInput[]
    id?: IntFilter<"AttendanceCheckIn"> | number
    userId?: IntFilter<"AttendanceCheckIn"> | number
    dateKey?: StringFilter<"AttendanceCheckIn"> | string
    reward?: IntFilter<"AttendanceCheckIn"> | number
    createdAt?: DateTimeFilter<"AttendanceCheckIn"> | Date | string
  }

  export type UserCreateWithoutEmailVerificationTokensInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutEmailVerificationTokensInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutEmailVerificationTokensInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutEmailVerificationTokensInput, UserUncheckedCreateWithoutEmailVerificationTokensInput>
  }

  export type UserUpsertWithoutEmailVerificationTokensInput = {
    update: XOR<UserUpdateWithoutEmailVerificationTokensInput, UserUncheckedUpdateWithoutEmailVerificationTokensInput>
    create: XOR<UserCreateWithoutEmailVerificationTokensInput, UserUncheckedCreateWithoutEmailVerificationTokensInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutEmailVerificationTokensInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutEmailVerificationTokensInput, UserUncheckedUpdateWithoutEmailVerificationTokensInput>
  }

  export type UserUpdateWithoutEmailVerificationTokensInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutEmailVerificationTokensInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutRefreshTokensInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutRefreshTokensInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutRefreshTokensInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutRefreshTokensInput, UserUncheckedCreateWithoutRefreshTokensInput>
  }

  export type UserUpsertWithoutRefreshTokensInput = {
    update: XOR<UserUpdateWithoutRefreshTokensInput, UserUncheckedUpdateWithoutRefreshTokensInput>
    create: XOR<UserCreateWithoutRefreshTokensInput, UserUncheckedCreateWithoutRefreshTokensInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutRefreshTokensInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutRefreshTokensInput, UserUncheckedUpdateWithoutRefreshTokensInput>
  }

  export type UserUpdateWithoutRefreshTokensInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutRefreshTokensInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutLoginAttemptsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutLoginAttemptsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutLoginAttemptsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutLoginAttemptsInput, UserUncheckedCreateWithoutLoginAttemptsInput>
  }

  export type UserUpsertWithoutLoginAttemptsInput = {
    update: XOR<UserUpdateWithoutLoginAttemptsInput, UserUncheckedUpdateWithoutLoginAttemptsInput>
    create: XOR<UserCreateWithoutLoginAttemptsInput, UserUncheckedCreateWithoutLoginAttemptsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutLoginAttemptsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutLoginAttemptsInput, UserUncheckedUpdateWithoutLoginAttemptsInput>
  }

  export type UserUpdateWithoutLoginAttemptsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutLoginAttemptsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutGeneratedImagesInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutGeneratedImagesInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutGeneratedImagesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutGeneratedImagesInput, UserUncheckedCreateWithoutGeneratedImagesInput>
  }

  export type ImageLikeCreateWithoutImageInput = {
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutImageLikesInput
  }

  export type ImageLikeUncheckedCreateWithoutImageInput = {
    id?: number
    userId: number
    createdAt?: Date | string
  }

  export type ImageLikeCreateOrConnectWithoutImageInput = {
    where: ImageLikeWhereUniqueInput
    create: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput>
  }

  export type ImageLikeCreateManyImageInputEnvelope = {
    data: ImageLikeCreateManyImageInput | ImageLikeCreateManyImageInput[]
    skipDuplicates?: boolean
  }

  export type ImageCommentCreateWithoutImageInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageCommentsInput
    parent?: ImageCommentCreateNestedOneWithoutRepliesInput
    replies?: ImageCommentCreateNestedManyWithoutParentInput
    notifications?: NotificationCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUncheckedCreateWithoutImageInput = {
    id?: number
    userId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
    replies?: ImageCommentUncheckedCreateNestedManyWithoutParentInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentCreateOrConnectWithoutImageInput = {
    where: ImageCommentWhereUniqueInput
    create: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput>
  }

  export type ImageCommentCreateManyImageInputEnvelope = {
    data: ImageCommentCreateManyImageInput | ImageCommentCreateManyImageInput[]
    skipDuplicates?: boolean
  }

  export type CategoryCreateWithoutImagesInput = {
    name: string
    slug: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type CategoryUncheckedCreateWithoutImagesInput = {
    id?: number
    name: string
    slug: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type CategoryCreateOrConnectWithoutImagesInput = {
    where: CategoryWhereUniqueInput
    create: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput>
  }

  export type NotificationCreateWithoutImageInput = {
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutNotificationsInput
    actor?: UserCreateNestedOneWithoutTriggeredNotificationsInput
    comment?: ImageCommentCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateWithoutImageInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationCreateOrConnectWithoutImageInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput>
  }

  export type NotificationCreateManyImageInputEnvelope = {
    data: NotificationCreateManyImageInput | NotificationCreateManyImageInput[]
    skipDuplicates?: boolean
  }

  export type ImageJobCreateWithoutImageInput = {
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageJobsInput
  }

  export type ImageJobUncheckedCreateWithoutImageInput = {
    id?: number
    userId: number
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageJobCreateOrConnectWithoutImageInput = {
    where: ImageJobWhereUniqueInput
    create: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
  }

  export type UserUpsertWithoutGeneratedImagesInput = {
    update: XOR<UserUpdateWithoutGeneratedImagesInput, UserUncheckedUpdateWithoutGeneratedImagesInput>
    create: XOR<UserCreateWithoutGeneratedImagesInput, UserUncheckedCreateWithoutGeneratedImagesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutGeneratedImagesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutGeneratedImagesInput, UserUncheckedUpdateWithoutGeneratedImagesInput>
  }

  export type UserUpdateWithoutGeneratedImagesInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutGeneratedImagesInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type ImageLikeUpsertWithWhereUniqueWithoutImageInput = {
    where: ImageLikeWhereUniqueInput
    update: XOR<ImageLikeUpdateWithoutImageInput, ImageLikeUncheckedUpdateWithoutImageInput>
    create: XOR<ImageLikeCreateWithoutImageInput, ImageLikeUncheckedCreateWithoutImageInput>
  }

  export type ImageLikeUpdateWithWhereUniqueWithoutImageInput = {
    where: ImageLikeWhereUniqueInput
    data: XOR<ImageLikeUpdateWithoutImageInput, ImageLikeUncheckedUpdateWithoutImageInput>
  }

  export type ImageLikeUpdateManyWithWhereWithoutImageInput = {
    where: ImageLikeScalarWhereInput
    data: XOR<ImageLikeUpdateManyMutationInput, ImageLikeUncheckedUpdateManyWithoutImageInput>
  }

  export type ImageCommentUpsertWithWhereUniqueWithoutImageInput = {
    where: ImageCommentWhereUniqueInput
    update: XOR<ImageCommentUpdateWithoutImageInput, ImageCommentUncheckedUpdateWithoutImageInput>
    create: XOR<ImageCommentCreateWithoutImageInput, ImageCommentUncheckedCreateWithoutImageInput>
  }

  export type ImageCommentUpdateWithWhereUniqueWithoutImageInput = {
    where: ImageCommentWhereUniqueInput
    data: XOR<ImageCommentUpdateWithoutImageInput, ImageCommentUncheckedUpdateWithoutImageInput>
  }

  export type ImageCommentUpdateManyWithWhereWithoutImageInput = {
    where: ImageCommentScalarWhereInput
    data: XOR<ImageCommentUpdateManyMutationInput, ImageCommentUncheckedUpdateManyWithoutImageInput>
  }

  export type CategoryUpsertWithWhereUniqueWithoutImagesInput = {
    where: CategoryWhereUniqueInput
    update: XOR<CategoryUpdateWithoutImagesInput, CategoryUncheckedUpdateWithoutImagesInput>
    create: XOR<CategoryCreateWithoutImagesInput, CategoryUncheckedCreateWithoutImagesInput>
  }

  export type CategoryUpdateWithWhereUniqueWithoutImagesInput = {
    where: CategoryWhereUniqueInput
    data: XOR<CategoryUpdateWithoutImagesInput, CategoryUncheckedUpdateWithoutImagesInput>
  }

  export type CategoryUpdateManyWithWhereWithoutImagesInput = {
    where: CategoryScalarWhereInput
    data: XOR<CategoryUpdateManyMutationInput, CategoryUncheckedUpdateManyWithoutImagesInput>
  }

  export type CategoryScalarWhereInput = {
    AND?: CategoryScalarWhereInput | CategoryScalarWhereInput[]
    OR?: CategoryScalarWhereInput[]
    NOT?: CategoryScalarWhereInput | CategoryScalarWhereInput[]
    id?: IntFilter<"Category"> | number
    name?: StringFilter<"Category"> | string
    slug?: StringFilter<"Category"> | string
    createdAt?: DateTimeFilter<"Category"> | Date | string
    updatedAt?: DateTimeFilter<"Category"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutImageInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutImageInput, NotificationUncheckedUpdateWithoutImageInput>
    create: XOR<NotificationCreateWithoutImageInput, NotificationUncheckedCreateWithoutImageInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutImageInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutImageInput, NotificationUncheckedUpdateWithoutImageInput>
  }

  export type NotificationUpdateManyWithWhereWithoutImageInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutImageInput>
  }

  export type ImageJobUpsertWithoutImageInput = {
    update: XOR<ImageJobUpdateWithoutImageInput, ImageJobUncheckedUpdateWithoutImageInput>
    create: XOR<ImageJobCreateWithoutImageInput, ImageJobUncheckedCreateWithoutImageInput>
    where?: ImageJobWhereInput
  }

  export type ImageJobUpdateToOneWithWhereWithoutImageInput = {
    where?: ImageJobWhereInput
    data: XOR<ImageJobUpdateWithoutImageInput, ImageJobUncheckedUpdateWithoutImageInput>
  }

  export type ImageJobUpdateWithoutImageInput = {
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageJobsNestedInput
  }

  export type ImageJobUncheckedUpdateWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserCreateWithoutImageJobsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutImageJobsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutImageJobsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutImageJobsInput, UserUncheckedCreateWithoutImageJobsInput>
  }

  export type GeneratedImageCreateWithoutImageJobInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutImageJobInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutImageJobInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutImageJobInput, GeneratedImageUncheckedCreateWithoutImageJobInput>
  }

  export type UserUpsertWithoutImageJobsInput = {
    update: XOR<UserUpdateWithoutImageJobsInput, UserUncheckedUpdateWithoutImageJobsInput>
    create: XOR<UserCreateWithoutImageJobsInput, UserUncheckedCreateWithoutImageJobsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutImageJobsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutImageJobsInput, UserUncheckedUpdateWithoutImageJobsInput>
  }

  export type UserUpdateWithoutImageJobsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutImageJobsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type GeneratedImageUpsertWithoutImageJobInput = {
    update: XOR<GeneratedImageUpdateWithoutImageJobInput, GeneratedImageUncheckedUpdateWithoutImageJobInput>
    create: XOR<GeneratedImageCreateWithoutImageJobInput, GeneratedImageUncheckedCreateWithoutImageJobInput>
    where?: GeneratedImageWhereInput
  }

  export type GeneratedImageUpdateToOneWithWhereWithoutImageJobInput = {
    where?: GeneratedImageWhereInput
    data: XOR<GeneratedImageUpdateWithoutImageJobInput, GeneratedImageUncheckedUpdateWithoutImageJobInput>
  }

  export type GeneratedImageUpdateWithoutImageJobInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutImageJobInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
  }

  export type UserCreateWithoutImageLikesInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutImageLikesInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutImageLikesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutImageLikesInput, UserUncheckedCreateWithoutImageLikesInput>
  }

  export type GeneratedImageCreateWithoutLikesInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutLikesInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutLikesInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutLikesInput, GeneratedImageUncheckedCreateWithoutLikesInput>
  }

  export type UserUpsertWithoutImageLikesInput = {
    update: XOR<UserUpdateWithoutImageLikesInput, UserUncheckedUpdateWithoutImageLikesInput>
    create: XOR<UserCreateWithoutImageLikesInput, UserUncheckedCreateWithoutImageLikesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutImageLikesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutImageLikesInput, UserUncheckedUpdateWithoutImageLikesInput>
  }

  export type UserUpdateWithoutImageLikesInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutImageLikesInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type GeneratedImageUpsertWithoutLikesInput = {
    update: XOR<GeneratedImageUpdateWithoutLikesInput, GeneratedImageUncheckedUpdateWithoutLikesInput>
    create: XOR<GeneratedImageCreateWithoutLikesInput, GeneratedImageUncheckedCreateWithoutLikesInput>
    where?: GeneratedImageWhereInput
  }

  export type GeneratedImageUpdateToOneWithWhereWithoutLikesInput = {
    where?: GeneratedImageWhereInput
    data: XOR<GeneratedImageUpdateWithoutLikesInput, GeneratedImageUncheckedUpdateWithoutLikesInput>
  }

  export type GeneratedImageUpdateWithoutLikesInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutLikesInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type UserCreateWithoutImageCommentsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutImageCommentsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutImageCommentsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutImageCommentsInput, UserUncheckedCreateWithoutImageCommentsInput>
  }

  export type GeneratedImageCreateWithoutCommentsInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutCommentsInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutCommentsInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutCommentsInput, GeneratedImageUncheckedCreateWithoutCommentsInput>
  }

  export type ImageCommentCreateWithoutRepliesInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageCommentsInput
    image: GeneratedImageCreateNestedOneWithoutCommentsInput
    parent?: ImageCommentCreateNestedOneWithoutRepliesInput
    notifications?: NotificationCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUncheckedCreateWithoutRepliesInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
    notifications?: NotificationUncheckedCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentCreateOrConnectWithoutRepliesInput = {
    where: ImageCommentWhereUniqueInput
    create: XOR<ImageCommentCreateWithoutRepliesInput, ImageCommentUncheckedCreateWithoutRepliesInput>
  }

  export type ImageCommentCreateWithoutParentInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageCommentsInput
    image: GeneratedImageCreateNestedOneWithoutCommentsInput
    replies?: ImageCommentCreateNestedManyWithoutParentInput
    notifications?: NotificationCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentUncheckedCreateWithoutParentInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    replies?: ImageCommentUncheckedCreateNestedManyWithoutParentInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutCommentInput
  }

  export type ImageCommentCreateOrConnectWithoutParentInput = {
    where: ImageCommentWhereUniqueInput
    create: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput>
  }

  export type ImageCommentCreateManyParentInputEnvelope = {
    data: ImageCommentCreateManyParentInput | ImageCommentCreateManyParentInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutCommentInput = {
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutNotificationsInput
    actor?: UserCreateNestedOneWithoutTriggeredNotificationsInput
    image?: GeneratedImageCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateWithoutCommentInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    createdAt?: Date | string
  }

  export type NotificationCreateOrConnectWithoutCommentInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput>
  }

  export type NotificationCreateManyCommentInputEnvelope = {
    data: NotificationCreateManyCommentInput | NotificationCreateManyCommentInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithoutImageCommentsInput = {
    update: XOR<UserUpdateWithoutImageCommentsInput, UserUncheckedUpdateWithoutImageCommentsInput>
    create: XOR<UserCreateWithoutImageCommentsInput, UserUncheckedCreateWithoutImageCommentsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutImageCommentsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutImageCommentsInput, UserUncheckedUpdateWithoutImageCommentsInput>
  }

  export type UserUpdateWithoutImageCommentsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutImageCommentsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type GeneratedImageUpsertWithoutCommentsInput = {
    update: XOR<GeneratedImageUpdateWithoutCommentsInput, GeneratedImageUncheckedUpdateWithoutCommentsInput>
    create: XOR<GeneratedImageCreateWithoutCommentsInput, GeneratedImageUncheckedCreateWithoutCommentsInput>
    where?: GeneratedImageWhereInput
  }

  export type GeneratedImageUpdateToOneWithWhereWithoutCommentsInput = {
    where?: GeneratedImageWhereInput
    data: XOR<GeneratedImageUpdateWithoutCommentsInput, GeneratedImageUncheckedUpdateWithoutCommentsInput>
  }

  export type GeneratedImageUpdateWithoutCommentsInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutCommentsInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type ImageCommentUpsertWithoutRepliesInput = {
    update: XOR<ImageCommentUpdateWithoutRepliesInput, ImageCommentUncheckedUpdateWithoutRepliesInput>
    create: XOR<ImageCommentCreateWithoutRepliesInput, ImageCommentUncheckedCreateWithoutRepliesInput>
    where?: ImageCommentWhereInput
  }

  export type ImageCommentUpdateToOneWithWhereWithoutRepliesInput = {
    where?: ImageCommentWhereInput
    data: XOR<ImageCommentUpdateWithoutRepliesInput, ImageCommentUncheckedUpdateWithoutRepliesInput>
  }

  export type ImageCommentUpdateWithoutRepliesInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageCommentsNestedInput
    image?: GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput
    parent?: ImageCommentUpdateOneWithoutRepliesNestedInput
    notifications?: NotificationUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateWithoutRepliesInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    notifications?: NotificationUncheckedUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUpsertWithWhereUniqueWithoutParentInput = {
    where: ImageCommentWhereUniqueInput
    update: XOR<ImageCommentUpdateWithoutParentInput, ImageCommentUncheckedUpdateWithoutParentInput>
    create: XOR<ImageCommentCreateWithoutParentInput, ImageCommentUncheckedCreateWithoutParentInput>
  }

  export type ImageCommentUpdateWithWhereUniqueWithoutParentInput = {
    where: ImageCommentWhereUniqueInput
    data: XOR<ImageCommentUpdateWithoutParentInput, ImageCommentUncheckedUpdateWithoutParentInput>
  }

  export type ImageCommentUpdateManyWithWhereWithoutParentInput = {
    where: ImageCommentScalarWhereInput
    data: XOR<ImageCommentUpdateManyMutationInput, ImageCommentUncheckedUpdateManyWithoutParentInput>
  }

  export type NotificationUpsertWithWhereUniqueWithoutCommentInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutCommentInput, NotificationUncheckedUpdateWithoutCommentInput>
    create: XOR<NotificationCreateWithoutCommentInput, NotificationUncheckedCreateWithoutCommentInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutCommentInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutCommentInput, NotificationUncheckedUpdateWithoutCommentInput>
  }

  export type NotificationUpdateManyWithWhereWithoutCommentInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutCommentInput>
  }

  export type GeneratedImageCreateWithoutCategoriesInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    notifications?: NotificationCreateNestedManyWithoutImageInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutCategoriesInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutImageInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutCategoriesInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput>
  }

  export type GeneratedImageUpsertWithWhereUniqueWithoutCategoriesInput = {
    where: GeneratedImageWhereUniqueInput
    update: XOR<GeneratedImageUpdateWithoutCategoriesInput, GeneratedImageUncheckedUpdateWithoutCategoriesInput>
    create: XOR<GeneratedImageCreateWithoutCategoriesInput, GeneratedImageUncheckedCreateWithoutCategoriesInput>
  }

  export type GeneratedImageUpdateWithWhereUniqueWithoutCategoriesInput = {
    where: GeneratedImageWhereUniqueInput
    data: XOR<GeneratedImageUpdateWithoutCategoriesInput, GeneratedImageUncheckedUpdateWithoutCategoriesInput>
  }

  export type GeneratedImageUpdateManyWithWhereWithoutCategoriesInput = {
    where: GeneratedImageScalarWhereInput
    data: XOR<GeneratedImageUpdateManyMutationInput, GeneratedImageUncheckedUpdateManyWithoutCategoriesInput>
  }

  export type UserCreateWithoutNotificationsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutNotificationsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutNotificationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
  }

  export type UserCreateWithoutTriggeredNotificationsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    attendanceCheckIns?: AttendanceCheckInCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutTriggeredNotificationsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    attendanceCheckIns?: AttendanceCheckInUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutTriggeredNotificationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutTriggeredNotificationsInput, UserUncheckedCreateWithoutTriggeredNotificationsInput>
  }

  export type GeneratedImageCreateWithoutNotificationsInput = {
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutGeneratedImagesInput
    likes?: ImageLikeCreateNestedManyWithoutImageInput
    comments?: ImageCommentCreateNestedManyWithoutImageInput
    categories?: CategoryCreateNestedManyWithoutImagesInput
    imageJob?: ImageJobCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageUncheckedCreateWithoutNotificationsInput = {
    id?: number
    userId: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    likes?: ImageLikeUncheckedCreateNestedManyWithoutImageInput
    comments?: ImageCommentUncheckedCreateNestedManyWithoutImageInput
    categories?: CategoryUncheckedCreateNestedManyWithoutImagesInput
    imageJob?: ImageJobUncheckedCreateNestedOneWithoutImageInput
  }

  export type GeneratedImageCreateOrConnectWithoutNotificationsInput = {
    where: GeneratedImageWhereUniqueInput
    create: XOR<GeneratedImageCreateWithoutNotificationsInput, GeneratedImageUncheckedCreateWithoutNotificationsInput>
  }

  export type ImageCommentCreateWithoutNotificationsInput = {
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutImageCommentsInput
    image: GeneratedImageCreateNestedOneWithoutCommentsInput
    parent?: ImageCommentCreateNestedOneWithoutRepliesInput
    replies?: ImageCommentCreateNestedManyWithoutParentInput
  }

  export type ImageCommentUncheckedCreateWithoutNotificationsInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
    replies?: ImageCommentUncheckedCreateNestedManyWithoutParentInput
  }

  export type ImageCommentCreateOrConnectWithoutNotificationsInput = {
    where: ImageCommentWhereUniqueInput
    create: XOR<ImageCommentCreateWithoutNotificationsInput, ImageCommentUncheckedCreateWithoutNotificationsInput>
  }

  export type UserUpsertWithoutNotificationsInput = {
    update: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserUpdateWithoutNotificationsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutNotificationsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserUpsertWithoutTriggeredNotificationsInput = {
    update: XOR<UserUpdateWithoutTriggeredNotificationsInput, UserUncheckedUpdateWithoutTriggeredNotificationsInput>
    create: XOR<UserCreateWithoutTriggeredNotificationsInput, UserUncheckedCreateWithoutTriggeredNotificationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutTriggeredNotificationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutTriggeredNotificationsInput, UserUncheckedUpdateWithoutTriggeredNotificationsInput>
  }

  export type UserUpdateWithoutTriggeredNotificationsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    attendanceCheckIns?: AttendanceCheckInUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutTriggeredNotificationsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    attendanceCheckIns?: AttendanceCheckInUncheckedUpdateManyWithoutUserNestedInput
  }

  export type GeneratedImageUpsertWithoutNotificationsInput = {
    update: XOR<GeneratedImageUpdateWithoutNotificationsInput, GeneratedImageUncheckedUpdateWithoutNotificationsInput>
    create: XOR<GeneratedImageCreateWithoutNotificationsInput, GeneratedImageUncheckedCreateWithoutNotificationsInput>
    where?: GeneratedImageWhereInput
  }

  export type GeneratedImageUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: GeneratedImageWhereInput
    data: XOR<GeneratedImageUpdateWithoutNotificationsInput, GeneratedImageUncheckedUpdateWithoutNotificationsInput>
  }

  export type GeneratedImageUpdateWithoutNotificationsInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutNotificationsInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type ImageCommentUpsertWithoutNotificationsInput = {
    update: XOR<ImageCommentUpdateWithoutNotificationsInput, ImageCommentUncheckedUpdateWithoutNotificationsInput>
    create: XOR<ImageCommentCreateWithoutNotificationsInput, ImageCommentUncheckedCreateWithoutNotificationsInput>
    where?: ImageCommentWhereInput
  }

  export type ImageCommentUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: ImageCommentWhereInput
    data: XOR<ImageCommentUpdateWithoutNotificationsInput, ImageCommentUncheckedUpdateWithoutNotificationsInput>
  }

  export type ImageCommentUpdateWithoutNotificationsInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageCommentsNestedInput
    image?: GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput
    parent?: ImageCommentUpdateOneWithoutRepliesNestedInput
    replies?: ImageCommentUpdateManyWithoutParentNestedInput
  }

  export type ImageCommentUncheckedUpdateWithoutNotificationsInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    replies?: ImageCommentUncheckedUpdateManyWithoutParentNestedInput
  }

  export type UserCreateWithoutAttendanceCheckInsInput = {
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationCreateNestedManyWithoutActorInput
  }

  export type UserUncheckedCreateWithoutAttendanceCheckInsInput = {
    id?: number
    email: string
    password?: string | null
    nickname: string
    credits?: number
    role?: $Enums.UserRole
    provider?: $Enums.AuthProvider
    emailVerified?: boolean
    emailVerifiedAt?: Date | string | null
    kakaoId?: string | null
    fcmToken?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    profileImageUrl?: string | null
    deletedAt?: Date | string | null
    loginAttempts?: LoginAttemptUncheckedCreateNestedManyWithoutUserInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedCreateNestedManyWithoutUserInput
    refreshTokens?: RefreshTokenUncheckedCreateNestedManyWithoutUserInput
    generatedImages?: GeneratedImageUncheckedCreateNestedManyWithoutUserInput
    imageLikes?: ImageLikeUncheckedCreateNestedManyWithoutUserInput
    imageComments?: ImageCommentUncheckedCreateNestedManyWithoutUserInput
    imageJobs?: ImageJobUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    triggeredNotifications?: NotificationUncheckedCreateNestedManyWithoutActorInput
  }

  export type UserCreateOrConnectWithoutAttendanceCheckInsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutAttendanceCheckInsInput, UserUncheckedCreateWithoutAttendanceCheckInsInput>
  }

  export type UserUpsertWithoutAttendanceCheckInsInput = {
    update: XOR<UserUpdateWithoutAttendanceCheckInsInput, UserUncheckedUpdateWithoutAttendanceCheckInsInput>
    create: XOR<UserCreateWithoutAttendanceCheckInsInput, UserUncheckedCreateWithoutAttendanceCheckInsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutAttendanceCheckInsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutAttendanceCheckInsInput, UserUncheckedUpdateWithoutAttendanceCheckInsInput>
  }

  export type UserUpdateWithoutAttendanceCheckInsInput = {
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUpdateManyWithoutActorNestedInput
  }

  export type UserUncheckedUpdateWithoutAttendanceCheckInsInput = {
    id?: IntFieldUpdateOperationsInput | number
    email?: StringFieldUpdateOperationsInput | string
    password?: NullableStringFieldUpdateOperationsInput | string | null
    nickname?: StringFieldUpdateOperationsInput | string
    credits?: IntFieldUpdateOperationsInput | number
    role?: EnumUserRoleFieldUpdateOperationsInput | $Enums.UserRole
    provider?: EnumAuthProviderFieldUpdateOperationsInput | $Enums.AuthProvider
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    emailVerifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    kakaoId?: NullableStringFieldUpdateOperationsInput | string | null
    fcmToken?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    profileImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    deletedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    loginAttempts?: LoginAttemptUncheckedUpdateManyWithoutUserNestedInput
    emailVerificationTokens?: EmailVerificationTokenUncheckedUpdateManyWithoutUserNestedInput
    refreshTokens?: RefreshTokenUncheckedUpdateManyWithoutUserNestedInput
    generatedImages?: GeneratedImageUncheckedUpdateManyWithoutUserNestedInput
    imageLikes?: ImageLikeUncheckedUpdateManyWithoutUserNestedInput
    imageComments?: ImageCommentUncheckedUpdateManyWithoutUserNestedInput
    imageJobs?: ImageJobUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    triggeredNotifications?: NotificationUncheckedUpdateManyWithoutActorNestedInput
  }

  export type LoginAttemptCreateManyUserInput = {
    id?: number
    failedAt?: Date | string
    trusted?: boolean
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type EmailVerificationTokenCreateManyUserInput = {
    id?: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type RefreshTokenCreateManyUserInput = {
    id?: number
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type GeneratedImageCreateManyUserInput = {
    id?: number
    prompt: string
    translatedPrompt?: string | null
    enhancedPrompt?: string | null
    imageUrl: string
    model: string
    size?: string
    ratio?: string
    editData?: string | null
    editedImageUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageLikeCreateManyUserInput = {
    id?: number
    imageId: number
    createdAt?: Date | string
  }

  export type ImageCommentCreateManyUserInput = {
    id?: number
    imageId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageJobCreateManyUserInput = {
    id?: number
    kind?: $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model: string
    prompt: string
    enhancePrompt?: boolean
    enhancedPrompt?: string | null
    ratio: string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost: number
    status?: $Enums.ImageJobStatus
    attempts?: number
    externalId?: string | null
    progress?: string | null
    error?: string | null
    notifyOnFinish?: boolean
    imageId?: number | null
    startedAt?: Date | string | null
    finishedAt?: Date | string | null
    expiresAt: Date | string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type NotificationCreateManyUserInput = {
    id?: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type NotificationCreateManyActorInput = {
    id?: number
    userId: number
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    commentId?: number | null
    createdAt?: Date | string
  }

  export type AttendanceCheckInCreateManyUserInput = {
    id?: number
    dateKey: string
    reward: number
    createdAt?: Date | string
  }

  export type LoginAttemptUpdateWithoutUserInput = {
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LoginAttemptUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LoginAttemptUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    failedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    trusted?: BoolFieldUpdateOperationsInput | boolean
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailVerificationTokenUpdateWithoutUserInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailVerificationTokenUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailVerificationTokenUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenUpdateWithoutUserInput = {
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RefreshTokenUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GeneratedImageUpdateWithoutUserInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    categories?: CategoryUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    categories?: CategoryUncheckedUpdateManyWithoutImagesNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeUpdateWithoutUserInput = {
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: GeneratedImageUpdateOneRequiredWithoutLikesNestedInput
  }

  export type ImageLikeUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCommentUpdateWithoutUserInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput
    parent?: ImageCommentUpdateOneWithoutRepliesNestedInput
    replies?: ImageCommentUpdateManyWithoutParentNestedInput
    notifications?: NotificationUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    replies?: ImageCommentUncheckedUpdateManyWithoutParentNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageJobUpdateWithoutUserInput = {
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: GeneratedImageUpdateOneWithoutImageJobNestedInput
  }

  export type ImageJobUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageJobUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    kind?: EnumImageJobKindFieldUpdateOperationsInput | $Enums.ImageJobKind
    inputs?: NullableJsonNullValueInput | InputJsonValue
    model?: StringFieldUpdateOperationsInput | string
    prompt?: StringFieldUpdateOperationsInput | string
    enhancePrompt?: BoolFieldUpdateOperationsInput | boolean
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    ratio?: StringFieldUpdateOperationsInput | string
    categorySlugs?: NullableJsonNullValueInput | InputJsonValue
    creditCost?: IntFieldUpdateOperationsInput | number
    status?: EnumImageJobStatusFieldUpdateOperationsInput | $Enums.ImageJobStatus
    attempts?: IntFieldUpdateOperationsInput | number
    externalId?: NullableStringFieldUpdateOperationsInput | string | null
    progress?: NullableStringFieldUpdateOperationsInput | string | null
    error?: NullableStringFieldUpdateOperationsInput | string | null
    notifyOnFinish?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutUserInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    actor?: UserUpdateOneWithoutTriggeredNotificationsNestedInput
    image?: GeneratedImageUpdateOneWithoutNotificationsNestedInput
    comment?: ImageCommentUpdateOneWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutActorInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput
    image?: GeneratedImageUpdateOneWithoutNotificationsNestedInput
    comment?: ImageCommentUpdateOneWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutActorInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutActorInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInUpdateWithoutUserInput = {
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCheckInUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    dateKey?: StringFieldUpdateOperationsInput | string
    reward?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeCreateManyImageInput = {
    id?: number
    userId: number
    createdAt?: Date | string
  }

  export type ImageCommentCreateManyImageInput = {
    id?: number
    userId: number
    content: string
    parentId?: number | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type NotificationCreateManyImageInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    commentId?: number | null
    createdAt?: Date | string
  }

  export type ImageLikeUpdateWithoutImageInput = {
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageLikesNestedInput
  }

  export type ImageLikeUncheckedUpdateWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageLikeUncheckedUpdateManyWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCommentUpdateWithoutImageInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageCommentsNestedInput
    parent?: ImageCommentUpdateOneWithoutRepliesNestedInput
    replies?: ImageCommentUpdateManyWithoutParentNestedInput
    notifications?: NotificationUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    replies?: ImageCommentUncheckedUpdateManyWithoutParentNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateManyWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    parentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CategoryUpdateWithoutImagesInput = {
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CategoryUncheckedUpdateWithoutImagesInput = {
    id?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CategoryUncheckedUpdateManyWithoutImagesInput = {
    id?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutImageInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput
    actor?: UserUpdateOneWithoutTriggeredNotificationsNestedInput
    comment?: ImageCommentUpdateOneWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutImageInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    commentId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCommentCreateManyParentInput = {
    id?: number
    userId: number
    imageId: number
    content: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type NotificationCreateManyCommentInput = {
    id?: number
    userId: number
    actorId?: number | null
    type: $Enums.NotificationType
    message?: string | null
    isRead?: boolean
    imageId?: number | null
    createdAt?: Date | string
  }

  export type ImageCommentUpdateWithoutParentInput = {
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutImageCommentsNestedInput
    image?: GeneratedImageUpdateOneRequiredWithoutCommentsNestedInput
    replies?: ImageCommentUpdateManyWithoutParentNestedInput
    notifications?: NotificationUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateWithoutParentInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    replies?: ImageCommentUncheckedUpdateManyWithoutParentNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutCommentNestedInput
  }

  export type ImageCommentUncheckedUpdateManyWithoutParentInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    imageId?: IntFieldUpdateOperationsInput | number
    content?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutCommentInput = {
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput
    actor?: UserUpdateOneWithoutTriggeredNotificationsNestedInput
    image?: GeneratedImageUpdateOneWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutCommentInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutCommentInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    actorId?: NullableIntFieldUpdateOperationsInput | number | null
    type?: EnumNotificationTypeFieldUpdateOperationsInput | $Enums.NotificationType
    message?: NullableStringFieldUpdateOperationsInput | string | null
    isRead?: BoolFieldUpdateOperationsInput | boolean
    imageId?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GeneratedImageUpdateWithoutCategoriesInput = {
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutGeneratedImagesNestedInput
    likes?: ImageLikeUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUpdateManyWithoutImageNestedInput
    notifications?: NotificationUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateWithoutCategoriesInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    likes?: ImageLikeUncheckedUpdateManyWithoutImageNestedInput
    comments?: ImageCommentUncheckedUpdateManyWithoutImageNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutImageNestedInput
    imageJob?: ImageJobUncheckedUpdateOneWithoutImageNestedInput
  }

  export type GeneratedImageUncheckedUpdateManyWithoutCategoriesInput = {
    id?: IntFieldUpdateOperationsInput | number
    userId?: IntFieldUpdateOperationsInput | number
    prompt?: StringFieldUpdateOperationsInput | string
    translatedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    enhancedPrompt?: NullableStringFieldUpdateOperationsInput | string | null
    imageUrl?: StringFieldUpdateOperationsInput | string
    model?: StringFieldUpdateOperationsInput | string
    size?: StringFieldUpdateOperationsInput | string
    ratio?: StringFieldUpdateOperationsInput | string
    editData?: NullableStringFieldUpdateOperationsInput | string | null
    editedImageUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}