from ..models.training_phase_model import TrainingPhase, TrainingConfig


def get_training_phases() -> list[TrainingPhase]:
    return list(TrainingPhase.objects(is_active=True).order_by("phase_num"))


def get_training_phase(phase_num: int) -> TrainingPhase | None:
    return TrainingPhase.objects(phase_num=phase_num, is_active=True).first()


def get_questions_per_phase() -> int:
    return TrainingConfig.get_settings().questions_per_phase
