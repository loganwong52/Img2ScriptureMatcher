# Image to Scripture Matcher

Upload an image, and it'll find relevant bible verses that matches what's in the image.


1. User uploads image. 
2. A Vision Language Model (VLM) describes the image with text.
3. This description is sent to an Embedding Model, which embeds the text description into a high-dimensional vector. 
4. Then the cosine distance between that vector and every Bible verse embedding is computed.

- YES-- I embedded the entire Bible (the WEB translation) and saved it in a vector database.

5. It finds the top 5 closest aka most similar Bible verses to the text description of the User's uploaded image.

- Calculating the cosine distance does not take a long time, actually. Only a few seconds. But the VLM generating a text description takes a minute.

## TO DO:
1. Incorporate one final LLM (a 3rd model if anyone is counting) to present the top K most simliar Bible verses to the User in a human readable friendly manner, other than simply listing the 5 Bible verses raw.s

## Problems:
1. The image description could be inaccurate. 
- For example: I took a photo of a golden calf, but the VLM isn't good/smart enough to mention/notice the golden calf as the first thing in its text description.

2. Bad actors can upload inappropriate images... and subsequently, "similar" Bible verses can be misinterpreted. 
- For example, if I upload an image of a Nazi flag, a verse shows up with "Jesus Christ" in it, so you could wrongly take this as proof that Nazis are related to Jesus Christ... despite the fact that Nazis killed Christians too.

3. There seems to be the same handful of Bible verses that show up more often than others. For some reason, a few verses are very similar to lots of things for some reason. Maybe they are extra generic.

4. I'd prefer to embed the ESV or NASB translation rather than the WEB translation, but I can't(?) due to copyright.
