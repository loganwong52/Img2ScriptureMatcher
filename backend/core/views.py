from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from rest_framework import status

import base64
import requests

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL = "richardyoung/minicpm-v-4.6"

@api_view(['POST'])
@parser_classes([MultiPartParser])
def describe_image(request):
    image = request.FILES.get('image')
    if not image:
        return Response({'error': 'No image provided'}, status=400)

    # check it's actually an image
    if not image.content_type.startswith('image/'):
        return Response({'error': 'File must be an image'}, status=400)

    # Encode to base64 b/c Ollama REST API expects this!
    img_b64 = base64.b64encode(image.read()).decode('utf-8')

    json_dict = {
        'model': MODEL,
        'messages':[{
            'role': 'user',
            'content': 'Describe this image in detail.',
            'images': [img_b64]
        }],
        'stream': False,

        # The following will make it more deterministic
        'options': {
            'temperature': 0,
            'seed': 316,
        },
    }

    try:
        res = requests.post(OLLAMA_URL, json=json_dict, timeout=300)  # time out after 5 minutes
        res.raise_for_status()
        data = res.json()
        description = data['message']['content']

        return Response({'description': description})

    except requests.exceptions.ConnectionError:
        return Response({'error': 'Ollama is not running'}, status=503)
    except requests.exceptions.Timeout:
        return Response({'error': 'Ollama timed out'}, status=504)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


    

@api_view(['GET'])
def ping(request):
    return Response({"message": "pong"})


# in-memory "database"
items = [
    {"id": 1, "name": "Apple", "price": 1.50},
    {"id": 2, "name": "Banana", "price": 0.75},
]

next_id = 3

@api_view(['GET', 'POST'])
def items_list(request):
    global next_id
    if request.method == 'GET':
        return Response(items)

    elif request.method == 'POST':
        new_item = {"id": next_id, "name": request.data.get("name"), "price": request.data.get("price")}
        next_id += 1
        items.append(new_item)

        return Response(new_item, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def item_detail(request, pk):
    item = None
    for i in items:
        if i["id"] == pk:
            item = i
            break

    if item is None:
        return Response({"error": "not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        return Response(item)

    elif request.method == "PUT":
        item["name"] = request.data.get("name")
        item["price"] = request.data.get("price")
        return Response(item)

    elif request.method == "PATCH":
        # PATCH should update every field present in the request
        # thus, use if, not if/elif
        if "name" in request.data:
            item["name"] = request.data["name"]
        if "price" in request.data:
            item["price"] = request.data["price"]
        return Response(item)

    elif request.method == "DELETE":
        items.remove(item)
        return Response(status=status.HTTP_204_NO_CONTENT)
    