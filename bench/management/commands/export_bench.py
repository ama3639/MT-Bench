import json
import os
import tempfile

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from bench.engine import export_registry


class Command(BaseCommand):
    help = "Write a sanitized registry into the private review directory."

    @transaction.atomic
    def handle(self, *args, **options):
        destination = settings.PRIVATE / "public-review.json"
        data = json.dumps(export_registry(), ensure_ascii=False, allow_nan=False, indent=2) + "\n"
        with tempfile.NamedTemporaryFile(mode="w", dir=settings.PRIVATE, delete=False, encoding="utf-8", newline="\n") as file:
            file.write(data)
        os.replace(file.name, destination)
        self.stdout.write(str(destination))
