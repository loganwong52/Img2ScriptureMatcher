from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response

from rest_framework import status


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
    