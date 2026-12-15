# Image to Scripture Matcher

Upload an image, and it'll find relevant bible verses that matches what's in the image.


1. User uploads image. 
2. A Vision Language Model (VLM) describes the image with text.
3. This description is sent to an Embedding Model, which embeds the text description into a high-dimensional vector. 
4. Then the cosine distance between that vector and every Bible verse embedding is computed.

- YES-- I embedded the entire Bible (the WEB translation) and saved it in a vector database.

5. It finds the top 5 closest aka most similar Bible verses to the text description of the User's uploaded image.

- Calculating the cosine distance does not take a long time, actually. Only a few seconds. But the VLM generating a text description takes a minute.

6. There's a dropdown menu with some popular Bible translation, and using the GetBible API, it sends the translation I want, verse, chapter, and verse number to swap out the WEB version for a different version.

7. Incorporate a third LLM to present the top K most similar Bible verses to the User in a human readable friendly manner (short paragraphs, 1 per verse).


## TO DO:
1. MOONSHOT IDEA: Functionality to give the User a template where the Bible verse is transposed on top the image, so now the User can edit the text on top of the image like one would in Canva.

## Problems:
1. The image description could be inaccurate. 
- For example: I took a photo of a golden calf, but the VLM isn't good/smart enough to mention/notice the golden calf as the first thing in its text description.

2. Bad actors can upload inappropriate images... and subsequently, "similar" Bible verses can be misinterpreted. 
- For example, if I upload an image of a Nazi flag, a verse shows up with "Jesus Christ" in it, so you could wrongly take this as proof that Nazis are related to Jesus Christ... despite the fact that Nazis killed Christians too.

3. There seems to be the same handful of Bible verses that show up more often than others. For some reason, a few verses are very similar to lots of things for some reason. Maybe they are extra generic.

4. I'd prefer to embed the ESV or NASB translation rather than the WEB translation, but I can't(?) due to copyright.

5. Embedding verses might not be the best since some verses only half a sentence. Maybe it would be better to embed chunks of verses, so a sliding window approach. Or maybe it would be better to embed 1 sentence, not 1 verse. HOWEVER, bc I'm lazy, and I'm assuming Users are smart, they can be recommended 1 verse, and then they themselves can go into the Bible and read a few verses before & after that verse.

6. The short paragraphs from the third LLM could hallucinate stuff.

## Models used:
1. VLM model: MiniCPM-V 4.6
2. Embedding model: nomic-embed-text
3. Communication model: llama3.2:3b

## How to run the app
1. Open a terminal, cd to backend. Run python manage.py runserver
2. Open a 2nd terminal, cd to frontend. Run npm run dev
3. In a browser, open  http://127.0.0.1:8000/