from django.urls import include, path
from django.views.generic import RedirectView

from .admin import workspace

urlpatterns = [
    path("", RedirectView.as_view(pattern_name="admin:index", permanent=False)),
    path("i18n/", include("django.conf.urls.i18n")),
    path("admin/", workspace.urls),
]
