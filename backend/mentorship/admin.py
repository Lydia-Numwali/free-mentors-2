from django.contrib import admin
from .models import MentorshipSession, Review


@admin.register(MentorshipSession)
class MentorshipSessionAdmin(admin.ModelAdmin):
    list_display = ('mentee', 'mentor', 'status', 'createdAt')
    list_filter = ('status',)
    ordering = ('-createdAt',)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('mentee', 'mentor', 'rating', 'isHidden', 'createdAt')
    list_filter = ('isHidden', 'rating')
    ordering = ('-createdAt',)
