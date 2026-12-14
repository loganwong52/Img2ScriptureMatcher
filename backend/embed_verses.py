# parse the Bible
# embed in batches
# save vectors to a .npz file

# pip install numpy

import numpy as np
import ollama
from parse_bible import parse_usfx

BATCH_SIZE = 64
MODEL = 'nomic-embed-text'

def main():
    print('Parsing Bible...')
    verses = parse_usfx('data/eng-web.usfx.xml')
    print(f'Parsed {len(verses)} verses')

    texts = [v['text'] for v in verses]

    all_vectors = []
    for i in range(0, len(texts), BATCH_SIZE):
        batch = texts[i:i+BATCH_SIZE]
        response = ollama.embed(model=MODEL, input=batch)
        all_vectors.extend(response['embeddings'])
        print(f'Embedded {i + len(batch)}/{len(texts)}')

    vectors = np.array(all_vectors, dtype=np.float32)
    print(f'Vector shape: {vectors.shape}')

    np.savez(
        'data/verse_embeddings.npz',
        vectors=vectors,
        books=np.array([v['book'] for v in verses]),
        chapters=np.array([v['chapter'] for v in verses]),
        verse_nums=np.array([v['verse'] for v in verses]),
        texts=np.array(texts),
    )
    print('Saved to data/verse_embeddings.npz')

if __name__ == '__main__':
    main()