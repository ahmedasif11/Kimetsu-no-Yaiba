from app.services.training_locks import module_lock_error


def test_a_drill_below_its_level_is_refused_and_a_high_enough_level_is_accepted():
    assert module_lock_error(1, "breathing") is None

    assert module_lock_error(1, "sword") == "You need level 2 to start this drill."
    assert module_lock_error(2, "sword") is None

    assert module_lock_error(2, "focus") == "You need level 3 to start this drill."
    assert module_lock_error(3, "focus") is None
