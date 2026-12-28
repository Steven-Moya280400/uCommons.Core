using Umbraco.Cms.Core.Cache;
using uCommons.Core.Extensions;

namespace uCommons.Core.Caching
{
    public interface IExtensionRefresher
    {
        void RefreshAllServers(ExtensionDefinition extension);
    }

    internal sealed class ExtensionRefresher : IExtensionRefresher
    {
        private readonly DistributedCache _distributedCache;

        public ExtensionRefresher(DistributedCache distributedCache) => _distributedCache = distributedCache;

        public void RefreshAllServers(ExtensionDefinition extension)
            => _distributedCache.RefreshByPayload(ExtensionCacheRefresher.UniqueId, new[] { new ExtensionCacheRefresher.JsonPayload(extension.Alias) });
    }
}
