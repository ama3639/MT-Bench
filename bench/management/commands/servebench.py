from django.contrib.staticfiles.management.commands.runserver import Command as Runserver
from django.core.management.base import CommandError


class Command(Runserver):
    help = "Serve the private evaluation workspace on loopback only."

    def handle(self, *args, **options):
        endpoint = options.get("addrport") or "127.0.0.1:8001"
        if not endpoint.startswith("127.0.0.1:") or not endpoint.rsplit(":", 1)[1].isdigit():
            raise CommandError("Use 127.0.0.1:<port>.")
        options.update(addrport=endpoint, insecure_serving=True, use_reloader=False)
        return super().handle(*args, **options)
