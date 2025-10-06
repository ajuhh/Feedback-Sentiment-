from django.contrib import admin
from .models import Profile, Feedback
admin.site.register(Profile)
@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('id','user','sentiment','score','created_at')
    list_filter = ('sentiment',)
    search_fields = ('user__username','text')
