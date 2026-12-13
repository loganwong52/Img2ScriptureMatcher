import xml.etree.ElementTree as ET

CANON_66 = {
    'GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI',
    '1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER',
    'LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP',
    'HAG','ZEC','MAL',
    'MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL',
    '1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN',
    '3JN','JUD','REV',
}

def parse_usfx(path):
    tree = ET.parse(path)
    root = tree.getroot()

    verses = []

    for book in root.findall('book'):
        book_id = book.get('id')
        if book_id not in CANON_66:
            continue

        chapter = None
        current_verse = None
        current_text = []

        # Walk every element in document order
        for elem in book.iter():
            if elem.tag == 'c':
                # flush any pending verse
                if current_verse is not None:
                    verses.append({
                        'book': book_id,
                        'chapter': chapter,
                        'verse': current_verse,
                        'text': ''.join(current_text).strip()
                    })
                    current_verse = None
                    current_text = []
                chapter = int(elem.get('id'))
            elif elem.tag == 'v':
                # flush previous verse
                if current_verse is not None:
                    verses.append({
                        'book': book_id,
                        'chapter': chapter,
                        'verse': current_verse,
                        'text': ''.join(current_text).strip()
                    })
                # current_verse = int(elem.get('id'))
                current_verse = int(elem.get('id').split('-')[0])
                current_text = []
                # capture text that follows the <v> tag
                if elem.tail:
                    current_text.append(elem.tail)
            elif elem.tag == 'f':
                if elem.tail and current_verse is not None:
                    current_text.append(elem.tail)
            elif elem.tag in ('ve',):
                pass
            else:
                # capture tail text for inline elements like <w>, <add>
                if elem.tail and current_verse is not None:
                    current_text.append(elem.tail)

        # flush last verse of the book
        if current_verse is not None:
            verses.append({
                'book': book_id,
                'chapter': chapter,
                'verse': current_verse,
                'text': ''.join(current_text).strip()
            })

    return verses


if __name__ == '__main__':
    verses = parse_usfx('data/eng-web.usfx.xml')
    print(f'Total verses: {len(verses)}')
    for v in verses[:5]:
        print(v)