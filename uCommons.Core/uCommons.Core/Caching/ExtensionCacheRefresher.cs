using Umbraco.Cms.Core.Cache;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Notifications;
using Umbraco.Cms.Core.Serialization;
using Umbraco.Cms.Core.Sync;
using uCommons.Core.Extensions;

namespace uCommons.Core.Caching
{
    public sealed class ExtensionCacheRefresherNotification : CacheRefresherNotification
    {
        public ExtensionCacheRefresherNotification(object messageObject, MessageType messageType)
            : base(messageObject, messageType)
        { }
    }

    public sealed class ExtensionCacheRefresher : PayloadCacheRefresherBase<ExtensionCacheRefresherNotification, ExtensionCacheRefresher.JsonPayload>
    {
        public static readonly Guid UniqueId = Guid.Parse("c0b0a4c5-6a52-4d0a-8b57-6e5f1f1f5a30");

        private readonly IEnumerable<ExtensionDefinition> _extensions;

        public ExtensionCacheRefresher(
            AppCaches appCaches,
            IJsonSerializer serializer,
            IEventAggregator eventAggregator,
            ICacheRefresherNotificationFactory factory,
            IEnumerable<ExtensionDefinition> extensions)
            : base(appCaches, serializer, eventAggregator, factory)
            => _extensions = extensions;

        public sealed record JsonPayload(string Alias);

        public override Guid RefresherUniqueId => UniqueId;

        public override string Name => "uCommons.Core extensions";

        public override void Refresh(JsonPayload[] payloads)
        {
            foreach (var extension in _extensions.Where(x => payloads.Any(y => y.Alias == x.Alias)))
                extension.OnChanged();

            base.Refresh(payloads);
        }

        public override void RefreshAll()
        {
            foreach (var extension in _extensions)
                extension.OnChanged();

            base.RefreshAll();
        }
    }
}
