"""Models for mentorship sessions and reviews."""
from django.db import models
from django.conf import settings
from djongo.models import ObjectIdField


class MentorshipSession(models.Model):
    """A mentorship session request between a mentee and mentor."""

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
    ]

    id = ObjectIdField(primary_key=True, db_column='_id')
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentor_sessions'
    )
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentee_sessions'
    )
    questions = models.TextField()
    menteeEmail = models.EmailField()
    sessionDate = models.DateField(null=True, blank=True)
    sessionTime = models.TimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'mentorship_sessions'
        ordering = ['-createdAt']

    def __str__(self):
        return f"Session: {self.mentee} -> {self.mentor} ({self.status})"


class Review(models.Model):
    """A review left by a mentee for a mentor."""

    id = ObjectIdField(primary_key=True, db_column='_id')
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews_received'
    )
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews_given'
    )
    rating = models.IntegerField()
    comment = models.TextField()
    isHidden = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-createdAt']

    def __str__(self):
        return f"Review: {self.mentee} -> {self.mentor} ({self.rating}/5)"
