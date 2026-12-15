from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from rest_framework import status

import base64
import requests

# for embedding image text description & search for similar verses in DB
import ollama
from pgvector.django import CosineDistance
from .models import Verse
from .constants import BOOK_NAMES

# GLOBAL CONSTANTS
OLLAMA_URL = "http://localhost:11434/api/chat"
VLM_MODEL = "richardyoung/minicpm-v-4.6"
EMBEDDING_MODEL = "nomic-embed-text"
COMMUNICATION_MODEL = "llama3.2:3b"

# API endpoint for VLM model
# Request: image
# Response: text description of image 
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
        'model': VLM_MODEL,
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


# API endpoint to embed image text description & search Vector Database 
# Request: image text description to embed into a high-dimensional vector
# Response: similar Bible verses to the image text description
"""
Calculate the distances btwn the image text description vector & ALL Verses in database (31103)
THEN: sort CLOSEST to FARTHEST 
FINALLY: get the closest k matches
"""
@api_view(['POST'])
def search_verses(request):
    description = request.data.get('description')
    if not description:
        return Response({'error': 'No description provided'}, status=400)

    # k = How many similar vectors aka verses to find
    k = int(request.data.get('k', 10))

    # Embed the image text description into a 768-dimensional vector
    embedding = ollama.embed(model=EMBEDDING_MODEL, input=description)['embeddings'][0]

    # Create a Django database expression to tell it how to calculate distance 
    # It hasn't actually calculated anything yet.
    distance_expression = CosineDistance('embedding', embedding)

    # Get all verses
    all_verses = Verse.objects
    
    # Apply Cosine Distance to ALL Verse AND create a new attribute for each
    # annotate(distance=...) adds the cosine distance as a computed field on each row
    all_verses_annotated = all_verses.annotate(distance=distance_expression)

    # smaller distance = more similar
    top_k_similar_verses = all_verses_annotated.order_by('distance')[:k]

    results = []
    for i, v in enumerate(top_k_similar_verses, start=1):
        verse_dict = {
            'rank': i,
            'book': BOOK_NAMES.get(v.book),
            'book_code': v.book,
            'chapter': v.chapter,
            'verse': v.verse,
            'text': v.text,
            'distance': v.distance,
        }
        results.append(verse_dict)

    return Response({'results': results})


# API endpoint to get a different Bible translation version 
# Request: the different translation you want & the K_VALUE Bible verses with their rank, book, book_code, chapter, verse
# Response: K_VALUE Bible verses in the different translation you wanted
@api_view(['POST'])
def swap_translation_version(request):
    translation = request.data.get('translation', 'web')
    verses = request.data.get('verses', [])

    if not verses:
        return Response({'error': 'No verses provided'}, status=400)

    results = []
    translation_name = translation
    for v in verses:
        rank = v.get('rank')
        book = v.get('book')
        book_code = v.get('book_code')
        chapter = v.get('chapter')
        verse = v.get('verse')

        url = f'https://query.getbible.net/v2/{translation}/{book}{chapter}:{verse}'

        try:
            res = requests.get(url, timeout=10)
            if res.status_code == 200:
                data = res.json()

                # response is keyed by chapter
                chapter_data = next(iter(data.values()))
                verse_data = chapter_data['verses'][0]
                text = verse_data['text']
                translation_name = chapter_data.get('translation', translation)
                
            else:
                text = v.get('text', '')
                translation_name = 'fallback (API failed)'
            
            results.append({
                'rank': rank,
                'book': book,
                'book_code': book_code,
                'chapter': chapter,
                'verse': verse,
                'text': text,
                'translation': translation_name,
            })

        except Exception:
            results.append({
                'rank': rank,
                'book': book,
                'book_code': book_code,
                'chapter': chapter,
                'verse': verse,
                'text': v.get('text', ''),
                'translation': 'fallback (network error)',
            })

    return Response({'results': results, 'translation_name': translation_name})


# API endpoint to make the LLM explain how the Bible verses relate to the image
# Request: image text description & list of K_VALUES Bible verses
# Response: K_VALUE short paragraphs
@api_view(['POST'])
def communicate_verses(request):
    description = request.data.get('description')
    verses = request.data.get('verses', [])

    if not description or not verses:
        return Response({'error': 'description and verses required'}, status=400)

    verses_text = ''
    for v in verses:
        verses_text += f"{v['book']} {v['chapter']}:{v['verse']} — {v['text']}\n"


    initial_prompt = f"""
        You are a Bible study assistant. Your task is to explain meaningful connections between a user's uploaded image and five Bible verses retrieved through semantic similarity.

        You will receive an image description and five Bible verses.

        An image was described as:
        "{description}"

        These Bible verses were retrieved as potentially relevant:
        {verses_text}

        For each verse:
        - Explain how it relates to the image.
        - Identify any relevant symbolic, thematic, or conceptual connections.

        Present the five verses IN ORDER, using bold, clear headings and readable formatting.

        DO NOT rearrange the order of the verses.

        Guidelines:
        - ONLY use the provided verses. Never invent or modify biblical quotations or references.
        - Be thoughtful and insightful when identifying connections.
        - Distinguish between direct connections and symbolic interpretations.
        - Do not force connections where relevance is weak.
        - Do not claim that a verse was specifically written about the depicted image.
        - Do not interpret similarity rankings as measures of spiritual significance.
        - Avoid presenting subjective interpretations as definitive biblical teachings.


        Use a warm, thoughtful, respectful, and accessible tone.    
        Write five short paragraphs connecting the image description to these verses. Refer to verses by their reference (e.g. "Isaiah 40:11") — do not repeat the full verse text, as it will be displayed separately. Distinguish direct connections from symbolic ones. Do not force weak connections. Do not claim a verse was written about this image.
       
        Format each paragraph as:
        **Reference**
        Explanation paragraph.
        
        Put the bold reference on its own line, followed by a blank line, then the paragraph, then another blank line so that there is space above the next bold heading. Repeat for all five verses, in order.

        Your goal is to help users discover connections between everyday imagery and biblical Scripture. Respond in plain prose.
    """

    try:
        res = ollama.chat(model=COMMUNICATION_MODEL, messages=[{'role': 'user', 'content': initial_prompt}])
        
        # print('RAW:', repr(res['message']['content']))

        return Response({'interpretation': res['message']['content']})
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# Below are some functions I made to practice full stack development in general before I started the actual project
##########################################################################################################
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
    