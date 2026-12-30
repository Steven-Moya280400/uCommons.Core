using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using uCommons.Core.Auditing;
using uCommons.Core.Authorization;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Caching;
using uCommons.Core.Rules;
using uCommons.Core.Settings;

namespace uCommons.Core.Composers
{
    public class CommonsComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            builder.Services.TryAddSingleton(TimeProvider.System);
            builder.Services.AddSingleton<IExtensionRefresher, ExtensionRefresher>();
            builder.Services.AddSingleton<IAuditService, AuditService>();
            builder.Services.AddSingleton(typeof(IRuleService<>), typeof(RuleService<>));
            builder.Services.AddSingleton(typeof(ISettingsService<>), typeof(SettingsService<>));
            builder.Services.AddSingleton<IBackgroundTaskService, BackgroundTaskService>();
            builder.Services.AddSingleton<BackgroundTaskRunner>();
            builder.Services.AddHostedService(x => x.GetRequiredService<BackgroundTaskRunner>());

            builder.Services.AddTransient<IAuthorizationHandler, ExtensionSectionHandler>();
            builder.Services.Configure<AuthorizationOptions>(options =>
                options.AddPolicy(ExtensionSectionAttribute.Policy, policy => policy
                    .RequireAuthenticatedUser()
                    .AddRequirements(new ExtensionSectionRequirement())));
        }
    }
}
