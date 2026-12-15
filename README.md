# New Year Around Us

A multi-page New Year website made for our Web Design class. It brings together 30 photos we took ourselves in December in hotels, cafés, shops and on the streets.

The main message of the site: "The best thing under the tree is whoever is sitting around it."

The design uses the dark night colour and gold tones from our own design kit.

## How to run

No setup is needed. Download the folder and open `index.html` in a browser. The site is built with plain HTML, CSS and JavaScript, without any libraries or frameworks.

## Pages

| Page | Content |
| --- | --- |
| `index.html` | Opening animation with Christmas music, main photo, countdown to the New Year, tree and presents, scrolling text strip, parallax band, cards and a photo mosaic |
| `story.html` | A story in four chapters: The road home, Cafés, The city, Home |
| `gallery.html` | A framed gallery of 30 photos with category filters, search and a large viewer |
| `wishes.html` | A wish wall where visitors can leave a New Year wish |

## Folder structure


new-year-around-us/
  index.html
  story.html
  gallery.html
  wishes.html
  css/style.css
  js/main.js
  js/photos.js
  img/foto-01.jpg ... foto-30.jpg
  img/hero.jpg
  img/bant.jpg
```

- css/style.css: the design kit styles plus the site's own additions, in one external file.
- js/main.js: scroll effects, menu, animations, gallery and wishes.
- js/photos.js: the photo list. Each photo's title, category and emotion word are kept here.
- img/foto-01.jpg to foto-30.jpg: the 30 photos on the site, all vertical 9:16 (900x1600).
- img/hero.jpg: the large photo on the home page.
- img/bant.jpg: the background photo of the parallax band.

## Changing a photo

1. Crop the new photo to vertical 9:16 (900x1600).
2. Put it in the img/ folder with the same name as the old one.
3. Update its title, category and emotion word in js/photos.js.

Category codes: trees, lights, cozy, shops, decor.

## Grading criteria

### Physical features (30%)

- *Colour palette:* Night #0c0d12, Ivory #f6f1e8, Gold #d6b26e, Berry #a8323a, Pine #24483b. Dark background, cream text, gold highlights.
- *Photo quality and orientation:* All gallery photos are vertical 9:16, inside a wooden frame with a white mat.
- *Leading:* Large titles 1.05, headings 1.2, paragraphs 1.8, photo captions 1.55.
- *Fonts (4 families):* Cormorant Garamond (headings), Jost Light (body text), Pinyon Script (handwritten accents), DM Mono (menu, buttons, labels and numbers).

### Functionality / Technical (30%)

- *Navigation:* A fixed top menu that turns into frosted glass when the page is scrolled. The current page is marked with a gold line, and on phones the menu opens with a "Menu" button.
- *Filtering:* 5 categories and a search box in the gallery. The large viewer shows the photo's position and can be browsed with the arrow keys.
- *Pages:* Four pages that work on both phones and computers.
- *CSS link:* All styles are in one external file, `css/style

BERENNAZ ÖZTÜRK
HAZAL YENİCE
