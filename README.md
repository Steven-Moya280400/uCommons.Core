![uCommons.Core logo](https://raw.githubusercontent.com/Steven-Moya280400/uCommons.Core/v17/main/assets/icon.png)

# uCommons.Core

uCommons.Core is the common base for Umbraco extensions. It has what most extensions with their own data end up writing again:

- Rules stored in the database, with validation, order and protection against simultaneous edits.
- A history of who changed what.
- General settings, stored only where they differ from your defaults.
- A management API that only the users of your section can call.
- The section, lists, forms, settings and history pages, in every language of the Umbraco backoffice.
- Background tasks with progress that can be cancelled and that notice when a restart cut them short.
- A notice to every server when something changes, to refresh your cache.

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
    public override string Alias => "uShop";

    public override int LockId => -829700;

    public override string AuditTableName => "uShopAudit";

    public override IReadOnlyCollection<string> AuditNameFields => ["Title"];

    public override void OnChanged() { }
}
```

- `LockId` must be different in every extension and must not be one of the ids that Umbraco uses.
- `AuditNameFields` are the properties that give a name to an entry of the history.
- `OnChanged` runs on every server after a saved change. Use it to clear your cache.

## Create the tables

```csharp
public class ShopTablesMigration : ExtensionMigrationBase
{
    public ShopTablesMigration(IMigrationContext context) : base(context) { }

    protected override async Task MigrateAsync()
    {
        CreateTable<DiscountRule>(DiscountRule.TABLENAME);
        CreateSettingsTable("uShopSettings");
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
builder.AddExtension<ShopExtension>()
    .AddRules<DiscountRule, DiscountRuleDefinition>()
    .AddSettings<ShopSettings, ShopSettingsDefinition>();
```

## Add settings

Settings are a class of your own. Implement `ISettingsDefinition<ShopSettings>` in the same way as the rules. `GetDefaults` returns the values that apply until somebody changes them, for example those of `appsettings.json`.

`ISettingsService<ShopSettings>` reads and saves them. A property that nobody changed keeps following the defaults.

## Add background tasks

Use them for work that takes longer than a request, such as going through every media item.

```csharp
public sealed class ImportTask(ShopExtension extension, ShopImporter importer) : IBackgroundTask
{
    public ExtensionDefinition Extension => extension;

    public string Alias => "import";

    public RuleError? Validate(BackgroundTaskInput input)
        => input.Get<ImportInput>().Files.Count == 0 ? new RuleError("NoFiles", "Choose a file.", "files") : null;

    public async Task RunAsync(BackgroundTaskContext context, CancellationToken cancellationToken)
    {
        var files = context.Input.Get<ImportInput>().Files;

        for (var i = 0; i < files.Count; i++)
        {
            context.Report(i, files.Count);
            await importer.ImportAsync(files[i], cancellationToken);
        }

        context.Report(files.Count, files.Count);
    }
}
```

1. Override `TasksTableName` in your extension, for example with `uShopTask`.
2. Call `CreateTasksTable("uShopTask")` in a step of your migration plan.
3. Register the task with `.AddBackgroundTask<ImportTask>()`. It is a singleton.

`IBackgroundTaskService` starts and cancels the tasks and says how they are going. The state is in the database, so every server gives the same answer.

- A task runs once at a time, whichever server it started on. Starting it again meanwhile gives the error `AlreadyRunning`.
- Progress is saved every 2 seconds. A cancellation asked for on another server arrives with the same delay.
- Pass `cancellationToken` to everything you call: it is what stops the task when somebody cancels it or the site shuts down.
- A run ends as `Completed`, `Failed`, `Cancelled` or `Interrupted`. The reason of a failure is in the Umbraco log.
- `Interrupted` means that the site stopped before the task ended. If it stopped without warning, it takes up to a minute to show. The task does not start again by itself, so write it in a way that can be repeated.
- Do not start a task inside an open scope of your own, and keep the scopes of the task short.
- The last 20 runs of each task are kept.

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

Inherit `SettingsControllerBase` and `AuditControllerBase` in the same way to publish the settings and the history, and `ExtensionControllerBase` for anything else.

`BackgroundTasksControllerBase` publishes the background tasks:

| Request | Result |
| --- | --- |
| `GET /` | Every task with its last run |
| `POST /{alias}/start` | Starts a task. The body is its input, and it can be empty |
| `GET /runs/{id}` | One run, with its status and progress |
| `POST /runs/{id}/cancel` | Asks a run to stop |

## Build the backoffice

The package serves a JavaScript module that Umbraco loads as `@ucommons/core`. `createSection` returns the manifests of a section with its menu and its pages:

```ts
import { createSection } from '@ucommons/core';

const api = 'ushop/api/v1';
const terms = 'uShop';

export const manifests = createSection({
  alias: 'uShop.Section',
  name: 'Shop',
  label: '#uShop_section',
  pathname: 'ushop',
  pages: [
    {
      alias: 'discounts',
      label: '#uShopDiscounts_menu',
      icon: 'icon-tags',
      rules: {
        api,
        path: 'discounts',
        terms,
        section: 'uShopDiscounts',
        columns: ['title', 'percent'],
        fields: [
          { name: 'title', type: 'text', help: true },
          { name: 'percent', type: 'number' },
        ],
      },
    },
    { alias: 'history', label: '#uShop_history', icon: 'icon-notepad', audit: { api, terms } },
  ],
});
```

A page has one of these:

- `rules`: a list with buttons to create, edit and delete. Set `toggle` to the name of a boolean property to switch it from the list.
- `settings`: the form of the settings, in groups of fields.
- `audit`: the history, with the values before and after each change.
- `tagName` and `element`: your own element and the function that loads it.

The fields can be `text`, `textarea`, `number`, `toggle`, `select`, `list` and `checkboxes`. The same pieces are available on their own: `<ucommons-rules-view>`, `<ucommons-settings-view>`, `<ucommons-audit-view>`, `renderFields` and `createApi`.

Labels come from your localization: `uShopDiscounts_title`, `uShopDiscounts_titleHelp` and, for errors, `uShop_errorInvalidTitle`. Common texts such as Save or Delete are included, and you can replace them with your own, such as `uShop_save`.

Mark the module as external in your bundler, next to `@umbraco`. Its TypeScript types are in the `types` folder of the NuGet package: copy them to your project and point `paths` in `tsconfig.json` to `index.d.ts`.

## Build this repository

You need the .NET SDK and Node.js.

```bash
cd uCommons.Core
dotnet build uCommons.Core.slnx
dotnet test uCommons.Core.slnx
```

The integration tests start a real Umbraco site with a SQLite database and a sample extension. `uCommons.Core.Web` runs the same extension with its backoffice pages, so it is also a complete example.

## License

MIT
