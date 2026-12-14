from django.urls import path
from . import views

urlpatterns = [
    path('ping/', views.ping, name='ping'),

    path('items/', views.items_list, name='items-list'),
    path('items/<int:pk>/', views.item_detail, name='item-detail'),

    path('describe/', views.describe_image, name='describe-image'),

    path('search/', views.search_verses, name='search-verses'),

    path('swap-trans-ver/', views.swap_translation_version, name='swap-trans-ver'),

    path('communicate-verses/', views.communicate_verses, name='communicate-verses'),
]