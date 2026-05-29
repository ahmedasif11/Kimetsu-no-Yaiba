from ..models.battle_tier_model import BattleTier


def get_tier_order() -> list[str]:
    tiers = BattleTier.objects(is_active=True).order_by("sort_order")
    return [t.tier_id for t in tiers]


def get_battle_tier(tier_id: str) -> BattleTier | None:
    return BattleTier.objects(tier_id=tier_id, is_active=True).first()


def get_all_battle_tiers() -> list[BattleTier]:
    return list(BattleTier.objects(is_active=True).order_by("sort_order"))
