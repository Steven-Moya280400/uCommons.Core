using Microsoft.Extensions.DependencyInjection;
using Umbraco.Cms.Core.DependencyInjection;
using uCommons.Core.BackgroundTasks;
using uCommons.Core.Entities;
using uCommons.Core.Rules;
using uCommons.Core.Settings;

namespace uCommons.Core.Extensions
{
    public static class ExtensionBuilderExtensions
    {
        public static IUmbracoBuilder AddExtension<TExtension>(this IUmbracoBuilder builder)
            where TExtension : ExtensionDefinition
        {
            builder.Services.AddSingleton<TExtension>();
            builder.Services.AddSingleton<ExtensionDefinition>(x => x.GetRequiredService<TExtension>());
            return builder;
        }

        public static IUmbracoBuilder AddRules<TModel, TDefinition>(this IUmbracoBuilder builder)
            where TModel : UpdatedEntity, IVersionedEntity
            where TDefinition : class, IRuleDefinition<TModel>
        {
            builder.Services.AddSingleton<IRuleDefinition<TModel>, TDefinition>();
            return builder;
        }

        public static IUmbracoBuilder AddSettings<TSettings, TDefinition>(this IUmbracoBuilder builder)
            where TSettings : class
            where TDefinition : class, ISettingsDefinition<TSettings>
        {
            builder.Services.AddSingleton<ISettingsDefinition<TSettings>, TDefinition>();
            return builder;
        }

        public static IUmbracoBuilder AddBackgroundTask<TTask>(this IUmbracoBuilder builder)
            where TTask : class, IBackgroundTask
        {
            builder.Services.AddSingleton<IBackgroundTask, TTask>();
            return builder;
        }
    }
}
