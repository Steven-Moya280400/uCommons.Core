# uCommons.Core

uCommons.Core is the common base for Umbraco extensions. It has what most extensions with their own data end up writing again:

- Rules stored in the database, with validation, order and protection against simultaneous edits.
- A history of who changed what.
- A management API that only the users of your section can call.
- The forms and API calls of the backoffice.

It adds nothing to the backoffice by itself.

## Install

```bash
dotnet add package uCommons.Core
```

The major version matches the Umbraco major version:

| Umbraco | uCommons.Core | .NET |
| --- | --- | --- |
| 14 | 14.x | 8 |
| 15 | 15.x | 9 |
| 16 | 16.x | 9 |
| 17 | 17.x | 10 |
| 18 | 18.x | 10 |
| 19 | 19.x | 11 |

## Describe your extension

Each extension has its own lock and its own history table, so two extensions never share data.

```csharp
public sealed class ShopExtension : ExtensionDefinition
{
    public override int LockId => -829700;

    public override string AuditTableName => "uShopAudit";

    public override IReadOnlyCollection<string> AuditNameFields => ["Title"];

    public override void OnChanged() { }
}
```

- `LockId` must be different in every extension and must not be one of the ids that Umbraco uses.
- `AuditNameFields` are the properties that give a name to an entry of the history.
- `OnChanged` runs after every saved change. Use it to refresh your cache on all servers.

## Create the tables

```csharp
public class ShopTablesMigration : ExtensionMigrationBase
{
    public ShopTablesMigration(IMigrationContext context) : base(context) { }

    protected override async Task MigrateAsync()
    {
        CreateTable<DiscountRule>(DiscountRule.TABLENAME);
        CreateAuditTable("uShopAudit");
        await AddLockAsync(-829700, "uShop");
        await GrantSectionToAdministratorsAsync("uShop.Section");
    }
}
```

Call it from your own `PackageMigrationPlan`. Every step can run again without changing what is already there.

## Add rules

The model inherits `UpdatedEntity` and implements `IVersionedEntity`. Implement `ISortedEntity` too if the order matters: a rule saved with `SortOrder` 0 goes last.

```csharp
public sealed class DiscountRuleDefinition(ShopExtension extension) : IRuleDefinition<DiscountRule>
{
    public ExtensionDefinition Extension => extension;

    public string ModuleAlias => "Discounts";

    public string TableName => DiscountRule.TABLENAME;

    public IEnumerable<DiscountRule> Sort(IEnumerable<DiscountRule> rules) => rules.OrderBy(x => x.SortOrder);

    public void Normalize(DiscountRule rule) => rule.Title = rule.Title.Trim();

    public RuleError? Validate(DiscountRule rule)
        => rule.Title.Length == 0 ? new RuleError("InvalidTitle", "The title is required.", "title") : null;
}
```

Register both classes in your composer. `IRuleService<DiscountRule>` is then ready to use.

```csharp
builder.Services.AddSingleton<ShopExtension>();
builder.Services.AddSingleton<IRuleDefinition<DiscountRule>, DiscountRuleDefinition>();
```

## Publish the API

```csharp
[ExtensionSection("uShop.Section")]
[BackOfficeRoute("ushop/api/v1/discounts")]
public class DiscountsController(IRuleService<DiscountRule> service, IBackOfficeSecurityAccessor securityAccessor)
    : RulesControllerBase<DiscountRule, DiscountApiModel>(service, securityAccessor)
{
    protected override DiscountApiModel ToApiModel(DiscountRule rule) => new() { Title = rule.Title };

    protected override DiscountRule ToRule(DiscountApiModel model) => new() { Title = model.Title };
}
```

`ExtensionSection` says which section gives access. A controller without it answers 403 to everybody.

Inherit `AuditControllerBase` in the same way to publish the history, and `ExtensionControllerBase` for anything else.

## Build the forms

The package serves a JavaScript module that Umbraco loads as `@ucommons/core`:

```ts
import { createApi, fieldStyles, renderFields } from '@ucommons/core';

const send = createApi('ushop/api/v1');

const rules = await send<DiscountRule[]>(this, 'GET', 'discounts');

renderFields(this, {
  terms: 'uShop',
  section: 'uShopDiscounts',
  fields: [{ name: 'title', type: 'text', help: true }],
  values: this._rule,
  error: this._error,
  onChange: (change) => (this._rule = { ...this._rule, ...change }),
});
```

Labels come from your localization: `uShopDiscounts_title`, `uShopDiscounts_titleHelp` and, for errors, `uShop_errorInvalidTitle`.

Mark the module as external in your bundler, next to `@umbraco`. Its TypeScript types are in the `types` folder of the NuGet package: copy them to your project and point `paths` in `tsconfig.json` to `index.d.ts`.

## Build this repository

You need the .NET SDK and Node.js.

```bash
cd uCommons.Core
dotnet build uCommons.Core.slnx
dotnet test uCommons.Core.slnx
```

The integration tests start a real Umbraco site with a SQLite database and a sample extension, which is also a complete example.

## License

MIT
