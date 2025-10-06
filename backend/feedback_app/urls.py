from django.urls import path
from .views import RegisterAPIView, LoginAPIView, FeedbackListCreateAPIView, StatsAPIView, AdminUserFeedbackAPIView, DeleteFeedbackAPIView

urlpatterns = [
    path('register/', RegisterAPIView.as_view(), name='register'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('feedback/', FeedbackListCreateAPIView.as_view(), name='feedback-list-create'),
    path('stats/', StatsAPIView.as_view(), name='stats'),
    path('admin/users/', AdminUserFeedbackAPIView.as_view(), name='admin-user-feedback'),  # <-- fixed

        path('api/admin/users/', AdminUserFeedbackAPIView.as_view(), name='admin-user-feedback'),
    path('api/feedback/<int:pk>/delete/', DeleteFeedbackAPIView.as_view(), name='delete-feedback'),
]

