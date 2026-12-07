"""Create anonymous educational sample values matching the practice report scenario."""
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from assessment.models import (Assessment, AssessmentValue, CompetencyProfile,
                               Criterion, Student, StudentGroup)


class Command(BaseCommand):
    help = "Create example group, students, criteria and assessments for a selected user."

    def add_arguments(self, parser):
        parser.add_argument("--username", required=True, help="Existing teacher/superuser username")

    @transaction.atomic
    def handle(self, *args, **options):
        user = get_user_model().objects.filter(username=options["username"]).first()
        if user is None:
            raise CommandError("Користувача не знайдено. Спочатку запустіть createsuperuser.")
        group, _ = StudentGroup.objects.get_or_create(
            created_by=user, code="ІП-01", defaults={"name": "Демонстраційна група"}
        )
        profile, _ = CompetencyProfile.objects.get_or_create(
            created_by=user, name="Основи програмування", version=1,
            defaults={"discipline": "Основи програмування"}
        )
        if profile.assessments.exists() and profile.criteria.count() != 3:
            raise CommandError("Демонстраційний профіль уже використано з іншими критеріями.")
        specs = [
            ("Теоретичні знання", "бали", "0", "100", "75", Criterion.BENEFIT),
            ("Практичні навички", "бали", "0", "100", "75", Criterion.BENEFIT),
            ("Час виконання", "хв", "1", "120", "30", Criterion.COST),
        ]
        criteria = []
        for order, (name, unit, low, high, target, direction) in enumerate(specs):
            criterion, _ = Criterion.objects.get_or_create(
                profile=profile, name=name,
                defaults={"unit": unit, "minimum": Decimal(low), "maximum": Decimal(high),
                          "target": Decimal(target), "direction": direction, "order": order},
            )
            criteria.append(criterion)
        samples = [
            ("А", (82, 75, 30)),
            ("Б", (74, 90, 35)),
            ("В", (88, 70, 28)),
        ]
        for label, scores in samples:
            student, _ = Student.objects.get_or_create(
                group=group, code=f"DEMO-{label}",
                defaults={"display_name": f"Студент {label}"}
            )
            assessment = Assessment.objects.filter(
                student=student, profile=profile, created_by=user
            ).first()
            if assessment is None:
                assessment = Assessment.objects.create(
                    student=student, profile=profile, created_by=user, status=Assessment.COMPLETE
                )
            for criterion, score in zip(criteria, scores):
                record, _ = AssessmentValue.objects.get_or_create(
                    assessment=assessment, criterion=criterion,
                    defaults={"value": Decimal(score)},
                )
                record.value = Decimal(score)
                record.full_clean()
                record.save()
            assessment.status = Assessment.COMPLETE
            assessment.save(update_fields=["status", "updated_at"])
        self.stdout.write(self.style.SUCCESS("Демонстраційні дані створено: 1 група, 3 студенти, 3 критерії, 3 оцінювання."))
