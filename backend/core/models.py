# Create your models here.

from django.db import models
from pgvector.django import VectorField


class Verse(models.Model):
    book = models.CharField(max_length=10)
    chapter = models.IntegerField()
    verse = models.IntegerField()
    text = models.TextField()
    embedding = VectorField(dimensions=768)

    class Meta:
        unique_together = ('book', 'chapter', 'verse')

    def __str__(self):
        return f"{self.book} {self.chapter}:{self.verse}"