using uCommons.Core.Entities;

namespace uCommons.Core.Rules
{
    public interface IRuleService<TModel>
        where TModel : UpdatedEntity, IVersionedEntity
    {
        Task<IReadOnlyCollection<TModel>> GetAllAsync();

        Task<TModel?> GetAsync(Guid id);

        Task<RuleResult<TModel>> CreateAsync(TModel rule, Guid userKey);

        Task<RuleResult<TModel>> UpdateAsync(TModel rule, Guid userKey);

        Task<RuleError?> DeleteAsync(Guid id, Guid userKey);
    }
}
