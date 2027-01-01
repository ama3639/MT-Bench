from django.conf import settings
from django.http import HttpResponse, HttpResponseForbidden


class LoopbackOnly:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.META.get("REMOTE_ADDR") not in {"127.0.0.1", "::1"} or any(
            header in request.META for header in (
                "HTTP_FORWARDED", "HTTP_X_FORWARDED_FOR", "HTTP_X_FORWARDED_HOST", "HTTP_X_REAL_IP"
            )
        ):
            return HttpResponseForbidden()
        length = request.META.get("CONTENT_LENGTH", "")
        if length and (not length.isdecimal() or len(length) > 9):
            return HttpResponse(status=400)
        if length and int(length) > settings.DATA_UPLOAD_MAX_MEMORY_SIZE:
            return HttpResponse(status=413)
        response = self.get_response(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
            "object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
        )
        return response
